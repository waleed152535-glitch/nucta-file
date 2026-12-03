import { submissionEnvelope } from "@/lib/return-actions";

export const dynamic = "force-dynamic";

/** One attempt's message to HMRC, as sent, with the password removed: /returns/<id>/attempts/<submission id> */
export async function GET(_req: Request, ctx: { params: Promise<{ id: string; sid: string }> }) {
  const { id, sid } = await ctx.params;
  if (!/^[0-9a-f-]{36}$/i.test(sid)) return new Response("Not found", { status: 404 });
  const r = await submissionEnvelope(id, sid);
  if (!r.ok || !r.xml) return new Response(r.error ?? "Not found", { status: 404, headers: { "Content-Type": "text/plain; charset=utf-8" } });
  return new Response(r.xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "private, no-store",
      "Content-Disposition": `attachment; filename="hmrc-submission-${sid.slice(0, 8)}.xml"`,
    },
  });
}
