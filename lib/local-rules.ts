// What real governments' own documents say about buying, and the state laws that sit on top of them, each with the words
// it rests on. Most are in the metro areas lib/metros.ts lists. Every line was read on the policy's `read_on` date,
// from the address it names; one marked `excerpt` was seen only as a passage a search returned, and one marked `once` was read by
// Agora's metro research and not opened a second time. The page says which. Nothing here
// is legal advice, and these governments are examples, not customers.
//
// A new government goes here only with its document read and quoted. Anyone else's rules are read on /rules
// (lib/policy-read.ts) and kept with the agency's settings. Client-safe.

import accepted from "@/seed/rules/accepted.json";
import { HANDOFF_POLICIES } from "./local-rules-handoff";
import { DFW_GAPS, DFW_POLICIES } from "./local-rules-dfw";
import { METRO_GAPS, METRO_POLICIES } from "./local-rules-metros";
import { METRO_MORE_GAPS, METRO_MORE_POLICIES } from "./local-rules-metros-more";
import { METRO_FINAL_GAPS, METRO_FINAL_POLICIES } from "./local-rules-metros-final";
import { TEXAS_GAPS, TEXAS_POLICIES } from "./local-rules-texas";
import { FOUND_NZ_POLICIES } from "./local-rules-found-nz";
import { FOUND_POLICIES } from "./local-rules-found";
import { MORE_POLICIES } from "./local-rules-more";
import { DENVER_POLICIES, PHOENIX_POLICIES, WEST_GAPS } from "./local-rules-west";
import type { Buyer, EntityType, Policy, PolicyRule, RuleSource } from "./types";

const READ_ON = "2026-12-25";
const doc = (label: string, url: string, dated: string | null, how: RuleSource["how"] = "official"): RuleSource => ({ label, url, dated, how });

const DALLAS = doc("City of Dallas ordinance amending Code §§ 2-30 to 2-32", "https://files.amlegal.com/pdffiles/Dallas/33255.pdf", "October 8, 2025");
const DALLAS_REPORT = doc("City of Dallas Procurement Accountability Report", "https://dallascityhall.com/government/citymanager/Documents/Council%20Materials/Monthly%20Procurement%20Accountability%20Report%20-%20Information%20as%20of%20October%2031,%202026.pdf", "October 31, 2026");
const DALLAS_COUNTY = doc("Dallas County Purchasing Manual", "https://www.dallascounty.org/Assets/uploads/docs/purchasing/Purchasing-Manual-Revised-2022.pdf", "September 7, 2022");
const FORT_WORTH = doc("City of Fort Worth Administrative Regulation C-13, Procurement of Goods and Services", "https://www.fortworthtexas.gov/files/assets/public/v/2/finance/transparency-information/procurement-transparency/adobe-searchable-file.pdf", "September 25, 2025");
const PLANO = doc("City of Plano Suppliers' Guide", "https://content.civicplus.com/api/assets/adf3fb59-ef04-43d7-8979-d159db7b4823", "June 2026");
const GARLAND = doc("City of Garland City Council policies", "https://www.garlandtx.gov/DocumentCenter/View/23163/2026-Council-rules-of-order-and-policies-FINAL-APPROVED", "2026");
const ARLINGTON = doc("City of Arlington Procurement Policy", "https://www.arlingtontx.gov/files/assets/city/v/3/finance/documents/financial-transparency/contracts-and-procurement/procurement-policy.pdf", "September 16, 2025", "official");
const PLANO_POLICY = doc("City of Plano Policy 330.000, Procurement of Goods and Services", "https://content.civicplus.com/api/assets/74e2899d-9052-43db-9f37-856b40cd9b25", "September 1, 2023");
const GARLAND_AUDIT = doc("City of Garland contract procurement audit", "https://www.garlandtx.gov/DocumentCenter/View/14084/Contract-Procurement-Audit-PDF", "April 27, 2023");
const DENTON_COUNTY = doc("Denton County Purchasing Policies and Procedures", "https://www.dentoncounty.gov/DocumentCenter/View/11425/Purchasing-Policy-and-Procedure-Manual-PDF", "September 16, 2025");
const DENVER = doc("Denver Purchasing Policy and Procedure Manual", "https://www.denvergov.org/content/dam/denvergov/Portals/573/documents/Purchasing%20Policy%20Manual%2009202017.pdf", "September 20, 2017");
const DENVER_XO8 = doc("Denver Executive Order 8, Memorandum 8A", "https://www.denvergov.org/files/assets/public/v/1/executive-orders/documents/2025/xo8-memo-a-2025-final-10k-po-threshold-increasedatesign.pdf", "April 15, 2025");
const DENVER_CODE = doc("Denver Revised Municipal Code, chapter 20, article IV", "https://library.municode.com/co/denver/codes/code_of_ordinances?nodeId=TITIIREMUCO_CH20FI_ARTIVCOPUCO_DIV2PU", "sections last changed January 6, 2025");
const AURORA = doc("City of Aurora Business Policy Memorandum 2-08", "https://cdnsm5-hosted.civiclive.com/UserFiles/Servers/Server_1881137/File/Business%20Services/Purchasing%20Services/WCAG_BPM%202-08%20Purchasing%20Policy%20Effective%2001%2031%202024.pdf", "January 31, 2024");
const auroraCode = (section: string) => doc(`Aurora City Code § ${section}`, `https://aurora.municipal.codes/Code/${section}`, "current through October 26, 2026");
const JEFFCO_POLICY = doc("Jefferson County Procurement Policy", "https://www.jeffco.us/DocumentCenter/View/302/Procurement-Policy-PDF", "December 8, 2026");
const JEFFCO = doc("Jefferson County Procurement Procedures", "https://www.jeffco.us/DocumentCenter/View/303/Purchasing-Procedure-PDF", "December 2026");
const PHOENIX_CODE = doc("Phoenix City Code § 43-11", "https://phoenix.municipal.codes/CC/43-11", "current through June 17, 2026");
const PHOENIX_CONTRACTS = doc("Phoenix City Code § 43-10", "https://phoenix.municipal.codes/CC/43-10", "current through June 17, 2026");
const PHOENIX_CHARTER = doc("Phoenix City Charter, chapter IV, section 12", "https://phoenix.municipal.codes/Charter/IV_Sec12", "current through the November 6, 2018 election");
const PHOENIX_AGENDA = doc("Phoenix City Council formal agenda, item 76", "https://www.phoenix.gov/content/dam/phoenix/cityclerksite/city-council-meeting-files/2026/6-3-2026%20Formal%20AGENDA%20-FINAL.pdf", "June 3, 2026");
const MARICOPA = doc("Maricopa County Procurement Code", "https://www.maricopa.gov/DocumentCenter/View/8358/Maricopa-County-Procurement-Code-PDF", "February 24, 2021");
const MARICOPA_FAQ = doc("Maricopa County procurement questions and answers", "https://www.maricopa.gov/2365/FAQs", null);
const TX_252 = doc("Texas Local Government Code, chapter 252", "https://tcss.legis.texas.gov/resources/LG/htm/LG.252.htm", "read December 25, 2026");
const TX_262 = doc("Texas Local Government Code, chapter 262", "https://tcss.legis.texas.gov/resources/LG/htm/LG.262.htm", "read December 25, 2026");
const TX_271 = doc("Texas Local Government Code § 271.102(c)", "https://tcss.legis.texas.gov/resources/LG/htm/LG.271.htm", "read December 25, 2026");
const DALLAS_CODE = doc("Dallas City Code, chapter 2, article IV", "https://codelibrary.amlegal.com/codes/dallas/latest/dallas_tx/0-0-0-134138", "read December 25, 2026");
const ANNA = doc("City of Anna Purchasing Policy", "https://www.annatexas.gov/DocumentCenter/View/4630", "revised October 2025");
const ADDISON = doc("Town of Addison Purchasing Manual", "https://addisontx.gov/files/sharedassets/main/v/1/finance/documents/purchasing_manual_2023.pdf", "fiscal year 2023");
const TARRANT = doc("Tarrant County Purchasing Policies and Procedures Manual", "https://www.tarrantcountytx.gov/content/dam/main/purchasing/Policies%20and%20Procedures%20Manual/PoliciesProceduresManual.pdf", "August 4, 2026");
const TCC = doc("Tarrant County College Procurement Procedures Manual", "https://www.tccd.edu/documents/community/business/procurement-documents/tcc-procurement-procedures-manual.pdf", "September 1, 2025");
const ADAMS = doc("Adams County Purchasing Policies and Procedures", "https://adamscountyco.gov/wp-content/uploads/2025/09/BF-Policy-Purchasing-Manual-2025.pdf", "posted 2025, revised February 2019");
const ARAPAHOE = doc("How to Do Business With Arapahoe County", "https://files.arapahoeco.gov/Facilities%20and%20Fleet%20Management/How%20to%20Do%20Business%20With%20Arapahoe%20County.pdf", "August 2019");
const DOUGLAS = doc("Douglas County Purchasing Policy", "https://www.douglas.co.us/documents/2025-purchasing-policy.pdf", "January 1, 2025");
const GLENDALE = doc("City of Glendale Finance Administrative Policy 1, Procurement", "https://www.glendaleaz.gov/files/assets/city/v/1/budget-amp-finance/documents/fap1-procurement-03425-final.pdf", "March 4, 2025");
const MESA = doc("City of Mesa Management Policy 200, Procurement", "https://www.mesaaz.gov/files/assets/public/v/1/business-development/procurement/managementpolicy200.pdf", "July 1, 2023");
const SCOTTSDALE = doc("City of Scottsdale Procurement Code", "https://ww2.scottsdaleaz.gov/Assets/ScottsdaleAZ/Purchasing/Procurement+Code.pdf", "May 10, 2023");

