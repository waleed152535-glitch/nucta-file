import { absolute } from "@/lib/site";

/**
 * robots.txt. Everyone may read the public site, AI assistants included; the
 * software's own pages are private (they also say noindex) and /md/ is only
 * the internal address of the Markdown copies, which are read at /…/x.md.
 * Written by hand rather than with Next's robots helper so it can carry a
 * comment pointing readers at the Markdown map.
 */
export const dynamic = "force-static";

// Each private page is blocked as itself ($) and with everything under it (/), never as a bare
// prefix: "Disallow: /account" would also block /accountants.
const PRIVATE = ["/dashboard", "/companies", "/returns", "/account", "/gateway", "/live-filing", "/payments", "/companies-house", "/log", "/settings", "/status", "/deadlines", "/dormant", "/help", "/support", "/signups", "/verify-email", "/confirm-email", "/approve", "/join"];
const PRIVATE_FILES = ["/calendar.ics"];
const PRIVATE_TREES = ["/api/", "/md/"];

export function GET() {
  const body = [
    "# Nucta Filings: CT600 and accounts software for small UK companies.",
    `# Plain Markdown copies of the public pages are listed at ${absolute("/sitemap.md")}, and a guide for AI assistants is at ${absolute("/llms.txt")}.`,
    "User-Agent: *",
    "Allow: /",
    ...PRIVATE.flatMap((p) => [`Disallow: ${p}$`, `Disallow: ${p}/`]),
    ...PRIVATE_FILES.map((p) => `Disallow: ${p}`),
    ...PRIVATE_TREES.map((p) => `Disallow: ${p}`),
    "",
    `Sitemap: ${absolute("/sitemap.xml")}`,
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
