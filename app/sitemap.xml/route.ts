import { absolute } from "@/lib/site";
import { publicPages } from "@/lib/public-markdown";

/**
 * sitemap.xml: the public pages, with the date each one last changed. Written
 * by hand so it can carry a comment pointing at the Markdown map; the entries
 * themselves are ordinary sitemap protocol.
 */
export const dynamic = "force-static";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function GET() {
  const urls = publicPages().map((p) => `  <url>\n    <loc>${esc(absolute(p.path))}</loc>${p.modified ? `\n    <lastmod>${p.modified}</lastmod>` : ""}\n  </url>`);
  const body = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<!-- Nucta Filings public pages. Markdown copies of these pages are listed at ${esc(absolute("/sitemap.md"))}. -->`,
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
    "",
  ].join("\n");
  return new Response(body, { headers: { "Content-Type": "application/xml; charset=utf-8" } });
}
