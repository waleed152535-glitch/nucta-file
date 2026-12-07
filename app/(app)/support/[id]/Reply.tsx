"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { replyToTicket, type ReplyState } from "@/lib/support-actions";

const start: ReplyState = { problems: [] };

/** Adding to a ticket; Nucta Filings' staff can also close it. */
export default function Reply({ id, closed, asTeam }: { id: string; closed: boolean; asTeam: boolean }) {
  const [state, act, pending] = useActionState(replyToTicket, start);
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.sent) { form.current?.reset(); router.refresh(); } }, [state, router]);
  return (
    <form action={act} ref={form} className="card">
      <div className="hd"><h3>{asTeam ? "Reply to the customer" : closed ? "Reopen this ticket" : "Add to this ticket"}</h3>
        <span className="note">{asTeam ? "They're emailed the reply." : "We're emailed straight away."}</span></div>
      <div className="bd">
        <input type="hidden" name="id" value={id} />
        <div className="field">
          <label htmlFor="r-body" className="sr-only">Message</label>
          <textarea id="r-body" name="body" rows={5} maxLength={8000} placeholder={asTeam ? "Your answer…" : "Anything to add, or an answer to our question…"} />
        </div>
        {state.problems.length > 0 && <div className="banner bad"><span>✕</span><span>{state.problems.join(" ")}</span></div>}
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
          <button className="btn" type="submit" disabled={pending}>{pending ? "Sending…" : asTeam ? "Send reply" : "Send"}</button>
          {asTeam && !closed && <button className="btn ghost" type="submit" name="close" value="1" disabled={pending}>Send and close</button>}
          {!asTeam && !closed && <button className="btn ghost" type="submit" name="close" value="1" disabled={pending}>It&apos;s sorted: close the ticket</button>}
        </div>
      </div>
    </form>
  );
}
