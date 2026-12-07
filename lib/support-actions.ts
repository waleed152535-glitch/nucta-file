"use server";

/**
 * Support tickets, from the browser: a customer opens one, both sides reply,
 * and Nucta Filings' team answers and closes them. Every new ticket and every
 * customer message is emailed to the team (SITE.email, set by
 * NUCTA_CONTACT_EMAIL); every team reply is emailed to the customer.
 */
import { randomUUID } from "node:crypto";
import { sendEmailChecked } from "./auth";
import { SITE } from "./site";
import { SIGNED_OUT, problem, signedIn, siteUrl, store } from "./store";
import {
  checkReply, checkTicket, customerEmailNew, customerEmailReply, newRef, teamEmailNew, teamEmailReply,
} from "./support-rules";

export interface TicketRow {
  id: string; ref: string; topic: string; subject: string; status: string;
  userName: string; userEmail: string; accountName?: string;
  company: string | null; createdAt: string; updatedAt: string;
}
export interface TicketMessage { id: string; fromTeam: boolean; authorName: string; body: string; createdAt: string }
export interface TicketThread extends TicketRow { page: string | null; returnLabel: string | null; returnId: string | null; companyId: string | null; messages: TicketMessage[]; asTeam: boolean }

const link = (id: string) => `${siteUrl()}/support/${id}`;
const iso = (d: Date | string) => new Date(d).toISOString();

/** The companies and returns a customer can attach to a ticket. */
export async function ticketChoices(): Promise<{ companies: { id: string; name: string; returns: { id: string; label: string }[] }[] }> {
  const u = await signedIn();
  if (!u) return { companies: [] };
  const s = await store();
  const cs = await s.db.select({ id: s.companies.id, name: s.companies.name }).from(s.companies)
    .where(s.eq(s.companies.accountId, u.accountId)).orderBy(s.companies.name);
  const ids = cs.map((c) => c.id);
  const rs = ids.length
    ? await s.db.select({ id: s.returns.id, companyId: s.returns.companyId, from: s.returns.periodStart, to: s.returns.periodEnd })
      .from(s.returns).where(s.inArray(s.returns.companyId, ids)).orderBy(s.desc(s.returns.periodEnd))
    : [];
  return {
    companies: cs.map((c) => ({
      id: c.id, name: c.name,
      returns: rs.filter((r) => r.companyId === c.id).map((r) => ({ id: r.id, label: `${r.from} to ${r.to}` })),
    })),
  };
}

export interface NewTicketState { problems: string[]; id?: string; ref?: string; emailed?: boolean }

export async function openTicket(_prev: NewTicketState, form: FormData): Promise<NewTicketState> {
  const u = await signedIn();
  if (!u) return { problems: [SIGNED_OUT] };
  const input = {
    topic: String(form.get("topic") ?? ""),
    subject: String(form.get("subject") ?? "").trim(),
    body: String(form.get("body") ?? ""),
  };
  const problems = checkTicket(input);
  if (problems.length) return { problems };
  try {
    const s = await store();
    // A limit, so a mistake (or a script) can't flood the team's inbox.
    const recent = await s.db.select({ n: s.sql<number>`count(*)::int` }).from(s.tickets)
      .where(s.and(s.eq(s.tickets.accountId, u.accountId), s.gt(s.tickets.createdAt, new Date(Date.now() - 24 * 3600 * 1000))));
    if ((recent[0]?.n ?? 0) >= 10) return { problems: ["You've opened ten tickets today. Add to an open one instead, or email us."] };

    // Only the account's own company and return can be attached.
    let companyId: string | null = String(form.get("companyId") ?? "") || null;
    let returnId: string | null = String(form.get("returnId") ?? "") || null;
    let company: string | null = null, returnLabel: string | null = null;
    if (companyId) {
      const [c] = await s.db.select({ name: s.companies.name }).from(s.companies)
        .where(s.and(s.eq(s.companies.id, companyId), s.eq(s.companies.accountId, u.accountId)));
      if (c) company = c.name; else companyId = null;
    }
    if (returnId && companyId) {
      const [r] = await s.db.select({ from: s.returns.periodStart, to: s.returns.periodEnd }).from(s.returns)
        .where(s.and(s.eq(s.returns.id, returnId), s.eq(s.returns.companyId, companyId)));
      if (r) returnLabel = `${r.from} to ${r.to}`; else returnId = null;
    } else returnId = null;
    const page = String(form.get("page") ?? "").slice(0, 300) || null;

    const id = randomUUID();
    let ref = newRef();
    for (let i = 0; i < 3; i++) {
      const [taken] = await s.db.select({ id: s.tickets.id }).from(s.tickets).where(s.eq(s.tickets.ref, ref));
      if (!taken) break;
      ref = newRef();
    }
    await s.db.insert(s.tickets).values({
      id, ref, accountId: u.accountId, userId: u.id, userName: u.name, userEmail: u.email,
      topic: input.topic, subject: input.subject, companyId, returnId, page, status: "open",
    });
    await s.db.insert(s.ticketMessages).values({ id: randomUUID(), ticketId: id, fromTeam: false, authorName: u.name, body: input.body.trim() });

    const ctx = { ref, ...input, userName: u.name, userEmail: u.email, accountName: u.accountName, company, returnLabel, page, link: link(id) };
    const team = teamEmailNew(ctx), mine = customerEmailNew(ctx);
    const [toTeam] = await Promise.all([
      sendEmailChecked(SITE.email, team.subject, team.text, u.email),
      sendEmailChecked(u.email, mine.subject, mine.text, SITE.email),
    ]);
    return { problems: [], id, ref, emailed: toTeam.ok };
  } catch (e) {
    return { problems: [problem(e)] };
  }
}

