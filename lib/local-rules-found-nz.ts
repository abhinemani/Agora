// Local buying rules read from documents saved after the metro research, for agencies that had none on file (metro areas N to Z), in
// the shape lib/local-rules.ts describes. Each quote was checked against the saved document. "[…]" marks words left out: a page break
// or a line number inside the sentence. Client-safe.

import type { LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const read = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "official" });
const READ = "2026-12-26";

const NASSAU = read("Nassau County Purchasing, archived page", "https://archive.nassaucountyny.gov/agencies/Purchasing/index.html", null);
const KING = read("King County Procurement of Goods and Services, policy CON 7-24-1-EP", "https://kingcounty.gov/-/media/king-county/depts/executive-services/policies/documents/con-7-24-1-ep.pdf", "May 6, 2026");
const KING_CODE = read("King County Ordinance 18594, on Code section 2.93.050", "https://aqua.kingcounty.gov/Council/Clerk/OldOrdsMotions/Ordinance 18594.pdf", "October 30, 2017");
const VIRGINIA_BEACH = read("How to Do Business with the City of Virginia Beach, slides on a contractor's site", "https://visualmedia.jacobs.com/VB-Virtual-Room/content/Presentations/pdf/9-Procurement.pdf", null);
const GRAYSON_RMA = read("Grayson County Regional Mobility Authority Policy Code", "https://www.co.grayson.tx.us/upload/page/0348/docs/Comprehensive_Policy_Code_Approved_10.02.2023.pdf", "October 2, 2023");

