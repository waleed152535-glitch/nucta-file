/**
 * Where Stripe send an accountant back after paying for the membership. The
 * payment is checked with Stripe (the webhook may have done it already), the
 * account is made once, and the browser that started the sign-up is signed in.
 * Any other browser is sent to sign in with the password chosen at sign-up.
 */
import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { syncCheckoutSession, signupForSession } from "@/lib/billing";
import { startSession, sendEmailCheck, emailReady, siteOrigin } from "@/lib/auth";
import { SIGNUP_COOKIE } from "@/lib/signup-pay";
import { siteUrl } from "@/lib/store";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET(req: Request) {
  const base = siteUrl();
  const sessionId = new URL(req.url).searchParams.get("session_id") ?? "";
  const go = (path: string) => NextResponse.redirect(new URL(path, base), 303);
  if (!/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return go("/sign-up");
  let synced;
  try { synced = await syncCheckoutSession(sessionId); } catch (e) {
    console.error("sign-up complete", String((e as Error)?.message ?? e).slice(0, 300));
    return go("/sign-up?payment=check");
  }
  const p = await signupForSession(sessionId);
  if (!p) return go("/sign-up");
  if (p.status === "taken") return go("/sign-in?payment=taken");
  if (p.status !== "done" || !p.userId) return go(synced.status === "pending" ? "/sign-up?payment=check" : "/sign-up?payment=cancelled");
  const jar = await cookies();
  if (jar.get(SIGNUP_COOKIE)?.value !== p.id) return go("/sign-in?payment=done");
  await startSession(p.userId);
  jar.delete(SIGNUP_COOKIE);
  if (!emailReady()) return go("/dashboard?welcome=member");
  const sent = await sendEmailCheck(p.userId, await siteOrigin()).catch(() => ({ ok: false }));
  return go(`/confirm-email?next=${encodeURIComponent("/dashboard?welcome=member")}${sent.ok ? "" : "&failed=1"}`);
}
