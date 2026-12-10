import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { SignUpForm } from "../AuthForms";
import { accountantSignupPlan } from "@/lib/signup-pay";
import { fromIosApp } from "@/lib/in-app";

export const dynamic = "force-dynamic";
export const metadata = { title: "Create your account" };

export default async function SignUp({ searchParams }: { searchParams: Promise<{ company?: string; as?: string; payment?: string }> }) {
  const sp = await searchParams;
  const raw = String(sp.company ?? "").toUpperCase();
  const company = /^[A-Z0-9]{8}$/.test(raw) ? raw : undefined;
  if (await currentUser()) redirect(company ? `/companies?add=1&number=${company}` : "/dashboard");
  const inApp = await fromIosApp();
  const plan = inApp ? null : await accountantSignupPlan();
  const notice = sp.payment === "cancelled" ? "The payment wasn't made, so no account was created. You can try again below."
    : sp.payment === "check" ? "We're still waiting for the payment to be confirmed. If it went through, you'll get an email shortly; otherwise try again below." : undefined;
  return (
    <section className="auth">
      <div className="wrap">
        <div className="auth-side">
          <h2>Prepare your first return today</h2>
          <ul className="ticks">
            <li>{company ? <>Company {company} opens, ready to add, as soon as your account is made.</> : "Add a company from Companies House in a few seconds."}</li>
            <li>Enter the year&apos;s figures; the tax works itself out.</li>
            <li>Download the accounts, computation and CT600, and an approval pack for the director.</li>
            <li>File the CT600 with HMRC from the same screen. Filing accounts with Companies House is coming soon.</li>
            <li>Companies: £18 a year per company (£8 dormant), paid only when you file.</li>
            {plan && <li>Accountants: £{plan.price} a year for {plan.returns} company-years, paid when you create the account.</li>}
          </ul>
        </div>
        <SignUpForm company={company} accountantPrice={plan?.price} accountantReturns={plan?.returns} inApp={inApp} defaultKind={company || sp.as === "company" ? "company" : "practice"} notice={notice} />
      </div>
    </section>
  );
}