export const FOUND_NZ_POLICIES: LocalPolicy[] = [
  {
    agency: "Nassau County", state: "NY", entity: "county", metro: "New York", read_on: READ, main: NASSAU,
    rules: [
      { id: "nsu-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $500, one recorded quote is enough.", quote: "Purchases under $500 do not require competitive bids. Only one recorded quote is required.", source: NASSAU },
      { id: "nsu-verbal", kind: "quotes", from: 500, above: false, quotes: 3, text: "From $500 to $2,999, the buyer gets at least three spoken quotes.", quote: "Purchases $500 to $2999 require three informal competitive bids. The Buyer must obtain and record at least three verbal quotations.", source: NASSAU },
      { id: "nsu-written", kind: "quotes", from: 3_000, above: false, quotes: 3, text: "From $3,000 to $9,999, the buyer gets at least three written quotes.", quote: "The Buyer must obtain and record at least three written informal quotations from the vendors.", source: NASSAU },
      { id: "nsu-formal", kind: "formal", from: 10_000, above: false, text: "At $10,000 or more, the county takes formal sealed bids. State contract items are an exception.", quote: "Purchases $10,000 or more - The Buyer must prepare a Formal Sealed Bid", source: NASSAU },
      { id: "nsu-legislature", kind: "approval", from: 100_000, above: false, who: "Legislature's Rules Committee", elected: true, text: "The county legislature's Rules Committee approves purchases of $100,000 or more, unless they are on a state contract.", quote: "Purchases of $100,000 or more must be presented to the Nassau County Legislature Rules Committee for approval unless ordered under NYS contract authority.", source: NASSAU },
      { id: "nsu-coop", kind: "coop", from: null, above: false, text: "Buying on a New York State contract needs no sealed bid of the county's own.", quote: "There are exceptions to the Formal Sealed Bid rules for documented “sole source” scenarios and NY State contract items or services.", source: NASSAU },
    ],
    missing: ["The county's current purchasing page, on a site closed to automated readers. This one is its archived page and has no date, so confirm the amounts first.", "Who approves a purchase under $100,000."],
    notes: ["These amounts come from an archived page with no date. It announces a change for May 2007, so it is probably that old. Ask the county's Office of Purchasing for the current ones.", "The county's newer bid board also lists formal solicitations from $10,000."],
  },
  {
    agency: "King County", state: "WA", entity: "county", metro: "Seattle", read_on: READ, main: KING,
    rules: [
      { id: "kng-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, a county office can buy directly. The amount counts everything alike bought from one supplier in a calendar year.", quote: "\"Direct Buy\" means a total purchase of less than $10,000 per cost center/org of like goods and/or services with the same supplier within a calendar year.", source: KING },
      { id: "kng-three", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, the county asks at least three suppliers for quotes or proposals.", quote: "“Informal Solicitation” means a procurement method of directly soliciting competitive quotes or proposals from at least three suppliers from a list maintained by P&P", source: KING },
      { id: "kng-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county runs a formal solicitation.", quote: "Purchases greater than $50,000 a. The Formal Solicitation procedure is required.", source: KING },
      { id: "kng-executive", kind: "approval", from: 10_000, above: false, who: "County executive", text: "The county executive awards contracts from $10,000 to $50,000 without advertising.", quote: "services, except professional services and public works, valued between ten thousand […] dollars and fifty thousand dollars", source: KING_CODE },
      { id: "kng-coop", kind: "coop", from: null, above: false, text: "The county can use other governments' contracts and co-ops. Its procurement office approves each request.", quote: "P&P will approve or reject all requests to piggyback upon contracts awarded by other government entities as part of or through any cooperative purchasing agreements", source: KING },
      { id: "kng-federal", kind: "federal", from: 0, above: false, text: "The county's exemptions from competition don't cover federal money, except where the federal rules allow it.", quote: "These exemptions do not apply to federally funded procurements, unless one of the noncompetitive procurement circumstances apply per 2 CFR 200.320(c).", source: KING },
    ],
    missing: ["Who approves a contract over $50,000."],
    notes: ["The amounts leave out tax and count shipping and later changes."],
  },
  {
    agency: "City of Virginia Beach", state: "VA", entity: "municipality", metro: "Virginia Beach-Norfolk", read_on: READ, main: VIRGINIA_BEACH,
    rules: [
      { id: "vab-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, the city makes a small purchase for best value.", quote: "Small Purchase < $5,000 Best value", source: VIRGINIA_BEACH },
      { id: "vab-quotes", kind: "quotes", from: 30_000, above: false, quotes: null, text: "From $30,000 to $100,000, the city asks for quotes, and the lowest cost wins. The slides give no number.", quote: "Request for Quote (RFQ) $30,000–$100,000 Lowest cost", source: VIRGINIA_BEACH },
      { id: "vab-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city takes bids or formal proposals.", quote: "Invitation to Bid (ITB) > $100,000 Lowest cost", source: VIRGINIA_BEACH },
    ],
    missing: ["A city document with these amounts. The slides aren't on a city site and have no date, so ask the city to confirm.", "The step from $5,000 to $30,000, except that a small, women-owned or minority-owned business can be bought from on a quote.", "Who approves.", "Whether the city can use co-ops."],
    notes: ["These amounts come from slides on a contractor's site, not the city's, and have no date. Ask the city's Purchasing Division for the current ones."],
  },
  {
    agency: "Grayson County Regional Mobility Authority", aka: ["GCRMA"], state: "TX", entity: "special_district", metro: "Sherman-Denison", read_on: READ, main: GRAYSON_RMA,
    rules: [
      { id: "gcr-small", kind: "discretion", from: 0, above: false, text: "Up to $50,000, the executive director decides how to buy goods and services.", quote: "The Authority may procure general goods and services costing $50,000 or less by such method and on such terms as the executive director determines to be in the best interests of the Authority.", source: GRAYSON_RMA },
      { id: "gcr-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the authority takes competitive bids or sealed proposals.", quote: "General goods and services costing more than $50,000 shall be procured using competitive bidding or competitive sealed proposals.", source: GRAYSON_RMA },
      { id: "gcr-board", kind: "approval", from: 50_000, above: true, who: "Board of directors", text: "The board approves every purchase over $50,000, by resolution.", quote: "Every procurement of general goods and services costing more than $50,000 shall require the approval of the board, evidenced by a resolution adopted by the board.", source: GRAYSON_RMA },
      { id: "gcr-coop", kind: "coop", from: null, above: false, text: "The authority can join co-ops with other local governments.", quote: "the Authority may participate in one or more cooperative purchasing programs with local governments or local cooperative programs.", source: GRAYSON_RMA },
    ],
    missing: [],
    notes: ["This authority is separate from Grayson County, whose own purchasing policy hasn't been found."],
  },
];
