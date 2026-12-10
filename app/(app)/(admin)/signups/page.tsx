import { recentSignups } from "@/lib/billing";

export const dynamic = "force-dynamic";
export const metadata = { title: "New sign-ups" };

const when = (d: Date | string | null) => (d ? new Date(d).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Europe/London" }) : "—");
const WAIT: Record<string, { word: string; tone: string }> = {
  pending: { word: "On the payment page", tone: "warn" },
  creating: { word: "Being made", tone: "warn" },
  expired: { word: "Didn't pay", tone: "draft" },
  taken: { word: "Paid, email already used: refund", tone: "bad" },
};

/** Everyone who has signed up, newest first, and accountants who started paying but haven't finished. */
export default async function SignupsPage() {
  const v = await recentSignups();
  return (
    <>
      <div className="topbar">
        <div>
          <h2>New sign-ups</h2>
          <div className="sub">Who has made an account, whether they confirmed their email, and accountants who started paying.</div>
        </div>
      </div>
      <div className="content">
        <div className="card">
          <div className="hd"><h3>Accountants who started paying</h3><span className="note">No account is made until the payment goes through</span></div>
          {v.waiting.length === 0 ? <p className="note" style={{ padding: "4px 0" }}>None waiting.</p> : (
            <div className="tscroll">
              <table className="paytable">
                <thead><tr><th>Started (UK)</th><th>Name</th><th>Firm</th><th>Email</th><th>Where they got to</th></tr></thead>
                <tbody>
                  {v.waiting.map((w) => (
                    <tr key={w.id}>
                      <td>{when(w.createdAt)}</td><td>{w.name}</td><td>{w.firm}</td><td><a href={`mailto:${w.email}`}>{w.email}</a></td>
                      <td><span className={`pill ${WAIT[w.status]?.tone ?? "draft"}`}>{WAIT[w.status]?.word ?? w.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
        <div className="card">
          <div className="hd"><h3>Accounts</h3><span className="note">The latest {v.users.length}</span></div>
          <div className="tscroll">
            <table className="paytable">
              <thead><tr><th>Signed up (UK)</th><th>Name</th><th>Firm or company</th><th>Email</th><th>Type</th><th>Email confirmed</th><th>Last signed in</th></tr></thead>
              <tbody>
                {v.users.map((u) => (
                  <tr key={u.id}>
                    <td>{when(u.createdAt)}</td><td>{u.name}</td><td>{u.firm}</td><td><a href={`mailto:${u.email}`}>{u.email}</a></td>
                    <td>{u.kind === "company" ? "Company" : u.member ? "Accountant, member" : "Accountant"}</td>
                    <td><span className={`pill ${u.verified ? "ok" : "warn"}`}>{u.verified ? "Yes" : "Not yet"}</span></td>
                    <td>{when(u.lastLoginAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
