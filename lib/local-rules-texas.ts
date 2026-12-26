// Governments' own buying rules in 22 smaller Texas metro areas, the main city and county of each, from the owner's metro research
// of December 26, 2026, in the shape lib/local-rules.ts describes. No line here has been checked against its document. TEXAS_GAPS
// lists the governments nobody has read yet, eleven whole areas among them, with the document to open where one was found.
// Client-safe.

import type { LocalGap, LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const read = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "official" });
const once = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "once" });

export const TEXAS_POLICIES: LocalPolicy[] = [
  {
    agency: "City of Amarillo", state: "TX", entity: "municipality", metro: "Amarillo", read_on: "2026-12-26", main: once("City of Amarillo Purchasing, chapter 2, Frequently Asked Questions", "https://amarillo.gov/home/showpublisheddocument/25525/637262772369170000", "April 2020"),
    rules: [
      { id: "ama-two", kind: "quotes", from: 0, above: false, quotes: 2, text: "Under $3,000, the city gets at least two quotes less than 30 days old.", quote: "Below $3,000.00: At least two (2) valid quotes less than 30 days old.", source: once("City of Amarillo Purchasing, chapter 2, Frequently Asked Questions", "https://amarillo.gov/home/showpublisheddocument/25525/637262772369170000", "April 2020") },
      { id: "ama-bids", kind: "quotes", from: 3_000, above: false, quotes: null, text: "From $3,000 to $50,000, the city takes bids without advertising.", quote: "Unadvertised bids with terms and conditions included in the bid documents.", source: once("City of Amarillo Purchasing, chapter 2, Frequently Asked Questions", "https://amarillo.gov/home/showpublisheddocument/25525/637262772369170000", "April 2020") },
      { id: "ama-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the city takes formal sealed bids.", quote: "Purchases over $50,000 must be by formal sealed bids.", source: once("City of Amarillo Purchasing, chapter 2, Frequently Asked Questions", "https://amarillo.gov/home/showpublisheddocument/25525/637262772369170000", "April 2020") },
      { id: "ama-council", kind: "approval", from: 50_000, above: false, who: "City council", elected: true, text: "The city council approves at $50,000 or more.", quote: "Requires City Council approval.", source: once("City of Amarillo Purchasing, chapter 2, Frequently Asked Questions", "https://amarillo.gov/home/showpublisheddocument/25525/637262772369170000", "April 2020") },
    ],
    missing: ["Whether the city can use co-ops."],
    notes: ["The chapter was last revised in April 2020. One section says bids start over $50,000, and another says at $50,000.", "The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "Potter County", state: "TX", entity: "county", metro: "Amarillo", read_on: "2026-12-26", main: read("Potter County Purchasing Policy and Procedures Manual", "https://newtools.cira.state.tx.us/upload/page/7483/docs/Purchasing/PU-policy.pdf", "April 2014"),
    rules: [
      { id: "pot-three", kind: "quotes", from: 0, above: false, quotes: 3, text: "Under $50,000, the county tries to get at least three quotes.", quote: "Attempts to obtain at least three quotations", source: read("Potter County Purchasing Policy and Procedures Manual", "https://newtools.cira.state.tx.us/upload/page/7483/docs/Purchasing/PU-policy.pdf", "April 2014") },
      { id: "pot-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county takes sealed bids. Purchases of one kind across a year count together.", quote: "'Sealed' bids are solicited through a Request for Bid (RFB) for contracts expecting to exceed $50,000", source: read("Potter County Purchasing Policy and Procedures Manual", "https://newtools.cira.state.tx.us/upload/page/7483/docs/Purchasing/PU-policy.pdf", "April 2014") },
      { id: "pot-court", kind: "approval", from: 50_000, above: false, who: "Commissioners Court", elected: true, text: "The purchasing agent buys under $50,000 without a vote. From there, the Commissioners Court approves.", quote: "without specific approval of the Commissioners Court", source: read("Potter County Purchasing Policy and Procedures Manual", "https://newtools.cira.state.tx.us/upload/page/7483/docs/Purchasing/PU-policy.pdf", "April 2014") },
      { id: "pot-coop", kind: "coop", from: null, above: false, text: "The court lets the purchasing agent sign purchases on state contracts.", quote: "The Commissioners Court authorizes the Purchasing Agent to execute all contracts for state contract purchases", source: read("Potter County Purchasing Policy and Procedures Manual", "https://newtools.cira.state.tx.us/upload/page/7483/docs/Purchasing/PU-policy.pdf", "April 2014") },
    ],
    missing: ["The manual's chapter 12, on co-ops.", "Whether any purchase needs no quotes."],
    notes: [
      "A supplier has to be current on its county taxes.",
      "The county’s information technology department reviews every technology purchase.",
      "The purchasing agent can set aside the steps for purchases under $50,000.",
      "The manual is from April 2014, so its amounts may be out of date.", "The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "City of Beaumont", state: "TX", entity: "municipality", metro: "Beaumont-Port Arthur", read_on: "2026-12-26", main: once("City of Beaumont Purchasing FAQs page", "https://www.beaumonttexas.gov/m/faq?cat=48#question-265", null),
    rules: [
      { id: "bmt-informal", kind: "quotes", from: 3_000, above: true, quotes: null, text: "Over $3,000 and up to $50,000, the city takes informal bids on its bidding site.", quote: "under $50,000 but over $3,000", source: once("City of Beaumont Purchasing FAQs page", "https://www.beaumonttexas.gov/m/faq?cat=48#question-265", null) },
      { id: "bmt-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the city takes formal bids.", quote: "A Formal Bid is for products or services that are estimated to cost over $50,000", source: once("City of Beaumont Purchasing FAQs page", "https://www.beaumonttexas.gov/m/faq?cat=48#question-265", null) },
      { id: "bmt-council", kind: "approval", from: 50_000, above: true, who: "City council", elected: true, text: "The city council approves the award of a formal bid.", quote: "will require City Council approval for award", source: once("City of Beaumont Purchasing FAQs page", "https://www.beaumonttexas.gov/m/faq?cat=48#question-265", null) },
    ],
    missing: ["Whether a purchase of $3,000 or less needs a quote.", "Whether the city can use co-ops."],
    notes: ["The page shows no date.", "The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "Jefferson County", state: "TX", entity: "county", metro: "Beaumont-Port Arthur", read_on: "2026-12-26", main: once("Jefferson County Purchasing Department Policies and Procedures Manual", "https://jeffersoncountytx.gov/Purchasing/Documents/Policies_and_Procdures_Manual_(October_2025).pdf", "October 14, 2025"),
    rules: [
      { id: "jfx-one", kind: "quotes", from: 500, above: false, quotes: 1, text: "From $500 to $5,000, the county gets at least one informal quote.", quote: "Minimum of 1 informal quote is required.", source: once("Jefferson County Purchasing Department Policies and Procedures Manual", "https://jeffersoncountytx.gov/Purchasing/Documents/Policies_and_Procdures_Manual_(October_2025).pdf", "October 14, 2025") },
      { id: "jfx-two", kind: "quotes", from: 5_000, above: false, quotes: 2, text: "From $5,000 to $25,000, the county gets at least two formal quotes.", quote: "Minimum of 2 formal quotes required", source: once("Jefferson County Purchasing Department Policies and Procedures Manual", "https://jeffersoncountytx.gov/Purchasing/Documents/Policies_and_Procdures_Manual_(October_2025).pdf", "October 14, 2025") },
      { id: "jfx-three", kind: "quotes", from: 25_000, above: false, quotes: 3, text: "From $25,000 to $100,000, the county gets at least three formal quotes.", quote: "Minimum of 3 formal quotes required.", source: once("Jefferson County Purchasing Department Policies and Procedures Manual", "https://jeffersoncountytx.gov/Purchasing/Documents/Policies_and_Procdures_Manual_(October_2025).pdf", "October 14, 2025") },
      { id: "jfx-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the county takes formal bids. A department's purchases from one vendor in a year count together.", quote: "exceeding $100,000", source: once("Jefferson County Purchasing Department Policies and Procedures Manual", "https://jeffersoncountytx.gov/Purchasing/Documents/Policies_and_Procdures_Manual_(October_2025).pdf", "October 14, 2025") },
      { id: "jfx-agent", kind: "approval", from: 0, above: false, who: "Purchasing agent", text: "Up to $100,000, the purchasing agent can choose the vendor and sign.", quote: "Below that, the Purchasing Agent may pick the vendor and sign.", source: once("Jefferson County Purchasing Department Policies and Procedures Manual", "https://jeffersoncountytx.gov/Purchasing/Documents/Policies_and_Procdures_Manual_(October_2025).pdf", "October 14, 2025") },
      { id: "jfx-court", kind: "approval", from: 100_000, above: true, who: "Commissioners Court", elected: true, text: "The Commissioners Court approves contracts over $100,000.", quote: "rests with the Commissioners' Court", source: once("Jefferson County Purchasing Department Policies and Procedures Manual", "https://jeffersoncountytx.gov/Purchasing/Documents/Policies_and_Procdures_Manual_(October_2025).pdf", "October 14, 2025") },
      { id: "jfx-coop", kind: "coop", from: null, above: false, text: "A co-op purchase needs a quote from the vendor that names the co-op contract.", quote: "require a quote from the vendor referencing the cooperative contract utilized", source: once("Jefferson County Purchasing Department Policies and Procedures Manual", "https://jeffersoncountytx.gov/Purchasing/Documents/Policies_and_Procdures_Manual_(October_2025).pdf", "October 14, 2025") },
    ],
    missing: ["Whether a purchase under $500 needs a quote."],
    notes: [],
  },
  {
    agency: "City of Brownsville", state: "TX", entity: "municipality", metro: "Brownsville-Harlingen", read_on: "2026-12-26", main: once("City of Brownsville Doing Business With the City page", "https://www.brownsvilletx.gov/2230/Doing-Business-With-the-City", null),
    rules: [
      { id: "bro-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $3,000, one quote is generally enough.", quote: "A single quote is generally sufficient.", source: once("City of Brownsville Doing Business With the City page", "https://www.brownsvilletx.gov/2230/Doing-Business-With-the-City", null) },
      { id: "bro-three", kind: "quotes", from: 3_000, above: false, quotes: 3, text: "From $3,000 to $100,000, the city gets at least three written quotes.", quote: "A minimum of three (3) written quotes is required, unless exempt under §252.022.", source: once("City of Brownsville Doing Business With the City page", "https://www.brownsvilletx.gov/2230/Doing-Business-With-the-City", null) },
      { id: "bro-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city takes sealed bids, proposals or qualifications.", quote: "Competitive sealed bids, competitive sealed proposals, or qualifications are required unless a statutory exemption applies.", source: once("City of Brownsville Doing Business With the City page", "https://www.brownsvilletx.gov/2230/Doing-Business-With-the-City", null) },
      { id: "bro-commission", kind: "approval", from: 100_000, above: true, who: "City Commission", elected: true, text: "The City Commission approves contracts over $100,000.", quote: "City Commission approval is required for contracts exceeding $100,000", source: once("City of Brownsville Doing Business With the City page", "https://www.brownsvilletx.gov/2230/Doing-Business-With-the-City", null) },
      { id: "bro-coop", kind: "coop", from: null, above: false, text: "The city can use co-ops and interlocal contracts.", quote: "The City may utilize cooperative purchasing agreements and interlocal contracts.", source: once("City of Brownsville Doing Business With the City page", "https://www.brownsvilletx.gov/2230/Doing-Business-With-the-City", null) },
    ],
    missing: ["The city's procurement policy itself. The page cites it without a link."],
    notes: ["The page shows no date, and refers to the state law of September 1, 2025."],
  },
  {
    agency: "Cameron County", state: "TX", entity: "county", metro: "Brownsville-Harlingen", read_on: "2026-12-26", main: read("Cameron County Purchasing Manual, section XII, Procurements Subject to Federal Funding", "https://cameroncountytx.gov/wp-content/uploads/2022/10/12-Procurement-Subject-to-Federal-Funding-Revised.pdf", "October 2022"),
    rules: [
      { id: "cmn-federal", kind: "federal", from: 0, above: false, text: "With federal money, the county gets three written quotes from $500, takes them to the Commissioners Court from $15,000, and takes sealed bids at $25,000 or more.", quote: "Sealed Formal Bids= $25,000 and more unless exception applies", source: read("Cameron County Purchasing Manual, section XII, Procurements Subject to Federal Funding", "https://cameroncountytx.gov/wp-content/uploads/2022/10/12-Procurement-Subject-to-Federal-Funding-Revised.pdf", "October 2022") },
      { id: "cmn-coop", kind: "coop", from: null, above: false, text: "With federal money, the county can make agreements with other governments for shared goods and services.", quote: "may enter into state and local intergovernmental agreement", source: read("Cameron County Purchasing Manual, section XII, Procurements Subject to Federal Funding", "https://cameroncountytx.gov/wp-content/uploads/2022/10/12-Procurement-Subject-to-Federal-Funding-Revised.pdf", "October 2022") },
    ],
    missing: ["The county's general amounts, which are in other sections of its manual.", "Who approves a purchase without federal money."],
    notes: [],
  },
  {
    agency: "City of Corpus Christi", state: "TX", entity: "municipality", metro: "Corpus Christi", read_on: "2026-12-26", main: read("City of Corpus Christi Supplier Portal Information page", "https://www.corpuschristitx.gov/department-directory/finance-procurement/contracts-and-procurement/supplier-portal-information/", null),
    rules: [
      { id: "crp-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000 of city money, the city follows the state's bidding law.", quote: "when it plans to make an expenditure of more than $100,000 in city funds", source: read("City of Corpus Christi Supplier Portal Information page", "https://www.corpuschristitx.gov/department-directory/finance-procurement/contracts-and-procurement/supplier-portal-information/", null) },
      { id: "crp-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council votes on every contract over $100,000.", quote: "All contracts over $100,000 are taken to the City Council for consideration.", source: read("City of Corpus Christi Supplier Portal Information page", "https://www.corpuschristitx.gov/department-directory/finance-procurement/contracts-and-procurement/supplier-portal-information/", null) },
    ],
    missing: ["How many quotes the city wants. Departments run their own solicitations under $50,000.", "Who handles purchases from $50,000 to $100,000.", "Whether the city can use co-ops."],
    notes: ["The page shows no date."],
  },
  {
    agency: "City of Killeen", state: "TX", entity: "municipality", metro: "Killeen-Temple", read_on: "2026-12-26", main: read("Doing Business with Killeen, council presentation", "https://www.killeentexas.gov/627/How-to-do-Business-with-the-City", "August 2, 2022"),
    rules: [
      { id: "kil-three", kind: "quotes", from: 0, above: false, quotes: 3, text: "Up to $50,000, the city gets three quotes.", quote: "The Financial Management Policy requires that 3 quotes are obtained.", source: read("Doing Business with Killeen, council presentation", "https://www.killeentexas.gov/627/How-to-do-Business-with-the-City", "August 2, 2022") },
      { id: "kil-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the city takes bids, proposals or qualifications.", quote: "Requires a Bid, RFP or RFQ and City Council approval.", source: read("Doing Business with Killeen, council presentation", "https://www.killeentexas.gov/627/How-to-do-Business-with-the-City", "August 2, 2022") },
      { id: "kil-council", kind: "approval", from: 50_000, above: true, who: "City council", elected: true, text: "The city council approves purchases over $50,000.", quote: "Requires a Bid, RFP or RFQ and City Council approval.", source: read("Doing Business with Killeen, council presentation", "https://www.killeentexas.gov/627/How-to-do-Business-with-the-City", "August 2, 2022") },
      { id: "kil-coop", kind: "coop", from: null, above: false, text: "A vendor on a co-op contract doesn't need three quotes.", quote: "on a cooperative contract", source: read("Doing Business with Killeen, council presentation", "https://www.killeentexas.gov/627/How-to-do-Business-with-the-City", "August 2, 2022") },
    ],
    missing: ["The city's Financial Management Policy, which the slides cite."],
    notes: ["The slides are from August 2022.", "The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "City of Laredo", state: "TX", entity: "municipality", metro: "Laredo", read_on: "2026-12-26", main: read("City of Laredo Vendor and Payment Guide", "https://cityoflaredo.com/home/showpublisheddocument/1646/638102819673400000", null),
    rules: [
      { id: "lar-three", kind: "quotes", from: 0, above: false, quotes: 3, text: "The city gets at least three quotes for any purchase that isn't under a formal contract.", quote: "the City must secure a minimum of three price quotes for all purchases not under formal contract", source: read("City of Laredo Vendor and Payment Guide", "https://cityoflaredo.com/home/showpublisheddocument/1646/638102819673400000", null) },
    ],
    missing: ["The amount where formal bids start. The guide says there is one and doesn't print it.", "Who approves by amount, and whether the city can use co-ops."],
    notes: ["The guide shows no date."],
  },
  {
    agency: "Lubbock County", state: "TX", entity: "county", metro: "Lubbock", read_on: "2026-12-26", main: read("Lubbock County Purchasing Policy", "https://www.lubbockcounty.gov/egov/documents/1695648082_90079.pdf", "July 24, 2023"),
    rules: [
      { id: "lbk-small", kind: "discretion", from: 0, above: false, text: "A department head can buy up to $1,500.", quote: "up to $1,500.00", source: read("Lubbock County Purchasing Policy", "https://www.lubbockcounty.gov/egov/documents/1695648082_90079.pdf", "July 24, 2023") },
      { id: "lbk-three", kind: "quotes", from: 1_500, above: true, quotes: 3, text: "Over $1,500 and under $50,000, purchasing takes informal bids from at least three vendors.", quote: "minimum of three (3) vendors", source: read("Lubbock County Purchasing Policy", "https://www.lubbockcounty.gov/egov/documents/1695648082_90079.pdf", "July 24, 2023") },
      { id: "lbk-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the county takes formal bids.", quote: "Purchases of $50,000.00 or more will be subject to the formal bid procedure of Lubbock County.", source: read("Lubbock County Purchasing Policy", "https://www.lubbockcounty.gov/egov/documents/1695648082_90079.pdf", "July 24, 2023") },
      { id: "lbk-court", kind: "approval", from: 50_000, above: false, who: "Commissioners Court", elected: true, text: "The Commissioners Court approves formal purchases, from $50,000.", quote: "the Commissioners’ Court will award the purchase to the lowest responsible bidder meeting specifications", source: read("Lubbock County Purchasing Policy", "https://www.lubbockcounty.gov/egov/documents/1695648082_90079.pdf", "July 24, 2023") },
      { id: "lbk-coop", kind: "coop", from: null, above: false, text: "The county uses co-op agreements when that helps it, and the co-op's price counts as a quote or bid.", quote: "shall use cooperative purchasing agreements with other governmental entities", source: read("Lubbock County Purchasing Policy", "https://www.lubbockcounty.gov/egov/documents/1695648082_90079.pdf", "July 24, 2023") },
    ],
    missing: [],
    notes: ["Computer equipment on the county network goes through its technology office at any price.", "County money can't pay for break room equipment or supplies, office decor, or food for staff parties.", "The policy repeats older federal limits, $3,000 and $150,000.", "The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "City of McAllen", state: "TX", entity: "municipality", metro: "McAllen", read_on: "2026-12-26", main: read("Conducting Business with the City of McAllen page", "https://mcallen.net/departments/purchasing/city-s-bidding-portal", null),
    rules: [
      { id: "mca-three", kind: "quotes", from: 2_000, above: false, quotes: 3, text: "From $2,000 and under $100,000, the city gets at least three quotes.", quote: "Purchases of $2,000 to less than $100,000 are made based on requests for quotes, with a three quote minimum requirement", source: read("Conducting Business with the City of McAllen page", "https://mcallen.net/departments/purchasing/city-s-bidding-portal", null) },
      { id: "mca-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, the city runs a formal solicitation.", quote: "Purchases of $100,000 or more require formal solicitations", source: read("Conducting Business with the City of McAllen page", "https://mcallen.net/departments/purchasing/city-s-bidding-portal", null) },
    ],
    missing: ["Whether a purchase under $2,000 needs a quote.", "The amount above which the City Commission approves. The page says only that it may.", "The city's page on co-ops, which it says it may use."],
    notes: ["The page shows no date."],
  },
  {
    agency: "City of Waco", state: "TX", entity: "municipality", metro: "Waco", read_on: "2026-12-26", main: read("City of Waco Purchasing page", "https://www.waco-texas.com/purchasing-rules.asp", null),
    rules: [
      { id: "wac-coop", kind: "coop", from: null, above: false, text: "The city buys through co-ops and lists ten, HGACBuy, Sourcewell, OMNIA Partners and TIPS among them.", quote: "The City of Waco relies on its cooperative partners to pool our purchasing power.", source: read("City of Waco Purchasing page", "https://www.waco-texas.com/purchasing-rules.asp", null) },
    ],
    missing: ["Every amount. The page mentions formal projects over $100,000 only in passing.", "Who approves by amount."],
    notes: ["The page shows no date."],
  },
  {
    agency: "McLennan County", state: "TX", entity: "county", metro: "Waco", read_on: "2026-12-26", main: once("McLennan County Purchasing Procedures", "https://mclennan.gov/DocumentCenter/View/13022/Purchasing-Policy-and-Procedures-Revised-04-2022-PDF?bidId=", "November 3, 2015"),
    rules: [
      { id: "mcl-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, the county needs no quotes and no vote.", quote: "Purchase does not require prior approval of the Commissioners Court.", source: once("McLennan County Purchasing Procedures", "https://mclennan.gov/DocumentCenter/View/13022/Purchasing-Policy-and-Procedures-Revised-04-2022-PDF?bidId=", "November 3, 2015") },
      { id: "mcl-three", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 to $50,000, the county gets at least three informal written quotes.", quote: "Will receive a minimum of three informal written quotes", source: once("McLennan County Purchasing Procedures", "https://mclennan.gov/DocumentCenter/View/13022/Purchasing-Policy-and-Procedures-Revised-04-2022-PDF?bidId=", "November 3, 2015") },
      { id: "mcl-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county takes competitive bids or proposals.", quote: "the Commissioners Court of McLennan County must comply with the competitive bidding, alternate competitive proposal or alternate multi-step competitive proposal procedure", source: once("McLennan County Purchasing Procedures", "https://mclennan.gov/DocumentCenter/View/13022/Purchasing-Policy-and-Procedures-Revised-04-2022-PDF?bidId=", "November 3, 2015") },
      { id: "mcl-court", kind: "approval", from: 5_000, above: false, who: "Commissioners Court", elected: true, text: "The Commissioners Court approves in advance from $5,000.", quote: "Purchase must have prior approval of the Commissioners Court.", source: once("McLennan County Purchasing Procedures", "https://mclennan.gov/DocumentCenter/View/13022/Purchasing-Policy-and-Procedures-Revised-04-2022-PDF?bidId=", "November 3, 2015") },
      { id: "mcl-coop", kind: "coop", from: null, above: false, text: "The county uses state contracts and local co-op agreements when that is in its best interest.", quote: "If it is in the best interest of the County to do so, the County will participate in such existing contracts.", source: once("McLennan County Purchasing Procedures", "https://mclennan.gov/DocumentCenter/View/13022/Purchasing-Policy-and-Procedures-Revised-04-2022-PDF?bidId=", "November 3, 2015") },
    ],
    missing: [],
    notes: ["The link says the procedures were revised in April 2022, and the document shows nothing after November 2015.", "The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
];

export const TEXAS_GAPS: LocalGap[] = [
  { agency: "City of Abilene", state: "TX", looked_on: "2026-12-26", found: "One search found no purchasing policy.", url: null },
  { agency: "Taylor County", state: "TX", looked_on: "2026-12-26", found: "A search for its purchasing policy led to this document, which nobody has opened yet.", url: "https://www.taylorcounty.texas.gov/DocumentCenter/View/1604" },
  { agency: "City of College Station", state: "TX", looked_on: "2026-12-26", found: "A document called Procurement Manual was found and not opened yet.", url: "https://www.cstx.gov/media/fdoh1pzs/procurementmanual.pdf" },
  { agency: "Brazos County", state: "TX", looked_on: "2026-12-26", found: "A document called Purchasing Procedures / Purchasing Policy was found and not opened yet.", url: "https://brazoscountytx.gov/wp-content/uploads/2026/07/PUR-Purchasing-Policy-12-6-2022-accessible.pdf" },
  { agency: "Nueces County", state: "TX", looked_on: "2026-12-26", found: "The document opened holds only purchase order terms, with no buying limits.", url: "https://nuecesco.com/home/showpublisheddocument/31423/638531989855830000" },
  { agency: "City of Eagle Pass", state: "TX", looked_on: "2026-12-26", found: "One search found no purchasing policy.", url: null },
  { agency: "Maverick County", state: "TX", looked_on: "2026-12-26", found: "One search found no purchasing policy.", url: null },
  { agency: "City of El Paso", state: "TX", looked_on: "2026-12-26", found: "The city has a procurement and sourcing policy. Its site couldn't be reached, so the policy wasn't read.", url: "https://new.elpasotexas.gov/assets/Documents/CoEP/Purchasing/Resources/Amended-and-Restated-Procurement-and-Sourcing-Policy.pdf" },
  { agency: "El Paso County", state: "TX", looked_on: "2026-12-26", found: "The link to the county's purchasing policy returned an error, so it may have moved.", url: "https://www.epcounty.com/Purchasing/documents/Updated%20Purchasing%20Policies%20and%20Procedures.pdf" },
  { agency: "Bell County", state: "TX", looked_on: "2026-12-26", found: "One search found no purchasing policy.", url: null },
  { agency: "Webb County", state: "TX", looked_on: "2026-12-26", found: "A 2017 purchasing manual was found and not opened, because its site couldn't be reached. A newer one may exist.", url: "https://agenda.webbcountytx.gov:8085/docs/2017/REG/20170313_712/5574%5Fbackup%20%2D%20Purchasing%20Policy%20Manual%2Epdf" },
  { agency: "City of Longview", state: "TX", looked_on: "2026-12-26", found: "One search found no purchasing policy.", url: null },
  { agency: "Gregg County", state: "TX", looked_on: "2026-12-26", found: "A document called Purchasing Manual, adopted 2021 was found and not opened yet.", url: "https://greggcounty.texas.gov/assets/main/purchasing/purchasing-manual-adopted-2021.pdf" },
  { agency: "City of Lubbock", state: "TX", looked_on: "2026-12-26", found: "One search found no purchasing policy.", url: null },
  { agency: "Hidalgo County", state: "TX", looked_on: "2026-12-26", found: "The county's policies from 2014, 2017 and 2018 are on a site closed to automated readers. A newer one may exist.", url: "https://public.destinyhosted.com/hidaldocs/2017/CC/20171219_3033/62953_Rev.%20Purchasing%20Policy%20CC%2012-19-17.pdf" },
  { agency: "City of Midland", state: "TX", looked_on: "2026-12-26", found: "A document called Purchasing Policy Rev 081225 was found and not opened yet.", url: "https://midlandtexas.gov/DocumentCenter/View/10772/Purchasing-Policy-Rev-081225" },
  { agency: "Midland County", state: "TX", looked_on: "2026-12-26", found: "One search found no purchasing policy.", url: null },
  { agency: "City of Odessa", state: "TX", looked_on: "2026-12-26", found: "The city's purchasing page was found and not opened yet.", url: "https://www.odessa-tx.gov/263/Purchasing" },
  { agency: "Ector County", state: "TX", looked_on: "2026-12-26", found: "A document called Procurement Policies and Procedures was found and not opened yet.", url: "https://newtools.cira.state.tx.us/upload/page/7969/docs/Purchasing/Procurement%20Policies%20and%20Procedures.pdf" },
  { agency: "City of San Angelo", state: "TX", looked_on: "2026-12-26", found: "A search for its purchasing policy led to this document, which nobody has opened yet.", url: "https://cosatx.us/home/showpublisheddocument/32551/637375197652830000" },
  { agency: "Tom Green County", state: "TX", looked_on: "2026-12-26", found: "Only old Commissioners Court minutes turned up. They hold the county's purchasing manuals of 2001 and 2006, which ask for bids from $25,000. State law has raised its bid line twice since, so neither is used.", url: "https://tomgreencountytx.gov/upload/page/0128/docs/20010410cc.pdf" },
  { agency: "City of Sherman", state: "TX", looked_on: "2026-12-26", found: "One search found no purchasing policy.", url: null },
  { agency: "Grayson County", state: "TX", looked_on: "2026-12-26", found: "The county purchasing office's page gives no limits. A policy code on the county's site belongs to its Regional Mobility Authority, a separate body.", url: "https://www.co.grayson.tx.us/page/pur.home" },
  { agency: "City of Texarkana", state: "TX", looked_on: "2026-12-26", found: "A document called Purchasing Policy Manual, Updated 2025 (2025-114 EXH A) was found and not opened yet.", url: "https://texarkanatexas.gov/DocumentCenter/View/11504/Purchasing-Policy-Manual-Updated-2025" },
  { agency: "Bowie County", state: "TX", looked_on: "2026-12-26", found: "The county's purchasing page gives no limits and links no policy.", url: "https://newtools.cira.state.tx.us/page/bowie.Purchasing" },
  { agency: "City of Tyler", state: "TX", looked_on: "2026-12-26", found: "The city's purchasing page gives no limits and links no policy.", url: "https://cityoftyler.org/government/departments/purchasing" },
  { agency: "City of Victoria", state: "TX", looked_on: "2026-12-26", found: "A document called Procurement Manual was found and not opened yet.", url: "https://victoriatx.org/DocumentCenter/View/4609/Procurement-Manual" },
  { agency: "Victoria County", state: "TX", looked_on: "2026-12-26", found: "A document called Final Purchasing Policy was found and not opened yet.", url: "https://www.vctx.org/page/open/7518/0/Final%20Purchasing%20Policy_09142020" },
  { agency: "City of Wichita Falls", state: "TX", looked_on: "2026-12-26", found: "The city's questions page came up in a search and hasn't been opened yet.", url: "https://www.wichitafallstx.gov/m/faq?cat=15#question-98" },
  { agency: "Wichita County", state: "TX", looked_on: "2026-12-26", found: "One search found no purchasing policy.", url: null },
];
