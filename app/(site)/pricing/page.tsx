import { pageMeta } from "@/lib/seo";
import { PRICES, SITE } from "@/lib/site";
import { chargingOn, getPlans } from "@/lib/billing";
import PricingTabs from "./PricingTabs";

export const metadata = pageMeta({ title: "Pricing", path: "/pricing", description: "Nucta Filings pricing: £8 a year for a dormant company and £18 a year for a trading company, covering the CT600 to HMRC and the accounts to Companies House. Accountant membership £200 a year for up to 100 companies." });

// Built once, and rebuilt when charging is switched on or off or the plans change (lib/billing-actions.ts).

export default async function Pricing() {
  const [charging, all] = await Promise.all([chargingOn(), getPlans()]);
  const plans = all.filter((p) => p.on).map(({ key, name, returns, price }) => ({ key, name, returns, price }));
  return (
    <section className="page-top pricing-page">
      <div className="wrap">
        <h1>Simple pricing, one fee a year</h1>
        <p className="intro">
          One fee per company per year covers the CT600 to HMRC and the accounts to Companies House. No subscription for companies, no VAT on top, and amendments included.
        </p>
        {!charging && (
          <p className="launch-note"><b>Free while we launch.</b> Filing costs nothing today. The prices below start later, and we&apos;ll tell you before anything is charged.</p>
        )}
        <PricingTabs v={{ charging, dormant: PRICES.dormant, trading: PRICES.trading, plans, api: PRICES.api, email: SITE.email }} />

        <div className="p-compare">
          <h2>What every filing includes</h2>
          <ul>
            <li><b>Accounts in iXBRL</b>Micro-entity, small or dormant, built from your figures.</li>
            <li><b>Tax computation</b>Capital allowances, losses and marginal relief worked out for you.</li>
            <li><b>CT600 to HMRC</b>Filed directly, with HMRC&apos;s receipt kept.</li>
            <li><b>Accounts to Companies House</b>Filed from the same figures, in the same fee.</li>
            <li><b>Director approval</b>An online link or a PDF pack to sign.</li>
            <li><b>Amendments</b>Amending an accepted CT600 costs nothing more.</li>
          </ul>
        </div>

        <p className="small fine">One fee covers a company&apos;s year: the CT600 to HMRC and the accounts to Companies House, whichever is filed first. Accounts longer than 12 months make two CT600s and are charged as one. No VAT is charged. Fees are paid before filing and aren&apos;t refundable. The API and white-label portal aren&apos;t on sale yet.</p>
      </div>
    </section>
  );
}
