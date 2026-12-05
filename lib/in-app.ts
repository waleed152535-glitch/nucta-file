/**
 * Whether a request comes from the Nucta Filings iPhone, iPad and Mac app,
 * which adds "NuctaFilingsApp" to its user agent (ios-app/capacitor.config.json).
 * Nothing can be bought inside the app (Apple's rules on purchases), so the
 * payment actions refuse these requests as well as the pages hiding the buttons.
 */
import { headers } from "next/headers";

export const IN_APP_NO_PAYMENT = "The fee can't be paid in the app.";

export async function fromIosApp(): Promise<boolean> {
  try {
    return /NuctaFilingsApp\//.test((await headers()).get("user-agent") ?? "");
  } catch {
    return false;
  }
}