/** The metro areas, in the order the pages list them. */
export const METRO_NAMES = ["Dallas", "Denver", "Phoenix", "Houston", "Los Angeles", "Chicago", "Atlanta", "Miami", "Austin", "San Antonio", "New York", "Washington DC", "Philadelphia", "Boston", "San Francisco", "Detroit", "Seattle", "Minneapolis-St. Paul", "Tampa", "Charlotte", "Baltimore", "St. Louis", "Orlando", "San Diego", "Riverside-San Bernardino", "Sacramento", "San Jose", "Portland", "Las Vegas", "Nashville", "Indianapolis", "Columbus", "Cleveland", "Cincinnati", "Pittsburgh", "Kansas City", "Milwaukee", "Jacksonville", "Raleigh", "Oklahoma City", "Virginia Beach-Norfolk", "Providence", "New Orleans", "Buffalo", "Birmingham", "Fresno", "Grand Rapids", "Greenville", "Hartford", "Louisville", "Memphis", "Omaha", "Richmond", "Rochester", "Salt Lake City", "Tucson", "Tulsa", "Abilene", "Amarillo", "Beaumont-Port Arthur", "Brownsville-Harlingen", "College Station-Bryan", "Corpus Christi", "Eagle Pass", "El Paso", "Killeen-Temple", "Laredo", "Longview", "Lubbock", "McAllen", "Midland", "Odessa", "San Angelo", "Sherman-Denison", "Texarkana", "Tyler", "Victoria", "Waco", "Wichita Falls"] as const;
export type MetroName = (typeof METRO_NAMES)[number];

export interface LocalPolicy extends Policy {
  entity: EntityType;
  /** Other names the directory or a member list knows it by. */
  aka?: string[];
  /** Null for one outside the metro areas. */
  metro: MetroName | null;
  /** Set for a body several states made by compact, whose purchasing the compact itself covers: no one state's buying law is
   * laid over its rules. Needs a source that says so. */
  apart?: true;
  /** The document that carries most of it. */
  main: RuleSource;
}

/** A government whose rules were looked for and not found: what was tried, and the page a person can open. */
export interface LocalGap {
  agency: string;
  state: string;
  looked_on: string;
  found: string;
  /** Null where the research kept no page that shows it. */
  url: string | null;
}

/** The ones read by hand, in the order the page lists them, then any whose rules the reader found and a person accepted
 * (scripts/review-rules.ts writes seed/rules/accepted.json). */
