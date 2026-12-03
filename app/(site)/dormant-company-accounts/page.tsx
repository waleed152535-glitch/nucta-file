import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import { DORMANT as D } from "@/lib/dormant-content";
import { guide } from "@/lib/guides";
import { PRICES, gbp } from "@/lib/site";
import { chargingOn } from "@/lib/billing";
import { pageMeta, serviceGraph } from "@/lib/seo";

export const metadata = pageMeta({ title: D.metaTitle, absoluteTitle: true, description: D.description, path: D.path, modified: D.updated });

// Built once, and rebuilt when charging is switched on or off (lib/billing-actions.ts).

export default async function DormantCompanyAccounts() {
  const charging = await chargingOn();
  const next = D.related.map((s) => guide(s)).filter((g) => g !== undefined);
  return (
    <>
      <JsonLd data={serviceGraph({ title: D.title, description: D.description, path: D.path, faq: D.faq })} />
      <section className="page-top">
        <div className="wrap">
          <h1>{D.title}</h1>
          <p className="intro">{D.intro}</p>
          <div className="price-tag">
            <b>{gbp(PRICES.dormant)}</b>
            <span>{charging ? "per company per year, no VAT on top" : "per company per year after launch — free today"}</span>
          </div>
          <div className="ctas">
            <Link href="/sign-up" className="s-btn big">File dormant accounts</Link>
            <Link href="/check" className="s-btn quiet big">Check a company&apos;s deadline</Link>
          </div>
        </div>
      </section>

      <section className="s-sec tight" aria-labelledby="how-h">
        <div className="wrap">
          <h2 id="how-h">Four steps, a few minutes</h2>
          <ol className="steps">
            {D.steps.map((s, i) => (
              <li key={s.heading}><span className="n">{i + 1}</span><h3>{s.heading}</h3><p>{s.text}</p></li>
            ))}
          </ol>
        </div>
      </section>

      <section className="s-sec tight alt" aria-labelledby="rules-h">
        <div className="wrap">
          <h2 id="rules-h">The rules, briefly</h2>
          <div className="calc-cols">
            {D.rules.map((r) => (
              <div key={r.heading}>
                <h3>{r.heading}</h3>
                {r.paragraphs.map((p, i) => <p key={i}>{p}</p>)}
              </div>
            ))}
          </div>
          <p className="small">Sources: {D.sources.map((s, i) => <span key={s.url}>{i ? "; " : ""}<a href={s.url} rel="noopener">{s.label}</a></span>)}.</p>
        </div>
      </section>

      <section className="s-sec tight" aria-labelledby="faq-h">
        <div className="wrap">
          <h2 id="faq-h">Questions people ask</h2>
          <div className="faq">
            {D.faq.map((f) => (
              <details key={f.q}>
                <summary>{f.q}</summary>
                <p>{f.a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="s-sec tight alt" aria-labelledby="next-h">
        <div className="wrap">
          <h2 id="next-h">Read next</h2>
          <ul className="guide-list">
            {next.map((g) => (
              <li key={g.slug}><Link href={`/guides/${g.slug}`}><h3>{g.title}</h3><p>{g.summary}</p></Link></li>
            ))}
          </ul>
          <p style={{ marginTop: 28 }}><Link href="/pricing">See all prices</Link>, or how it works when <Link href="/accountants">you file for clients</Link>.</p>
        </div>
      </section>
    </>
  );
}
