// Local buying rules read from documents saved after the metro research, for agencies that had none on file (metro areas N to Z), in
// the shape lib/local-rules.ts describes. Each quote was checked against the saved document. "[…]" marks words left out: a page break
// or a line number inside the sentence. Client-safe.

import type { LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const read = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "official" });
const READ = "2026-12-26";

const FREDERICK = read("Frederick County Public Schools Regulation 205-01, Purchasing", "https://apps.fcps.org/legal/documents/205-01", null);
const NASSAU = read("Nassau County Purchasing, archived page", "https://archive.nassaucountyny.gov/agencies/Purchasing/index.html", null);
const KING = read("King County Procurement of Goods and Services, policy CON 7-24-1-EP", "https://kingcounty.gov/-/media/king-county/depts/executive-services/policies/documents/con-7-24-1-ep.pdf", "May 6, 2026");
const KING_CODE = read("King County Ordinance 18594, on Code section 2.93.050", "https://aqua.kingcounty.gov/Council/Clerk/OldOrdsMotions/Ordinance 18594.pdf", "October 30, 2017");
const VIRGINIA_BEACH = read("How to Do Business with the City of Virginia Beach, slides on a contractor's site", "https://visualmedia.jacobs.com/VB-Virtual-Room/content/Presentations/pdf/9-Procurement.pdf", null);
const GRAYSON_RMA = read("Grayson County Regional Mobility Authority Policy Code", "https://www.co.grayson.tx.us/upload/page/0348/docs/Comprehensive_Policy_Code_Approved_10.02.2023.pdf", "October 2, 2023");

