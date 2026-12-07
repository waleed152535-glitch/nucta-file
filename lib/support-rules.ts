/**
 * Support tickets: the topics, the checks on what's typed, and the emails.
 * Kept apart from the database so they can be tested on their own.
 */

export const TOPICS = [
  { key: "hmrc", label: "Filing with HMRC (CT600)" },
  { key: "companies-house", label: "Filing accounts with Companies House" },
  { key: "figures", label: "Figures, tax or the accounts" },
  { key: "payment", label: "Payment or membership" },
  { key: "account", label: "Signing in or my account" },
  { key: "other", label: "Something else" },
] as const;
export type TopicKey = (typeof TOPICS)[number]["key"];

export const topicLabel = (k: string) => TOPICS.find((t) => t.key === k)?.label ?? "Something else";

export const STATUS_WORDS: Record<string, string> = {
  open: "Waiting for us",
  answered: "Answered",
  closed: "Closed",
};

export interface TicketInput { topic: string; subject: string; body: string }

export function checkTicket(i: TicketInput): string[] {
  const p: string[] = [];
  if (!TOPICS.some((t) => t.key === i.topic)) p.push("Choose what the problem is about.");
  if (i.subject.trim().length < 4) p.push("Give the problem a short title.");
  if (i.subject.length > 140) p.push("Keep the title under 140 characters.");
  if (i.body.trim().length < 10) p.push("Describe what happened, in a sentence or two at least.");
  if (i.body.length > 8000) p.push("The message is too long: keep it under 8,000 characters.");
  return p;
}

export function checkReply(body: string): string[] {
  if (body.trim().length < 2) return ["Write a reply first."];
  if (body.length > 8000) return ["The reply is too long: keep it under 8,000 characters."];
  return [];
}

/** A reference people can quote: NF- and six letters or digits, without ones easily misread (0/O, 1/I). */
export function newRef(random: () => number = Math.random): string {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let s = "";
  for (let i = 0; i < 6; i++) s += chars[Math.floor(random() * chars.length)];
  return `NF-${s}`;
}

export interface TicketContext {
  ref: string;
  topic: string;
  subject: string;
  body: string;
  userName: string;
  userEmail: string;
  accountName: string;
  company?: string | null;
  returnLabel?: string | null;
  page?: string | null;
  link: string;
}

/** The email to Nucta Filings' team when a ticket is opened. */
export function teamEmailNew(c: TicketContext): { subject: string; text: string } {
  return {
    subject: `[${c.ref}] ${c.subject}`,
    text: [
      `New support ticket ${c.ref} from ${c.userName} (${c.userEmail}), ${c.accountName}.`,
      "",
      `Topic: ${topicLabel(c.topic)}`,
      c.company ? `Company: ${c.company}` : null,
      c.returnLabel ? `Return: ${c.returnLabel}` : null,
      c.page ? `They were on: ${c.page}` : null,
      "",
      c.body.trim(),
      "",
      `Answer in the ticket, so it's kept with the account: ${c.link}`,
      `Replying to this email writes to ${c.userEmail} directly.`,
    ].filter((l) => l !== null).join("\n"),
  };
}

/** The receipt the customer gets when they open a ticket. */
export function customerEmailNew(c: TicketContext): { subject: string; text: string } {
  return {
    subject: `We've got your message: ${c.subject} [${c.ref}]`,
    text: [
      `Hello ${c.userName.split(" ")[0] || "there"},`,
      "",
      `Thanks for getting in touch. Your ticket is ${c.ref}, and someone from Nucta Filings will reply, usually within one working day.`,
      "",
      `You can follow it, and add to it, here: ${c.link}`,
      "To send a screenshot, reply to this email and attach it.",
      "",
      "What you wrote:",
      c.body.trim(),
      "",
      "Nucta Filings",
    ].join("\n"),
  };
}

/** A reply from the team, to the customer. */
export function customerEmailReply(ref: string, subject: string, userName: string, reply: string, link: string): { subject: string; text: string } {
  return {
    subject: `Re: ${subject} [${ref}]`,
    text: [
      `Hello ${userName.split(" ")[0] || "there"},`,
      "",
      reply.trim(),
      "",
      `See the whole conversation, or reply: ${link}`,
      "",
      "Nucta Filings",
    ].join("\n"),
  };
}

/** A follow-up from the customer, to the team. */
export function teamEmailReply(ref: string, subject: string, userName: string, userEmail: string, reply: string, link: string): { subject: string; text: string } {
  return {
    subject: `[${ref}] ${subject}: new message from ${userName}`,
    text: [`${userName} (${userEmail}) added to ticket ${ref}:`, "", reply.trim(), "", `Answer here: ${link}`].join("\n"),
  };
}
