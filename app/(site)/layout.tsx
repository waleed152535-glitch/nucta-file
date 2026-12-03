import "./site.css";
import Link from "next/link";
import SiteHeader from "./SiteHeader";
import Mark from "@/components/Mark";
import { SITE } from "@/lib/site";

/** The public website: everything a visitor sees before signing in. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="site">
      <SiteHeader />
      <main id="main">{children}</main>
      <footer className="s-foot">
        <div className="wrap">
          <div>
            <div className="f-brand"><Mark size={26} />{SITE.product}</div>
            <p style={{ margin: 0, maxWidth: "34ch" }}>Company Tax Returns and accounts for small UK companies, and the accountants who look after them.</p>
          </div>
          <div>
            <h4>Product</h4>
            <ul>
              <li><Link href="/features">Features</Link></li>
              <li><Link href="/dormant-company-accounts">Dormant company accounts</Link></li>
              <li><Link href="/check">Deadline checker</Link></li>
              <li><Link href="/corporation-tax-calculator">Corporation Tax calculator</Link></li>
              <li><Link href="/accountants">For accountants</Link></li>
              <li><Link href="/pricing">Pricing</Link></li>
              <li><Link href="/sign-in">Sign in</Link></li>
            </ul>
          </div>
          <div>
            <h4>Guides</h4>
            <ul>
              <li><Link href="/guides/file-ct600-yourself">File a CT600 yourself</Link></li>
              <li><Link href="/guides/ct600-software-prices-compared">CT600 software prices compared</Link></li>
              <li><Link href="/guides/corporation-tax-deadlines-penalties">Deadlines and penalties</Link></li>
              <li><Link href="/guides/micro-entity-or-small-company-accounts">Micro or small accounts</Link></li>
              <li><Link href="/guides/hmrc-online-filing-closed">HMRC&apos;s free service has closed</Link></li>
              <li><Link href="/guides">All guides</Link></li>
            </ul>
          </div>
          <div>
            <h4>Company</h4>
            <ul>
              <li><Link href="/about">About</Link></li>
              <li><Link href="/contact">Contact</Link></li>
              <li><Link href="/terms">Terms</Link></li>
              <li><Link href="/privacy">Privacy</Link></li>
            </ul>
          </div>
          <p className="legal">
            {SITE.product} is made by {SITE.company}{SITE.companyNumber ? `, a company registered in England and Wales, number ${SITE.companyNumber}` : ""}{SITE.registeredOffice ? `. Registered office: ${SITE.registeredOffice}` : ""}.
            {" "}It is registered with HMRC as a software developer (vendor {SITE.vendorId}) and files Company Tax Returns directly with HMRC.
          </p>
        </div>
      </footer>
    </div>
  );
}
