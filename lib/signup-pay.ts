/**
 * Accountants pay for the membership before their account is made (build 70).
 * Server only. When charging is off, or no accountant plan is on, accountants
 * sign up free as before.
 */
import { chargingOn, getPlans } from "./billing";
import type { Plan } from "./membership-rules";

/** The browser that started a paid sign-up: only that browser is signed in when the payment comes back. */
export const SIGNUP_COOKIE = "nf_signup";

/** The plan an accountant buys to sign up, or null when accountants sign up free. */
export async function accountantSignupPlan(): Promise<Plan | null> {
  if (!(await chargingOn())) return null;
  const plans = (await getPlans()).filter((p) => p.on);
  return plans.find((p) => p.key === "a100") ?? plans[0] ?? null;
}
