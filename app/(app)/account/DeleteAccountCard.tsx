"use client";

import { useActionState, useState } from "react";
import { deleteAccountAction, type DeleteState } from "@/lib/delete-account";

const start: DeleteState = { problems: [] };

/** Deleting your account: what goes, and a password and a typed word to confirm. */
export default function DeleteAccountCard({ owner, others }: { owner: boolean; others: number }) {
  const [open, setOpen] = useState(false);
  const [state, act, pending] = useActionState(deleteAccountAction, start);
  return (
    <div className="card" id="delete">
      <div className="hd"><h3>Delete your account</h3></div>
      <div className="bd">
        {owner ? (
          <p className="note" style={{ marginTop: 0 }}>
            Deletes the whole account: every company, return, computation, approval and filing record in it{others > 0 ? `, and the sign-ins of ${others} colleague${others === 1 ? "" : "s"}` : ""}. It can&apos;t be undone.
            Returns already filed stay with HMRC and Companies House. Card payment records are kept for our accounts, as the law requires.
          </p>
        ) : (
          <p className="note" style={{ marginTop: 0 }}>Deletes your sign-in. The firm&apos;s companies and returns stay with the firm, and your colleagues keep working on them.</p>
        )}
        {!open ? (
          <button type="button" className="btn ghost danger" onClick={() => setOpen(true)}>Delete my account</button>
        ) : (
          <form action={act}>
            <div className="field"><label>Your password</label><input name="password" type="password" autoComplete="current-password" required /></div>
            <div className="field"><label>Type DELETE to confirm</label><input name="confirm" autoComplete="off" autoCapitalize="characters" required /></div>
            {state.problems.length > 0 && <div className="banner bad"><span>✕</span><span>{state.problems.join(" ")}</span></div>}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <button className="btn danger" type="submit" disabled={pending}>{pending ? "Deleting…" : "Delete permanently"}</button>
              <button className="btn ghost" type="button" onClick={() => setOpen(false)}>Keep my account</button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
