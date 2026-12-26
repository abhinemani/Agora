// Governments' own buying rules in 13 more metro areas, and seven governments in earlier areas that the finished research could
// answer, from the owner's metro research of December 26, 2026, in the shape lib/local-rules.ts describes. Each rests on one
// quick reading: no line here has been checked against its document, and where the research kept no exact words the quote is
// its own summary. METRO_FINAL_GAPS lists the governments whose rules were looked for and not found. Greenville County,
// Memphis and Salt Lake County were read from their own documents, so they stay in lib/local-rules-more.ts. Client-safe.

import type { LocalGap, LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const once = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "once" });
const read = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "official" });

export const METRO_FINAL_POLICIES: LocalPolicy[] = [
  {
    agency: "Shelby County", state: "AL", entity: "county", metro: "Birmingham", read_on: "2026-12-26", main: once("Shelby County Policies & Procedures Applicable to Federal Awards", "https://shelbyal.com/1257/Policies-Procedures-Applicable-to-Federa", "November 13, 2024"),
    rules: [
      { id: "shb-federal", kind: "federal", from: 0, above: false, text: "With federal money, the county needs no quotes up to $10,000, asks at least three suppliers from there to $30,000 where possible, and takes sealed bids over $30,000.", quote: "price or rate quotations will be obtained, whenever possible, from not less than three (3) vendors", source: once("Shelby County Policies & Procedures Applicable to Federal Awards", "https://shelbyal.com/1257/Policies-Procedures-Applicable-to-Federa", "November 13, 2024") },
      { id: "shb-coop", kind: "coop", from: null, above: false, text: "With federal money, the county's policy encourages agreements with other governments where they fit.", quote: "Entry into state and local intergovernmental agreements or inter-entity agreements, where appropriate.", source: once("Shelby County Policies & Procedures Applicable to Federal Awards", "https://shelbyal.com/1257/Policies-Procedures-Applicable-to-Federa", "November 13, 2024") },
    ],
    missing: ["The county's general rules. They are in Shelby County Purchasing Procedures, which wasn't found.", "Who approves by amount."],
    notes: [],
  },
  {
    agency: "Macatawa Area Express Transportation Authority", aka: ["Macatawa Area Express"], state: "MI", entity: "special_district", metro: "Grand Rapids", read_on: "2026-12-26", main: read("MAX Purchasing Policy & Manual, Rev 17", "https://catchamax.org/wp-content/uploads/2025/11/Procurement-Policy-Rev-17.pdf", "November 24, 2025"),
    rules: [
      { id: "max-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, the authority needs no quotes if the price is fair and reasonable. From $1,000, the director or deputy approves first.", quote: "may be made without obtaining competitive quotations", source: read("MAX Purchasing Policy & Manual, Rev 17", "https://catchamax.org/wp-content/uploads/2025/11/Procurement-Policy-Rev-17.pdf", "November 24, 2025") },
      { id: "max-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $250,000, the authority asks three or more suppliers for quotes, without advertising.", quote: "Small purchases are not advertised and are a direct solicitation through a Request for Quote (RFQ) to three or more qualified vendors.", source: read("MAX Purchasing Policy & Manual, Rev 17", "https://catchamax.org/wp-content/uploads/2025/11/Procurement-Policy-Rev-17.pdf", "November 24, 2025") },
      { id: "max-formal", kind: "formal", from: 250_000, above: false, text: "At $250,000 or more, the authority takes bids or proposals.", quote: "For purchases of $250,000 or more, the MAX Executive Director and MAX Executive Committee must approve the purchase prior to developing a Request for Proposal (RFP) or Invitation for Bid (IFB).", source: read("MAX Purchasing Policy & Manual, Rev 17", "https://catchamax.org/wp-content/uploads/2025/11/Procurement-Policy-Rev-17.pdf", "November 24, 2025") },
      { id: "max-board", kind: "approval", from: 50_000, above: true, who: "MAX Board", text: "The board approves purchases over $50,000 before any quote is accepted.", quote: "Purchases with an estimated cost over $50,000 will require board approval prior to accepting any quotes received", source: read("MAX Purchasing Policy & Manual, Rev 17", "https://catchamax.org/wp-content/uploads/2025/11/Procurement-Policy-Rev-17.pdf", "November 24, 2025") },
      { id: "max-coop", kind: "coop", from: null, above: false, text: "The authority can use another agency's contract, and treats it the same as its own bid. It uses state MiDEAL contracts only for vehicles in passenger service.", quote: "MiDeal contracts may be considered for revenue vehicles only.", source: read("MAX Purchasing Policy & Manual, Rev 17", "https://catchamax.org/wp-content/uploads/2025/11/Procurement-Policy-Rev-17.pdf", "November 24, 2025") },
    ],
    missing: [],
    notes: [
      "The authority checks each supplier against the federal exclusion list (SAM.gov) before it awards.",
      "At $250,000 or more, the authority prepares its own cost estimate first.",
      "Holland, Michigan, is the authority's home. Earlier research filed this manual under Birmingham, Alabama, whose transit agency also calls itself MAX."],
  },
  {
    agency: "City of Fresno", state: "CA", entity: "municipality", metro: "Fresno", read_on: "2026-12-26", main: read("City of Fresno Purchasing Handbook, fiscal year 2026", "https://www.fresno.gov/wp-content/uploads/2025/07/Purchasing-Handbook-FY26-10w870.pdf", "July 2025"),
    rules: [
      { id: "fno-small", kind: "discretion", from: 0, above: false, text: "Departments make one-time purchases under $5,000 on their own judgment.", quote: "One-time purchases under $5,000 may be made directly by departments using good business judgment.", source: read("City of Fresno Purchasing Handbook, fiscal year 2026", "https://www.fresno.gov/wp-content/uploads/2025/07/Purchasing-Handbook-FY26-10w870.pdf", "July 2025") },
      { id: "fno-three", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 to $50,000, the city gets three written quotes and takes the lowest.", quote: "Three quotes must be obtained, not just requested.", source: read("City of Fresno Purchasing Handbook, fiscal year 2026", "https://www.fresno.gov/wp-content/uploads/2025/07/Purchasing-Handbook-FY26-10w870.pdf", "July 2025") },
      { id: "fno-informal", kind: "quotes", from: 50_000, above: false, quotes: null, text: "From $50,000 up to $177,000, the purchasing division runs an informal bid for goods. A service in that range takes an informal request for proposals up to $100,000, and a formal one above it.", quote: "Once Purchasing receives specifications, 2-3 weeks from bidding to award by Purchasing", source: read("City of Fresno Purchasing Handbook, fiscal year 2026", "https://www.fresno.gov/wp-content/uploads/2025/07/Purchasing-Handbook-FY26-10w870.pdf", "July 2025") },
      { id: "fno-formal", kind: "formal", from: 177_000, above: true, text: "Over $177,000, the city takes formal bids for goods and public works. That is the July 2025 figure, and it resets each July.", quote: "Formal Bid Limit for purchases of product, equipment, and public work of improvement projects is $177,000.", source: read("City of Fresno Purchasing Handbook, fiscal year 2026", "https://www.fresno.gov/wp-content/uploads/2025/07/Purchasing-Handbook-FY26-10w870.pdf", "July 2025") },
      { id: "fno-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council approves contracts for services over $100,000. For goods and public works, it approves over the formal bid limit.", quote: "All contracts for services exceeding $100,000 must be approved by the City Council", source: read("City of Fresno Purchasing Handbook, fiscal year 2026", "https://www.fresno.gov/wp-content/uploads/2025/07/Purchasing-Handbook-FY26-10w870.pdf", "July 2025") },
      { id: "fno-coop", kind: "coop", from: null, above: false, text: "The purchasing manager approves a co-op purchase first. Above the city's formal bid limit, the council approves it too.", quote: "must be reviewed and approved by the Purchasing Manager prior to", source: read("City of Fresno Purchasing Handbook, fiscal year 2026", "https://www.fresno.gov/wp-content/uploads/2025/07/Purchasing-Handbook-FY26-10w870.pdf", "July 2025") },
    ],
    missing: ["The city's formal bid limit as reset in July 2026."],
    notes: [
      "Even under $5,000, software, computers, remodeling, vehicles and printing need the city's own department for them to sign off first.",
      "Where the city already has a citywide contract, a department can't buy from someone else without the purchasing manager's written yes.",
      "A purchasing card stops at $2,500 a purchase and $10,000 a month.",
      "A department can keep one open purchase order a year with a supplier, up to $10,000.", "Local businesses get a 5% bid preference, except where federal or state money pays."],
  },
  {
    agency: "City of Hartford", state: "CT", entity: "municipality", metro: "Hartford", read_on: "2026-12-26", main: read("City of Hartford Procurement Regulations", "https://www.hartfordct.gov/files/assets/public/v/1/finance/procurement/procurement-documents/procurement_regulations.pdf", null),
    rules: [
      { id: "hfd-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, staff use sound business judgment and need no quotes.", quote: "Sound business practices & judgment", source: read("City of Hartford Procurement Regulations", "https://www.hartfordct.gov/files/assets/public/v/1/finance/procurement/procurement-documents/procurement_regulations.pdf", null) },
      { id: "hfd-three", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 to $25,000, the city gets three informal quotes.", quote: "Three (3) informal quotes, selecting the lowest responsible respondent", source: read("City of Hartford Procurement Regulations", "https://www.hartfordct.gov/files/assets/public/v/1/finance/procurement/procurement-documents/procurement_regulations.pdf", null) },
      { id: "hfd-formal", kind: "formal", from: 25_000, above: false, text: "At $25,000 or more, the city runs an open competitive solicitation.", quote: "Open Competitive Solicitation - RFR (Award Justification Required)", source: read("City of Hartford Procurement Regulations", "https://www.hartfordct.gov/files/assets/public/v/1/finance/procurement/procurement-documents/procurement_regulations.pdf", null) },
      { id: "hfd-coop", kind: "coop", from: null, above: false, text: "A co-op can replace the city's own solicitation when the purchasing agent finds it in the city's best interest.", quote: "in the best interest of the city", source: read("City of Hartford Procurement Regulations", "https://www.hartfordct.gov/files/assets/public/v/1/finance/procurement/procurement-documents/procurement_regulations.pdf", null) },
    ],
    missing: ["Who approves by amount."],
    notes: ["The regulations show no date, so ask whether the amounts have changed.", "Buying from a state contract takes three price quotes from its vendors."],
  },
  {
    agency: "DeSoto County", state: "MS", entity: "county", metro: "Memphis", read_on: "2026-12-26", main: read("DeSoto County Procurement page", "https://desotocountyms.gov/216/Procurement", null),
    rules: [
      { id: "dso-small", kind: "discretion", from: 0, above: false, text: "Up to $2,000, the county needs no quotes.", quote: "Quotes not required", source: read("DeSoto County Procurement page", "https://desotocountyms.gov/216/Procurement", null) },
      { id: "dso-one", kind: "quotes", from: 2_000, above: true, quotes: 1, text: "Over $2,000 and up to $5,000, the county gets at least one quote.", quote: "$2,001 to 5,000: At least one quote is required", source: read("DeSoto County Procurement page", "https://desotocountyms.gov/216/Procurement", null) },
      { id: "dso-two", kind: "quotes", from: 5_000, above: true, quotes: 2, text: "Over $5,000 and under $75,000, the county gets at least two quotes.", quote: "At least two quotes are required", source: read("DeSoto County Procurement page", "https://desotocountyms.gov/216/Procurement", null) },
      { id: "dso-formal", kind: "formal", from: 75_000, above: false, text: "At $75,000 or more, the county advertises for bids.", quote: "Bid process including public advertising", source: read("DeSoto County Procurement page", "https://desotocountyms.gov/216/Procurement", null) },
    ],
    missing: ["Who approves by amount, and whether the county can use co-ops."],
    notes: ["The page shows no date."],
  },
  {
    agency: "Memphis-Shelby County Schools", aka: ["Shelby County Schools"], state: "TN", entity: "school_district", metro: "Memphis", read_on: "2026-12-26", main: read("Memphis-Shelby County Schools Procurement Services Manual", "https://scsk12.org/procurement/files/2021/Procurement Services Manual v 09.01.21 - wAppendices.pdf?PID=1152", "September 1, 2021"),
    rules: [
      { id: "msc-three", kind: "quotes", from: 0, above: false, quotes: 3, text: "Up to $25,000, the district gets at least three quotes where it can.", quote: "All purchases of less than twenty-five thousand dollars ($25,000) may be made in the open market without newspaper notice, but shall, whenever possible, be based upon at least three (3) quotes.", source: read("Memphis-Shelby County Schools Procurement Services Manual", "https://scsk12.org/procurement/files/2021/Procurement Services Manual v 09.01.21 - wAppendices.pdf?PID=1152", "September 1, 2021") },
      { id: "msc-formal", kind: "formal", from: 25_000, above: true, text: "Over $25,000, the district takes competitive bids.", quote: "A purchase in excess of $25,000 must be competitively bid.", source: read("Memphis-Shelby County Schools Procurement Services Manual", "https://scsk12.org/procurement/files/2021/Procurement Services Manual v 09.01.21 - wAppendices.pdf?PID=1152", "September 1, 2021") },
      { id: "msc-board", kind: "approval", from: 100_000, above: false, who: "School board", elected: true, text: "The school board approves at $100,000 or more.", quote: "Board approval is required for the purchase of items costing $100,000 or more.", source: read("Memphis-Shelby County Schools Procurement Services Manual", "https://scsk12.org/procurement/files/2021/Procurement Services Manual v 09.01.21 - wAppendices.pdf?PID=1152", "September 1, 2021") },
      { id: "msc-coop", kind: "coop", from: null, above: false, text: "An approved co-op agreement, or another government's contract, is an exception to bidding.", quote: "Approved Piggyback or Cooperative Agreement", source: read("Memphis-Shelby County Schools Procurement Threshold Amounts", "https://www.scsk12.org/procurement/uploads/resources/2015/Procurement%20Threshold%20Amounts%20for%20Purchases.pdf", "March 19, 2021") },
    ],
    missing: ["Who approves under $100,000."],
    notes: [
      "The board also approves any contract that runs longer than a year.",
      "The board doesn't approve budgeted textbooks from the state's depository or standardized tests.",
      "A business in Shelby County gets a 5% preference on bids over $25,000, worth up to $100,000.",
      "Technology that isn't on the district's approved list needs the purchasing department's approval first.",
      "An older sheet, from March 2021, puts the bid line at $10,000. The September 2021 manual says $25,000. Ask the procurement office which one it uses today."],
  },
  {
    agency: "Memphis Area Transit Authority", aka: ["MATA"], state: "TN", entity: "special_district", metro: "Memphis", read_on: "2026-12-26", main: read("MATA Procurement Manual", "https://www.matatransit.com/assets/2/6/MATA_Procurement_Manual-Policy-Final_4.2.26.pdf", "April 2, 2026"),
    rules: [
      { id: "mat-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $2,500, MATA gets a quote from at least one reputable source.", quote: "Obtain a quote from one or more reputable sources.", source: read("MATA Procurement Manual", "https://www.matatransit.com/assets/2/6/MATA_Procurement_Manual-Policy-Final_4.2.26.pdf", "April 2, 2026") },
      { id: "mat-three", kind: "quotes", from: 2_500, above: false, quotes: 3, text: "From $2,500 to $50,000, MATA gets three or more quotes, except for fuel and oil.", quote: "Three or more quotations must be obtained from a price book, by written quote", source: read("MATA Procurement Manual", "https://www.matatransit.com/assets/2/6/MATA_Procurement_Manual-Policy-Final_4.2.26.pdf", "April 2, 2026") },
      { id: "mat-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, MATA takes formal bids or proposals.", quote: "For purchases $50,000.00 or more, a formal request for bids or proposals must be issued.", source: read("MATA Procurement Manual", "https://www.matatransit.com/assets/2/6/MATA_Procurement_Manual-Policy-Final_4.2.26.pdf", "April 2, 2026") },
      { id: "mat-board", kind: "approval", from: 100_000, above: false, who: "Board", text: "The board approves purchases of $100,000 or more.", quote: "Approve all purchases of $100,000.00 or greater by awarding contracts and contract amendments", source: read("MATA Procurement Manual", "https://www.matatransit.com/assets/2/6/MATA_Procurement_Manual-Policy-Final_4.2.26.pdf", "April 2, 2026") },
    ],
    missing: ["MATA's detailed terms for joint purchases and government price schedules, which its manual lists as methods."],
    notes: [
      "A contract runs five years at most.",
      "A change order over $50,000, or over 10%, goes to the chief executive.",
    ],
  },
  {
    agency: "Henrico County", state: "VA", entity: "county", metro: "Richmond", read_on: "2026-12-26", main: read("Henrico County Code, chapter 16, Public Procurement", "https://henrico.gov/pdfs/countyattorney/Chpt016PublicProcurement.pdf", "May 29, 2024"),
    rules: [
      { id: "hnr-director", kind: "approval", from: 0, above: false, who: "Purchasing director", text: "The purchasing director awards contracts, except construction expected to cost over $200,000 and professional services over $80,000.", quote: "expected to exceed $200,000.00", source: read("Henrico County Code, chapter 16, Public Procurement", "https://henrico.gov/pdfs/countyattorney/Chpt016PublicProcurement.pdf", "May 29, 2024") },
      { id: "hnr-coop", kind: "coop", from: null, above: false, text: "The county can buy from another public body's contract if its solicitation said it was a cooperative procurement.", quote: "specified that the procurement was a cooperative procurement", source: read("Henrico County Code, chapter 16, Public Procurement", "https://henrico.gov/pdfs/countyattorney/Chpt016PublicProcurement.pdf", "May 29, 2024") },
      { id: "hnr-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $10,000, the department asks for one quote, spoken or written.", quote: "Departments shall solicit a minimum of one (1) quote/proposal (written or oral).", source: read("Henrico County Purchasing, Frequently Asked Questions", "https://henrico.us/finance/divisions/purchasing/frequently-asked-questions/", null) },
      { id: "hnr-four", kind: "quotes", from: 10_000, above: true, quotes: 4, text: "Over $10,000 and up to $200,000, the county asks for four written quotes, one from a county, small, women-owned or minority-owned business. Over $100,000, the Purchasing Division does it.", quote: "Departments shall solicit a minimum of four (4) written quotes/proposals.", source: read("Henrico County Purchasing, Frequently Asked Questions", "https://henrico.us/finance/divisions/purchasing/frequently-asked-questions/", null) },
      { id: "hnr-formal", kind: "formal", from: 200_000, above: true, text: "Over $200,000, the Purchasing Division takes formal bids or proposals. The line for professional services is $80,000.", quote: "Purchases greater than $200,000 The Purchasing Division completes a formal IFB", source: read("Henrico County Purchasing, Frequently Asked Questions", "https://henrico.us/finance/divisions/purchasing/frequently-asked-questions/", null) },
    ],
    missing: [],
    notes: ["For professional services, one written proposal is enough up to $10,000, and four firms are asked up to $80,000."],
  },
  {
    agency: "City of Rochester", state: "NY", entity: "municipality", metro: "Rochester", read_on: "2026-12-26", main: read("City of Rochester Purchasing Law page", "https://cityofrochester.gov/purchasinglaw", null),
    rules: [
      { id: "roc-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "Below the bid limit, the purchasing agent gets competing prices by written or telephone quotes.", quote: "Obtain competition for other purchases - written quotes, telephone quotes, etc.", source: read("City of Rochester Purchasing Law page", "https://cityofrochester.gov/purchasinglaw", null) },
      { id: "roc-formal", kind: "formal", from: 20_000, above: true, text: "Over $20,000 a year, the city advertises for sealed bids. The line for public works is $35,000.", quote: "Advertise for written, sealed bids on any purchase of goods or services costing more than $20,000 in annual requirements.", source: read("City of Rochester Purchasing Law page", "https://cityofrochester.gov/purchasinglaw", null) },
      { id: "roc-agent", kind: "approval", from: 0, above: false, who: "Purchasing agent", text: "The purchasing agent is the only city official who can buy.", quote: "Shall be the only City official to purchase or lease materials, supplies, equipment, public works, and contractual services.", source: read("City of Rochester Purchasing Law page", "https://cityofrochester.gov/purchasinglaw", null) },
    ],
    missing: ["How many quotes the city wants, and whether that changes with the amount.", "Whether the city can use co-ops."],
    notes: ["The page shows no date."],
  },
  {
    agency: "Monroe County", state: "NY", entity: "county", metro: "Rochester", read_on: "2026-12-26", main: read("Monroe County Procurement Policy", "https://www.monroecounty.gov/files/purch/MC%20Procurement%20Policy%202024.pdf", "September 20, 2024"),
    rules: [
      { id: "mnr-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $3,000, the county gets one written quote. Only petty cash purchases of $25 or less need none.", quote: "A written cost quotation shall be obtained before any purchase and shall be maintained by the requesting department.", source: read("Monroe County Procurement Policy", "https://www.monroecounty.gov/files/purch/MC%20Procurement%20Policy%202024.pdf", "September 20, 2024") },
      { id: "mnr-three", kind: "quotes", from: 3_000, above: true, quotes: 3, text: "Over $3,000 and up to $20,000, the county gets at least three written quotes.", quote: "at least three (3) legitimate and competitive written quotations", source: read("Monroe County Procurement Policy", "https://www.monroecounty.gov/files/purch/MC%20Procurement%20Policy%202024.pdf", "September 20, 2024") },
      { id: "mnr-formal", kind: "formal", from: 20_000, above: true, text: "Over $20,000, the county takes sealed bids.", quote: "Purchase and public works contracts that exceed $20,000 shall be procured through sealed public bid.", source: read("Monroe County Procurement Policy", "https://www.monroecounty.gov/files/purch/MC%20Procurement%20Policy%202024.pdf", "September 20, 2024") },
      { id: "mnr-coop", kind: "coop", from: null, above: false, text: "The county can buy goods, and related installation or repair, from federal, state, county and other local contracts.", quote: "federal, state, county or political subdivision contracts", source: read("Monroe County Procurement Policy", "https://www.monroecounty.gov/files/purch/MC%20Procurement%20Policy%202024.pdf", "September 20, 2024") },
    ],
    missing: ["Who approves ordinary goods by amount. The County Legislature approves professional services over $20,000."],
    notes: ["One section gives $35,000 for public works, from state law, and another gives $20,000."],
  },
  {
    agency: "Utah Transit Authority", aka: ["UTA"], state: "UT", entity: "special_district", metro: "Salt Lake City", read_on: "2026-12-26", main: once("Utah Transit Authority Board Policy 2.2, Contract Authority, Procurement and Grants", "https://accounts.rideuta.com/-/media/Files/Board-of-Trustees/Policies/MASTER_Board_Policies_May_2025.pdf", "May 28, 2025"),
    rules: [
      { id: "uta-board", kind: "approval", from: 250_000, above: true, who: "Board of Trustees", text: "The Board of Trustees approves contracts over $250,000 in total.", quote: "The Board of Trustees will review and approve contracts that exceed a total value of $250,000", source: once("Utah Transit Authority Board Policy 2.2, Contract Authority, Procurement and Grants", "https://accounts.rideuta.com/-/media/Files/Board-of-Trustees/Policies/MASTER_Board_Policies_May_2025.pdf", "May 28, 2025") },
    ],
    missing: ["Quote and bid amounts, and co-ops. They are in a separate policy, UTA.02.05 Procurement, which wasn't found.", "Who approves up to $250,000."],
    notes: [],
  },
  {
    agency: "City of Tulsa", state: "OK", entity: "municipality", metro: "Tulsa", read_on: "2026-12-26", main: read("City of Tulsa Vendor FAQs page", "https://cityoftulsa.org/government/departments/finance/selling-to-the-city/vendor-faqs/", "May 29, 2024"),
    rules: [
      { id: "tul-four", kind: "quotes", from: 2_500, above: false, quotes: 4, text: "From $2,500 to $25,000, buyers get at least four quotes by email.", quote: "at least four price quotes over email", source: read("City of Tulsa Vendor FAQs page", "https://cityoftulsa.org/government/departments/finance/selling-to-the-city/vendor-faqs/", "May 29, 2024") },
      { id: "tul-formal", kind: "formal", from: 25_000, above: false, text: "At $25,000 or more, the city runs a formal competition with sealed bids or proposals.", quote: "$25,000 or Above - Formal Competitive Process", source: read("City of Tulsa Vendor FAQs page", "https://cityoftulsa.org/government/departments/finance/selling-to-the-city/vendor-faqs/", "May 29, 2024") },
      { id: "tul-mayor", kind: "approval", from: 100_000, above: false, who: "Mayor", elected: true, text: "At $100,000 or more, a purchase needs a contract signed by the mayor.", quote: "ANY purchase equal or above $100,000 requires a contract signed by the Mayor.", source: read("City of Tulsa Vendor FAQs page", "https://cityoftulsa.org/government/departments/finance/selling-to-the-city/vendor-faqs/", "May 29, 2024") },
    ],
    missing: ["Whether a purchase under $2,500 needs a quote. The page says staff use a purchasing card.", "The city's purchasing ordinance, title 6, chapter 4, which governs. Check the amounts against it.", "Whether the city can use co-ops."],
    notes: [],
  },
  {
    agency: "City of Grand Rapids", state: "MI", entity: "municipality", metro: "Grand Rapids", read_on: "2026-12-26", main: read("City of Grand Rapids Doing Business with the City page", "https://www.grandrapidsmi.gov/grow-and-thrive/doing-business-with-the-city/", null),
    rules: [
      { id: "grr-small", kind: "discretion", from: 0, above: false, text: "Up to $500, the city needs no competition.", quote: "All purchases of goods and services over $500 require competition.", source: read("City of Grand Rapids Doing Business with the City page", "https://www.grandrapidsmi.gov/grow-and-thrive/doing-business-with-the-city/", null) },
      { id: "grr-informal", kind: "quotes", from: 500, above: true, quotes: null, text: "Over $500 and up to $50,000, the city takes informal bids or written quotes.", quote: "All purchases of goods and services over $500 require competition.", source: read("City of Grand Rapids Doing Business with the City page", "https://www.grandrapidsmi.gov/grow-and-thrive/doing-business-with-the-city/", null) },
      { id: "grr-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the city runs a formal solicitation.", quote: "Purchases for goods and services valued over $50,000 will be solicited through a Formal Solicitation.", source: read("City of Grand Rapids Doing Business with the City page", "https://www.grandrapidsmi.gov/grow-and-thrive/doing-business-with-the-city/", null) },
      { id: "grr-commission", kind: "approval", from: 50_000, above: true, who: "City Commission", elected: true, text: "The City Commission approves the award of a formal solicitation.", quote: "After the bids are received, they are evaluated, and a recommendation is made to the City Commission for award to the best bidder meeting specifications. Upon approval of the City Commission a purchase order is issued to awarded vendor.", source: read("City of Grand Rapids Doing Business with the City page", "https://www.grandrapidsmi.gov/grow-and-thrive/doing-business-with-the-city/", null) },
    ],
    missing: ["Which method applies from $10,000 to $50,000. The page is unclear.", "How many quotes the city wants.", "Whether the city can use co-ops."],
    notes: ["The page shows no date.", "City Commission Policy 700-09, last changed in October 2015, lets trained staff buy goods up to $2,500 on the lowest quote.", "A district the city helps run, such as a corridor improvement authority, follows its own policy: three quotes from $1,000 and bids over $15,000."],
  },
  {
    agency: "Grand Rapids Public Schools", state: "MI", entity: "school_district", metro: "Grand Rapids", read_on: "2026-12-26", main: once("Grand Rapids Public Schools Policy 3660, Bids, Quotations, and Local Preference", "https://grps-cdn.fxbrt.com/downloads/boe/section_3000_fiscal_management/policy_3660-_bidsquotations_and_local_preference_6-2018_ada.pdf", "June 18, 2018"),
    rules: [
      { id: "grs-coop", kind: "coop", from: null, above: false, text: "The district can use co-ops, and a co-op's own bidding counts as a competitive bid. The board approves memberships.", quote: "Third party bidding shall constitute a competitive bid", source: once("Grand Rapids Public Schools Policy 3660, Bids, Quotations, and Local Preference", "https://grps-cdn.fxbrt.com/downloads/boe/section_3000_fiscal_management/policy_3660-_bidsquotations_and_local_preference_6-2018_ada.pdf", "June 18, 2018") },
      { id: "grs-super", kind: "approval", from: 0, above: false, who: "Superintendent", text: "The superintendent or a designee approves a purchase up to the state's yearly bid limit for schools.", quote: "Superintendent or designee shall authorize the purchase, lease, or agreement that is equal", source: read("Grand Rapids Public Schools Policy 3610, Purchasing Goods and Services", "https://grps-cdn.fxbrt.com/downloads/transparency/other_information/procurement_policy.pdf", "April 10, 2017") },
      { id: "grs-board", kind: "approval", from: 31_321, above: true, who: "Board of education", elected: true, text: "The board approves a purchase over the state's yearly bid limit for schools, $31,321 in the state's latest memo.", quote: "inter-agency agreements when the initial order, contract, or agreement exceeds the base", source: read("Grand Rapids Public Schools Policy 3610, Purchasing Goods and Services", "https://grps-cdn.fxbrt.com/downloads/transparency/other_information/procurement_policy.pdf", "April 10, 2017") },
    ],
    missing: ["The amount where quotes start. The policy points to the federal micro-purchase limit, with quotes from at least three vendors."],
    notes: ["Local vendors get a 5% bid discount, except where federal money pays.", "On construction, the discount for local firms stops at 5% or $25,000 a bid, whichever is lower (Policy 3670).", "The $31,321 figure is the state's, and it changes each year. The policy names no amount."],
  },
  {
    agency: "City of Greenville", state: "SC", entity: "municipality", metro: "Greenville", read_on: "2026-12-26", main: read("City of Greenville Administrative Procedures Manual, Finance 4, Procurement", "https://www.greenvillesc.gov/asset/84af6046-9877-4092-8cfe-96a6b508055b", "June 8, 2026"),
    rules: [
      { id: "grvc-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $5,000, one quote is enough if the cost is reasonable.", quote: "the cost for same are objectively reasonable", source: read("City of Greenville Administrative Procedures Manual, Finance 4, Procurement", "https://www.greenvillesc.gov/asset/84af6046-9877-4092-8cfe-96a6b508055b", "June 8, 2026") },
      { id: "grvc-three", kind: "quotes", from: 5_000, above: true, quotes: 3, text: "Over $5,000 and up to $50,000, the city gets three written quotes.", quote: "Goods and services costing more than $5,001, but less than or equal to $50,000 can be procured with three (3) written quotes, approved by the Purchasing Division.", source: read("City of Greenville Administrative Procedures Manual, Finance 4, Procurement", "https://www.greenvillesc.gov/asset/84af6046-9877-4092-8cfe-96a6b508055b", "June 8, 2026") },
      { id: "grvc-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the city takes formal bids or proposals.", quote: "shall be used, when applicable, for the procurement of goods and services in excess of $50,000", source: read("City of Greenville Administrative Procedures Manual, Finance 4, Procurement", "https://www.greenvillesc.gov/asset/84af6046-9877-4092-8cfe-96a6b508055b", "June 8, 2026") },
      { id: "grvc-purchasing", kind: "approval", from: 0, above: false, who: "Purchasing Division", text: "The Purchasing Division approves awards up to $50,000.", quote: "The Purchasing Division shall approve awards up to $50,000", source: read("City of Greenville Administrative Procedures Manual, Finance 4, Procurement", "https://www.greenvillesc.gov/asset/84af6046-9877-4092-8cfe-96a6b508055b", "June 8, 2026") },
      { id: "grvc-cfo", kind: "approval", from: 50_000, above: true, who: "Chief financial officer", text: "The chief financial officer also approves awards over $50,000.", quote: "the CFO shall additionally approve awards over $50,000; and the City Manager shall additionally approve all awards over $250,000.", source: read("City of Greenville Administrative Procedures Manual, Finance 4, Procurement", "https://www.greenvillesc.gov/asset/84af6046-9877-4092-8cfe-96a6b508055b", "June 8, 2026") },
      { id: "grvc-manager", kind: "approval", from: 250_000, above: true, who: "City manager", text: "The city manager also approves awards over $250,000.", quote: "the CFO shall additionally approve awards over $50,000; and the City Manager shall additionally approve all awards over $250,000.", source: read("City of Greenville Administrative Procedures Manual, Finance 4, Procurement", "https://www.greenvillesc.gov/asset/84af6046-9877-4092-8cfe-96a6b508055b", "June 8, 2026") },
      { id: "grvc-coop", kind: "coop", from: null, above: false, text: "The city can use state, federal and co-op contracts once the Purchasing Division approves.", quote: "Requesting departments are authorized to request purchases through available Federal/GSA, State and cooperative purchasing agreements. These requests must be approved by the Purchasing Division", source: read("City of Greenville Administrative Procedures Manual, Finance 4, Procurement", "https://www.greenvillesc.gov/asset/84af6046-9877-4092-8cfe-96a6b508055b", "June 8, 2026") },
    ],
    missing: ["Whether the city council approves any award. The policy gives no amount."],
    notes: ["The city's purchasing web page still shows older amounts: no quotes up to $2,500, and bids from $50,000."],
  },
  {
    agency: "Metropolitan District Commission", aka: ["Hartford County Metropolitan District", "The Metropolitan District", "The Metropolitan District Commission"], state: "CT", entity: "special_district", metro: "Hartford", read_on: "2026-12-26", main: once("General Ordinances of the Metropolitan District", "https://themdc.org/app/uploads/2024/02/General-Ordinances-2024.pdf", "2024"),
    rules: [
      { id: "mdch-formal", kind: "formal", from: 25_000, above: true, text: "Over $25,000, the district buys supplies and services after public bids.", quote: "if the expenditure for such supplies and services exceeds twenty-five thousand dollars", source: once("General Ordinances of the Metropolitan District", "https://themdc.org/app/uploads/2024/02/General-Ordinances-2024.pdf", "2024") },
      { id: "mdch-coop", kind: "coop", from: null, above: false, text: "The district can use state, federal and co-op contracts when they save more than they cost to run.", quote: "the District shall be allowed to participate in and utilize such contract for the purchase of goods and/or services", source: once("General Ordinances of the Metropolitan District", "https://themdc.org/app/uploads/2024/02/General-Ordinances-2024.pdf", "2024") },
    ],
    missing: ["Quote steps up to $25,000.", "When the District Board approves an ordinary purchase."],
    notes: [],
  },
  {
    agency: "Louisville Metro Government", aka: ["Louisville/Jefferson County Metro Government", "Louisville Jefferson County Metro Government"], state: "KY", entity: "municipality", metro: "Louisville", read_on: "2026-12-26", main: read("Louisville Metro Procurement Policy & Manual, Revision 9", "https://louisvilleky.gov/sites/default/files/2026-06/Procurement%20Policy%20Manual%20202606.pdf", "August 2026"),
    rules: [
      { id: "lou-small", kind: "discretion", from: 0, above: false, text: "Up to $7,500, a department can buy from the supplier of its choice.", quote: "may make non-contract purchases of goods and services not to exceed $7,500 from the supplier of choice", source: read("Louisville Metro Procurement Policy & Manual, Revision 9", "https://louisvilleky.gov/sites/default/files/2026-06/Procurement%20Policy%20Manual%20202606.pdf", "August 2026") },
      { id: "lou-three", kind: "quotes", from: 7_500, above: true, quotes: 3, text: "Over $7,500 and up to $50,000, a department gets at least three quotes.", quote: "A minimum of three (3) quotes are required for goods and services between $7,501 and $50,000.", source: read("Louisville Metro Procurement Policy & Manual, Revision 9", "https://louisvilleky.gov/sites/default/files/2026-06/Procurement%20Policy%20Manual%20202606.pdf", "August 2026") },
      { id: "lou-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000 in a fiscal year, the city takes bids or proposals, or uses an approved state or co-op contract.", quote: "All purchases exceeding $50,000 in a fiscal year shall be made using one of the following four methods", source: read("Louisville Metro Procurement Policy & Manual, Revision 9", "https://louisvilleky.gov/sites/default/files/2026-06/Procurement%20Policy%20Manual%20202606.pdf", "August 2026") },
      { id: "lou-coop", kind: "coop", from: null, above: false, text: "The city can use state and co-op contracts, once purchasing checks the competition, the price and the terms.", quote: "It is a best practice to consider the use of cooperative procurement contracts, on a case-by-case basis.", source: read("Louisville Metro Procurement Policy & Manual, Revision 9", "https://louisvilleky.gov/sites/default/files/2026-06/Procurement%20Policy%20Manual%20202606.pdf", "August 2026") },
      { id: "lou-federal", kind: "federal", from: 0, above: false, text: "With federal money, the manual uses the federal limits of $15,000 and $350,000, and the city's stricter ones still apply.", quote: "does not exceed the micro-purchase threshold (currently $15,000)", source: read("Louisville Metro Procurement Policy & Manual, Revision 9", "https://louisvilleky.gov/sites/default/files/2026-06/Procurement%20Policy%20Manual%20202606.pdf", "August 2026") },
    ],
    missing: ["Who approves a competitively bid contract. The Metro Council approves non-competitive contracts over $50,000."],
    notes: [
      "Metro Technology Services reviews every technology purchase first.",
      "A supplier paid more than $50,000 a year must first be prequalified by the Human Relations Commission.",
      "Of three quotes, the department tries to get one from the city’s list of certified firms.",
      "A contract runs one year, with up to four one-year renewals.",
      "The county attorney reviews each contract.",
    ],
  },
  {
    agency: "Shelby County", state: "TN", entity: "county", metro: "Memphis", read_on: "2026-12-26", main: once("Shelby County Bidding Procedures page", "https://www.shelbycountytn.gov/202/Bidding-Procedures", null),
    rules: [
      { id: "shc-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $50,000, the county asks vendors for informal bids.", quote: "Informal bids (quotes) are solicited from Vendors for any purchases below $50,000.", source: once("Shelby County Bidding Procedures page", "https://www.shelbycountytn.gov/202/Bidding-Procedures", null) },
      { id: "shc-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the county takes formal bids or proposals.", quote: "any purchases at, or over, $50,000", source: once("Shelby County Bidding Procedures page", "https://www.shelbycountytn.gov/202/Bidding-Procedures", null) },
    ],
    missing: ["How many quotes the county wants.", "Who approves by amount, and whether the county can use co-ops."],
    notes: ["The page shows no date."],
  },
  {
    agency: "Sarpy County", state: "NE", entity: "county", metro: "Omaha", read_on: "2026-12-26", main: read("Sarpy County Purchasing page", "https://www.sarpy.gov/270/Purchasing", null),
    rules: [
      { id: "sar-small", kind: "discretion", from: 0, above: false, text: "Under $15,000, the county buys on the open market.", quote: "Purchases under $15,000 can be made in the open market.", source: read("Sarpy County Purchasing page", "https://www.sarpy.gov/270/Purchasing", null) },
      { id: "sar-three", kind: "quotes", from: 15_000, above: false, quotes: 3, text: "From $15,000 to $70,000, the department gets three informal quotes.", quote: "Purchases between $15,000 - $70,000 require the requesting department to seek 3 informal quotes.", source: read("Sarpy County Purchasing page", "https://www.sarpy.gov/270/Purchasing", null) },
      { id: "sar-formal", kind: "formal", from: 70_000, above: true, text: "Over $70,000 across the county, purchases take sealed bids.", quote: "Cumulative County purchases over $70,000 require sealed bids.", source: read("Sarpy County Purchasing page", "https://www.sarpy.gov/270/Purchasing", null) },
      { id: "sar-coop", kind: "coop", from: null, above: false, text: "No bid is needed when a co-op, a federal GSA contract or the state has already set the price.", quote: "the price has been set by a cooperative agreement", source: read("Sarpy County Purchasing page", "https://www.sarpy.gov/270/Purchasing", null) },
    ],
    missing: ["Who approves by amount."],
    notes: ["The page shows no date."],
  },
  {
    agency: "Omaha Public Schools", state: "NE", entity: "school_district", metro: "Omaha", read_on: "2026-12-26", main: once("Omaha Public Schools Policy 7000, Purchasing and Contracting", "https://www.ops.org/board/policies/details-page/~board/series-7000/post/7000-purchasing-and-contracting-policies", "May 18, 2026"),
    rules: [
      { id: "ops-two", kind: "quotes", from: 0, above: false, quotes: 2, text: "Under $10,000, the district gets at least two spoken quotes where practical.", quote: "at least two (2) verbal competitive quotes from qualified vendors", source: once("Omaha Public Schools Policy 7000, Purchasing and Contracting", "https://www.ops.org/board/policies/details-page/~board/series-7000/post/7000-purchasing-and-contracting-policies", "May 18, 2026") },
      { id: "ops-several", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 to $50,000, the district gets several quotes by email, phone or fax.", quote: "multiple competitive quotes from qualified vendors in the form of e-mail, phone or fax quotes", source: once("Omaha Public Schools Policy 7000, Purchasing and Contracting", "https://www.ops.org/board/policies/details-page/~board/series-7000/post/7000-purchasing-and-contracting-policies", "May 18, 2026") },
      { id: "ops-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the district takes competitive bids.", quote: "greater than $50,000", source: once("Omaha Public Schools Policy 7000, Purchasing and Contracting", "https://www.ops.org/board/policies/details-page/~board/series-7000/post/7000-purchasing-and-contracting-policies", "May 18, 2026") },
      { id: "ops-super", kind: "approval", from: 0, above: false, who: "Superintendent", text: "The superintendent signs contracts under $50,000.", quote: "The Superintendent or a designee signs contracts under $50,000.", source: once("Omaha Public Schools Policy 7000, Purchasing and Contracting", "https://www.ops.org/board/policies/details-page/~board/series-7000/post/7000-purchasing-and-contracting-policies", "May 18, 2026") },
      { id: "ops-board", kind: "approval", from: 50_000, above: false, who: "School board", elected: true, text: "The school board approves contracts of $50,000 or more.", quote: "$50,000 or more", source: once("Omaha Public Schools Policy 7000, Purchasing and Contracting", "https://www.ops.org/board/policies/details-page/~board/series-7000/post/7000-purchasing-and-contracting-policies", "May 18, 2026") },
      { id: "ops-coop", kind: "coop", from: null, above: false, text: "A co-op or state contract needs no bid when its price came from proper bidding renewed in the past four years.", quote: "renewed within the past four years", source: once("Omaha Public Schools Policy 7000, Purchasing and Contracting", "https://www.ops.org/board/policies/details-page/~board/series-7000/post/7000-purchasing-and-contracting-policies", "May 18, 2026") },
    ],
    missing: [],
    notes: ["One section puts the board's line at more than $50,000, and another at $50,000 or more."],
  },
  {
    agency: "City of Richmond", state: "VA", entity: "municipality", metro: "Richmond", read_on: "2026-12-26", main: read("Richmond City Auditor report 2023-07, Procurement Services", "http://rva.gov/sites/default/files/2022-12/2023-07%20Procurement%20Services%2012.2.22.pdf", "December 2, 2022"),
    rules: [
      { id: "ric-small", kind: "quotes", from: 0, above: false, quotes: null, text: "Departments handle small purchases of $100,000 or less themselves.", quote: "small purchases (≤ $100,000)", source: read("Richmond City Auditor report 2023-07, Procurement Services", "http://rva.gov/sites/default/files/2022-12/2023-07%20Procurement%20Services%2012.2.22.pdf", "December 2, 2022") },
      { id: "ric-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, goods and most services need a formal procurement. The line for professional services is $80,000.", quote: "over $100,000", source: read("Richmond City Auditor report 2023-07, Procurement Services", "http://rva.gov/sites/default/files/2022-12/2023-07%20Procurement%20Services%2012.2.22.pdf", "December 2, 2022") },
    ],
    missing: ["The rules themselves. They are in chapter 21 of the city's code, on a site closed to automated readers.", "How many quotes a small purchase takes. A 2019 audit listed one up to $5,000 and three up to $50,000.", "Who approves by amount, and whether the city can use co-ops."],
    notes: ["The amounts come from an auditor's report that describes the rules."],
  },
  {
    agency: "Chesterfield County", state: "VA", entity: "county", metro: "Richmond", read_on: "2026-12-26", main: read("Chesterfield County Procurement Manual", "https://www.chesterfield.gov/DocumentCenter/View/4712/Chesterfield-County-Procurement-Manual-PDF", "August 2026"),
    rules: [
      { id: "chf-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $10,000, a department gets at least one quote.", quote: "at least one quote from a Supplier", source: read("Chesterfield County Procurement Manual", "https://www.chesterfield.gov/DocumentCenter/View/4712/Chesterfield-County-Procurement-Manual-PDF", "August 2026") },
      { id: "chf-four", kind: "quotes", from: 10_000, above: true, quotes: 4, text: "Over $10,000 and up to $200,000, the county asks at least four sources in writing. Up to $50,000, one quote from a Chesterfield or diverse business is enough.", quote: "a minimum of four valid sources, in writing", source: read("Chesterfield County Procurement Manual", "https://www.chesterfield.gov/DocumentCenter/View/4712/Chesterfield-County-Procurement-Manual-PDF", "August 2026") },
      { id: "chf-formal", kind: "formal", from: 200_000, above: true, text: "Over $200,000, the county uses sealed bids or competitive negotiation.", quote: "A purchase exceeding the Small Purchase Limit requiring competition through Competitive Sealed Bidding or Competitive Negotiation.", source: read("Chesterfield County Procurement Manual", "https://www.chesterfield.gov/DocumentCenter/View/4712/Chesterfield-County-Procurement-Manual-PDF", "August 2026") },
      { id: "chf-dept", kind: "approval", from: 0, above: false, who: "Department", text: "Departments can buy up to $50,000 themselves.", quote: "Using Departments have Delegated Purchasing Authority to make purchases up to $50,000. All purchases above $50,000 shall be executed by the Procurement Department.", source: read("Chesterfield County Procurement Manual", "https://www.chesterfield.gov/DocumentCenter/View/4712/Chesterfield-County-Procurement-Manual-PDF", "August 2026") },
      { id: "chf-director", kind: "approval", from: 50_000, above: true, who: "Procurement director", text: "The procurement director awards and signs county contracts.", quote: "The Procurement Director or designee shall be authorized to award and sign all County Procurement Contracts.", source: read("Chesterfield County Procurement Manual", "https://www.chesterfield.gov/DocumentCenter/View/4712/Chesterfield-County-Procurement-Manual-PDF", "August 2026") },
      { id: "chf-coop", kind: "coop", from: null, above: false, text: "The county can use another public body's contract that meets state law and its own requirements.", quote: "meets the legal and business requirements of the County", source: read("Chesterfield County Procurement Manual", "https://www.chesterfield.gov/DocumentCenter/View/4712/Chesterfield-County-Procurement-Manual-PDF", "August 2026") },
    ],
    missing: ["The county's federal grant policy, 12-24."],
    notes: ["The Board of Supervisors or School Board approves construction over $1,500,000, and consulting and professional services over $500,000."],
  },
  {
    agency: "City of Tucson", state: "AZ", entity: "municipality", metro: "Tucson", read_on: "2026-12-26", main: once("City of Tucson Methods of Purchasing page", "https://www.tucsonaz.gov/Departments/Business-Services-Department/Procurement/IFBRFPRFQs", null),
    rules: [
      { id: "tuc-three", kind: "quotes", from: 0, above: false, quotes: 3, text: "Up to $100,000, the city gets quotes from at least three vendors where possible.", quote: "securing quotes from at least three (3) vendors whenever possible", source: once("City of Tucson Methods of Purchasing page", "https://www.tucsonaz.gov/Departments/Business-Services-Department/Procurement/IFBRFPRFQs", null) },
      { id: "tuc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city takes formal bids or proposals.", quote: "Formal IFBs and RFPs are for purchases in excess of $100,000.", source: once("City of Tucson Methods of Purchasing page", "https://www.tucsonaz.gov/Departments/Business-Services-Department/Procurement/IFBRFPRFQs", null) },
      { id: "tuc-director", kind: "approval", from: 100_000, above: true, who: "Business services director", text: "The business services director awards a formal solicitation.", quote: "an award by the Business Services Director", source: once("City of Tucson Methods of Purchasing page", "https://www.tucsonaz.gov/Departments/Business-Services-Department/Procurement/IFBRFPRFQs", null) },
    ],
    missing: ["Whether a small purchase needs no quotes. The page gives no amounts below $100,000.", "The city's procurement code, chapter 28, on a site closed to automated readers. It holds the co-op rule and any vote by the mayor and council."],
    notes: ["The page shows no date."],
  },
  {
    agency: "Pima County", state: "AZ", entity: "county", metro: "Tucson", read_on: "2026-12-26", main: read("How to Participate in the Pima County Procurement Process", "https://oldcms.pima.gov/UserFiles/Servers/Server_6/File/Government/Procurement/Vendor%20Relations/rHowToDoBusinessWithPC_4.2019.pdf", "April 2019"),
    rules: [
      { id: "pma-quotes", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 a year and under $100,000 for the whole contract, the county sends out a request for quotes.", quote: "For Procurements that result in a contract amount of less than $100,000 for the term of the contract", source: read("How to Participate in the Pima County Procurement Process", "https://oldcms.pima.gov/UserFiles/Servers/Server_6/File/Government/Procurement/Vendor%20Relations/rHowToDoBusinessWithPC_4.2019.pdf", "April 2019") },
      { id: "pma-director", kind: "approval", from: 0, above: false, who: "Procurement director", text: "The procurement director can award contracts up to $250,000 a year.", quote: "All other contracts (i.e. contracts less than $250,000 per year and a term less than five years) may be awarded by the Procurement Director.", source: read("How to Participate in the Pima County Procurement Process", "https://oldcms.pima.gov/UserFiles/Servers/Server_6/File/Government/Procurement/Vendor%20Relations/rHowToDoBusinessWithPC_4.2019.pdf", "April 2019") },
      { id: "pma-board", kind: "approval", from: 250_000, above: true, who: "Board of Supervisors", elected: true, text: "The Board of Supervisors awards contracts over $250,000 a year, or of five years or more.", quote: "contract awards greater than $250,000 per year, or for terms of five years or greater", source: read("How to Participate in the Pima County Procurement Process", "https://oldcms.pima.gov/UserFiles/Servers/Server_6/File/Government/Procurement/Vendor%20Relations/rHowToDoBusinessWithPC_4.2019.pdf", "April 2019") },
    ],
    missing: ["The formal bid line. The guide only says requests for quotes stop at $100,000.", "What the small purchase procedure asks for under $10,000 a year.", "The county's procurement code, on a site closed to automated readers, and its co-op rule."],
    notes: ["The guide is from 2019. The board also approves professional services over $100,000.", "Certified local small businesses have their bid compared at 95% of its amount."],
  },
  {
    agency: "Tucson Unified School District", state: "AZ", entity: "school_district", metro: "Tucson", read_on: "2026-12-26", main: once("Tucson Unified School District Regulation DJE-R, Purchasing Procedures", "https://govboard.tusd1.org/Policies-and-Regulations/Regulation-Code-DJE-R", "October 31, 2023"),
    rules: [
      { id: "tus-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $10,000, the district gets one current price quote.", quote: "Obtain a current price quotation from a reasonable source.", source: once("Tucson Unified School District Regulation DJE-R, Purchasing Procedures", "https://govboard.tusd1.org/Policies-and-Regulations/Regulation-Code-DJE-R", "October 31, 2023") },
      { id: "tus-three", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $100,000, the district gets three or more written quotes.", quote: "Solicit 3 or more current written quotations on vendor letterhead.", source: once("Tucson Unified School District Regulation DJE-R, Purchasing Procedures", "https://govboard.tusd1.org/Policies-and-Regulations/Regulation-Code-DJE-R", "October 31, 2023") },
      { id: "tus-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, the district takes formal sealed bids or proposals.", quote: "Must be procured by formal competitive sealed bid or proposal.", source: once("Tucson Unified School District Regulation DJE-R, Purchasing Procedures", "https://govboard.tusd1.org/Policies-and-Regulations/Regulation-Code-DJE-R", "October 31, 2023") },
      { id: "tus-director", kind: "approval", from: 0, above: false, who: "Director of Purchasing", text: "The purchasing director approves under $150,000.", quote: "shall be approved by the Director of Purchasing or the Purchasing Manager when the transaction is less than $150,000", source: once("Tucson Unified School District Regulation DJE-R, Purchasing Procedures", "https://govboard.tusd1.org/Policies-and-Regulations/Regulation-Code-DJE-R", "October 31, 2023") },
      { id: "tus-cfo", kind: "approval", from: 150_000, above: false, who: "Chief financial officer or superintendent", text: "From $150,000 to $250,000, the chief financial officer or superintendent also approves.", quote: "From $150,000 to $250,000 the Chief Financial Officer or Superintendent must also approve.", source: once("Tucson Unified School District Regulation DJE-R, Purchasing Procedures", "https://govboard.tusd1.org/Policies-and-Regulations/Regulation-Code-DJE-R", "October 31, 2023") },
      { id: "tus-board", kind: "approval", from: 250_000, above: true, who: "Governing Board", elected: true, text: "The Governing Board approves purchases over $250,000, and consultant contracts over $100,000.", quote: "The Governing Board approves procurements above $250,000 and consultant contracts above $100,000.", source: once("Tucson Unified School District Regulation DJE-R, Purchasing Procedures", "https://govboard.tusd1.org/Policies-and-Regulations/Regulation-Code-DJE-R", "October 31, 2023") },
      { id: "tus-coop", kind: "coop", from: null, above: false, text: "The district can use state contracts and approved co-ops after its own checks.", quote: "After appropriate due diligence has been performed by the District", source: once("Tucson Unified School District Regulation DJE-R, Purchasing Procedures", "https://govboard.tusd1.org/Policies-and-Regulations/Regulation-Code-DJE-R", "October 31, 2023") },
    ],
    missing: ["The district's rules for federal money."],
    notes: ["One heading says bids start over $100,000, and another section says at $100,000."],
  },
  {
    agency: "Pima County Community College District", aka: ["Pima Community College", "Pima County Community College"], state: "AZ", entity: "higher_education", metro: "Tucson", read_on: "2026-12-26", main: once("Pima Community College AP 4.01.05, Purchasing", "https://dreambig.pima.edu/about-pima/leadership-policies/policies/administrative-procedures/docs-ap-04/ap-4-01-05.pdf", "May 11, 2022"),
    rules: [
      { id: "pcc-coop", kind: "coop", from: null, above: false, text: "The college must consider co-op or joint purchasing.", quote: "including cooperative or joint purchasing arrangements", source: once("Pima Community College AP 4.01.05, Purchasing", "https://dreambig.pima.edu/about-pima/leadership-policies/policies/administrative-procedures/docs-ap-04/ap-4-01-05.pdf", "May 11, 2022") },
      { id: "pcc-federal", kind: "federal", from: 0, above: false, text: "With federal money, the college uses a method the federal rules name.", quote: "one of the methods of source selection specified in the Uniform Guidance", source: once("Pima Community College AP 4.01.05, Purchasing", "https://dreambig.pima.edu/about-pima/leadership-policies/policies/administrative-procedures/docs-ap-04/ap-4-01-05.pdf", "May 11, 2022") },
    ],
    missing: ["Every amount. The procedure gives none. AP 1.05.02 may hold the signing limits, and it wasn't found."],
    notes: [],
  },
  {
    agency: "Pima Association of Governments", aka: ["PAG"], state: "AZ", entity: "special_district", metro: "Tucson", read_on: "2026-12-26", main: read("PAG Procurement Policy, Revision 2016", "https://pagregion.com/wp-content/docs/pag/2020/12/PAGProcurementGuidelines2016-03-31.pdf", "March 2016"),
    rules: [
      { id: "pag-small", kind: "discretion", from: 0, above: false, text: "Under $1,000, staff can choose one source or get three quotes.", quote: "may obtain three quotes or may opt to sole source the purchase", source: read("PAG Procurement Policy, Revision 2016", "https://pagregion.com/wp-content/docs/pag/2020/12/PAGProcurementGuidelines2016-03-31.pdf", "March 2016") },
      { id: "pag-three", kind: "quotes", from: 1_000, above: false, quotes: 3, text: "From $1,000 to $50,000, staff should get written quotes from three or more vendors.", quote: "should obtain written price quotations from three or more qualified vendors if possible", source: read("PAG Procurement Policy, Revision 2016", "https://pagregion.com/wp-content/docs/pag/2020/12/PAGProcurementGuidelines2016-03-31.pdf", "March 2016") },
      { id: "pag-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, PAG uses a formal process.", quote: "more than $50,000", source: read("PAG Procurement Policy, Revision 2016", "https://pagregion.com/wp-content/docs/pag/2020/12/PAGProcurementGuidelines2016-03-31.pdf", "March 2016") },
      { id: "pag-director", kind: "approval", from: 500, above: false, who: "Executive director", text: "The executive director approves purchases of $500 or more.", quote: "Purchases more than or equal to $500.00 will require the approval of the Executive Director", source: read("PAG Procurement Policy, Revision 2016", "https://pagregion.com/wp-content/docs/pag/2020/12/PAGProcurementGuidelines2016-03-31.pdf", "March 2016") },
      { id: "pag-council", kind: "approval", from: 50_000, above: true, who: "Regional Council", text: "The Regional Council approves purchases expected to cost over $50,000.", quote: "The Regional Council or RTA Board shall approve procurements that are expected to exceed $50,000.", source: read("PAG Procurement Policy, Revision 2016", "https://pagregion.com/wp-content/docs/pag/2020/12/PAGProcurementGuidelines2016-03-31.pdf", "March 2016") },
      { id: "pag-coop", kind: "coop", from: null, above: false, text: "PAG can use another government's contract, or a co-op's, if its process was much like PAG's own.", quote: "may purchase materials or services from existing contracts of other governmental entities", source: read("PAG Procurement Policy, Revision 2016", "https://pagregion.com/wp-content/docs/pag/2020/12/PAGProcurementGuidelines2016-03-31.pdf", "March 2016") },
    ],
    missing: ["The last part of the policy."],
    notes: ["The policy is from 2016. Ask whether its amounts have changed."],
  },
  {
    agency: "Tulsa Public Schools", state: "OK", entity: "school_district", metro: "Tulsa", read_on: "2026-12-26", main: once("Tulsa Public Schools Purchasing page", "https://www.tulsaschools.org/about/teams/finance/purchasing", null),
    rules: [
      { id: "tps-verbal", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $3,000, spoken quotes are allowed.", quote: "Under $3,000: verbal quotes are allowed.", source: once("Tulsa Public Schools Purchasing page", "https://www.tulsaschools.org/about/teams/finance/purchasing", null) },
      { id: "tps-written", kind: "quotes", from: 3_000, above: false, quotes: null, text: "From $3,000 to $50,000, the district gets written quotes.", quote: "Where the total cost of goods or services is less than $50,000.", source: once("Tulsa Public Schools Purchasing page", "https://www.tulsaschools.org/about/teams/finance/purchasing", null) },
      { id: "tps-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the district takes sealed bids.", quote: "Where the estimated total cost of goods and services is more than $50,000", source: once("Tulsa Public Schools Purchasing page", "https://www.tulsaschools.org/about/teams/finance/purchasing", null) },
      { id: "tps-board", kind: "approval", from: 50_000, above: true, who: "Board of Education", elected: true, text: "The Board of Education approves purchases over $50,000.", quote: "All purchases in excess of $50,000 must be approved by the district's board of education.", source: once("Tulsa Public Schools Purchasing page", "https://www.tulsaschools.org/about/teams/finance/purchasing", null) },
    ],
    missing: ["How many quotes the district wants.", "Whether the district can use co-ops."],
    notes: ["The page shows no date."],
  },
  {
    agency: "City of Baltimore", state: "MD", entity: "municipality", metro: "Baltimore", read_on: "2026-12-26", main: once("Baltimore Board of Estimates Regulations on Procurement", "https://s3.amazonaws.com/baltimorecity.gov.if-us-east-1/s3fs-public/2024-02/final_regulations_0.pdf", "July 1, 2019"),
    rules: [
      { id: "blt-informal", kind: "quotes", from: 0, above: false, quotes: null, text: "Up to $50,000, the city uses an informal solicitation.", quote: "Buys that need no advertising use an informal solicitation.", source: once("Baltimore Board of Estimates Regulations on Procurement", "https://s3.amazonaws.com/baltimorecity.gov.if-us-east-1/s3fs-public/2024-02/final_regulations_0.pdf", "July 1, 2019") },
      { id: "blt-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the city runs a formal, advertised solicitation.", quote: "A formal solicitation must be used for any procurement expected to result in a contract valued at more than $50,000", source: once("Baltimore Board of Estimates Regulations on Procurement", "https://s3.amazonaws.com/baltimorecity.gov.if-us-east-1/s3fs-public/2024-02/final_regulations_0.pdf", "July 1, 2019") },
      { id: "blt-board", kind: "approval", from: 50_000, above: true, who: "Board of Estimates", text: "The Board of Estimates approves the award of a formal bid.", quote: "The agency submits the recommended award to the Board of Estimates for consideration.", source: once("Baltimore Board of Estimates Regulations on Procurement", "https://s3.amazonaws.com/baltimorecity.gov.if-us-east-1/s3fs-public/2024-02/final_regulations_0.pdf", "July 1, 2019") },
    ],
    missing: ["How many quotes an informal purchase takes.", "Whether the city can use co-ops."],
    notes: ["The council can change the $50,000 line by ordinance, so ask for the current one."],
  },
  {
    agency: "City of Indianapolis", aka: ["City of Indianapolis - Marion County", "City of Indianapolis and Marion County"], state: "IN", entity: "municipality", metro: "Indianapolis", read_on: "2026-12-26", main: once("City of Indianapolis and Marion County Purchasing Manual", "https://us-east-1-indy.graphassets.com/ActDBC5rvRWeCZlNNnLrDz/cmqtp2tne1ptt07lkj7djn4fy", "June 24, 2026"),
    rules: [
      { id: "ind-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $500, one quote is enough.", quote: "A quote shall be invited from at least one person known to deal in the goods and/or services", source: once("City of Indianapolis and Marion County Purchasing Manual", "https://us-east-1-indy.graphassets.com/ActDBC5rvRWeCZlNNnLrDz/cmqtp2tne1ptt07lkj7djn4fy", "June 24, 2026") },
      { id: "ind-three", kind: "quotes", from: 500, above: false, quotes: 3, text: "From $500 to $50,000, the city gets informal quotes from at least three vendors. The Purchasing Division runs it from $2,500.", quote: "$500 to $2,499.99: informal quotes from at least three vendors, by the agency. $2,500 to $49,999.99: informal quotes from three vendors, by Purchasing.", source: once("City of Indianapolis and Marion County Purchasing Manual", "https://us-east-1-indy.graphassets.com/ActDBC5rvRWeCZlNNnLrDz/cmqtp2tne1ptt07lkj7djn4fy", "June 24, 2026") },
      { id: "ind-sealed", kind: "quotes", from: 50_000, above: false, quotes: null, text: "From $50,000 to $150,000, the city takes sealed written quotes.", quote: "$50,000 to $149,999.99: sealed written quotes.", source: once("City of Indianapolis and Marion County Purchasing Manual", "https://us-east-1-indy.graphassets.com/ActDBC5rvRWeCZlNNnLrDz/cmqtp2tne1ptt07lkj7djn4fy", "June 24, 2026") },
      { id: "ind-formal", kind: "formal", from: 150_000, above: true, text: "Over $150,000, the city takes public bids.", quote: "PUBLIC BIDS (OVER $150,000)", source: once("City of Indianapolis and Marion County Purchasing Manual", "https://us-east-1-indy.graphassets.com/ActDBC5rvRWeCZlNNnLrDz/cmqtp2tne1ptt07lkj7djn4fy", "June 24, 2026") },
      { id: "ind-board", kind: "approval", from: 150_000, above: true, who: "Governing board", text: "The governing board approves a public bid.", quote: "Public Bids require submittal to the governing board for approval", source: once("City of Indianapolis and Marion County Purchasing Manual", "https://us-east-1-indy.graphassets.com/ActDBC5rvRWeCZlNNnLrDz/cmqtp2tne1ptt07lkj7djn4fy", "June 24, 2026") },
    ],
    missing: ["Section 10.2 of the manual, on co-op, interlocal, state and GSA contracts."],
    notes: ["Services follow their own steps with federal money: three quotes from $2,500, qualifications from $50,000 and proposals over $150,000."],
  },
  {
    agency: "City of Kansas City", aka: ["City of Kansas City, Missouri"], state: "MO", entity: "municipality", metro: "Kansas City", read_on: "2026-12-26", main: read("Kansas City Ordinance 230652, City Contracting Processes", "https://clerk.kcmo.gov/LegislationDetail.aspx?ID=6306332&GUID=C80B9E48-F755-44EC-857C-AB7BD943B458&Options=&Search=&FullText=1", "August 3, 2023"),
    rules: [
      { id: "kcm-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, a department can buy with its purchasing card.", quote: "Contracts/Service needs estimated to be less than $5K, perfect for P-Card", source: read("Kansas City Procurement Services, workshop slides", "https://kcmo.gov/home/showpublisheddocument/12686/638485081203900000", null) },
      { id: "kcm-three", kind: "quotes", from: 5_000, above: true, quotes: 3, text: "From $5,000.01 to $160,000, the city can go by three bids, if no contract it holds covers the need.", quote: "Contracts/service needs estimated to be between $5,000.01 and $160K can have three bids", source: read("Kansas City Procurement Services, workshop slides", "https://kcmo.gov/home/showpublisheddocument/12686/638485081203900000", null) },
      { id: "kcm-formal", kind: "formal", from: 160_000, above: false, text: "From $160,000, the city runs a formal solicitation.", quote: "$160K is the formal solicitation threshold", source: read("Kansas City Procurement Services, workshop slides", "https://kcmo.gov/home/showpublisheddocument/12686/638485081203900000", null) },
      { id: "kcm-director", kind: "approval", from: 0, above: false, who: "Department director", text: "Directors can sign most contracts up to $400,000, and construction up to $1,000,000.", quote: "$400,000.00 for all other contracts", source: read("Kansas City Ordinance 230652, City Contracting Processes", "https://clerk.kcmo.gov/LegislationDetail.aspx?ID=6306332&GUID=C80B9E48-F755-44EC-857C-AB7BD943B458&Options=&Search=&FullText=1", "August 3, 2023") },
      { id: "kcm-council", kind: "approval", from: 400_000, above: true, who: "City council", elected: true, text: "The city council approves most contracts over $400,000. The managers can sign for goods up to $1,000,000.", quote: "The city manager and manager of procurement services are authorized to enter into all contracts and cooperative agreements on behalf of the city without city council authorization in which the term does not exceed six years or six one-year terms and the estimated consideration does not exceed $1,000,000.00 for construction contracts, indefinite delivery/indefinite quantity construction contracts, contracts for goods, supplies, materials, or equipment, and $400,000.00 for contracts for services", source: read("Kansas City Ordinance 230652, City Contracting Processes", "https://clerk.kcmo.gov/LegislationDetail.aspx?ID=6306332&GUID=C80B9E48-F755-44EC-857C-AB7BD943B458&Options=&Search=&FullText=1", "August 3, 2023") },
    ],
    missing: ["The current code. The signing limits come from the 2023 ordinance."],
    notes: ["The quote and bid amounts come from slides the city showed vendors, with no date on them.", "Co-op agreements fall under the same signing limits.", "Sole-source professional services over $50,000 need notice to the council."],
  },
  {
    agency: "City of Las Vegas", state: "NV", entity: "municipality", metro: "Las Vegas", read_on: "2026-12-26", main: read("City of Las Vegas Purchasing & Contracts page", "https://www.lasvegasnevada.gov/Business/Purchasing/Purchasing-Resources", null),
    rules: [
      { id: "lvc-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "The city takes quotes for small purchases of $100,000 or less.", quote: "provide quotes for small purchases of $100,000 and under", source: read("City of Las Vegas Purchasing & Contracts page", "https://www.lasvegasnevada.gov/Business/Purchasing/Purchasing-Resources", null) },
    ],
    missing: ["What the city does over $100,000. Its guide for vendors points to state law, chapters 332 and 338.", "How many quotes the city wants, who approves, and whether it can use co-ops."],
    notes: ["The page shows no date."],
  },
  {
    agency: "City of Philadelphia", state: "PA", entity: "municipality", metro: "Philadelphia", read_on: "2026-12-26", main: read("City of Philadelphia, Introducing the Local Business Purchasing Initiative", "https://www.phila.gov/2020-06-17-introducing-the-local-business-purchasing-initiative/", "June 17, 2020"),
    rules: [
      { id: "phc-informal", kind: "quotes", from: 500, above: true, quotes: null, text: "Over $500 and under $75,000, the city takes informal bids. For a certified Local Business Entity, that runs to $100,000.", quote: "raised the threshold when a formal Request for Proposals or bids is required from $34,000 to $75,000 for all businesses and from $34,000 to $100,000 for certified Local Business Entities (LBEs).", source: read("City of Philadelphia, Introducing the Local Business Purchasing Initiative", "https://www.phila.gov/2020-06-17-introducing-the-local-business-purchasing-initiative/", "June 17, 2020") },
      { id: "phc-formal", kind: "formal", from: 75_000, above: false, text: "At $75,000 or more, the city takes formal bids or proposals. The line is $100,000 for certified local businesses.", quote: "raised the threshold when a formal Request for Proposals or bids is required from $34,000 to $75,000 for all businesses and from $34,000 to $100,000 for certified Local Business Entities (LBEs).", source: read("City of Philadelphia, Introducing the Local Business Purchasing Initiative", "https://www.phila.gov/2020-06-17-introducing-the-local-business-purchasing-initiative/", "June 17, 2020") },
    ],
    missing: ["Whether a purchase of $500 or less needs a quote.", "Who approves by amount, and whether the city can use co-ops. The charter and code are on a site closed to automated readers."],
    notes: ["Voters raised the line from $34,000 in November 2019, from July 1, 2020. Older city pages still print $34,000, and the $500 comes from one of them.", "The charter is said to raise the $75,000 each year with prices, so ask for this year's figure."],
  },
  {
    agency: "City of Pittsburgh", state: "PA", entity: "municipality", metro: "Pittsburgh", read_on: "2026-12-26", main: read("Pittsburgh City Controller, City Contracting & Waiver Procedures", "https://www.pittsburghpa.gov/files/assets/city/v/1/controller/documents/25256_waivers__contracts_report_final_with_cover_1.pdf", "June 2024"),
    rules: [
      { id: "ptc-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "Up to $30,000, the city takes quotes for goods and services that aren't professional.", quote: "for one-time purchases of commodities or nonprofessional services under $30,000", source: read("Pittsburgh City Controller, City Contracting & Waiver Procedures", "https://www.pittsburghpa.gov/files/assets/city/v/1/controller/documents/25256_waivers__contracts_report_final_with_cover_1.pdf", "June 2024") },
      { id: "ptc-formal", kind: "formal", from: 30_000, above: true, text: "Over $30,000, the city advertises for proposals. The line is $5,000 for professional services and $250,000 for construction.", quote: "in an amount in excess of $30,000 shall be awarded only after proposals have been advertised on Beacon", source: read("Pittsburgh City Controller, City Contracting & Waiver Procedures", "https://www.pittsburghpa.gov/files/assets/city/v/1/controller/documents/25256_waivers__contracts_report_final_with_cover_1.pdf", "June 2024") },
    ],
    missing: ["How many quotes the city wants.", "Whether the city can use co-ops."],
    notes: ["The amounts come from the controller's report, which cites sections 161.01A, 161.02A and 161.02B of the city's code.", "The city council authorizes contracts by resolution."],
  },
  {
    agency: "Bexar County", state: "TX", entity: "county", metro: "San Antonio", read_on: "2026-12-26", main: once("Bexar County Administrative Policy 8.1", "https://www.bexar.org/DocumentCenter/View/13194/Bexar-County-Administrative-Policy-81-Purchase-of-Goods-and-Services-and-Procurement-of-Professional", "August 4, 2026"),
    rules: [
      { id: "bex-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $10,000, a requisition needs one quote.", quote: "Spot purchase $0 - $10,000: Tier 1, Informal Procurement. Requisitions require one quote", source: once("Bexar County Administrative Policy 8.1", "https://www.bexar.org/DocumentCenter/View/13194/Bexar-County-Administrative-Policy-81-Purchase-of-Goods-and-Services-and-Procurement-of-Professional", "August 4, 2026") },
      { id: "bex-two", kind: "quotes", from: 10_000, above: true, quotes: 2, text: "Over $10,000 and under $50,000, the county gets two quotes.", quote: "$10,000.01 to $49,999.99: two quotes.", source: once("Bexar County Administrative Policy 8.1", "https://www.bexar.org/DocumentCenter/View/13194/Bexar-County-Administrative-Policy-81-Purchase-of-Goods-and-Services-and-Procurement-of-Professional", "August 4, 2026") },
      { id: "bex-three", kind: "quotes", from: 50_000, above: false, quotes: 3, text: "From $50,000 and under $100,000, the county gets three quotes.", quote: "$50,000 to $99,999.99: three quotes.", source: once("Bexar County Administrative Policy 8.1", "https://www.bexar.org/DocumentCenter/View/13194/Bexar-County-Administrative-Policy-81-Purchase-of-Goods-and-Services-and-Procurement-of-Professional", "August 4, 2026") },
      { id: "bex-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, the county runs a formal procurement.", quote: "$100,000 and above: Tier 4, Formal Procurement Requirement", source: once("Bexar County Administrative Policy 8.1", "https://www.bexar.org/DocumentCenter/View/13194/Bexar-County-Administrative-Policy-81-Purchase-of-Goods-and-Services-and-Procurement-of-Professional", "August 4, 2026") },
      { id: "bex-court", kind: "approval", from: 100_000, above: false, who: "Commissioners Court", elected: true, text: "The Commissioners Court awards purchases of $100,000 or more in total.", quote: "meeting or exceeding $100,000 in the aggregate", source: once("Bexar County Administrative Policy 8.1", "https://www.bexar.org/DocumentCenter/View/13194/Bexar-County-Administrative-Policy-81-Purchase-of-Goods-and-Services-and-Procurement-of-Professional", "August 4, 2026") },
      { id: "bex-coop", kind: "coop", from: null, above: false, text: "A co-op can replace formal bids, with at least three quotes from its approved vendors.", quote: "A co-op may be used in place of formal bidding with at least three quotes from its approved vendors", source: once("Bexar County Administrative Policy 8.1", "https://www.bexar.org/DocumentCenter/View/13194/Bexar-County-Administrative-Policy-81-Purchase-of-Goods-and-Services-and-Procurement-of-Professional", "August 4, 2026") },
    ],
    missing: ["Who approves under $100,000."],
    notes: ["Slides from August 2023 gave $50,000 as the formal line. The August 2026 policy is newer."],
  },
];

export const METRO_FINAL_GAPS: LocalGap[] = [
  { agency: "Birmingham-Jefferson County Transit Authority", state: "AL", looked_on: "2026-12-26", found: "The manual the research found belongs to another agency called MAX, in Holland, Michigan. Birmingham's own purchasing rules haven't been found.", url: "https://maxtransit.org/procurement/" },
  { agency: "City of Birmingham", state: "AL", looked_on: "2026-12-26", found: "The city's site is closed to automated readers, and two searches found no purchasing policy.", url: "https://www.birminghamal.gov/work/bidding-opportunities/" },
  { agency: "Jefferson County", state: "AL", looked_on: "2026-12-26", found: "The county has a purchasing process paper for fiscal year 2025, on a site closed to automated readers.", url: "https://paca.jccal.org/Sites/PACA/Documents/Main/Purchasing%20Process%20Narrative%20FY25.pdf" },
  { agency: "Fresno County", state: "CA", looked_on: "2026-12-26", found: "The county's site couldn't be reached, and two searches found no purchasing manual.", url: "https://www.fresnocountyca.gov/Resources/County-Bid-Process" },
  { agency: "Madera County", state: "CA", looked_on: "2026-12-26", found: "The county's purchasing page gives no quote or bid limits. It says the purchasing agent issues agreements for personal services under $50,000.", url: "https://www.maderacounty.com/government/administrative-management/purchasing" },
  { agency: "Fresno Unified School District", state: "CA", looked_on: "2026-12-26", found: "The district's pages on bid limits now open its general departments page, so no limit was read.", url: "https://purchasing.fresnounified.org/bid-limits/" },
  { agency: "Kent County", state: "MI", looked_on: "2026-12-26", found: "The county's purchasing policy and guide are on its new site, which turned the download away. A search result says quotes up to $50,000 and sealed bids above that. Nobody has opened the guide to check.", url: "https://www.kentcountymi.gov/DocumentCenter/View/1544" },
  { agency: "Spartanburg County", state: "SC", looked_on: "2026-12-26", found: "The county's site turned the download away. A search result says one quote under $1,000, two to $5,000, three to $30,000 and sealed bids above that. Nobody has opened the guide to check.", url: "https://www.spartanburgcounty.gov/DocumentCenter/View/12665" },
  { agency: "Jefferson County Public Schools", state: "KY", looked_on: "2026-12-26", found: "The district's purchasing page gives no dollar limits. Its board policy manual wasn't read.", url: "https://www.jefferson.kyschools.us/page/purchasing" },
  { agency: "Transit Authority of River City", state: "KY", looked_on: "2026-12-26", found: "A resolution of April 23, 2025 changed who approves at each amount, without printing the amounts. The policy itself wasn't found.", url: "https://www.ridetarc.org/wp-content/uploads/2025/06/Resolution-2025-9-Procurement-Policy-2025.pdf" },
  { agency: "Douglas County", state: "NE", looked_on: "2026-12-26", found: "The county's purchasing site refused the page, and no policy turned up in searches.", url: "https://www.douglascountypurchasing.org/frequently-asked-questions/70-q-what-is-the-purchasing-process-for-the-douglas-county-purchasing-department" },
  { agency: "Rochester City School District", state: "NY", looked_on: "2026-12-26", found: "The district's purchasing policy, dated December 23, 2021, returned an error when opened.", url: "https://www.rcsdk12.org/cms/lib/NY01001156/Centricity/Domain/22/6700%20%20Purchasing%20Policy%20-%20CLEAN%20COPY%2012-23-21.pdf" },
  { agency: "Rochester-Genesee Regional Transportation Authority", state: "NY", looked_on: "2026-12-26", found: "The authority has a procurement manual from December 2022, on a site closed to automated readers.", url: "https://www.myrts.com/Portals/0/Documents/Procurement-updates/Procurement%20Manual%20-%2022.pdf?ver=2022-12-21-114043-513" },
  { agency: "City of Salt Lake City", state: "UT", looked_on: "2026-12-26", found: "The rules are in chapter 3.24 of the city's code. The city's site and its code site are both closed to automated readers.", url: "https://codelibrary.amlegal.com/codes/saltlakecityut/latest/saltlakecity_ut/0-0-0-44758" },
  { agency: "Granite School District", state: "UT", looked_on: "2026-12-26", found: "The district's site couldn't be reached, so its purchasing policy wasn't read.", url: "https://graniteschools.org/purchasingwarehouse/policy-and-procedure" },
  { agency: "City of Broken Arrow", state: "OK", looked_on: "2026-12-26", found: "The city's purchasing page says it follows its ordinances and state law, and gives no dollar limits.", url: "https://brokenarrowok.gov/business/purchasing-division" },
  { agency: "Metropolitan Tulsa Transit Authority", state: "OK", looked_on: "2026-12-26", found: "The link to the authority's procedures now opens its home page, so they weren't read.", url: "https://www.metrolinkok.org/wp-content/uploads/2022/03/Procedures.pdf" },
  { agency: "Birmingham City Schools", state: "AL", looked_on: "2026-12-26", found: "The district's purchasing, bids and finance pages show no limits and no manual.", url: "https://www.bhamcityschools.org/page/purchasing" },
  { agency: "City of Clovis", state: "CA", looked_on: "2026-12-26", found: "The city has a purchasing manual dated January 1, 2025, on a site closed to automated readers.", url: "https://www.clovisca.gov/Images/Services/Purchasing/Purchasing-Manual-January-1-2025.pdf?t=202507181313040" },
  { agency: "Ottawa County", state: "MI", looked_on: "2026-12-26", found: "The county's purchasing guide opened as a picture with no readable text. Its purchasing page gives no limits.", url: "https://miottawa.org/departments/fiscalservices/pdf/Purchasing-Guide-HTDB-OC.pdf" },
  { agency: "Greenville County School District", state: "SC", looked_on: "2026-12-26", found: "A procurement code was proposed to the board on September 17, 2024. The file didn't open, and nobody has seen whether it was adopted.", url: "https://go.boarddocs.com/sc/greenville/Board.nsf/files/D93PT6661D58/$file/2024.09.17%20Proposed%20GCS%202021%20Model%20SD%20Code.pdf" },
  { agency: "Town of West Hartford", state: "CT", looked_on: "2026-12-26", found: "The town's purchasing page gives no limits. The town code may, on a site closed to automated readers.", url: "https://www.westhartfordct.gov/town-departments/purchasing-procurement" },
  { agency: "Richmond Public Schools", state: "VA", looked_on: "2026-12-26", found: "The district's purchasing pages give no limits, and its policy site returned an error.", url: "https://www.rvaschools.net/procurement" },
  { agency: "City of West Valley City", state: "UT", looked_on: "2026-12-26", found: "The rules are in the city's code, on a site closed to automated readers.", url: "https://westvalleycity.municipal.codes/Code/5-3-101" },
  { agency: "Tulsa County", state: "OK", looked_on: "2026-12-26", found: "Three searches found bid memos and commission packets, and no county purchasing policy.", url: null },
];
