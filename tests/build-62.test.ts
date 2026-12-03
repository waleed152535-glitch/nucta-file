/**
 * Build 62: Gateway user IDs typed with spaces, and one price list for everyone.
 *
 * Run: npx tsx tests/build-62.test.ts
 */
import { gatewayUserId } from "../lib/gateway-id";
import { feeAmount } from "../lib/billing-rules";
import { DEFAULT_PLANS } from "../lib/membership-rules";

let passed = 0, failed = 0;
const t = (name: string, ok: boolean, got?: unknown) => { if (ok) passed++; else { failed++; console.log("FAIL", name, got === undefined ? "" : JSON.stringify(got)); } };

t("spaces in pairs", gatewayUserId("12 34 56 78 90 12") === "123456789012");
t("no spaces unchanged", gatewayUserId("123456789012") === "123456789012");
t("tabs, non-breaking and edge spaces", gatewayUserId(" 12 34\t5678 9012 ") === "123456789012");
t("trading £18 for everyone", feeAmount("company", false) === 18 && feeAmount("practice", false) === 18);
t("dormant £8 for everyone", feeAmount("company", true) === 8 && feeAmount("practice", true) === 8);
t("one membership: £200 for 100", DEFAULT_PLANS.length === 1 && DEFAULT_PLANS[0].price === 200 && DEFAULT_PLANS[0].returns === 100, DEFAULT_PLANS);

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
