/**
 * HMRC's Corporation Tax error messages, in words a company director can act
 * on. HMRC answer a rejected return with a code and a line of their own text;
 * each rule here matches the code where it is fixed, or the words where HMRC's
 * departmental checks vary them, and says what to do about it.
 */
import type { GovTalkError } from "./govtalk";

interface Rule { codes?: string[]; words?: RegExp; help: string }

const RULES: Rule[] = [
  {
    codes: ["3304"], words: /(original )?return (has )?already (been )?received|already (been )?filed for this period/i,
    help: "HMRC already have a return for this period: it was filed before, on HMRC's own service or with other software. Don't send it again as a new return. If it was filed elsewhere, record it as filed here; if what HMRC have needs changing, file an amended return instead.",
  },
  {
    codes: ["1001"], words: /duplicate/i,
    help: "HMRC have received this exact return before. Check the company's HMRC account or the earlier receipt before sending anything else.",
  },
  {
    codes: ["1046"], words: /authenticat/i,
    help: "The Government Gateway user ID or password is wrong, or that account isn't set up for the company's Corporation Tax. Check by signing in on GOV.UK. Several wrong tries can lock the account.",
  },
  {
    words: /not (been )?authori[sz]ed|no (valid )?(agent )?authori[sz]ation|not enrolled/i,
    help: "This sign-in isn't allowed to file for the company. A company's own sign-in needs Corporation Tax added to its HMRC account; an agent's needs the client's authorisation for Corporation Tax in their agent services account.",
  },
  {
    words: /\b(UTR|unique taxpayer reference|tax reference)\b.*\b(not|invalid|unrecognised|unrecognized|does not match|mismatch)/i,
    help: "HMRC don't recognise the Corporation Tax UTR for this company. Check the 10-digit UTR on HMRC's letters (not a Self Assessment UTR) in the company's details.",
  },
  {
    words: /accounting period|period (start|end)|return period/i,
    help: "The return's dates don't match an accounting period HMRC hold for the company. Check the dates against HMRC's notice to file, or the company's HMRC account, then change the return's period.",
  },
  {
    codes: ["9001"], words: /IRmark/i,
    help: "The return's digital mark didn't match. This is a software fault, not something in the figures: report it to Nucta Filings.",
  },
  {
    codes: ["3001"],
    help: "HMRC's checks on the return's content failed. The message after this one says which check, and what to change.",
  },
];

/** What to do about one of HMRC's errors, or null when there's nothing more useful to say than HMRC's own words. */
export function hmrcErrorHelp(e: Pick<GovTalkError, "number" | "text">): string | null {
  const n = (e.number ?? "").trim();
  const byCode = RULES.find((r) => r.codes?.includes(n));
  if (byCode && !(n === "3001" && RULES.some((r) => r !== byCode && r.words?.test(e.text)))) return byCode.help;
  const byWords = RULES.find((r) => r.words?.test(e.text));
  return byWords?.help ?? byCode?.help ?? null;
}

/** HMRC said a return for this period is already on their records. */
export function isAlreadyFiled(e: Pick<GovTalkError, "number" | "text">): boolean {
  return (e.number ?? "").trim() === "3304" || /(original )?return (has )?already (been )?received|already (been )?filed for this period/i.test(e.text);
}
