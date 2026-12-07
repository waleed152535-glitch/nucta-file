import Link from "next/link";
import { notFound } from "next/navigation";
import { getTicket } from "@/lib/support-actions";
import { STATUS_WORDS, topicLabel } from "@/lib/support-rules";
import Reply from "./Reply";

export const metadata = { title: "Support ticket" };

const at = (iso: string) => new Date(iso).toLocaleString("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });

/** One ticket: what was asked, every reply, and the box to add to it. */
export default async function TicketPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const t = await getTicket(id);
  if (!t) notFound();
  return (
    <>
      <div className="topbar"><div className="hello"><div>
        <h2>{t.subject}</h2>
        <p className="sum">
          {t.ref} · {topicLabel(t.topic)} · <span className={`pill ${t.status === "answered" ? "ok" : t.status === "open" ? "warn" : ""}`}>{STATUS_WORDS[t.status] ?? t.status}</span>
          {" · "}<Link href="/support">All tickets</Link>
        </p>
      </div></div></div>
      <div className="content support-page">
        {t.asTeam && (
          <div className="card">
            <div className="hd"><h3>Customer</h3></div>
            <div className="bd ticket-facts">
              <div><span className="note">Name</span>{t.userName}</div>
              <div><span className="note">Email</span><a href={`mailto:${t.userEmail}`}>{t.userEmail}</a></div>
              <div><span className="note">Account</span>{t.accountName ?? "—"}</div>
              {t.company && <div><span className="note">Company</span>{t.company}</div>}
              {t.returnLabel && <div><span className="note">Return</span>{t.returnLabel}</div>}
              {t.page && <div><span className="note">They were on</span>{t.page}</div>}
            </div>
          </div>
        )}
        {!t.asTeam && (t.company || t.returnLabel) && (
          <p className="note">
            About {t.company}{t.returnLabel ? `, return ${t.returnLabel}` : ""}.{" "}
            {t.returnId ? <Link href={`/returns/${t.returnId}`}>Open the return</Link> : t.companyId ? <Link href={`/companies/${t.companyId}`}>Open the company</Link> : null}
          </p>
        )}
        <ol className="thread">
          {t.messages.map((m) => (
            <li key={m.id} className={m.fromTeam ? "team" : "customer"}>
              <div className="who"><b>{m.authorName}</b><span className="note">{at(m.createdAt)}</span></div>
              <div className="msg">{m.body}</div>
            </li>
          ))}
        </ol>
        <Reply id={t.id} closed={t.status === "closed"} asTeam={t.asTeam} />
      </div>
    </>
  );
}