/** The signed-in customer's tickets, newest first; for Nucta Filings' staff, everyone's. */
export async function listTickets(filter: "mine" | "open" | "all" = "mine"): Promise<TicketRow[]> {
  const u = await signedIn();
  if (!u) return [];
  const s = await store();
  const where = filter === "mine" || !u.admin
    ? s.eq(s.tickets.accountId, u.accountId)
    : filter === "open" ? s.ne(s.tickets.status, "closed") : undefined;
  const rows = await s.db.select({ t: s.tickets, company: s.companies.name, accountName: s.accounts.name }).from(s.tickets)
    .leftJoin(s.companies, s.eq(s.companies.id, s.tickets.companyId))
    .leftJoin(s.accounts, s.eq(s.accounts.id, s.tickets.accountId))
    .where(where).orderBy(s.desc(s.tickets.updatedAt)).limit(300);
  return rows.map(({ t, company, accountName }) => ({
    id: t.id, ref: t.ref, topic: t.topic, subject: t.subject, status: t.status, userName: t.userName, userEmail: t.userEmail,
    accountName: accountName ?? undefined, company: company ?? null, createdAt: iso(t.createdAt), updatedAt: iso(t.updatedAt),
  }));
}

export async function getTicket(id: string): Promise<TicketThread | null> {
  const u = await signedIn();
  if (!u) return null;
  const s = await store();
  const [row] = await s.db.select({ t: s.tickets, company: s.companies.name, accountName: s.accounts.name, from: s.returns.periodStart, to: s.returns.periodEnd })
    .from(s.tickets)
    .leftJoin(s.companies, s.eq(s.companies.id, s.tickets.companyId))
    .leftJoin(s.accounts, s.eq(s.accounts.id, s.tickets.accountId))
    .leftJoin(s.returns, s.eq(s.returns.id, s.tickets.returnId))
    .where(s.eq(s.tickets.id, id));
  if (!row) return null;
  const own = row.t.accountId === u.accountId;
  if (!own && !u.admin) return null;
  const msgs = await s.db.select().from(s.ticketMessages).where(s.eq(s.ticketMessages.ticketId, id)).orderBy(s.ticketMessages.createdAt);
  const t = row.t;
  return {
    id: t.id, ref: t.ref, topic: t.topic, subject: t.subject, status: t.status, userName: t.userName, userEmail: t.userEmail,
    accountName: row.accountName ?? undefined, company: row.company ?? null, companyId: t.companyId, returnId: t.returnId,
    returnLabel: row.from ? `${row.from} to ${row.to}` : null, page: t.page,
    createdAt: iso(t.createdAt), updatedAt: iso(t.updatedAt), asTeam: u.admin && !own,
    messages: msgs.map((m) => ({ id: m.id, fromTeam: m.fromTeam, authorName: m.authorName, body: m.body, createdAt: iso(m.createdAt) })),
  };
}

export interface ReplyState { problems: string[]; sent?: boolean }

/**
 * Adds a message. Nucta Filings' staff reply as the team (unless the ticket is
 * their own account's); the customer's reply reopens a ticket that was
 * answered or closed. "close" closes the ticket after the message.
 */
export async function replyToTicket(_prev: ReplyState, form: FormData): Promise<ReplyState> {
  const u = await signedIn();
  if (!u) return { problems: [SIGNED_OUT] };
  const id = String(form.get("id") ?? "");
  const body = String(form.get("body") ?? "");
  const close = form.get("close") === "1";
  const problems = checkReply(body);
  if (problems.length && !close) return { problems };
  try {
    const s = await store();
    const [t] = await s.db.select().from(s.tickets).where(s.eq(s.tickets.id, id));
    if (!t) return { problems: ["That ticket doesn't exist any more."] };
    const own = t.accountId === u.accountId;
    if (!own && !u.admin) return { problems: ["That ticket doesn't exist any more."] };
    const asTeam = u.admin && !own;
    const hasText = body.trim().length >= 2;
    if (hasText) {
      await s.db.insert(s.ticketMessages).values({
        id: randomUUID(), ticketId: id, fromTeam: asTeam, authorName: asTeam ? `${u.name.split(" ")[0]} at Nucta Filings` : u.name, body: body.trim(),
      });
    }
    const status = close ? "closed" : asTeam ? "answered" : "open";
    await s.db.update(s.tickets).set({ status, updatedAt: new Date() }).where(s.eq(s.tickets.id, id));
    if (hasText) {
      if (asTeam) {
        const m = customerEmailReply(t.ref, t.subject, t.userName, body, link(id));
        await sendEmailChecked(t.userEmail, m.subject, m.text, SITE.email);
      } else {
        const m = teamEmailReply(t.ref, t.subject, u.name, u.email, body, link(id));
        await sendEmailChecked(SITE.email, m.subject, m.text, u.email);
      }
    }
    return { problems: [], sent: true };
  } catch (e) {
    return { problems: [problem(e)] };
  }
}
