/**
 * A Government Gateway user ID as people type it. HMRC show it in groups,
 * such as "12 34 56 78 90 12", and people copy it with spaces or a
 * stray space at either end; HMRC want the characters alone.
 */
export function gatewayUserId(raw: string): string {
  return raw.replace(/[\s\u00a0\u200b]+/g, "");
}
