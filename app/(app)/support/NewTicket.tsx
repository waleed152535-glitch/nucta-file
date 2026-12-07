"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { openTicket, type NewTicketState } from "@/lib/support-actions";

const start: NewTicketState = { problems: [] };

/** The form for a new ticket: what it's about, which company and return, and what happened. */
export default function NewTicket({ topics, companies, start: given }: {
  topics: { key: string; label: string }[];
  companies: { id: string; name: string; returns: { id: string; label: string }[] }[];
  start: { topic?: string; companyId?: string; returnId?: string; page?: string };
}) {
  const [state, act, pending] = useActionState(openTicket, start);
  const [companyId, setCompanyId] = useState(given.companyId && companies.some((c) => c.id === given.companyId) ? given.companyId : "");
  const [page, setPage] = useState(given.page ?? "");
  useEffect(() => { if (!given.page && document.referrer) { try { const r = new URL(document.referrer); if (r.origin === location.origin && !r.pathname.startsWith("/support")) setPage(r.pathname); } catch { /* no referrer */ } } }, [given.page]);
  const returns = companies.find((c) => c.id === companyId)?.returns ?? [];

  if (state.id) {
    return (
      <div className="card" id="new-ticket">
        <div className="hd"><h3>Ticket {state.ref} opened</h3></div>
        <div className="bd">
          <div className="banner good"><span>✓</span><span>
            Thanks: we&apos;ve got it{state.emailed ? " and our team has been emailed" : ""}. We&apos;ll reply by email, usually within one working day, and the reply will also show in the ticket.
            A copy of your message is on its way to your inbox; to send a screenshot, reply to that email and attach it.
          </span></div>
          <Link href={`/support/${state.id}`} className="btn">Open the ticket</Link>
        </div>
      </div>
    );
  }
  return (
    <form action={act} className="card" id="new-ticket">
      <div className="hd"><h3>Open a ticket</h3><span className="note">Never include passwords or your HMRC or Companies House codes.</span></div>
      <div className="bd">
        <input type="hidden" name="page" value={page} />
        <div className="grid2">
          <div className="field">
            <label htmlFor="t-topic">What&apos;s it about?</label>
            <select id="t-topic" name="topic" defaultValue={given.topic && topics.some((t) => t.key === given.topic) ? given.topic : ""} required>
              <option value="" disabled>Choose…</option>
              {topics.map((t) => <option key={t.key} value={t.key}>{t.label}</option>)}
            </select>
          </div>
          <div className="field">
            <label htmlFor="t-company">Which company? <span className="hint">optional</span></label>
            <select id="t-company" name="companyId" value={companyId} onChange={(e) => setCompanyId(e.target.value)}>
              <option value="">Not about one company</option>
              {companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        {returns.length > 0 && (
          <div className="field">
            <label htmlFor="t-return">Which return? <span className="hint">optional</span></label>
            <select id="t-return" name="returnId" defaultValue={given.returnId ?? ""}>
              <option value="">Not about one return</option>
              {returns.map((r) => <option key={r.id} value={r.id}>{r.label}</option>)}
            </select>
          </div>
        )}
        <div className="field">
          <label htmlFor="t-subject">Short title</label>
          <input id="t-subject" name="subject" maxLength={140} required placeholder="e.g. HMRC rejected my CT600 with error 3001" />
        </div>
        <div className="field">
          <label htmlFor="t-body">What happened?</label>
          <textarea id="t-body" name="body" rows={7} maxLength={8000} required
            placeholder="What were you doing, what did you expect, and what happened instead? Copy any error message word for word." />
        </div>
        {state.problems.length > 0 && <div className="banner bad"><span>✕</span><span>{state.problems.join(" ")}</span></div>}
        <button className="btn" type="submit" disabled={pending}>{pending ? "Sending…" : "Send to Nucta Filings"}</button>
      </div>
    </form>
  );
}
