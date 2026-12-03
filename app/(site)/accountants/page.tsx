import { pageMeta } from "@/lib/seo";
import Link from "next/link";
import DashPreview from "../_parts/DashPreview";
import { PRICES, gbp } from "@/lib/site";
import { chargingOn, getPlans } from "@/lib/billing";

export const metadata = pageMeta({ title: "CT600 software for accountants", path: "/accountants", description: "For accountancy practices and formation agents: every client's deadlines in one place, approval packs for directors, and Company Tax Returns filed with HMRC as agent." });

export default async function Accountants() {
  const [charging, all] = await Promise.all([chargingOn(), getPlans()]);
  const plans = all.filter((p) => p.on);
  const from = plans.length ? plans.reduce((a, b) => (a.price <= b.price ? a : b)) : null;
  const yearly = from ? `, or an accountant membership: £${from.price.toLocaleString("en-GB")} a year for up to ${from.returns} companies` : "";
  return (
    <>
      <section className="page-top">
        <div className="wrap practice">
          <div>
            <h1>Every client&apos;s return, in one list</h1>
            <p className="intro">For accountancy practices and company formation agents looking after small companies, including directors who live outside the UK.</p>
            <div className="ctas"><Link href="/sign-up" className="s-btn big">Create an accountant account</Link><Link href="/pricing" className="s-btn quiet big">Pricing</Link></div>
          </div>
          <DashPreview />
        </div>
      </section>
      <section className="s-sec tight">
        <div className="wrap split">
          <div>
            <h2>What you get</h2>
            <p className="intro">The work of a year end, without the spreadsheet of deadlines beside it.</p>
          </div>
          <ul className="ticks">
            <li><b>A dashboard of deadlines.</b> Returns, Corporation Tax payments and Companies House accounts for every client, overdue first, with Companies House&apos;s own dates once a company is looked up.</li>
            <li><b>Approval online or on paper.</b> Send the director a link to read the approval pack and approve from their phone, with the time and their name recorded; or download the PDF to sign.</li>
            <li><b>Import from the books.</b> Upload the trial balance from Xero, QuickBooks, FreeAgent or Sage instead of typing the figures in.</li>
            <li><b>Your team, your client list.</b> Invite colleagues, bring every client across from Companies House in one go, and keep notes and to-dos on each company.</li>
            <li><b>Last year carried forward.</b> Pools, losses, reserves, loan balances and comparatives come across when you start the next return.</li>
            <li><b>File as agent.</b> Use your HMRC agent sign-in for clients who have authorised you for Corporation Tax. The sign-in is never stored.</li>
            <li><b>Your clients stay yours.</b> An accountant account sees only its own companies; nobody else can.</li>
          </ul>
        </div>
      </section>
      <section className="s-sec alt">
        <div className="wrap">
          <h2>How a year end goes</h2>
          <ol className="steps">
            <li><span className="n">1</span><h3>Start from the dashboard</h3><p>The client&apos;s return appears as not started the day its year ends. One click opens it with the dates filled in.</p></li>
            <li><span className="n">2</span><h3>Enter the figures</h3><p>From the client&apos;s bookkeeping. The tax so far updates as you type.</p></li>
            <li><span className="n">3</span><h3>Send for approval</h3><p>Send the director a link to approve online, or the approval pack as a PDF.</p></li>
            <li><span className="n">4</span><h3>File</h3><p>Once it&apos;s signed, file the return. HMRC&apos;s receipt is kept with it.</p></li>
          </ol>
          <p className="small" style={{ marginTop: 32 }}>
            {charging
              ? <>Accountants pay the same as everyone: {gbp(PRICES.trading)} per company per year, CT600 and accounts together ({gbp(PRICES.dormant)} for a dormant company){yearly}. </>
              : <>Free while we launch. Later, accountants will pay the same as everyone: {gbp(PRICES.trading)} per company per year, CT600 and accounts together ({gbp(PRICES.dormant)} for a dormant company){yearly} — and we&apos;ll tell you before any charge starts. </>}
            <Link href="/pricing">Pricing</Link>
          </p>
        </div>
      </section>
    </>
  );
}