export const LOCAL_POLICIES: LocalPolicy[] = [
  {
    agency: "City of Dallas", state: "TX", entity: "municipality", metro: "Dallas", read_on: READ_ON, main: DALLAS,
    rules: [
      { id: "dallas-quotes", kind: "quotes", from: 3_000, above: true, quotes: 3, text: "Over $3,000, Dallas gets price quotes from three independent vendors, if there are that many. It also contacts at least two historically underutilized businesses, as state law asks.", quote: "price quotations from not less than three independent vendors or contractors, if available, must be secured", source: DALLAS_CODE },
      { id: "dallas-formal", kind: "formal", from: 100_000, above: true, text: "Dallas advertises for bids or proposals above $100,000.", quote: "without advertising for competitive bids or competitive sealed proposals pursuant to Chapter 252, Texas Local Government Code", source: DALLAS },
      { id: "dallas-small", kind: "approval", from: 0, above: false, who: "City manager or a delegate", text: "The city manager can approve goods and services without the city council at this size, and can pass that on to staff. The purchasing director signs purchase orders for supplies and equipment.", quote: "The city manager is authorized to approve the following by administrative action, without further city council action", source: DALLAS_CODE },
      { id: "dallas-manager", kind: "approval", from: 100_000, above: true, who: "City manager, by administrative action", text: "The city manager approves goods and services over $100,000 and up to $300,000.", quote: "These AAs exceed the $100,000 competitive bidding threshold, but fall within the City Manager’s signature authority, which includes contracts for goods, general, professional, personal, and other services below $300,000", source: DALLAS_REPORT },
      { id: "dallas-council", kind: "approval", from: 300_000, above: true, who: "City council", elected: true, text: "Goods and services over $300,000 go to the city council.", quote: "increasing the threshold for certain administrative actions and contracts from $100,000 to $300,000 for goods, general, professional, personal, and others services", source: DALLAS },
      { id: "dallas-coop", kind: "coop", step: "Show the city council resolution that lets Dallas use this co-op.", from: null, above: false, text: "The city may buy goods through a co-op once the council has authorized it by resolution. That meets the city's bidding rule.", quote: "The director may, with prior authorization by city council resolution, purchase goods, including high technology items, through a cooperative purchasing program", source: DALLAS_CODE },
    ],
    missing: ["Dallas's internal steps for purchases under $100,000 (Administrative Directive 4-05). They may add to the city code.", "One council resolution on every co-op. The council votes on co-op purchases one at a time, or for one kind of thing: resolution 24-0845 covers vehicles and equipment through named co-ops for five years from June 12, 2024."],
    notes: [],
  },
  {
    agency: "Dallas County", state: "TX", entity: "county", metro: "Dallas", read_on: READ_ON, main: DALLAS_COUNTY,
    rules: [
      { id: "dc-simple", kind: "discretion", from: 0, above: false, text: "Up to $3,000, the county treats a purchase as a simplified one. Its web page asks for one firm price.", quote: "$0.01 -- $3,000. This procurement threshold is considered a simplified requirement.", source: DALLAS_COUNTY },
      { id: "dc-quotes", kind: "quotes", from: 3_000, above: true, quotes: null, text: "From $3,001 to $49,999, the purchasing department advertises a request for quotes.", quote: "$3,001 - $49,999. The Purchasing Department will advertise a Request for Quote", source: DALLAS_COUNTY },
      { id: "dc-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the manual asks for a formal solicitation.", quote: "$50,000 and above. Procurement requires exceeding $50,000 requires a formal competitive solicitation.", source: DALLAS_COUNTY },
      { id: "dc-agent", kind: "approval", from: 0, above: false, who: "Purchasing agent", text: "The purchasing agent signs purchases of $50,000 or less without a Commissioners Court vote.", quote: "including execution of the contract without specific approval of the Commissioners Court", source: DALLAS_COUNTY },
      { id: "dc-court-bids", kind: "approval", from: 50_000, above: false, route: "open", who: "Commissioners Court", elected: true, text: "The Commissioners Court signs contracts and approves every formal competitive purchase.", quote: "The Commissioners Court signs contracts and approves all formal competitive purchases.", source: DALLAS_COUNTY },
      { id: "dc-court", kind: "approval", from: 50_000, above: true, route: "coop", who: "Commissioners Court", elected: true, text: "A co-op purchase over $50,000 needs a Commissioners Court vote.", quote: "Offices and Departments utilizing Cooperative Contracts through the Purchasing Department exceeding $50,000 will require Commissioners Court approval.", source: DALLAS_COUNTY },
      { id: "dc-coop", kind: "coop", step: "Show the interlocal contract with this co-op that the Commissioners Court approved.", from: null, above: false, text: "The county may use a co-op once the Commissioners Court has approved an interlocal contract with it.", quote: "may be procured through a Cooperative Purchasing Program (such as the TASB Buy Board) if the Commissioners Court has approved an Interlocal Contract with the Cooperative Purchasing Program", source: DALLAS_COUNTY },
      { id: "dc-pricing", kind: "paperwork", from: 0, above: false, text: "Every requisition carries written pricing.", quote: "Regardless of the value of items requested, all requisitions and purchase orders must have supporting pricing documentation.", source: DALLAS_COUNTY },
    ],
    missing: ["How many quotes the county wants from $3,001 to $49,999.", "Which co-ops the Commissioners Court has approved a contract with."],
    notes: ["The manual was last changed in 2022, before the state raised its own figure to $100,000. The county may have followed since."],
  },
  {
    agency: "City of Fort Worth", state: "TX", entity: "municipality", metro: "Dallas", read_on: "2026-12-26", main: FORT_WORTH,
    rules: [
      { id: "fw-small", kind: "discretion", from: 0, above: false, text: "Under $3,000 with one supplier in a fiscal year, counted across the whole city, no competition is needed.", quote: "This means there is no requirement to engage in a competitive bid, perform a HUB check, or utilize the Small Business Preference.", source: FORT_WORTH },
      { id: "fw-quotes", kind: "quotes", from: 3_000, above: false, quotes: null, text: "From $3,000 to $100,000, the department sends out a request for quotes. It goes to at least two historically underutilized businesses, if the state lists any nearby, and the city's small business preference applies. The regulation sets no number of quotes.", quote: "the department shall ensure that the HUB requirements are satisfied, to utilize the Small Business Preference, and follow the RFQt informal process.", source: FORT_WORTH },
      { id: "fw-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, Fort Worth advertises for formal bids or proposals.", quote: "procurements that involve an expenditure of more than $100,000 and that must be published in a newspaper as required by and in accordance with state law", source: FORT_WORTH },
      { id: "fw-dept", kind: "approval", from: 0, above: false, who: "Department head or a delegate", text: "Department staff can complete a purchase under $3,000 that needs no signed agreement.", quote: "designate staff to complete purchases under $3,000 where a signed agreement is not required", source: FORT_WORTH },
      { id: "fw-cpo", kind: "approval", from: 3_000, above: false, who: "Chief procurement officer, for the city manager", text: "The chief procurement officer signs new agreements up to $100,000, including purchases through a co-op.", quote: "New agreements up to $100,000 for Cooperative Agreement Purchases;", source: FORT_WORTH },
      { id: "fw-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council approves every contract over $100,000.", quote: "All contracts and agreements that exceed $100,000 (City Code Section 2-9);", source: FORT_WORTH },
      { id: "fw-coop", kind: "coop", step: "Get the City Manager's Office waiver before ordering, and attach it with the co-op checklist. Without it the answer is not yet.", from: 3_000, above: true, text: "A co-op purchase over $3,000 takes a co-op requisition, with a waiver from the City Manager's Office attached and a completed checklist.", quote: "an attached copy of the waiver from the City Manager's Office authorizing use of the Co-op", source: FORT_WORTH },
    ],
    missing: ["How many quotes Fort Worth wants from $3,000 to $100,000. The regulation leaves the steps to the Purchasing Division.", "Which co-ops the city has approved."],
    notes: [
      "The IT director approves every technology purchase (§ V.C).",
      "Before buying training or classes for $3,000 to $100,000, the department asks the chief procurement officer whether bids are needed (§ V.A.b.5).",
      "Food needs the department director’s approval, can’t cost more per person than the federal lunch rate, and can’t be for routine meetings (§ V.E).",
      "A purchase can grow by no more than 25%, and one bought on informal quotes can never pass $100,000.",
      "This regulation doesn’t cover public works.",
      "The regulation says it is due for review in June 2026. The copy on the city's site was still revision 5 on December 26, 2026."],
  },
  {
    agency: "City of Arlington", state: "TX", entity: "municipality", metro: "Dallas", read_on: "2026-12-25", main: ARLINGTON,
    rules: [
      { id: "arl-small", kind: "discretion", from: 0, above: false, text: "Up to $3,000, the department finds fair and reasonable pricing, with quotes in writing when possible.", quote: "For purchases of goods or services totaling $3,000 or less, the End User shall find a vendor that provides fair and reasonable pricing, that's in the best interest of the City.", source: ARLINGTON },
      { id: "arl-quotes", kind: "quotes", from: 3_000, above: true, quotes: 3, text: "Over $3,000 and up to $50,000, the department gets at least three quotes, rotating vendors and preferring Arlington's where practical.", quote: "the End User Department will obtain quotations from a minimum of three vendors, on a rotating basis with preference being provided to Arlington vendors, to the extent reasonably practical.", source: ARLINGTON },
      { id: "arl-office", kind: "quotes", from: 50_000, above: true, quotes: null, text: "Over $50,000 and up to $100,000, the procurement office gets the quotes through the city's online system.", quote: "For purchases of non-contract goods or services totaling between $50,000 and $100,000, the O.P. will solicit quotations from vendors via the Electronic Procurement Platform.", source: ARLINGTON },
      { id: "arl-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, Arlington takes sealed bids or proposals, unless an exemption applies.", quote: "purchases that require an expenditure of more than $100K require that a competitive sealed bid or a competitive sealed proposal process be utilized, unless an exemption applies.", source: ARLINGTON },
      { id: "arl-office-ok", kind: "approval", from: 3_000, above: true, who: "The procurement office", text: "The procurement office approves, or a purchase order is in place, before a department authorizes any work.", quote: "under no circumstances is the End User Department allowed to authorize work without the prior approval from the O.P. and/or an approved purchase order.", source: ARLINGTON },
      { id: "arl-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council approves every purchase over $100,000.", quote: "City Council approval, which is required for all purchases greater than $100,000.", source: ARLINGTON },
      { id: "arl-coop", kind: "coop", step: "Show the co-op agreement the city council approved.", from: null, above: false, text: "The city council approves each new co-op agreement. Over $100,000, the procurement office compares prices among co-ops first.", quote: "Before entering into any new agreement, the O.P. researches and recommends cooperatives to City Council for approval.", source: ARLINGTON },
    ],
    missing: ["Which co-ops the city council has approved. The city's contract list shows 89 contracts made through one."],
    notes: ["A request for proposals expected to top $1,000,000 needs the city council's approval before it goes out.", "Computer systems and software need the Information Technology Department's written authorization first.", "Two older pages on the city's site still give $50,000 as the bid limit: its purchasing questions and answers, and its 2024 Procurement Manual. Agora uses the policy, which is newer and matches the state's current figure."],
  },
  {
    agency: "City of Plano", state: "TX", entity: "municipality", metro: "Dallas", read_on: "2026-12-26", main: PLANO,
    rules: [
      { id: "plano-small", kind: "discretion", from: 0, above: false, text: "Up to $3,000, the department can buy on a single quotation.", quote: "$0 - $3,000: Purchases may be made by the using department based on a single quotation.", source: PLANO },
      { id: "plano-quotes", kind: "quotes", from: 3_000, above: true, quotes: null, text: "Over $3,000 and under $100,000, the Procurement Department handles the purchase. The guide sets no number of quotes.", quote: "$3,000 - $100,000: Procurements are coordinated through the Procurement Department, with consideration for applicable Texas state law", source: PLANO },
      { id: "plano-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, Plano uses a formal competition, unless state law exempts the purchase.", quote: "$100,000 and above: Procurements are subject to formal competitive processes, unless otherwise exempted by the state law.", source: PLANO },
      { id: "plano-director", kind: "approval", from: 0, above: false, who: "Department director", text: "A department director signs agreements of $50,000 or less.", quote: "Directors have signature authority on any agreement binding the City in instances requiring an expenditure of $50,000 or less.", source: PLANO_POLICY },
      { id: "plano-manager", kind: "approval", from: 50_000, above: true, who: "City manager or a delegate", text: "The city manager or a delegate signs every larger agreement.", quote: "All other agreements must be signed by the City Manager or his designee.", source: PLANO_POLICY },
      { id: "plano-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "A purchase order over $100,000 needs the city council, or the city manager in writing in its place.", quote: "The Procurement Division may not issue a Purchase Order for greater than $100,000 unless:", source: PLANO_POLICY },
      { id: "plano-coop", kind: "coop", from: null, above: false, text: "Procurement can compare prices among co-ops. Neither document names one.", quote: "Procurement may garner competition within cooperatives to obtain the best value for the City.", source: PLANO_POLICY },
    ],
    missing: ["How many quotes Plano wants from $3,000 to $100,000.", "Which co-ops the city has agreements with."],
    notes: ["Plano's documents disagree. The 2023 policy asks for sealed bids over $50,000, and the June 2026 guide says $100,000, the state's current figure. Agora uses the guide for the amounts and the policy for who approves.", "The guide says two things about a purchase of exactly $100,000: formal at \"$100,000 and above\", and for goods \"exceeding $100,000\". Agora uses the stricter one."],
  },
  {
    agency: "City of Garland", state: "TX", entity: "municipality", metro: "Dallas", read_on: "2026-12-26", main: GARLAND,
    rules: [
      { id: "gar-manager", kind: "approval", from: 0, above: false, who: "City manager", text: "The city manager can approve and sign purchases up to and including $250,000.", quote: "The City Manager is authorized to approve and execute by and on behalf of the City purchases or other contracts requiring expenditures up to and including the amount of $250,000.00.", source: GARLAND },
      { id: "gar-council", kind: "approval", from: 250_000, above: true, who: "City council", elected: true, text: "The city manager's authority stops at $250,000, so a larger purchase goes to the city council.", quote: "purchases or other contracts requiring expenditures up to and including the amount of $250,000.00.", source: GARLAND },
      { id: "gar-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, Garland takes competitive bids, by the city's 2023 audit.", quote: "purchases above $50,000 must be presented for competitive bidding", source: GARLAND_AUDIT },
      { id: "gar-hub", kind: "paperwork", from: 3_000, above: true, text: "Over $3,000 and up to $50,000, the city notifies two historically underutilized businesses in the county.", quote: "purchases $50,000 and below require notification to two historically underutilized businesses (HUB) registered within the County", source: GARLAND_AUDIT },
      { id: "gar-coop", kind: "coop", from: null, above: false, text: "A purchase through a co-op or another government's contract doesn't need a bid of its own.", quote: "exemptions include interlocal and cooperative purchase agreements", source: GARLAND_AUDIT },
    ],
    missing: ["Garland's Purchasing Directive 1, its own rulebook: the current bid limit, and how many quotes it wants below that.", "Which co-ops the city uses, and on what conditions."],
    notes: [
      "No contract that needs the council's approval goes to a person convicted of a felony in the last three years, unless six council members waive it.",
      "The city does no business with anyone behind on a city account.",
      "The 2023 audit gives older approval steps, since replaced: directors under $25,000, managing directors under $50,000, deputy and assistant city managers under $75,000. The city raised them in a directive that isn't on file.", "The $50,000 bid limit comes from a 2023 audit, before the state's limit rose to $100,000 on September 1, 2025. Agora uses it until the city's directive is read, because it is the stricter one."],
  },
  {
    agency: "Denton County", state: "TX", entity: "county", metro: "Dallas", read_on: "2026-12-26", main: DENTON_COUNTY,
    rules: [
      { id: "dnc-small", kind: "quotes", from: 0, above: false, quotes: 1, text: "Below $10,000, the department attaches a quote to its requisition. Purchasing can ask for more.", quote: "Quotes must be attached to the requisition.", source: DENTON_COUNTY },
      { id: "dnc-two", kind: "quotes", from: 10_000, above: false, quotes: 2, text: "From $10,000 to $49,999, the department sends the request to Purchasing or gets two written quotes.", quote: "Solicit 2 written quotes if applicable.", source: DENTON_COUNTY },
      { id: "dnc-purchasing", kind: "quotes", from: 50_000, above: false, quotes: null, text: "From $50,000, Purchasing decides how the county competes the purchase.", quote: "Decision on solicitation method will be made by Purchasing", source: DENTON_COUNTY },
      { id: "dnc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the county takes formal bids. It counts everything the county buys of one kind in a fiscal year.", quote: "Formal competitive bidding with expenditures in excess of $100,000 requires formal approval by Commissioners Court", source: DENTON_COUNTY },
      { id: "dnc-director", kind: "approval", from: 0, above: false, who: "Director of Purchasing", text: "The Director of Purchasing signs purchases and contracts under $100,000, including those through a co-op.", quote: "The Commissioners Court has delegated the authority to the Director of Purchasing, or designee, to sign documents with a value of less than $100,000 on all purchases and contracts, and Competitively Bid Cooperative Contract purchases.", source: DENTON_COUNTY },
      { id: "dnc-court", kind: "approval", from: 100_000, above: false, who: "Commissioners Court", elected: true, text: "At $100,000 or more, the Commissioners Court votes.", quote: "Any document requiring a signature that has a value of $100,000 or greater shall be approved by the Commissioners Court and signed by the County Judge or a Commissioner in the Judge’s absence.", source: DENTON_COUNTY },
      { id: "dnc-coop", kind: "coop", step: "Attach the co-op's quote to the requisition. Purchasing compares prices among co-ops.", from: null, above: false, text: "The county may buy through a co-op. The Director of Purchasing can sign the co-op agreements, Purchasing compares prices among co-ops, and the co-op's quote goes in with the requisition.", quote: "The Director of Purchasing has authority to execute interlocal cooperative purchase agreements, satisfying competitive bid requirements, in compliance with statutes and as determined to be the best value and in the best interest of Denton County.", source: DENTON_COUNTY },
    ],
    missing: ["Which co-ops the county has signed agreements with."],
    notes: [
      "The county’s technology department approves every technology purchase.",
      "Professional services over $100,000 need a formal request for qualifications.",
      "Requests for budgeted capital items are due July 1, and other requisitions September 15.",
      "A change order can’t raise a contract by more than 25%.",
      "For a co-op contract of exactly $100,000, one section sends it to the Commissioners Court and another only above $100,000. Agora uses the stricter one."],
  },
  ...DFW_POLICIES,
  ...HANDOFF_POLICIES,
  {
    agency: "Tarrant County", state: "TX", entity: "county", metro: "Dallas", read_on: "2026-12-26", main: TARRANT,
    rules: [
      { id: "tar-two", kind: "quotes", from: 0, above: false, quotes: 2, text: "Under $5,000, the county asks for at least two quotes, written or verbal.", quote: "Purchases totaling $4,999.99 or less require soliciting a minimum of two (2) quotes, written or verbal.", source: TARRANT },
      { id: "tar-four", kind: "quotes", from: 5_000, above: false, quotes: 4, text: "From $5,000 to $50,000, it asks for at least four written quotes.", quote: "Purchases totaling $5,000.00 to $50,000.00 require soliciting a minimum of four (4) written quotes.", source: TARRANT },
      { id: "tar-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county uses a formal solicitation with sealed responses. A year's countywide purchases of the same thing count together.", quote: "Purchases exceeding $50,000.00 require obtaining formal solicitations with sealed responses.", source: TARRANT },
      { id: "tar-agent", kind: "approval", from: 0, above: false, who: "Purchasing agent", text: "The purchasing agent picks the vendor and signs under $50,000 without a Commissioners Court vote.", quote: "The Purchasing Agent is authorized to select the vendor and to follow all necessary actions to conclude a contract for the purchase of the goods and services, without specific approval of the Commissioners Court", source: TARRANT },
      { id: "tar-court", kind: "approval", from: 50_000, above: true, who: "Commissioners Court", elected: true, text: "Over $50,000, the Commissioners Court votes, on a co-op or state contract too.", quote: "approved and signed by either the Purchasing Agent—if less than $50,000—or the Commissioners Court—if more than $50,000—prior to any services being rendered.", source: TARRANT },
      { id: "tar-coop", kind: "coop", from: null, above: false, text: "The county buys from state contracts and co-ops, and the award is in writing.", quote: "The award of any contract from the State contracts catalog including the Department of Information Resources (DIR) as well as Purchasing Cooperatives including but not limited to, BuyBoard, and the Omnia Partners, Public Sector shall be in writing", source: TARRANT },
    ],
    missing: ["Which co-op agreements the Commissioners Court has approved."],
    notes: [
      "Training isn’t treated as a professional service. It follows the same bid rules as any purchase, and purchasing must arrange it first (section 27).",
      "A procurement card stops at $1,000 a purchase, and is for urgent needs (section 24.4.4).",
      "The county adds up everything it buys of one kind in a year, across all departments, to see if it passes $50,000.",
      "A former county employee involved in a bid within two years of leaving has to say so.",
      "A change order can’t raise a contract by more than 25%.",
      "The county keeps its own $50,000 line for formal bids. State law has asked for them only above $100,000 since September 1, 2025. Both apply, so the county's lower figure decides.", "A purchase under an interlocal agreement with another government doesn't go to the Commissioners Court, whatever it costs (section 12.4.1). The manual keeps that apart from a co-op's contract, which does over $50,000."],
  },
  {
    agency: "City of Anna", state: "TX", entity: "municipality", metro: "Dallas", read_on: "2026-12-26", main: ANNA,
    rules: [
      { id: "anna-small", kind: "discretion", from: 0, above: false, text: "Under $3,000, the city needs no quotes. It recommends asking for some.", quote: "Department Director for supplies do not require quotes to be obtained.", source: ANNA },
      { id: "anna-quotes", kind: "quotes", from: 3_000, above: false, quotes: 3, text: "From $3,000 and under $100,000, the city gets three written quotes, two of them from historically underutilized businesses.", quote: "requires three written quotes. Two of the quotes shall be from HUB vendors as required by statue.", source: ANNA },
      { id: "anna-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, the city takes formal sealed bids.", quote: "A one-time purchase or cumulative purchases by a single department or from multiple departments requires a formal sealed bid.", source: ANNA },
      { id: "anna-supervisor", kind: "approval", from: 0, above: false, who: "Designated supervisor", text: "A designated supervisor approves up to $5,000.", quote: "Designated 0 - $5,000 Supervisors", source: ANNA },
      { id: "anna-assistant", kind: "approval", from: 5_000, above: true, who: "Assistant director", text: "An assistant director approves from $5,000 to $10,000.", quote: "Assistant $5,000 - $10,000 Director", source: ANNA },
      { id: "anna-director", kind: "approval", from: 10_000, above: true, who: "Department director", text: "The department director approves from $10,000 to $100,000.", quote: "Department $10,000 - $100,000 Director", source: ANNA },
      { id: "anna-council", kind: "approval", from: 100_000, above: false, who: "City manager, then the city council", elected: true, text: "At $100,000 or more, it takes the city manager and a city council vote.", quote: "City Manager Council $100,000+ and Approval", source: ANNA },
      { id: "anna-coop", kind: "coop", step: "Show the interlocal agreement with this co-op that the city council authorized.", from: null, above: false, text: "The city may use a co-op once the city council has authorized the interlocal agreement with it. A state purchasing program takes a council resolution.", quote: "These agreements must be in the form of an Inter-local Cooperative Agreement which must be presented to Council for them to authorize the City Manager to execute the agreement.", source: ANNA },
    ],
    missing: ["Which co-op agreements the city council has authorized. The policy lists eight co-ops and doesn't say the city has joined them."],
    notes: ["The policy's table of contents still says $50,000 for formal bids. Its text was revised in October 2025 to $100,000, and Agora follows the text.", "The city starts formal bids at $100,000 exactly. State law starts them above it."],
  },
  {
    agency: "Town of Addison", state: "TX", entity: "municipality", metro: "Dallas", read_on: "2026-12-26", main: ADDISON,
    rules: [
      { id: "add-small", kind: "discretion", from: 0, above: false, text: "Under $3,000, a department can get its own prices.", quote: "Departments may secure quotations for purchases under $3,000.00", source: ADDISON },
      { id: "add-quotes", kind: "quotes", from: 3_000, above: false, quotes: null, text: "From $3,000 to $50,000, the department asks for quotes, and gives two historically underutilized businesses in Dallas County the chance to answer. The manual sets no number of quotes.", quote: "At least two Historically Underutilized Businesses (HUBs) in Dallas County shall be given the opportunity to respond to the solicitation, if available", source: ADDISON },
      { id: "add-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the purchasing department runs a formal solicitation.", quote: "Solicitations $50,000 or greater will be managed through the Purchasing department in collaboration with the responsible department", source: ADDISON },
      { id: "add-director", kind: "approval", from: 0, above: false, who: "Department director", route: "open", text: "A department director approves up to $25,000 a year.", quote: "Purchase awards and contracts with an anticipated annual expenditure up to $25,000", source: ADDISON },
      { id: "add-manager", kind: "approval", from: 25_000, above: true, who: "City manager", route: "open", text: "The city manager approves up to $50,000.", quote: "Purchase awards and/or Contracts up to $50,000.", source: ADDISON },
      { id: "add-council", kind: "approval", from: 50_000, above: true, who: "City council", elected: true, route: "open", text: "Over $50,000 a year, a town's own award goes to the city council.", quote: "Expenditure approval for all Purchase Awards and/or Contracts with an 1. Anticipated annual expenditure over $50,000", source: ADDISON },
      { id: "add-coop", kind: "coop", step: "Check that the town has approved this co-op.", from: null, above: false, text: "An approved co-op or interlocal agreement stands in for the town's own bids.", quote: "A purchase from an approved Cooperative or Interlocal Agreement satisfies the requirement for competitive bidding.", source: ADDISON },
      { id: "add-coop-sign", kind: "approval", from: 0, above: false, who: "Purchasing manager", route: "coop", text: "The purchasing manager can buy budgeted goods or services from a co-op without another council vote.", quote: "Purchase budgeted goods or services from a cooperative or off another entities competitively bid contract without further Council approval.", source: ADDISON },
    ],
    missing: ["How many quotes the town wants from $3,000 to $50,000.", "Whether the town has raised its $50,000 figure since the state raised its own to $100,000 on September 1, 2025."],
    notes: [
      "The Information Services department starts every technology purchase.",
      "From $3,000 to $50,000, the department invites at least two historically underutilized businesses from Dallas County.",
      "Professional services over $50,000 go to the town council, and are opened to other firms again every five years.",
      "A change order over $50,000, or over 25%, goes to the town council.",
      "The manual is from fiscal year 2023, before the state raised its figure. The town's lower figure stands until it changes it."],
  },
  {
    agency: "Tarrant County College", state: "TX", entity: "higher_education", metro: "Dallas", read_on: "2026-12-26", main: TCC,
    rules: [
      { id: "tcc-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $10,000, the college needs one written quote, or none for an order from its own online catalog.", quote: "One documented quotation is required for any non-catalog order and must be attached to the requisition.", source: TCC },
      { id: "tcc-two", kind: "quotes", from: 10_000, above: true, quotes: 2, text: "Over $10,000 and under $100,000, it gets at least two written quotes.", quote: "Obtaining at a Minimum Two (2) Written Quotes", source: TCC },
      { id: "tcc-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, it uses sealed bids or proposals.", quote: "Formal RFQ/RFP =/>$100K =/>$250K", source: TCC },
      { id: "tcc-director", kind: "approval", from: 0, above: false, who: "Director, dean or vice president", text: "A director, dean or vice president approves requests under $25,000.", quote: "< $25,000 Associate VC, VP, Director, Dean", source: TCC },
      { id: "tcc-cabinet", kind: "approval", from: 25_000, above: false, who: "Cabinet member", text: "A cabinet member approves from $25,000 to $50,000.", quote: "> $25,000 < $50,000 Cabinet Member", source: TCC },
      { id: "tcc-cfo", kind: "approval", from: 50_000, above: false, who: "Chief financial officer", text: "The chief financial officer approves from $50,000.", quote: "> $50,000 < $500,000 Chief Financial Officer", source: TCC },
      { id: "tcc-board", kind: "approval", from: 250_000, above: false, who: "Board of trustees", elected: true, text: "At $250,000 or more in a fiscal year, the board votes.", quote: "requires that all transactions and/or contracts that have a value of $250,000 or greater, singly or in the aggregate per fiscal year, be approved by the Board.", source: TCC },
      { id: "tcc-coop", kind: "coop", step: "Show the interlocal agreement with this co-op that the board approved.", from: null, above: false, text: "The college may use a co-op or another local government's contract once the board has approved the interlocal agreement.", quote: "All inter-local agreements require Board approval.", source: TCC },
    ],
    missing: ["Which interlocal agreements the board has approved.", "Texas's own buying law for colleges. Agora has it for school districts (Education Code § 44.031) and hasn't checked which parts reach a community college."],
    notes: [
      "The Technology Review Board clears technology purchases.",
      "Furniture goes through the college’s interior design manager.",
      "A purchasing card is limited to $1,500 a purchase and $5,000 a month.",
      "The manual says its co-op route is for purchases under $250,000, and in another place that the board can approve one above that."],
  },
  {
    agency: "City and County of Denver", state: "CO", entity: "municipality", metro: "Denver", read_on: READ_ON, main: DENVER_CODE,
    rules: [
      { id: "den-open", kind: "discretion", from: 0, above: false, text: "At $25,000 or less, Denver can buy without bids or quotes.", quote: "Supplies or services which amount to twenty-five thousand dollars ($25,000.00) or less;", source: DENVER_CODE },
      { id: "den-quotes", kind: "quotes", from: 25_000, above: true, quotes: null, text: "Over $25,000, Denver uses an informal competition. The code sets no number of quotes.", quote: "may be by informal procedure upon notice calculated to inform potential bidders in a manner that will achieve maximum competition among bidders and maximum economy to the city.", source: DENVER_CODE },
      { id: "den-formal", kind: "formal", from: 150_000, above: false, text: "At $150,000 or more, Denver advertises for formal bids or proposals.", quote: "Formal advertisement by official publication shall precede the issuance of any invitation for bid or request for proposal estimated to amount to one hundred fifty thousand dollars ($150,000.00) or more.", source: DENVER_CODE },
      { id: "den-signers", kind: "approval", from: 0, above: false, who: "Purchasing Division, by signing level", text: "Purchasing staff sign by level, and a buyer supervisor can sign up to $499,999. The levels come from the 2017 manual, so check that they still hold.", quote: "It shall be the policy of the Purchasing Division that signature approval is required on all procurement transactions based on actual or estimated dollar amounts for each procurement activity.", source: DENVER },
      { id: "den-council", kind: "approval", from: 500_000, above: false, who: "City council", elected: true, text: "Purchase orders of $500,000 or more need the city council.", quote: "Purchase Orders of $500,000 or more must also receive City Council approval.", source: DENVER_XO8 },
      { id: "den-coop", kind: "coop", step: "Show that the prices and terms are fair, and keep a copy of the contract.", from: null, above: false, text: "On another government's contract, the buyer has to show the prices and terms are fair, keep a copy of the contract, and follow the same approvals.", quote: "the Buyer must establish that the prices being paid and the terms and conditions are fair and reasonable and that use of the existing contract is in the City’s best interest", source: DENVER },
    ],
    missing: ["Whether Denver has rewritten its 2017 purchasing manual since the code changed in January 2025.", "Whether the April 2025 memo that gives the $500,000 council figure was reissued under the November 2025 order."],
    notes: ["These figures are for goods bought through General Services. For other contracts, such as an agency's own service contracts, Executive Order 8 (November 2025) asks for no competition up to $25,000, at least three written requests up to $150,000, and a formal process above that.", "Denver's own documents disagree. The 2017 purchasing manual still says $10,000, and a 2019 audit read the code as $50,000 for formal bids. The code was changed on January 6, 2025 to $25,000 and $150,000, and the code governs."],
  },
  {
    agency: "City of Aurora", state: "CO", entity: "municipality", metro: "Denver", read_on: READ_ON, main: AURORA,
    rules: [
      { id: "aur-dept", kind: "discretion", from: 0, above: false, text: "Under $25,000, the department buys on its own. Technology is an exception.", quote: "Purchase transactions that are non-recurring where the total cost is less than $25,000 are authorized to be processed within the customer’s department", source: AURORA },
      { id: "aur-quotes", kind: "quotes", from: 25_000, above: false, quotes: 3, text: "From $25,000 to $49,999, the department asks three or more qualified vendors.", quote: "When using informal procurement procedures, responses are solicited from an adequate number (three or more) qualified vendors.", source: AURORA },
      { id: "aur-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, Aurora requires a formal solicitation.", quote: "with an estimated cost of $50,000 or more, shall be awarded through formal, written bid or negotiated requests for proposals procedures.", source: auroraCode("2-670") },
      { id: "aur-manager", kind: "approval", from: 0, above: false, who: "Purchasing manager or a designee", text: "The purchasing manager or a designee awards anything under $50,000. The purchasing policy lets a department handle its own one-time buys under $25,000.", quote: "For purchase orders or contracts of less than $50,000, the award shall be authorized by the purchasing manager or their designee.", source: auroraCode("2-672") },
      { id: "aur-report", kind: "approval", from: 50_000, above: false, who: "City manager, after a report to the city council", text: "The city manager awards purchases of $50,000 or more, after a report to the city council. Any council member can ask for a vote.", quote: "For purchase orders or contracts of $50,000 or more the award shall be authorized by the city manager or designee. A report of actions that includes those transactions of $50,000 or more will be forwarded to the council prior to award.", source: auroraCode("2-672") },
      { id: "aur-coop", kind: "coop", step: "Get the purchasing manager's authorization to use this co-op.", from: null, above: false, text: "The purchasing manager authorizes joining other governments' co-op plans, when that serves the city.", quote: "The purchasing manager shall have the authority to join with other units of government in cooperative purchasing and contracting plans when the best interests of the city would be served thereby.", source: auroraCode("2-679") },
    ],
    missing: ["Aurora's own steps for using a co-op contract. The code allows it (§ 2-679) and the purchasing policy never mentions it."],
    notes: [],
  },
  {
    agency: "Jefferson County", state: "CO", entity: "county", metro: "Denver", read_on: READ_ON, main: JEFFCO,
    rules: [
      { id: "jc-micro", kind: "discretion", from: 0, above: false, text: "At $25,000 or less, competition is optional.", quote: "≤ $25,000 County, State Micro Purchase A competitive process is discretionary.", source: JEFFCO },
      { id: "jc-quotes", kind: "quotes", from: 25_000, above: true, quotes: 3, text: "Over $25,000 and up to $100,000, the county asks at least three suppliers for quotes.", quote: "A minimum of three (3) qualified suppliers will be contacted.", source: JEFFCO },
      { id: "jc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, procurement leads a sealed bid or a request for proposals.", quote: "> $100,000 County, State, Formal Federal Procurement will lead a formal competitive sealed bid or request for proposal.", source: JEFFCO },
      { id: "jc-division", kind: "approval", from: 0, above: false, who: "Division director", text: "The division director signs every contract and purchase order.", quote: "All contracts and Division Director or designee (Cost purchase orders Center Manager)", source: JEFFCO_POLICY },
      { id: "jc-dept", kind: "approval", from: 100_000, above: true, who: "Department director", text: "Over $100,000, the department director signs too.", quote: ">$100,000 Department Director", source: JEFFCO_POLICY },
      { id: "jc-manager", kind: "approval", from: 250_000, above: true, who: "County manager", text: "Over $250,000, so does the county manager.", quote: ">$250,000 County Manager", source: JEFFCO_POLICY },
      { id: "jc-board", kind: "approval", from: 500_000, above: true, who: "Board of County Commissioners", elected: true, text: "Over $500,000, the Board of County Commissioners votes.", quote: ">$500,000 Board of County Commissioners", source: JEFFCO_POLICY },
      { id: "jc-coop", kind: "coop", from: null, above: false, text: "A co-op contract can stand in for the county's own competition at any amount, if the co-op competed it.", quote: "Goods or services may be purchased through contracts or price agreements established by a governmental procurement entity or purchasing cooperative that has completed a competitive solicitation and award.", source: JEFFCO },
      { id: "jc-federal", kind: "federal", from: 15_000, above: true, text: "With federal money, quotes start above $15,000, not $25,000.", quote: "≤ $15,000 Federal (includes Micro Purchase pass-through funds via State agencies) A competitive process is discretionary.", source: JEFFCO },
    ],
    missing: [],
    notes: [],
  },
  {
    agency: "Adams County", state: "CO", entity: "county", metro: "Denver", read_on: "2026-12-26", main: ADAMS,
    rules: [
      { id: "adams-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, the county recommends more than one quote but doesn't require it.", quote: "it is recommended to obtain more than one quote, when feasible.", source: ADAMS },
      { id: "adams-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, it asks for at least three quotes and keeps a record of asking.", quote: "requires the documented request (or attempted request) of a minimum of 3 quotes; which can be obtained by the end user or Purchasing.", source: ADAMS },
      { id: "adams-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, purchasing advertises for bids or proposals.", quote: "requires public advertisement using the County’s e-purchasing system; which is processed by Purchasing in accordance with Policies #1060 and #1070.", source: ADAMS },
      { id: "adams-director", kind: "approval", from: 0, above: false, who: "Department director or elected official", text: "A department director, deputy director or elected official approves up to $50,000.", quote: "Department & Deputy Directors $ 50,000", source: ADAMS },
      { id: "adams-deputy", kind: "approval", from: 50_000, above: true, who: "Deputy county manager", text: "A deputy county manager approves up to $100,000.", quote: "Deputy County Managers $100,000", source: ADAMS },
      { id: "adams-manager", kind: "approval", from: 100_000, above: true, who: "County manager", text: "The county manager approves up to $250,000.", quote: "County Manager $ 250,000", source: ADAMS },
      { id: "adams-board", kind: "approval", from: 250_000, above: true, who: "Board of County Commissioners", elected: true, text: "Over $250,000, the Board of County Commissioners votes.", quote: "BOCC approval is required on all purchases in excess of $250,000.", source: ADAMS },
      { id: "adams-coop", kind: "coop", step: "Write down why the co-op purchase is justified, and get it approved.", from: null, above: false, text: "A co-op purchase that skips the county's own quotes or bids needs a written justification and approval.", quote: "A Single/Sole/Cooperative/Emergency Purchase, that does not comply with these solicitation thresholds, requires written justification and approval in accordance with Policy 1080.", source: ADAMS },
    ],
    missing: ["Which co-ops the Purchasing Division recognizes, beyond the State of Colorado and MAPO, which the manual names."],
    notes: ["The manual was posted in 2025 and is a scan. The pages with these amounts were last revised on February 26, 2019.", "Only the county attorney hires outside lawyers (Policy 1010)."],
  },
  {
    agency: "Arapahoe County", state: "CO", entity: "county", metro: "Denver", read_on: "2026-12-26", main: ARAPAHOE,
    rules: [
      { id: "arap-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, the county's guide for suppliers asks for no quotes. A purchase order starts at $5,000.", quote: "$5000 - $9,999.99 - Purchase order", source: ARAPAHOE },
      { id: "arap-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 and under $25,000, it takes three informal quotes and a purchase order.", quote: "$10,000 - $24,999.99 – Requires 3 Informal Quotes and Purchase Order", source: ARAPAHOE },
      { id: "arap-formal", kind: "formal", from: 25_000, above: true, text: "Over $25,000, it takes a formal solicitation and a purchase order.", quote: "Over $25,000 – Formal Solicitation & Purchase Order", source: ARAPAHOE },
    ],
    missing: ["Arapahoe County's own purchasing policy. The figures come from its guide for suppliers, which names no approvers and no co-op rule."],
    notes: ["The guide is dated August 2019. The county may have raised its amounts since."],
  },
  {
    agency: "Douglas County", state: "CO", entity: "county", metro: "Denver", read_on: "2026-12-26", main: DOUGLAS,
    rules: [
      { id: "doug-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, one quote is enough.", quote: "A small dollar purchase may be made for supplies, equipment, materials, or services in the amount of less than $10,000 without the need of obtaining more than one quote/bid.", source: DOUGLAS },
      { id: "doug-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 and under $25,000, the county gets three written quotes.", quote: "Purchases totaling $10,000 to $24,999 require three (3) written quotes", source: DOUGLAS },
      { id: "doug-formal", kind: "formal", from: 25_000, above: false, text: "At $25,000 or more, it takes formal bids or proposals.", quote: "Purchases totaling $25,000 or more require formal competitive bids/proposals", source: DOUGLAS },
      { id: "doug-dept", kind: "approval", from: 0, above: false, who: "Department director, with the county manager's approval", text: "An elected official, department director or division manager approves under $25,000, with the county manager's approval.", quote: "Purchases of less than $25,000 are delegated to Elected Officials, Department Directors, and/or their Division Managers with the approval of the County Manager.", source: DOUGLAS },
      { id: "doug-manager", kind: "approval", from: 25_000, above: false, who: "County manager", text: "The county manager approves under $100,000.", quote: "Purchases of less than $100,000 may be approved by the County Manager.", source: DOUGLAS },
      { id: "doug-board", kind: "approval", from: 100_000, above: false, who: "County manager, then the Board of County Commissioners", elected: true, text: "At $100,000 or more, it takes the county manager and a vote of the Board of County Commissioners.", quote: "Purchases of $100,000 or more require the approval of the County Manager and the Board of County Commissioners.", source: DOUGLAS },
      { id: "doug-coop", kind: "coop", from: null, above: false, text: "Another government's contract is open to the county when the award says others may use it. That stands in for the county's own quotes or bids.", quote: "The County may purchase from state and local governmental entity contracts that have been awarded for goods and/or services required, when the award specifically states that this is permissible.", source: DOUGLAS },
      { id: "doug-po", kind: "paperwork", from: 10_000, above: false, text: "A purchase of $10,000 or more needs a purchase order and money set aside for it, with some exceptions.", quote: "purchases totaling $10,000 or more require the issuance of a purchase order and encumbrance of budget.", source: DOUGLAS },
    ],
    missing: ["Which co-ops the county belongs to."],
    notes: [],
  },
  ...DENVER_POLICIES,
  {
    agency: "City of Phoenix", state: "AZ", entity: "municipality", metro: "Phoenix", read_on: READ_ON, main: PHOENIX_CODE,
    rules: [
      { id: "phx-formal", kind: "formal", from: 250_000, above: true, text: "Formal bids or proposals start above $250,000.", quote: "Procurements of goods or services where the price or cost is anticipated to exceed $250,000.00 will be solicited and awarded using one of the following formal competitive methods", source: PHOENIX_CODE },
      { id: "phx-manager", kind: "approval", from: 0, above: false, who: "City manager or a designee", text: "The city manager or a designee can authorize contracts below the amount that goes to the city council.", quote: "The City Manager may authorize contracts and direct the City Controller to expend public monies to procure goods or services.", source: PHOENIX_CONTRACTS },
      { id: "phx-council", kind: "approval", from: 32_000, above: false, who: "City council, by ordinance", elected: true, text: "Spending of $32,000 or more needs a city council ordinance. One yearly ordinance can cover contracts up to $250,000.", quote: "Actions providing for any specific improvement, for the appropriation or expenditure of any public money, except sums less than five thousand (5,000) dollars, which amount may be adjusted by the Council every four years", source: PHOENIX_CHARTER },
      { id: "phx-coop", kind: "coop", step: "Get the Determination Memo approved.", from: null, above: false, text: "Using another government's contract takes an approved Determination Memo.", quote: "In accordance with Administrative Regulation 3.10, standard competition was waived as a result of an approved Determination Memo based on the following reason: Special Circumstances Alternative Competition.", source: PHOENIX_AGENDA },
    ],
    missing: ["The amount where Phoenix starts asking for quotes, and how many."],
    notes: ["The charter says $5,000, adjusted over time, and its note points to City Code § 2-4(b) for today's amount. That section now says less than $32,000. It speaks of settling claims, and a council report of October 7, 2026 applies the same amount to a contract. City Code § 43-10 lets one yearly ordinance authorize contracts up to $250,000."],
  },
  {
    agency: "Maricopa County", state: "AZ", entity: "county", metro: "Phoenix", read_on: READ_ON, main: MARICOPA,
    rules: [
      { id: "mc-small", kind: "discretion", from: 0, above: false, text: "Purchases under $10,000 are exempt from competition.", quote: "The Maricopa County Procurement Code exempts small purchases of $10,000 or less from the competitive solicitation process.", source: MARICOPA_FAQ },
      { id: "mc-three", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000, the county asks at least three vendors. From $25,000 the quotes are in writing.", quote: "The Procurement Officer shall solicit quotations from at least three vendors, if possible.", source: MARICOPA },
      { id: "mc-five", kind: "quotes", from: 50_000, above: false, quotes: 5, text: "From $50,000 to $100,000, it asks at least five vendors in writing.", quote: "The Procurement Officer shall solicit written quotations by issuing a Request For Quotations to at least five vendors, if possible.", source: MARICOPA },
      { id: "mc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the county uses formal bids or proposals.", quote: "are used for the purchase of goods and services, and construction in excess of $100,000", source: MARICOPA_FAQ },
      { id: "mc-chief", kind: "approval", from: 0, above: false, who: "Chief procurement officer", text: "The chief procurement officer awards contracts up to $500,000 a year.", quote: "The Chief Procurement Officer shall have the authority to Award Contracts with aggregate annual dollar amounts up to $500,000.", source: MARICOPA },
      { id: "mc-board", kind: "approval", from: 500_000, above: true, who: "Board of Supervisors", elected: true, text: "Over $500,000, the Board of Supervisors votes.", quote: "The County Board of Supervisors approves all contracts for goods and services in excess of $500,000.", source: MARICOPA_FAQ },
      { id: "mc-coop", kind: "coop", step: "Show the co-op agreement the Board of Supervisors approved.", from: null, above: false, text: "The Board of Supervisors approves each co-op agreement. After that, a purchase under it skips the county's own competition.", quote: "All Cooperative Purchasing agreements entered into, pursuant to Article 10 of this Code, by Maricopa County shall be approved by the Board of Supervisors.", source: MARICOPA },
    ],
    missing: ["Which co-op agreements the Board has approved."],
    notes: ["The code's own text starts quotes at $10,000. The county's web page calls $10,000 itself exempt. Agora follows the code."],
  },
  {
    agency: "City of Mesa", state: "AZ", entity: "municipality", metro: "Phoenix", read_on: "2026-12-26", main: MESA,
    rules: [
      { id: "mesa-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000, one price is enough. The department makes sure it is a fair one.", quote: "Multiple quotes are not required for Procurements up to $10,000", source: MESA },
      { id: "mesa-quotes", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000 and up to $100,000, the department gets at least three quotes. Above $50,000, they can come from co-op contracts.", quote: "The Department should obtain at least three (3) written quotes or proposals.", source: MESA },
      { id: "mesa-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city uses its formal competitive process.", quote: "Procurements shall be made by Competitive Selection as provided in the Procurement Rules", source: MESA },
      { id: "mesa-head", kind: "approval", from: 0, above: false, who: "Department head or a designee", text: "The department head or a designee approves up to $10,000.", quote: "Procurements up to $10,000 may be approved by the Department head or designee.", source: MESA },
      { id: "mesa-officer", kind: "approval", from: 10_000, above: true, who: "Procurement officer", text: "A procurement officer approves up to $50,000.", quote: "Procurements greater than $10,000 up to $50,000 may be approved by the Procurement Officer.", source: MESA },
      { id: "mesa-chief", kind: "approval", from: 50_000, above: true, who: "Chief procurement officer or a designee", text: "The chief procurement officer or a designee approves up to $100,000, and reports it to the city council each quarter.", quote: "Procurements greater than $50,000 and up to $100,000 may be approved by the Chief Procurement Officer or designee.", source: MESA },
      { id: "mesa-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "Over $100,000, the city council approves first.", quote: "exceeding $100,000 must receive prior approval from the City Council.", source: MESA },
      { id: "mesa-coop", kind: "coop", step: "Show that the prices are the best value, that the competition met Mesa's own standard, and that the contract was set up to be shared.", from: null, above: false, text: "On another government's or a co-op's contract, the department has to show the prices are the city's best value, that the competition met Mesa's own standard, and that the contract was set up to be shared.", quote: "Due diligence must be performed to ensure the Contract provides the best value for the City", source: MESA },
    ],
    missing: ["Mesa's Procurement Rules, which the policy points to for how a formal process runs."],
    notes: ["Professional services over $100,000 go to the city manager or an assistant or deputy, not the city council.", "Renewing a software license counts as a professional service. It goes by competition, a co-op contract, one source, or several quotes (section V.H).", "The city's web page still says formal bids start above $50,000. The policy, revised in July 2023, says $100,000, and Agora uses the policy."],
  },
  {
    agency: "City of Scottsdale", state: "AZ", entity: "municipality", metro: "Phoenix", read_on: "2026-12-26", main: SCOTTSDALE,
    rules: [
      { id: "scot-micro", kind: "discretion", from: 0, above: false, text: "Up to $25,000, the buyer may ask for quotes or buy directly, if the price is fair.", quote: "For purchases not exceeding $25,000 the procurement agent may seek competition or directly purchase any commodities/services requested", source: SCOTTSDALE },
      { id: "scot-quotes", kind: "quotes", from: 25_000, above: true, quotes: 3, text: "Over $25,000 and up to $50,000, the city asks for quotes, by fax or informally.", quote: "may use either the fax quote method or the informal quote method", source: SCOTTSDALE },
      { id: "scot-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the city uses a formal process.", quote: "Procurements of over fifty thousand dollars ($50,000) shall be made by formal procedures", source: SCOTTSDALE },
      { id: "scot-award", kind: "approval", from: 0, above: false, who: "Purchasing director", text: "The purchasing office awards contracts for goods and ordinary services under the administrative rules, after posting the larger ones for seven days.", quote: "Contracts awarded administratively shall be summarized on the Notice of Intent to Award and posted on Purchasing's web site for at least 7 days prior to award.", source: SCOTTSDALE },
      { id: "scot-coop", kind: "coop", step: "Check that the supplier will extend the contract to Scottsdale. Over $50,000, the purchasing director approves a written request.", from: null, above: false, text: "The city may use another government's contract if the contractor will extend it to Scottsdale. Over $50,000, the purchasing director approves the request.", quote: "the Director shall approve a written request for the use of a contract issued by or for use by another governmental agency in the City's contract file, provided the contractor is willing to extend the contract to the City.", source: SCOTTSDALE },
    ],
    missing: [],
    notes: ["The city council awards construction and professional services over $25,000 (section 2-201). Goods and other services are awarded by the purchasing office.", "A newer edition of the code, effective April 18, 2026, gives the same $25,000 and $50,000. Agora read it once and hasn't compared the rest."],
  },
  {
    agency: "City of Glendale", state: "AZ", entity: "municipality", metro: "Phoenix", read_on: "2026-12-26", main: GLENDALE,
    rules: [
      { id: "glen-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, the city may shop around or buy directly, if the price is fair.", quote: "or by direct purchase, provided it is determined that the price is fair and reasonable.", source: GLENDALE },
      { id: "glen-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 and under $100,000, it asks at least three vendors.", quote: "A reasonable number of vendors, and not less than three, shall be solicited", source: GLENDALE },
      { id: "glen-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, it uses a formal process.", quote: "Procurements of goods and services when the cost is $100,000 or more shall be made by Formal methods", source: GLENDALE },
      { id: "glen-head", kind: "approval", from: 0, above: false, who: "Department head or a designee", text: "The department head, or someone the department head authorizes, approves under $100,000.", quote: "Purchases up to $99,999.99 require the approval of: 1. One individual who is entered in city’s financial system with the appropriate authorization level.", source: GLENDALE },
      { id: "glen-council", kind: "approval", from: 100_000, above: false, who: "City council", elected: true, text: "At $100,000 or more, the city council votes, even on a purchase that is exempt from competition.", quote: "any procurements at or in excess of one hundred thousand dollars ($100,000.00) require formal Council approval.", source: GLENDALE },
      { id: "glen-coop", kind: "coop", step: "Sign a linking agreement with the supplier. At $100,000 or more, the city council approves it.", from: null, above: false, text: "A co-op purchase takes a linking agreement between the city and the supplier, at any amount. The city council approves it at $100,000 or more.", quote: "A Linking Agreement is required whether purchasing a good or service from a cooperative contract.", source: GLENDALE },
    ],
    missing: ["Which co-ops the city belongs to."],
    notes: ["Under $10,000, the policy's definitions speak of three verbal quotes where practical, and its section 701 allows a direct purchase at a fair price. Agora follows section 701.", "The city's web page is stricter than its policy: it starts quotes at $5,000, with at least three, spoken or written, up to $9,999. Ask purchasing which it follows (glendaleaz.gov, read December 25, 2026)."],
  },
  ...PHOENIX_POLICIES,
  ...METRO_POLICIES,
  ...METRO_MORE_POLICIES,
  ...METRO_FINAL_POLICIES,
  ...TEXAS_POLICIES,
  ...FOUND_NZ_POLICIES,
  ...MORE_POLICIES,
  ...FOUND_POLICIES,
  ...(accepted as unknown as LocalPolicy[]),
];

/** A state rule, for the governments it covers. */
export interface StateLaw extends PolicyRule {
  entities: EntityType[] | null;
  /** The figure in force until a date, for a purchase made before it. */
  before?: { until: string; from: number; text: string };
}

export const STATE_LAW: Record<string, StateLaw[]> = {
  TX: [
    { id: "tx-formal-city", kind: "formal", entities: ["municipality"], from: 100_000, above: true, text: "Texas requires a city to take competitive bids above $100,000. It was $50,000 until September 1, 2025.", before: { until: "2025-08-31", from: 50_000, text: "Texas required a city to take competitive bids above $50,000 until September 1, 2025." }, quote: "Before a municipality may enter into a contract that requires an expenditure of more than $100,000 from one or more municipal funds", source: TX_252 },
    { id: "tx-formal-county", kind: "formal", entities: ["county"], from: 100_000, above: true, text: "Texas requires a county to take competitive bids above $100,000. It was $50,000 until September 1, 2025.", before: { until: "2025-08-31", from: 50_000, text: "Texas required a county to take competitive bids above $50,000 until September 1, 2025." }, quote: "Before a county may purchase one or more items under a contract that will require an expenditure exceeding $100,000", source: TX_262 },
    { id: "tx-coop", kind: "coop", entities: ["municipality", "county"], route: "coop", from: null, above: false, text: "Buying through a co-op meets the state's bidding rule.", quote: "A local government that purchases goods or services under this subchapter satisfies any state law requiring the local government to seek competitive bids", source: TX_271 },
    { id: "tx-1295", kind: "paperwork", entities: ["municipality", "county"], from: 1_000_000, above: false, text: "The supplier files Form 1295 with the state ethics commission. It is needed at $1 million, and at any amount the governing body votes on.", quote: "regardless of the dollar amount) or that has a value of at least $1 million will require the on-line completion of Form 1295", source: doc("Texas Government Code § 2252.908, as described in Dallas County's manual", DALLAS_COUNTY.url!, "2022 printing") },
  ],
  CO: [
    { id: "co-coop", kind: "coop", entities: null, route: "coop", from: null, above: false, text: "Colorado lets a local government use a co-op as far as its own code and rules allow.", quote: "A local public procurement unit may participate in, sponsor, conduct, or administer a cooperative purchasing agreement for the procurement of any supplies or services as permitted by the procurement code, ordinances, and rules of such local public procurement unit.", source: doc("C.R.S. § 24-110-201(5)", "https://content.leg.colorado.gov/sites/default/files/images/olls/crs2024-title-24.pdf", "2024 edition") },
  ],
  AZ: [
    { id: "az-formal-county", kind: "formal", entities: ["county"], from: 10_000, above: true, text: "Arizona starts a county's sealed bids above $10,000, or above $100,000 where its board has adopted the state's figure.", quote: "having an estimated cost in excess of ten thousand dollars per transaction, or the aggregate dollar amount provided for in section 41-2535, if pursuant to section 41-2501, subsection C the board of supervisors adopts the aggregate dollar amount", source: doc("A.R.S. § 11-254.01", "https://www.azleg.gov/ars/11/00254-01.htm", null) },
    { id: "az-coop", kind: "coop", entities: null, route: "coop", from: null, above: false, text: "Arizona allows co-op purchasing. Each government still answers for its own compliance.", quote: "This section does not abrogate the responsibility of each public procurement unit to ensure compliance with procurement laws that apply to the particular public procurement", source: doc("A.R.S. § 41-2632", "https://www.azleg.gov/ars/41/02632.htm", null) },
    { id: "az-cancel", kind: "paperwork", entities: null, from: 0, above: false, text: "The contract can be cancelled within three years over a conflict of interest, and says so.", quote: "within three years after its execution, cancel any contract, without penalty or further obligation", source: doc("A.R.S. § 38-511", "https://www.azleg.gov/ars/38/00511.htm", null) },
    { id: "az-everify", kind: "paperwork", entities: null, from: 0, above: false, text: "The contract carries the supplier's warranty that it follows federal immigration law and uses E-Verify.", quote: "each contractor and subcontractor warrants their compliance with all federal immigration laws and regulations that relate to their employees", source: doc("A.R.S. § 41-4401", "https://www.azleg.gov/ars/41/04401.htm", null) },
    { id: "az-israel", kind: "paperwork", entities: null, from: 100_000, above: false, text: "At $100,000 or more, a supplier with ten or more employees certifies in writing that it isn't boycotting Israel.", quote: "A public entity may not enter into a contract with a value of $100,000 or more with a company", source: doc("A.R.S. § 35-393.01", "https://www.azleg.gov/ars/35/00393-01.htm", null) },
  ],
};

const plain = (s: string) => s.toLowerCase().replace(/ *\([^)]*\)/g, "").replace(/^(the )?(city and county|city|town|county) of /, "").replace(/[^a-z ]/g, "").replace(/\s+/g, " ").trim().replace(/^ft /, "fort ").replace(/ independent school district$/, " isd").replace(/ college district$/, " college");
/** "Dallas County", and not "Denton County Transportation Authority". */
const isCounty = (name: string) => /\bcounty\b/i.test(name) && !/^city and county/i.test(name) && !/\b(districts?|authority|college|hospital|library|department|office|isd|mud|schools?|education|health)\b/i.test(name);

let BY_NAME: Map<string, LocalPolicy> | null = null;
/** Every name a government on file goes by. Where two records share one, the first keeps it. */
function byName() {
  if (BY_NAME) return BY_NAME;
  BY_NAME = new Map();
  for (const p of LOCAL_POLICIES)
    for (const n of [p.agency, ...(p.aka ?? [])]) {
      const key = `${p.state} ${p.entity === "county"} ${plain(n)}`;
      if (!BY_NAME.has(key)) BY_NAME.set(key, p);
    }
  return BY_NAME;
}

/** The held policy for a government, by its name and state together: there is a Dallas County in five states. */
export function heldPolicy(b: Partial<Pick<Buyer, "name" | "state">> | null | undefined): LocalPolicy | null {
  if (!b?.name || !b.state) return null;
  // Louisiana's parishes and Alaska's boroughs are their counties. A borough in New Jersey, Pennsylvania or Connecticut is a town.
  const county = isCounty(b.name) || (b.state === "LA" && /\bparish$/i.test(b.name.trim())) || (b.state === "AK" && /\bborough$/i.test(b.name.trim()));
  return byName().get(`${b.state} ${county} ${plain(b.name)}`) ?? null;
}

/** What Agora tried for a government whose rules it hasn't read, or null where nobody has looked. */
// One whose rules have been read since leaves the list by itself.
export const LOCAL_GAPS: LocalGap[] = [...DFW_GAPS, ...WEST_GAPS, ...METRO_GAPS, ...METRO_MORE_GAPS, ...METRO_FINAL_GAPS, ...TEXAS_GAPS].filter((g) => !heldPolicy({ state: g.state, name: g.agency }));
export const localGap = (state: string, name: string): LocalGap | null => LOCAL_GAPS.find((g) => g.state === state && plain(g.agency) === plain(name)) ?? null;

/** One state's lines for one kind of government, as they stood on a day when one is given. */
export const stateLaw = (state: string | null | undefined, entity: EntityType, on?: string): StateLaw[] =>
  (STATE_LAW[state ?? ""] ?? []).filter((r) => !r.entities || r.entities.includes(entity)).map((r) => (on && r.before && on <= r.before.until ? { ...r, from: r.before.from, text: r.before.text } : r));
