/**
 * robots.txt must never block a public page. Google matches each rule as a
 * prefix ("Disallow: /account" also blocks /accountants), with $ anchoring the
 * end, so every page in the sitemap is checked against the rules here.
 *
 * Run: npx tsx tests/robots.test.ts
 */
import { GET } from "../app/robots.txt/route";
import { publicPages } from "../lib/public-markdown";

let passed = 0, failed = 0;
const t = (name: string, ok: boolean, got?: unknown) => { if (ok) passed++; else { failed++; console.log("FAIL", name, got === undefined ? "" : JSON.stringify(got)); } };

const matches = (rule: string, path: string) => {
  const anchored = rule.endsWith("$");
  const body = anchored ? rule.slice(0, -1) : rule;
  const re = new RegExp("^" + body.split("*").map((s) => s.replace(/[.+?^${}()|[\]\\]/g, "\\$&")).join(".*") + (anchored ? "$" : ""));
  return re.test(path);
};

(async () => {
  const text = await GET().text();
  const rules = text.split("\n").filter((l) => l.startsWith("Disallow: ")).map((l) => l.slice(10).trim());
  const blocked = (p: string) => rules.some((r) => matches(r, p));
  for (const page of publicPages()) t(`public page allowed: ${page.path}`, !blocked(page.path), rules.filter((r) => matches(r, page.path)));
  for (const p of ["/accountants", "/dormant-company-accounts", "/help-centre-example", "/pricing", "/guides/file-ct600-yourself"]) t(`allowed: ${p}`, !blocked(p));
  for (const p of ["/account", "/account/team", "/dashboard", "/companies/abc", "/returns/x/documents/a.pdf", "/dormant", "/help", "/api/hmrc/callback", "/md/index", "/calendar.ics"]) t(`blocked: ${p}`, blocked(p));
  t("sitemap line present", /^Sitemap: https?:\/\/.+\/sitemap\.xml$/m.test(text));
  console.log(`${passed} passed, ${failed} failed`);
  if (failed) process.exit(1);
})();
