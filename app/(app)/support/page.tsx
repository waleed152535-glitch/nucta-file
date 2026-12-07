import Link from "next/link";
import { currentUser } from "@/lib/auth";
import { listTickets, ticketChoices } from "@/lib/support-actions";
import { STATUS_WORDS, TOPICS, topicLabel } from "@/lib/support-rules";
import NewTicket from "./NewTicket";

export const metadata = { title: "Support" };

const when = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const tone = (s: string) => (s === "answered" ? "ok" : s === "open" ? "warn" : "");

/**
 * Support: open a ticket about a problem in the software, and follow the
 * tickets already open. Nucta Filings' staff see every account's tickets here
 * (with ?show=all for closed ones too).
 */
export default async function SupportPage({ searchParams }: { searchParams: Promise<{ show?: string; topic?: string; company?: string; ret?: string; from?: string }> }) {
  const sp = await searchParams;
  const u = await currentUser();
  const staff = Boolean(u?.admin);
  const [mine, choices, desk] = await Promise.all([
    listTickets("mine"),
    ticketChoices(),
    staff ? listTickets(sp.show === "all" ? "all" : "open") : Promise.resolve([]),
  ]);
  const others = desk.filter((t) => !mine.some((m) => m.id === t.id));
  return (
    <>
      <div className="topbar"><div className="hello"><div>
        <h2>Support</h2>
        <p className="sum">A problem with a filing, the figures or your account? Tell us here and we&apos;ll reply by email, usually within one working day. <Link href="/help">How Nucta Filings works</Link></p>
      </div></div></div>
      <div className="content support-page">
        {staff && (
          <div className="card">
            <div className="hd"><h3>Support desk</h3>
              <span className="note">{sp.show === "all" ? <Link href="/support">Show open tickets only</Link> : <Link href="/support?show=all">Show closed tickets too</Link>}</span>
            </div>
            <div className="bd">
              {others.length === 0 ? <p className="note" style={{ margin: 0 }}>No {sp.show === "all" ? "" : "open "}tickets from customers.</p> : (
                <div className="tscroll"><table className="tickets">
                  <thead><tr><th>Ticket</th><th>Customer</th><th>About</th><th>Status</th><th>Updated</th></tr></thead>
                  <tbody>{others.map((t) => (
                    <tr key={t.id}>
                      <td><Link href={`/support/${t.id}`}><b>{t.subject}</b></Link><br /><span className="note">{t.ref}</span></td>
                      <td>{t.userName}<br /><span className="note">{t.accountName ?? t.userEmail}</span></td>
                      <td>{topicLabel(t.topic)}{t.company ? <><br /><span className="note">{t.company}</span></> : null}</td>
                      <td><span className={`pill ${tone(t.status)}`}>{t.status === "open" ? "Needs a reply" : STATUS_WORDS[t.status] ?? t.status}</span></td>
                      <td>{when(t.updatedAt)}</td>
                    </tr>
                  ))}</tbody>
                </table></div>
              )}
            </div>
          </div>
        )}

        <NewTicket topics={TOPICS.map((t) => ({ key: t.key, label: t.label }))} companies={choices.companies}
          start={{ topic: sp.topic, companyId: sp.company, returnId: sp.ret, page: sp.from }} />

        <div className="card">
          <div className="hd"><h3>Your tickets</h3></div>
          <div className="bd">
            {mine.length === 0 ? <p className="note" style={{ margin: 0 }}>You haven&apos;t opened any tickets.</p> : (
              <ul className="ticket-list">
                {mine.map((t) => (
                  <li key={t.id}>
                    <Link href={`/support/${t.id}`}>
                      <span className="t-sub">{t.subject}</span>
                      <span className="note">{t.ref} · {topicLabel(t.topic)}{t.company ? ` · ${t.company}` : ""} · updated {when(t.updatedAt)}</span>
                    </Link>
                    <span className={`pill ${tone(t.status)}`}>{STATUS_WORDS[t.status] ?? t.status}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