const NORMAN = read("City of Norman Purchasing Policies and Procedures", "https://www.normanok.gov/sites/default/files/documents/2026-02/PURCHASING%20POLICIES%20AND%20PRODEDURES.pdf", "April 4, 2019");
const TACOMA = read("City of Tacoma Purchasing Policy FIN 2.1", "https://cms.tacoma.gov/Purchasing/COT_Purchasing_Policy_FIN_2.1_01_29_2024.pdf", "January 29, 2024");
const SMITH = read("Smith County Purchasing Policies and Procedures Manual", "https://www.smith-county.com/DocumentCenter/View/1752/Purchasing-Manual-PDF", "October 26, 2021");
const OMAHA = read("City of Omaha, Register as a Vendor page", "https://onebiz.cityofomaha.org/register-as-a-vendor-page", null);
const PORT = read("By-Laws of the Port Authority of New York and New Jersey, article X", "https://www.panynj.gov/content/dam/corporate/governance-&-ethics/by-laws-pdfs/by-laws-pa.pdf", "September 20, 2012");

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
  {
    agency: "Port Authority of New York and New Jersey", aka: ["PANYNJ"], state: "NY", entity: "special_district", metro: "New York", read_on: READ, main: PORT,
    rules: [
      { id: "pny-compete", kind: "quotes", from: 500_000, above: true, quotes: null, text: "Over $500,000 and up to $1,500,000, the executive director can award only after competitive bids or proposals.", quote: "$500,000 but not in excess of $1,500,000, unless the agreement, contract, or purchase order is awarded to the lowest qualified bidder", source: PORT },
      { id: "pny-formal", kind: "formal", from: 1_500_000, above: true, text: "Over $1,500,000, the executive director can award only to the lowest qualified bidder after a public advertisement, or through a co-op.", quote: "unless the agreement, contract, or purchase order is awarded to the lowest qualified bidder after public advertisement, or through cooperative governmental purchasing arrangements", source: PORT },
      { id: "pny-director", kind: "approval", from: 0, above: false, who: "Executive director", text: "The executive director approves up to $2,500,000, counting renewals and extensions.", quote: "contract, or purchase order (inclusive of any renewal or extension) is not in excess of $2,500,000", source: PORT },
      { id: "pny-coop", kind: "coop", from: null, above: false, text: "A government co-op contract can stand in for an advertised bid.", quote: "or through cooperative governmental purchasing arrangements", source: PORT },
    ],
    missing: ["What a purchase of $500,000 or less needs. Staff rules set that, and they weren't found.", "Who approves over $2,500,000. The by-laws leave it outside the executive director's authority.", "Whether New York's or New Jersey's bidding law reaches the authority, which the two states made together."],
    notes: ["This copy of the by-laws is corrected to September 20, 2012. Ask the authority's Procurement Department for the current amounts."],
  },
  {
    agency: "City of Norman", state: "OK", entity: "municipality", metro: "Oklahoma City", read_on: READ, main: NORMAN,
    rules: [
      { id: "nrm-small", kind: "discretion", from: 0, above: false, text: "Up to $2,000, the city needs no quotes.", quote: "$0 - $2,000 No verbal quote required", source: NORMAN },
      { id: "nrm-verbal", kind: "quotes", from: 2_000, above: true, quotes: 3, text: "Over $2,000 and up to $5,000, the city gets three quotes by phone.", quote: "$2,001 - $5,000 Three verbal (telephone) quotes required", source: NORMAN },
      { id: "nrm-written", kind: "quotes", from: 5_000, above: true, quotes: 3, text: "Over $5,000 and under $50,000, the city gets three written quotes.", quote: "$5,001 – $49,999 Three written quotes required", source: NORMAN },
      { id: "nrm-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the city takes formal bids.", quote: "Supplies and/or contractual services that cost less than $50,000 in City funds may be purchased on the open market without a formal bid.", source: NORMAN },
      { id: "nrm-council", kind: "approval", from: 25_000, above: true, who: "City council", elected: true, text: "The city council approves over $25,000.", quote: "For amounts over $25,000 the staff must forward their recommendation to the City Council for award and approval.", source: NORMAN },
      { id: "nrm-coop", kind: "coop", from: null, above: false, text: "The city can use state contracts and other governments' contracts. The council authorizes them from an amount it sets, $25,000 in this policy.", quote: "The City may adopt state contracts or other governmental agency contracts in accordance with the City of Norman Municipal Code", source: NORMAN },
    ],
    missing: ["Who approves at $25,000 or less."],
    notes: ["The policy was adopted on April 4, 2019, and the city posted this copy in February 2026.", "Section 4.1 also asks for formal contracts, advertised for bids, over $25,000. Section 5 lets staff buy without a formal bid under $50,000. Ask purchasing about a purchase between the two."],
  },
  {
    agency: "City of Omaha", state: "NE", entity: "municipality", metro: "Omaha", read_on: READ, main: OMAHA,
    rules: [
      { id: "oma-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $50,000, the purchasing department may ask for written quotes. Some special cases still need a formal bid.", quote: "The Purchasing Department may elect to obtain written quotes for some expenses under $50,000.", source: OMAHA },
      { id: "oma-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the city takes formal written bids.", quote: "The Purchasing Department is required to obtain formal written bids in special circumstances under $50,000 and for all expenses over that threshold.", source: OMAHA },
    ],
    missing: ["What amount needs the city council. The page says only that its approval may be needed after a bid.", "The city's rule on co-ops.", "The purchasing policy itself."],
    notes: ["The page has no date. Douglas County Purchasing also buys for the city."],
  },
  {
    agency: "City of Tacoma", aka: ["Tacoma Public Utilities"], state: "WA", entity: "municipality", metro: "Seattle", read_on: READ, main: TACOMA,
    rules: [
      { id: "tcm-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000, a department can make its own one-time purchases of supplies, materials and some services.", quote: "are delegated purchasing authority less than or equal to $10,000 for non- repetitive purchases of supplies, materials, and limited services", source: TACOMA },
      { id: "tcm-three", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000 and up to $50,000, the city can buy supplies and some services on three written quotes.", quote: "Purchases and contracts for supplies and some services with an estimated cost of less than or equal to $50,000 may be obtained with a competitive three written quote process", source: TACOMA },
      { id: "tcm-unsealed", kind: "quotes", from: 50_000, above: true, quotes: null, text: "Over $50,000 and up to $500,000, the city posts a solicitation online. It is usually unsealed.", quote: "Purchases with an estimated cost of less than or equal to $500,000, are generally conducted as unsealed solicitations", source: TACOMA },
      { id: "tcm-formal", kind: "formal", from: 500_000, above: true, text: "Over $500,000, the city takes sealed bids or proposals, with a newspaper notice.", quote: "Purchases with an estimated cost over $500,000 shall be conducted as sealed solicitations", source: TACOMA },
      { id: "tcm-manager", kind: "approval", from: 0, above: false, who: "City manager, or the utilities director", text: "The city manager approves up to $500,000, and the utilities director does for Tacoma Public Utilities.", quote: "are authorized to approve purchases and to sign contracts and amendments less than or equal to $500,000.", source: TACOMA },
      { id: "tcm-council", kind: "approval", from: 500_000, above: true, who: "City council, or the utility board", elected: true, text: "The city council approves over $500,000, and the Public Utility Board does for Tacoma Public Utilities.", quote: "has final award approval on all purchases, contracts, and sales of surplus personal property over $500,000", source: TACOMA },
      { id: "tcm-coop", kind: "coop", from: null, above: false, text: "The city joins co-ops and uses other governments' competitively bid contracts, through an interlocal agreement.", quote: "will join cooperative purchasing programs in order to make interlocal purchases using the other governmental agency’s competitively solicited contract.", source: TACOMA },
      { id: "tcm-federal", kind: "federal", from: 0, above: false, text: "Purchases with federal money follow the federal rules too.", quote: "Supplies and services procurement with federal funds must comply with all applicable federal terms and conditions and contracting requirements contained in 2 Code of Federal Regulations Part 200", source: TACOMA },
    ],
    missing: [],
    notes: ["Up to $200,000, the city can also buy supplies or services without a competition from a business the state certifies as minority-owned or women-owned.", "The amounts leave out sales tax and count shipping."],
  },
  {
    agency: "Smith County", state: "TX", entity: "county", metro: "Tyler", read_on: READ, main: SMITH,
    rules: [
      { id: "smh-small", kind: "discretion", from: 0, above: false, text: "Under $1,000 in twelve months, the county buys from a vendor it has already approved.", quote: "county must solicit previously approved vendors and purchase from that vendor.", source: SMITH },
      { id: "smh-phone", kind: "quotes", from: 1_000, above: false, quotes: 3, text: "From $1,000 and under $5,000, the county gets three prices by phone.", quote: "the county must document price quoted from at least three (3) previously established vendors.", source: SMITH },
      { id: "smh-written", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 and under $10,000, it gets three written quotes.", quote: "the county must obtain written price quotations from at least three (3) previously established vendors.", source: SMITH },
      { id: "smh-request", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 and under $50,000, the purchasing department sends out a request for quotes and opens them. The manual gives no number.", quote: "the Purchasing Department will send out Request for Quotation forms with the specifications, date needed, quantity, etc.", source: SMITH },
      { id: "smh-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county takes competitive bids or proposals.", quote: "Purchases Over $50,000.00 There are two primary types of solicited purchases - competitive bidding and competitive proposals.", source: SMITH },
      { id: "smh-agent", kind: "approval", from: 0, above: false, who: "County purchasing agent", text: "The purchasing agent approves contracts under the state's bid limit, which was $50,000 when the manual was written.", quote: "the purchasing agent must approve all contracts under the statutory limit.", source: SMITH },
      { id: "smh-court", kind: "approval", from: 50_000, above: true, who: "Commissioners court", elected: true, text: "The commissioners court approves every contract over that limit. The state has since raised it to $100,000, so ask which one the county uses.", quote: "The commissioners’ court must approve all contracts exceeding the statutory limit", source: SMITH },
      { id: "smh-coop", kind: "coop", from: null, above: false, text: "The county can join a co-op with other local governments. Buying through one meets the state's bidding law.", quote: "A local government may participate in a cooperative purchasing program with another local government or a local cooperative organization", source: SMITH },
    ],
    missing: [],
    notes: ["The manual was last revised on October 26, 2021. State law has asked for a bid only above $100,000 since September 1, 2025. The county's lower figure decides until it changes it."],
  },
  // Washington DC
  {
    agency: "Frederick County Public Schools", state: "MD", entity: "school_district", metro: "Washington DC", read_on: READ, main: FREDERICK,
    rules: [
      { id: "fck-small", kind: "discretion", from: 0, above: false, text: "Up to $25,000, the regulation asks for no quotes.", quote: "exceeds $25,000 but is not more than $50,000", source: FREDERICK },
      { id: "fck-two", kind: "quotes", from: 25_000, above: true, quotes: 2, text: "Over $25,000 and up to $50,000, the district asks at least two vendors for informal quotes.", quote: "an informal request for quotation will be issued to at least two vendors and documented.", source: FREDERICK },
      { id: "fck-written", kind: "quotes", from: 50_000, above: true, quotes: null, text: "Over $50,000 and up to $100,000, the Purchasing Department sends out a formal request for quotes. The regulation gives no number.", quote: "a formal request for quotation will be issued.", source: FREDERICK },
      { id: "fck-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the district advertises for sealed bids or proposals.", quote: "or services exceeding $100,000.", source: FREDERICK },
      { id: "fck-manager", kind: "approval", from: 0, above: false, who: "Purchasing manager", text: "The purchasing manager can sign contracts of $50,000 or less.", quote: "valued at $50,000, or less, on their behalf", source: FREDERICK },
      { id: "fck-coop", kind: "coop", from: null, above: false, text: "The district can buy from a contract another public body or a buying group awarded, as long as the lead agency followed public bidding procedures.", quote: "as long as the lead agency for the contract follows public bidding procedures.", source: FREDERICK },
    ],
    missing: ["The district's own co-op guidelines, Regulation 200-22, which this regulation points to."],
    notes: ["The regulation shows no date. State law sets the $100,000 line for school buildings, supplies and equipment."],
  },
];
