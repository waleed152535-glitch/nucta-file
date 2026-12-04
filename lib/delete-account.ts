"use server";

/**
 * Deleting your account, from the Account page (and the iPhone app, which
 * Apple requires to offer it). Your password and the word DELETE confirm it.
 *
 *  - A member's deletion removes only them: their sign-in, sessions and email
 *    checks. The firm's companies stay with the firm.
 *  - The owner's deletion removes the whole account: every company, return,
 *    computation, approval, note, task, filing record, VAT connection,
 *    membership and colleague. Nothing can be brought back.
 *  - Card payment records are kept, because Nucta Formations Ltd must keep its
 *    own accounting records for six years. They hold no figures or documents
 *    from your returns.
 *
 * Returns already filed stay filed: HMRC and Companies House keep their own
 * copies, and deleting the account doesn't withdraw anything.
 */
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE, SIGNED_IN_HINT, verifyPassword } from "./auth";
import { SIGNED_OUT, signedIn, store } from "./store";

export interface DeleteState { problems: string[] }

export async function deleteAccountAction(_prev: DeleteState, form: FormData): Promise<DeleteState> {
  const u = await signedIn();
  if (!u) return { problems: [SIGNED_OUT] };
  const password = String(form.get("password") ?? "");
  const word = String(form.get("confirm") ?? "").trim();
  if (word.toUpperCase() !== "DELETE") return { problems: ["Type DELETE in capitals to confirm."] };
  const s = await store();
  const [me] = await s.db.select().from(s.users).where(s.eq(s.users.id, u.id));
  if (!me || !(await verifyPassword(password, me.passwordHash))) return { problems: ["That password isn't right."] };

  if (me.role !== "owner") {
    await s.db.delete(s.users).where(s.eq(s.users.id, me.id)); // sessions, email checks and resets go with it
  } else {
    const accountId = me.accountId;
    await s.db.transaction(async (tx) => {
      const companies = await tx.select({ id: s.companies.id }).from(s.companies).where(s.eq(s.companies.accountId, accountId));
      const companyIds = companies.map((c) => c.id);
      const returnIds = companyIds.length
        ? (await tx.select({ id: s.returns.id }).from(s.returns).where(s.inArray(s.returns.companyId, companyIds))).map((r) => r.id)
        : [];
      if (returnIds.length) {
        await tx.delete(s.submissions).where(s.inArray(s.submissions.returnId, returnIds)); // their steps cascade
        await tx.delete(s.membershipUses).where(s.inArray(s.membershipUses.returnId, returnIds));
      }
      await tx.delete(s.chFilings).where(s.eq(s.chFilings.accountId, accountId));
      await tx.delete(s.vatReturns).where(s.eq(s.vatReturns.accountId, accountId));
      await tx.delete(s.vatConnections).where(s.eq(s.vatConnections.accountId, accountId));
      await tx.delete(s.oauthStates).where(s.eq(s.oauthStates.accountId, accountId));
      await tx.delete(s.tasks).where(s.eq(s.tasks.accountId, accountId));
      await tx.delete(s.notes).where(s.eq(s.notes.accountId, accountId));
      await tx.delete(s.approvals).where(s.eq(s.approvals.accountId, accountId));
      await tx.delete(s.memberships).where(s.eq(s.memberships.accountId, accountId));
      // Companies take their returns, workings, approvals, notes and tasks with them.
      if (companyIds.length) await tx.delete(s.companies).where(s.inArray(s.companies.id, companyIds));
      // The account takes its users (and their sessions) and invitations with it.
      await tx.delete(s.accounts).where(s.eq(s.accounts.id, accountId));
    });
  }
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  jar.delete(SIGNED_IN_HINT);
  redirect("/sign-in?deleted=1");
}
