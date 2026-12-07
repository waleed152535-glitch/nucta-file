/**
 * Support tickets: the checks on what's typed, references, and the emails.
 *
 * Run: npx tsx tests/support.test.ts
 */
import { checkReply, checkTicket, customerEmailNew, customerEmailReply, newRef, teamEmailNew, teamEmailReply, topicLabel } from "../lib/support-rules";

let passed = 0, failed = 0;
const t = (name: string, ok: boolean, got?: unknown) => { if (ok) passed++; else { failed++; console.log("FAIL", name, got === undefined ? "" : JSON.stringify(got)); } };

t("a good ticket passes", checkTicket({ topic: "hmrc", subject: "HMRC rejected my return", body: "Error 3001 when I pressed File." }).length === 0);
t("topic required", checkTicket({ topic: "", subject: "Title here", body: "Something happened today." }).some((p) => /about/.test(p)));
t("unknown topic refused", checkTicket({ topic: "hack", subject: "Title here", body: "Something happened today." }).length === 1);
t("short title refused", checkTicket({ topic: "other", subject: "x", body: "Something happened today." }).some((p) => /title/.test(p)));
t("empty body refused", checkTicket({ topic: "other", subject: "A title", body: "  " }).some((p) => /Describe/.test(p)));
t("huge body refused", checkTicket({ topic: "other", subject: "A title", body: "x".repeat(8001) }).some((p) => /too long/.test(p)));
t("empty reply refused", checkReply(" ").length === 1 && checkReply("Thanks").length === 0);

const refs = new Set(Array.from({ length: 200 }, () => newRef()));
t("refs look like NF-XXXXXX", [...refs].every((r) => /^NF-[A-HJ-NP-Z2-9]{6}$/.test(r)), [...refs].slice(0, 3));
t("refs avoid 0, O, 1 and I", [...refs].every((r) => !/[01OI]/.test(r.slice(3))));
t("refs rarely repeat", refs.size > 195);

const ctx = { ref: "NF-ABC234", topic: "companies-house", subject: "Auth code refused", body: "It says the code is wrong.", userName: "Sara Khan", userEmail: "sara@example.com", accountName: "Harbour Lane", company: "Harbour Lane Trading Ltd", returnLabel: "2025-08-01 to 2026-07-31", page: "/returns/x", link: "https://www.nuctafilings.co.uk/support/1" };
const team = teamEmailNew(ctx);
t("team email subject has ref and title", team.subject === "[NF-ABC234] Auth code refused");
t("team email has topic, company, return, page, link", /Companies House/.test(team.text) && /Harbour Lane Trading Ltd/.test(team.text) && /2025-08-01/.test(team.text) && /\/returns\/x/.test(team.text) && /support\/1/.test(team.text));
t("team email without company leaves the line out", !/Company:/.test(teamEmailNew({ ...ctx, company: null, returnLabel: null, page: null }).text));
const mine = customerEmailNew(ctx);
t("customer receipt greets by first name and gives the ref", /^Hello Sara,/.test(mine.text) && /NF-ABC234/.test(mine.subject) && /screenshot/.test(mine.text));
t("reply email", /^Re: Auth code refused \[NF-ABC234\]$/.test(customerEmailReply("NF-ABC234", "Auth code refused", "Sara Khan", "Try again now.", "L").subject));
t("customer follow-up to team", /new message from Sara Khan/.test(teamEmailReply("NF-ABC234", "Auth code refused", "Sara Khan", "s@e.com", "Still broken", "L").subject));
t("topic labels", topicLabel("hmrc") === "Filing with HMRC (CT600)" && topicLabel("nope") === "Something else");

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
