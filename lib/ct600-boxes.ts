/**
 * The CT600's main boxes, with the figures Nucta Filings puts in them, so a
 * return can be checked line by line against the form (or against what HMRC
 * show in their online account). Built from the same computation the XML is
 * built from (lib/ct600-return.ts), with the same rules about which boxes
 * appear: a box the XML leaves out is left out here too.
 */
import type { ComputationResult } from "./tax/computation";

export interface Ct600Box {
  box: string;
  label: string;
  amount: number;
  /** A year or a percentage rather than pounds. */
  plain?: boolean;
}

export function ct600Boxes(c: ComputationResult, turnover: number, s455: number, periodFrom: string, zeroEmissionClosedFrom = "2026-04-01"): Ct600Box[] {
  const out: Ct600Box[] = [];
  const add = (box: string, label: string, amount: number, plain = false) => out.push({ box, label, amount: Math.round(amount * 100) / 100, ...(plain ? { plain } : {}) });
  const ca = c.capitalAllowances;

  add("145", "Total turnover from trade", turnover);
  add("155", "Trading profits", c.tradingProfit);
  if (c.tradingProfit > 0) {
    add("160", "Trading losses brought forward set against trading profits", c.lossesUsed);
    add("165", "Net trading profits", c.netTradingProfit);
  }
  if (c.nonTradingInterest > 0) add("170", "Bank, building society or other interest, and profits from non-trading loan relationships", c.nonTradingInterest);
  if (c.profitsBeforeDeductions > 0) {
    add("235", "Profits before other deductions and reliefs", c.profitsBeforeDeductions);
    add("300", "Profits before qualifying donations and group relief", c.profitsBeforeDeductions);
    if (c.qualifyingDonations > 0) add("305", "Qualifying donations", c.qualifyingDonations);
  }
  add("315", "Profits chargeable to Corporation Tax", c.chargeableProfits);
  // The financial-year boxes go on the return only when there are profits to tax.
  if (c.chargeableProfits > 0) c.years.forEach((y, n) => {
    // Boxes 330–345 for the first financial year, 380–395 for the second.
    const base = n === 0 ? 330 : 380;
    add(String(base), "Financial year", y.fy, true);
    add(String(base + 5), `Financial year ${y.fy}: profits`, y.profits);
    add(String(base + 10), `Financial year ${y.fy}: tax rate (%)`, y.band === "small" ? 19 : 25, true);
    add(String(base + 15), `Financial year ${y.fy}: tax`, y.grossTax);
  });
  add("430", "Corporation Tax", c.corporationTax);
  if (c.marginalRelief > 0) add("435", "Marginal relief", c.marginalRelief);
  add("440", "Corporation Tax chargeable", c.taxChargeable);
  add("475", "Net Corporation Tax liability", c.taxChargeable);
  if (s455 > 0) add("480", "Tax payable on loans to participators (CT600A box A80)", s455);
  add("510", "Tax chargeable", c.taxChargeable + s455);
  add("525", "Tax payable", c.taxChargeable + s455);

  if (ca.fullExpensing) add("689", "Full expensing: capital allowances", ca.fullExpensing);
  if (ca.fullExpensingCharge) add("688", "Full expensing: balancing charges", ca.fullExpensingCharge);
  if (ca.aia) add("690", "Annual investment allowance", ca.aia);
  if (ca.special.balancingCharge) add("695", "Special rate pool: balancing charges", ca.special.balancingCharge);
  if (ca.special.allowance) add("700", "Special rate pool: capital allowances", ca.special.allowance);
  if (ca.main.balancingCharge) add("705", "Main pool: balancing charges", ca.main.balancingCharge);
  if (ca.main.allowance) add("710", "Main pool: capital allowances", ca.main.allowance);
  if (ca.zeroEmissionCars) {
    if (periodFrom >= zeroEmissionClosedFrom) add("730", "Other allowances (zero-emission cars)", ca.zeroEmissionCars);
    else add("727", "Zero-emission cars: capital allowances", ca.zeroEmissionCars);
  }
  if (c.tradingLoss > 0) add("780", "Trading losses arising in the period", c.tradingLoss);
  return out;
}
