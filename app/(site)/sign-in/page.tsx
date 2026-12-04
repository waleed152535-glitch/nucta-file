import { redirect } from "next/navigation";
import { currentUser } from "@/lib/auth";
import { SignInForm } from "../AuthForms";

export const dynamic = "force-dynamic";
export const metadata = { title: "Sign in" };

export default async function SignIn({ searchParams }: { searchParams: Promise<{ next?: string; deleted?: string }> }) {
  if (await currentUser()) redirect("/dashboard");
  const sp = await searchParams;
  const next = sp.next ?? "/dashboard";
  return (
    <section className="auth">
      <div className="wrap">
        <div className="auth-side">
          {sp.deleted ? (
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
