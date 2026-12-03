/**
 * Build 58: HMRC's errors in plain words, "already filed" detection, and the
 * CT600 box-by-box list.
 *
 * Run: npx tsx tests/build-58.test.ts
 */
import { hmrcErrorHelp, isAlreadyFiled } from "../lib/hmrc-errors";
import { explain } from "../lib/govtalk";
import { ct600Boxes } from "../lib/ct600-boxes";
import { compute, type ReturnFigures } from "../lib/tax/computation";

let passed = 0, failed = 0;
const t = (name: string, ok: boolean, got?: unknown) => { if (ok) passed++; else { failed++; console.log("FAIL", name, got === undefined ? "" : JSON.stringify(got)); } };

console.log("— already filed");
const dup = { number: "3304", text: "Original return already received for this period." };
t("3304 is already filed", isAlreadyFiled(dup));
t("the words alone are enough", isAlreadyFiled({ number: null, text: "Return has already been received" }));
t("3001 on its own isn't", !isAlreadyFiled({ number: "3001", text: "The submission of this document has failed due to departmental specific business logic in the Body tag." }));
t("help says don't send again", /Don't send it again/.test(hmrcErrorHelp(dup) ?? ""));
t("explain shows the code, HMRC's words and the help", /^Error 3304: Original return.* — HMRC already have a return/.test(explain({ type: "business", number: "3304", text: dup.text, location: null })));

console.log("— other errors");
t("1046 sign-in", /user ID or password is wrong/.test(hmrcErrorHelp({ number: "1046", text: "Authentication Failure" }) ?? ""));
t("agent not authorised", /isn't allowed to file/.test(hmrcErrorHelp({ number: "1002", text: "The agent is not authorised for this client" }) ?? ""));
t("UTR not recognised", /UTR/.test(hmrcErrorHelp({ number: "1020", text: "The UTR supplied is not recognised" }) ?? ""));
t("3001 explains it's the content", /checks on the return's content/.test(hmrcErrorHelp({ number: "3001", text: "failed due to departmental specific business logic" }) ?? ""));
t("unknown error: HMRC's words only", explain({ type: "business", number: "7777", text: "Something odd", location: null }) === "Error 7777: Something odd");

console.log("— CT600 boxes");
const base: ReturnFigures = {
  periodFrom: "2024-04-01", periodTo: "2025-03-31", associatedCompanies: 0,
  pl: { turnover: 95_000, otherIncome: 0, interestReceived: 0, costOfSales: 60_000, staffCosts: 0, depreciation: 0, otherCharges: 15_000 },
  disallowable: { entertainment: 0, finesAndPenalties: 0, charitableDonations: 0, politicalDonations: 0, privateExpenses: 0, capitalItemsExpensed: 0, lossOnDisposals: 0, other: 0 },
  profitOnDisposals: 0,
  capitalAllowances: { additions: [], disposals: [], mainPoolBroughtForward: 0, specialPoolBroughtForward: 0 },
  tradingLossesBroughtForward: 0, qualifyingDonations: 0,
};
const c = compute(base);
const boxes = ct600Boxes(c, 95_000, 0, base.periodFrom);
const box = (n: string) => boxes.find((b) => b.box === n);
t("145 turnover", box("145")?.amount === 95_000, box("145"));
t("155 trading profit 20,000", box("155")?.amount === 20_000, box("155"));
t("315 chargeable profits", box("315")?.amount === 20_000, box("315"));
t("330 is the financial year, not money", box("330")?.amount === 2024 && box("330")?.plain === true, box("330"));
t("340 rate 19%", box("340")?.amount === 19 && box("340")?.plain === true, box("340"));
t("345 tax £3,800", box("345")?.amount === 3_800, box("345"));
t("440 and 510 match", box("440")?.amount === 3_800 && box("510")?.amount === 3_800);
t("no s455 box without loans", !box("480"));
t("no loss box with a profit", !box("780"));
const withLoan = ct600Boxes(c, 95_000, 3_375, base.periodFrom);
t("480 with a s455 charge, added into 510", withLoan.find((b) => b.box === "480")?.amount === 3_375 && withLoan.find((b) => b.box === "510")?.amount === 7_175);
const loss = compute({ ...base, pl: { ...base.pl, otherCharges: 45_000 } });
const lb = ct600Boxes(loss, 95_000, 0, base.periodFrom);
t("a loss: 780 present, 160/165 absent", lb.some((b) => b.box === "780" && b.amount === 10_000) && !lb.some((b) => b.box === "165"), lb);

console.log(`${passed} passed, ${failed} failed`);
if (failed) process.exit(1);
