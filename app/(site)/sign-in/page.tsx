import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { SignInForm } from "../AuthForms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string; deleted?: string; payment?: string }> }) {
  if (await currentUser()) redirect("/dashboard");
  const sp = await searchParams;
  const next = sp.next ?? "/dashboard";
  return (
    <section className="auth">
      <div className="wrap">
        <div className="auth-side">
          {sp.payment === "done" ? (
            <>
              <h2>Your account is ready</h2>
              <p>The membership is paid and your account has been made. Sign in with the email and password you chose when you signed up.</p>
            </>
          ) : sp.payment === "taken" ? (
            <>
              <h2>There&apos;s already an account with this email</h2>
              <p>An account with this email was made while the payment page was open, so no second account was made. We&apos;ll refund the payment; if you have any questions, email info@nuctafilings.co.uk.</p>
            </>
          ) : sp.deleted ? (
            <>
              <h2>Account deleted</h2>
              <p>Your account has been deleted. Thank you for using Nucta Filings.</p>
            </>
          ) : (
            <>
              <h2>Welcome back</h2>
              <p>Your companies, their deadlines and every return you&apos;ve prepared are where you left them.</p>
            </>
          )}
        </div>
        <SignInForm next={next} />
      </div>
    </section>
  );
}
