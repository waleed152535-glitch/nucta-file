/**
 * The dormant company accounts page: its words in one place, so the web page
 * and its Markdown copy (/dormant-company-accounts.md) say the same thing.
 */
import { PRICES } from "./site";

export const DORMANT = {
  path: "/dormant-company-accounts",
  title: "File dormant company accounts online",
  metaTitle: `Dormant company accounts: file online for £${PRICES.dormant} a year`,
  description: `File a dormant company's accounts with Companies House online, and a nil CT600 if HMRC ask for one, for £${PRICES.dormant} a year with no VAT on top. Free while we launch.`,
  intro: "A dormant company still files accounts with Companies House every year. Nucta Filings prepares the dormant accounts from the company's record, the director approves them, and they are filed in a few minutes — with a nil Company Tax Return if HMRC have asked for one.",
  updated: "2026-12-03",
  steps: [
    { heading: "Add the company", text: "Search Companies House by name or number. The company's name, number, year end and deadlines are filled in from its record." },
    { heading: "Say it was dormant", text: "Answer yes to the dormant question. The figures steps are skipped. Type the share capital once; next year it is carried forward." },
    { heading: "Approve", text: "The director approves the accounts online, or from a PDF to sign. The accounts carry the audit exemption statement." },
    { heading: "File", text: "The accounts go to Companies House. If HMRC sent a notice to file, the nil CT600 goes to HMRC the same way." },
  ],
  rules: [
    {
      heading: "When a company counts as dormant",
      paragraphs: [
        "For Companies House, a company is dormant when it had no significant accounting transactions in the year. Filing fees paid to Companies House, penalties for late accounts and money paid for shares when the company was formed don't count.",
        "HMRC's test is a little different: a company is dormant for Corporation Tax when it isn't trading and has no other income, such as bank interest.",
      ],
    },
    {
      heading: "What dormant accounts contain",
      paragraphs: [
        "A balance sheet, usually showing only the share capital, and statements that the company was dormant throughout the year and is exempt from audit under section 480 of the Companies Act 2006. There is no profit and loss account and no directors' report on the public record.",
      ],
    },
    {
      heading: "Deadlines and penalties",
      paragraphs: [
        "A private company's accounts are due 9 months after its financial year ends; a company's first accounts are due 21 months after the day it was formed.",
        "Late accounts cost £150 up to a month late, £375 up to three months, £750 up to six months and £1,500 after that — doubled if the accounts were also late the year before. Being dormant doesn't change these.",
      ],
    },
    {
      heading: "The Company Tax Return",
      paragraphs: [
        "HMRC usually don't need a Company Tax Return from a dormant company. If they send the company a notice to deliver one, it must file a nil return with its accounts; Nucta Filings prepares that from the same answers, at no extra cost.",
      ],
    },
  ],
  faq: [
    { q: "How much does it cost to file dormant accounts with Nucta Filings?", a: `£${PRICES.dormant} for the company's year, with no VAT on top. That covers the dormant accounts to Companies House and, when HMRC ask for one, the nil CT600. Filing is free while Nucta Filings launches.` },
    { q: "Can I file dormant accounts for several companies at once?", a: "Yes. Formation agents and accountants can choose several dormant companies, approve them and file them together." },
    { q: "Do I need a Companies House authentication code?", a: "Yes. Companies House ask for the company's 6-character authentication code with every software filing. It is sent to the registered office when the company is formed, and can be requested again from Companies House." },
    { q: "My company has a bank account with interest. Is it still dormant?", a: "Not for Corporation Tax: interest is income, so HMRC would expect a return. It may still be dormant for Companies House if there were no other transactions. If in doubt, prepare it as a trading company with its small amount of income." },
    { q: "Does a dormant company still file a confirmation statement?", a: "Yes. The confirmation statement is a separate filing, due every year whether the company trades or not. Nucta Filings doesn't file confirmation statements yet." },
  ],
  sources: [
    { label: "GOV.UK: Dormant companies and associations", url: "https://www.gov.uk/dormant-company" },
    { label: "GOV.UK: Accounts for dormant companies", url: "https://www.gov.uk/government/publications/life-of-a-company-annual-requirements/life-of-a-company-part-1-accounts" },
    { label: "GOV.UK: Late filing penalties (Companies House)", url: "https://www.gov.uk/government/publications/late-filing-penalties/late-filing-penalties" },
  ],
  related: ["dormant-company-tax-return", "corporation-tax-deadlines-penalties", "ct600-software-prices-compared"],
};
