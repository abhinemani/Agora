// Governments outside the three metro areas whose own buying rules are read and quoted, in the shape lib/local-rules.ts
// describes. Their documents are in seed/rules/source/. Client-safe.

import type { LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const doc = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "official" });

const GOFFSTOWN = doc("Town of Goffstown Purchasing Policy", "https://goffstownnh.gov/DocumentCenter/View/1453/PurchasingPolicyAmended01242022", "December 9, 2024");
const LONDONDERRY = doc("Town of Londonderry Municipal Code, chapter VI, Purchasing Policy", "https://londonderrynh.gov/DocumentCenter/View/2450/TC-910-Purchasing-Policy-PDF", "April 1, 2013");
const MATSU = doc("How to Do Business With the Matanuska-Susitna Borough Purchasing Division", "https://matsugov.us/docs/general/18842/how-to-do-business-with-the-msb-purchasing-division.pdf", "December 2017");
const CLARK_SCHOOLS = doc("Clark County School District Regulation 3312", "https://ccsd.net:443/district/policies-regulations/pdf/3312_R.pdf", "August 14, 2025");

export const MORE_POLICIES: LocalPolicy[] = [
  {
    agency: "Town of Goffstown", state: "NH", entity: "municipality", metro: null, read_on: "2026-12-26", main: GOFFSTOWN,
    rules: [
      { id: "goff-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, the department compares price and quality and buys.", quote: "Compare pricing and", source: GOFFSTOWN },
      { id: "goff-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 and under $25,000, it gets three quotes, or shows the co-op's price.", quote: "contact as many vendors as necessary in order to obtain at least three (3) written or verbal quotations for each different item being purchased", source: GOFFSTOWN },
      { id: "goff-formal", kind: "formal", from: 25_000, above: false, text: "At $25,000 or more, the town asks for bids or proposals and opens them in public.", quote: "The Department Head, per Appendix A, shall put out to bid or RFP all items over their appropriate level.", source: GOFFSTOWN },
      { id: "goff-head", kind: "approval", from: 0, above: false, who: "Department head", text: "The department head approves under $10,000.", quote: "$0.01 up to Compare pricing and Department Department Head", source: GOFFSTOWN },
      { id: "goff-finance", kind: "approval", from: 10_000, above: false, who: "Department head, and the finance director or town administrator", text: "From $10,000, the finance director or town administrator approves too.", quote: "Department Head, Finance", source: GOFFSTOWN },
      { id: "goff-board", kind: "approval", from: 25_000, above: false, who: "Select Board", elected: true, text: "At $25,000 or more, the governing board votes. It is the Select Board for most departments, and the library, parks and sewer boards for theirs.", quote: "In all other departments the governing board shall be the Select Board.", source: GOFFSTOWN },
      { id: "goff-coop", kind: "coop", from: null, above: false, text: "With a state contract or a co-op, the town needs no sealed bid.", quote: "If a state contract or cooperative purchasing is used, no sealed bid or RFP will be required.", source: GOFFSTOWN },
      { id: "goff-funds", kind: "paperwork", from: 25_000, above: true, text: "Over $25,000, the finance director first certifies that the money is there.", quote: "All purchases over $25,000 may only be made after certification by the Finance Director as to the availability of funds.", source: GOFFSTOWN },
      { id: "goff-grant", kind: "paperwork", from: 0, above: false, text: "Anything paid with a grant needs a purchase order, at any amount.", quote: "ALL purchases that are pre-funded by, or funded through reimbursement by, a grant shall be accompanied by a purchase order", source: GOFFSTOWN },
      { id: "goff-official", kind: "paperwork", from: 200, above: true, text: "Buying from one of the town's own elected officials takes open bids over $200.", quote: "no financial transaction to buy or sell goods, commodities, real estate, or other personal property in excess of $200 shall occur without first conducting an open and competitive bid process", source: GOFFSTOWN },
    ],
    missing: ["Which co-ops the town belongs to."],
    notes: ["The policy lists its own exceptions: critical technology, one supplier, repairs that start with a diagnosis, emergencies, and repairs only the maker's shops may do. Each needs its own memo.", "The town's link still names the January 2022 edition. The policy it opens was adopted December 9, 2024."],
  },
  {
    agency: "Town of Londonderry", state: "NH", entity: "municipality", metro: null, read_on: "2026-12-26", main: LONDONDERRY,
    rules: [
      { id: "lond-small", kind: "discretion", from: 0, above: false, text: "Up to $2,500, the town doesn't ask for competing prices.", quote: "competitive purchasing is required only for purchases over $2,500", source: LONDONDERRY },
      { id: "lond-verbal", kind: "quotes", from: 2_500, above: true, quotes: 3, text: "Over $2,500, it gets three quotes. They can be spoken up to $5,000.", quote: "Verbal quotations from at least three (3) qualified vendors are required for individual purchases from $2,500 - $5,000.", source: LONDONDERRY },
      { id: "lond-written", kind: "quotes", from: 5_000, above: true, quotes: 3, text: "Over $5,000 and up to $10,000, the three quotes are in writing.", quote: "Written quotations from at least three (3) qualified vendors are required for individual purchases of $5,001 - $10,000.", source: LONDONDERRY },
      { id: "lond-formal", kind: "formal", from: 10_000, above: true, text: "Over $10,000, the town advertises for bids.", quote: "Competitive Bid Selection Process should be followed for purchases over $10,000.", source: LONDONDERRY },
      { id: "lond-agent", kind: "approval", from: 0, above: false, who: "Purchasing agent, by purchase order over $2,500", text: "The purchasing agent, who is the finance director, approves a purchase order over $2,500.", quote: "Purchase orders shall be required for individual purchases of more than $2,500.00.", source: LONDONDERRY },
      { id: "lond-manager", kind: "approval", from: 5_000, above: true, who: "Town manager", text: "Over $5,000, the town manager signs.", quote: "Purchase orders over $5,000 shall require the signature of the Town Manager.", source: LONDONDERRY },
      { id: "lond-council", kind: "approval", from: 100_000, above: false, who: "Town Council", elected: true, text: "At $100,000 or more, the Town Council votes. So does anything over $25,000 that wasn't in the budget.", quote: "Purchases over $25,000 that were not budgeted and require budgetary transfers, and all purchases over $100,000 or more shall require a vote of the Council.", source: LONDONDERRY },
      { id: "lond-coop", kind: "coop", from: null, above: false, text: "The town may join a co-op purchase. A department can ask to use a state or federal contract in place of quotes.", quote: "The Town may participate in, sponsor, conduct or administer a cooperative purchasing agreement for the procurement of any supplies, services or constructions with one or more government entities.", source: LONDONDERRY },
      { id: "lond-software", kind: "paperwork", from: 0, above: false, text: "Computers and software need the town's technology office to agree first.", quote: "Computer and computer-related purchases must be approved beforehand by the Information Services Division.", source: LONDONDERRY },
    ],
    missing: ["A newer edition. This one was last changed April 1, 2013."],
    notes: ["Utility bills, fuel, equipment repairs and professional services such as engineers, auditors and lawyers are left out of these steps (section IV.B)."],
  },
  {
    agency: "Matanuska-Susitna Borough", state: "AK", entity: "county", metro: null, read_on: "2026-12-26", main: MATSU,
    rules: [
      { id: "msb-quotes", kind: "quotes", from: 0, above: false, quotes: 3, text: "Up to $25,000, the borough asks at least three suppliers where it can, by phone or in writing.", quote: "may be purchased through a Request for Quotations (RFQ) Process, at least three responsible vendors where practicable.", source: MATSU },
      { id: "msb-formal", kind: "formal", from: 25_000, above: true, text: "Over $25,000, it asks for formal bids or proposals.", quote: "Purchasing will issue formal Invitations to Bid (ITB’s) or Requests for Proposals (RFP’s).", source: MATSU },
      { id: "msb-assembly", kind: "approval", from: 100_000, above: true, who: "Borough Assembly", elected: true, text: "Over $100,000, the Borough Assembly votes on the award.", quote: "over $100,000 will be recommended to the Borough Assembly at the next available assembly meeting", source: MATSU },
    ],
    missing: ["The borough's own code, MSB 3.08, which the guide points to.", "Who approves up to $100,000.", "Any rule on co-ops."],
    notes: ["The guide is from December 2017, and amounts may have gone up since.", "Bids within $2,000 or 5% of each other, whichever is less, can go to a local bidder, depending on where the money comes from."],
  },
  {
    agency: "Clark County School District", state: "NV", entity: "school_district", metro: null, read_on: "2026-12-26", main: CLARK_SCHOOLS,
    rules: [
      { id: "ccsd-office", kind: "paperwork", from: 3_000, above: true, text: "Over $3,000, the request goes to the Purchasing Department.", quote: "All requests for purchases over $3,000 for goods and services including professional and technical services must be submitted to the Purchasing Department", source: CLARK_SCHOOLS },
      { id: "ccsd-quotes", kind: "quotes", from: 3_000, above: true, quotes: null, text: "Under $100,000, the Purchasing Department uses quotes, informal bids or formal ones. The rule sets no number.", quote: "processed and approved by the Purchasing Department using quotes, informal bids, or formal bids/proposals", source: CLARK_SCHOOLS },
      { id: "ccsd-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, it uses a formal bid.", quote: "for $100,000 or more will be processed by the Purchasing Department using a formal bid", source: CLARK_SCHOOLS },
      { id: "ccsd-approve", kind: "approval", from: 0, above: false, who: "Purchasing Department", text: "The Purchasing Department approves under $100,000.", quote: "processed and approved by the Purchasing Department", source: CLARK_SCHOOLS },
      { id: "ccsd-board", kind: "approval", from: 100_000, above: false, who: "Board of School Trustees", elected: true, text: "At $100,000 or more, the Board of School Trustees votes.", quote: "Board approval will be obtained for all purchases of $100,000 or more.", source: CLARK_SCHOOLS },
    ],
    missing: ["Any rule on co-ops."],
    notes: ["Buying from a close relative of a school board member takes a unanimous vote of the board.", "The district spells out that a purchase can't be split to stay under $3,000."],
  },
];
