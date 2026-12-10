"use client";
/**
 * The pricing page's four audiences, one tab each: companies filing their
 * own, accountants, developers and white label. The tab follows the address
 * (#accountants), so a link can open the right one.
 */
import Link from "next/link";
import { useEffect, useState } from "react";

export interface PricingView {
  charging: boolean;
  dormant: number;
  trading: number;
  plans: { key: string; name: string; returns: number; price: number }[];
  api: { price: number; filings: number };
  email: string;
}

const TABS = [
  { id: "companies", label: "Self-filers" },
  { id: "accountants", label: "Accountants" },
  { id: "developers", label: "Developers" },
  { id: "white-label", label: "White label" },
] as const;
type TabId = (typeof TABS)[number]["id"];

const pounds = (n: number) => `£${n.toLocaleString("en-GB", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;

function Tick() {
  return <svg viewBox="0 0 16 16" aria-hidden="true" className="tick"><path d="M3.5 8.4l2.9 2.9 6.1-6.6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>;
}

function Card({ name, who, price, per, items, cta, href, featured, soon, badge }: {
  name: string; who: string; price: string; per: string; items: string[]; cta: string; href: string; featured?: boolean; soon?: boolean; badge?: string;
}) {
  return (
    <div className={`p-card${featured ? " featured" : ""}`}>
      <div className="p-top">
        <h3>{name}</h3>
        {soon && <span className="p-soon">Coming soon</span>}
        {badge && !soon && <span className="p-soon pick">{badge}</span>}
      </div>
      <p className="p-who">{who}</p>
      <div className="p-price"><b>{price}</b><span>{per}</span></div>
      <ul>{items.map((i) => <li key={i}><Tick />{i}</li>)}</ul>
      {href.startsWith("mailto:")
        ? <a href={href} className={`s-btn${featured ? "" : " quiet"}`}>{cta}</a>
        : <Link href={href} className={`s-btn${featured ? "" : " quiet"}`}>{cta}</Link>}
    </div>
  );
}

export default function PricingTabs({ v }: { v: PricingView }) {
  const [tab, setTab] = useState<TabId>("companies");
  useEffect(() => {
    const pick = () => {
      const h = window.location.hash.slice(1);
      if (TABS.some((t) => t.id === h)) setTab(h as TabId);
    };
    pick();
    window.addEventListener("hashchange", pick);
    return () => window.removeEventListener("hashchange", pick);
  }, []);
  const choose = (id: TabId) => {
    setTab(id);
    try { history.replaceState(null, "", `#${id}`); } catch { /* the address isn't essential */ }
  };
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = TABS[(i + step + TABS.length) % TABS.length].id;
    choose(next);
    document.getElementById(`tab-${next}`)?.focus();
  };
  const later = v.charging ? "" : "After launch: ";
  const filing = [
    "Accounts and tax computation in iXBRL",
    "CT600 filed directly with HMRC",
    "Accounts filed with Companies House",
    "Director approval online, with a PDF pack",
    "HMRC's receipt kept with the return",
    "Amending the CT600 later included",
  ];

  return (
    <div className="p-tabs">
      <div className="p-tablist" role="tablist" aria-label="Who the prices are for">
        {TABS.map((t, i) => (
          <button key={t.id} id={`tab-${t.id}`} type="button" role="tab" aria-selected={tab === t.id} aria-controls={`panel-${t.id}`}
            tabIndex={tab === t.id ? 0 : -1} onClick={() => choose(t.id)} onKeyDown={(e) => onKey(e, i)}>{t.label}</button>
        ))}
      </div>

      {tab === "companies" && (
        <div className="p-panel" role="tabpanel" id="panel-companies" aria-labelledby="tab-companies">
          <p className="p-lead">For a director filing their own company&apos;s Corporation Tax return and accounts. One fee for the company&apos;s year covers both.</p>
          <div className="p-grid two">
            <Card name="Dormant company" who="A company that didn't trade in the year" price={pounds(v.dormant)} per={`${later}per company per year`}
              items={["Dormant accounts for Companies House", "Nil CT600 to HMRC, if HMRC asked for one", "Ready in a few minutes", "Bulk filing for several dormant companies"]}
              cta="File a dormant company" href="/sign-up?as=company" />
            <Card name="Trading company" who="Micro-entity or small company accounts" price={pounds(v.trading)} per={`${later}per company per year`}
              items={filing} cta="Get started" href="/sign-up?as=company" featured />
          </div>
        </div>
      )}

      {tab === "accountants" && (
        <div className="p-panel" role="tabpanel" id="panel-accountants" aria-labelledby="tab-accountants">
          <p className="p-lead">For accountants and formation agents filing for clients, as their agent. Pay as you go at the same price as everyone, or take a year&apos;s membership.</p>
          <div className={`p-grid ${v.plans.length ? "two" : "one"}`}>
            {v.plans.map((p, n) => (
              <Card key={p.key} name={p.name} who={`Up to ${p.returns.toLocaleString("en-GB")} company-years over twelve months`} price={pounds(p.price)} per={`${later}a year · ${pounds(Math.round((p.price / p.returns) * 100) / 100)} a company`}
                items={[`Up to ${p.returns.toLocaleString("en-GB")} CT600 and Companies House filings`, "Every client on one dashboard, soonest deadline first", "File as the client's agent", "Online approval by each director", "Resending and amendments use nothing more"]}
                cta="Create an accountant account" href="/sign-up" featured={n === 0} badge={n === 0 ? "Best value" : undefined} />
            ))}
            <Card name="Pay as you go" who="No commitment, pay per client" price={pounds(v.trading)} per={`${later}per company per year · ${pounds(v.dormant)} dormant`}
              items={["Everything in the membership", "Pay by card when a client's return is filed", "Switch to a membership at any time"]}
              cta="Create an accountant account" href="/sign-up" />
          </div>
        </div>
      )}

      {tab === "developers" && (
        <div className="p-panel" role="tabpanel" id="panel-developers" aria-labelledby="tab-developers">
          <p className="p-lead">For software that wants to file CT600s and accounts through Nucta Filings&apos; engine. The API is being built now; tell us what you need and you&apos;ll hear first.</p>
          <div className="p-grid one">
            <Card name="API package" who="For developers and platforms" price={pounds(v.api.price)} per={`a year · ${v.api.filings} filings`}
              items={[`${v.api.filings} CT600 and Companies House filings a year`, "Computation, iXBRL and HMRC submission in one call", "HMRC's receipt and errors returned in plain words", "Test service included"]}
              cta="Register interest" href={`mailto:${v.email}?subject=${encodeURIComponent("API package")}`} soon featured />
          </div>
        </div>
      )}

      {tab === "white-label" && (
        <div className="p-panel" role="tabpanel" id="panel-white-label" aria-labelledby="tab-white-label">
          <p className="p-lead">Your own filing portal, under your brand, run on Nucta Filings. For firms and formation agents that want their clients to file with them.</p>
          <div className="p-grid one">
            <Card name="White-label portal" who="Your brand, our filing engine" price="Let's talk" per="priced to your volume"
              items={["Your name, logo and colours", "Your own address for the portal", "Clients file under your practice", "Set-up and support from our team"]}
              cta="Contact us" href={`mailto:${v.email}?subject=${encodeURIComponent("White-label portal")}`} soon />
          </div>
        </div>
      )}
    </div>
  );
}
