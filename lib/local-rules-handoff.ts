// Governments around Dallas, Denver and Phoenix whose buying rules came with the owner's second rules handoff of December 26,
// 2026, in the shape lib/local-rules.ts describes. A source marked `once` was read by the research and hasn't been opened again,
// since those sites refuse Agora's tools; one marked `official` was checked word for word against the copy saved in
// research/documents/. A figure without the page's own words isn't a rule here: it is in `missing`, as something to confirm.
// Client-safe.

import type { LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const read = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "official" });
const once = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "once" });
const READ = "2026-12-26";

const IRVING = once("Doing Business with Irving", "https://irvingtx.gov/doing-business-with-irving", null);
const IRVING_CODE = once("Irving City Code, chapter 16, § 16-27(2)", "https://ecode360.com/45598597", null);
const RICHARDSON = once("Doing Business with the City of Richardson", "https://www.cor.net/departments/purchasing/doing-business-with-the-city", null);
const NCTCOG = read("NCTCOG Purchasing page", "https://nctcog.org/Agency-Administration/Purchasing", "December 13, 2026");
const BURLESON = read("Burleson City Council Policy 36, Purchasing Policy", "https://burlesontx.com/DocumentCenter/View/35754/Policy-36---Purchasing-Policy-rev-10-16-2023", "October 16, 2023");
const DEER_VALLEY = read("Deer Valley Unified School District, purchasing guideline", "https://portal.dvusd.org/cms/browser/file/secure/45022", "March 7, 2023");
const DART = once("DART board presentation on its Procurement Regulations, chapters 5 to 11", "https://dartorgcmsblob.dart.org/prod/docs/default-source/about-dart/(item-16)-dpr-mods-chapters-5-11_board-presentation.pdf?sfvrsn=e60ffae1_1", "August 27, 2024");
const LONGMONT = read("City of Longmont, Procurement Process", "https://longmontcolorado.gov/purchasing-and-contracts/procurement-process/", null);
const CASTLE_ROCK = read("Castle Rock Ordinance 2022-015, on Code section 3.02.060", "https://mcclibraryfunctions.azurewebsites.us/api/ordinanceDownload/18037/1175951/pdf", "August 16, 2022");
const AVONDALE = once("City of Avondale, Solicitation Types Explained", "https://www.avondaleaz.gov/government/departments/finance-budget/procurement/solicitation-types", null);
const MARICOPA_30 = once("Maricopa City Code, section 3.65.030", "https://maricopa.municipal.codes/MCC/3.65.030", "November 17, 2026");
const MARICOPA_50 = once("Maricopa City Code, section 3.65.050", "https://maricopa.municipal.codes/MCC/3.65.050", "November 17, 2026");
const MARICOPA_150 = once("Maricopa City Code, section 3.65.150", "https://maricopa.municipal.codes/MCC/3.65.150", "November 17, 2026");

export const HANDOFF_POLICIES: LocalPolicy[] = [
  {
    agency: "City of Irving", state: "TX", entity: "municipality", metro: "Dallas", read_on: READ, main: IRVING,
    rules: [
      { id: "irvtx-small", kind: "discretion", from: 0, above: false, text: "Under $3,000, the department or Purchasing buys without competitive bids.", quote: "No competitive bids required.", source: IRVING },
      { id: "irvtx-quotes", kind: "quotes", from: 3_000, above: false, quotes: 3, text: "From $3,000 to $100,000, Irving gets at least three quotes. Two come from state-certified historically underutilized businesses, if there are any.", quote: "at least three quotes, with at least two coming from State of Texas HUB-certified businesses", source: IRVING },
      { id: "irvtx-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, Irving takes formal sealed bids or proposals. Its code ties the figure to state law.", quote: "A formal sealed bid or proposal process is required.", source: IRVING },
      { id: "irvtx-manager", kind: "approval", from: 0, above: false, who: "City manager", text: "The city manager can sign agreements up to $100,000.", quote: "less than or equal to one hundred thousand dollars ($100,000.00)", source: IRVING_CODE },
      { id: "irvtx-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council approves an award over $100,000 before it is final.", quote: "For awards over $100,000, the City Council must approve the award before it's finalized.", source: IRVING },
      { id: "irvtx-coop", kind: "coop", from: null, above: false, text: "The city uses contracts awarded by other agencies, cities, counties and state co-op programs.", quote: "awarded by other agencies, cities, counties, and state cooperative programs", source: IRVING },
    ],
    missing: ["Any condition the city puts on a co-op contract. The part of its code that was read has no section on co-ops."],
    notes: ["The page has no date. It shows the $100,000 figure that state law has used since September 1, 2025.", "Article II of the code, read once, by ChatGPT, agrees: formal bids start above the amount in state law, and the city attorney approves the form of an agreement the manager signs."],
  },
  {
    agency: "City of Richardson", state: "TX", entity: "municipality", metro: "Dallas", read_on: READ, main: RICHARDSON,
    rules: [
      { id: "rch-small", kind: "discretion", from: 0, above: false, text: "Up to $3,000, quotes are recommended and not required. A field purchase order covers it.", quote: "FPO's are valid for up to $3,000.", source: RICHARDSON },
      { id: "rch-quotes", kind: "quotes", from: 3_000, above: true, quotes: 3, text: "Over $3,000 and up to $100,000, Richardson gets quotes from at least three vendors, two of them certified historically underutilized businesses.", quote: "Quotes shall be obtained from a minimum of three vendors.", source: RICHARDSON },
      { id: "rch-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, Richardson takes formal sealed bids or proposals. It advertises for two weeks, starting at least 14 days before they open.", quote: "Competitive bids are awarded by the Richardson City Council.", source: RICHARDSON },
      { id: "rch-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council awards competitive bids.", quote: "Competitive bids are awarded by the Richardson City Council.", source: RICHARDSON },
      { id: "rch-coop", kind: "coop", from: null, above: false, text: "The city belongs to several purchasing co-ops. The page doesn't name them.", quote: "several cooperative purchasing programs", source: RICHARDSON },
    ],
    missing: ["Which co-ops the city belongs to.", "Who approves a purchase of $100,000 or less."],
    notes: ["The page has no date, so confirm it with the city before relying on it."],
  },
  {
    agency: "North Central Texas Council of Governments", state: "TX", entity: "special_district", aka: ["NCTCOG"], metro: "Dallas", read_on: READ, main: NCTCOG,
    rules: [
      { id: "ntc-small", kind: "discretion", from: 0, above: false, text: "Under $3,000, the council needs no quotes, but staff make a good-faith effort to get the best price.", quote: "Quotes are not required, but good faith effort is required in obtaining best possible price", source: NCTCOG },
      { id: "ntc-quotes", kind: "quotes", from: 3_000, above: false, quotes: 3, text: "From $3,000 to $49,999, the council gets at least three competitive written bids. The same page also says quotes can be taken by phone, so ask which it wants.", quote: "At least three (3) competitive written bids are required", source: NCTCOG },
      { id: "ntc-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the council takes sealed bids or proposals, with a newspaper notice.", quote: "Sealed bids or proposals are for purchases expected to be $50,000 or more.", source: NCTCOG },
      { id: "ntc-board", kind: "approval", from: 50_000, above: false, who: "Executive board", text: "The executive board awards sealed bids and proposals at one of its regular meetings.", quote: "Sealed bidding process requiring Executive Board approval and advertising in newspapers", source: NCTCOG },
      { id: "ntc-coop", kind: "coop", from: null, above: false, text: "The council can buy products on a State of Texas or co-op contract at any amount without its own bid.", quote: "NCTCOG has the option of purchasing products that are on State of Texas or cooperative purchasing contracts. If this method is chosen, the bidding process is not necessary regardless of the dollar amount.", source: NCTCOG },
    ],
    missing: ["Whether the executive board also votes on a co-op purchase of $50,000 or more. The page ties its vote to sealed bids.", "Who approves under $50,000.", "The council's purchasing policy itself."],
    notes: ["The page still says $50,000. State law has asked for a bid only above $100,000 since September 1, 2025. The council's lower figure decides until it changes it."],
  },
  {
    agency: "Dallas Area Rapid Transit", state: "TX", entity: "special_district", aka: ["Dallas Area Rapid Transit (DART)", "DART"], metro: "Dallas", read_on: READ, main: DART,
    rules: [
      { id: "dart-small", kind: "discretion", from: 0, above: false, text: "Up to $2,500, DART can buy without competing quotes if the price is fair and reasonable.", quote: "not exceeding $2,500", source: once("DART Procurement Regulations", "https://dartorgcmsblob.dart.org/prod/docs/default-source/procurement/dartprocurementregulations.pdf", null) },
      { id: "dart-three", kind: "quotes", from: 2_500, above: true, quotes: 3, text: "Over $2,500 and up to $50,000, DART asks at least three businesses where practical.", quote: "no less than three (3) businesses", source: once("DART Procurement Regulations", "https://dartorgcmsblob.dart.org/prod/docs/default-source/procurement/dartprocurementregulations.pdf", null) },
      { id: "drt-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, DART runs a formal procurement, as its state law asks.", quote: "which are expected to be greater than $50,000.", source: DART },
      { id: "dart-federal", kind: "federal", from: 0, above: false, text: "With federal money, the federal rules and the grant's terms win where they conflict with DART's own.", quote: "federal rules, regulations or grant terms shall be controlling", source: once("DART Procurement Regulations", "https://dartorgcmsblob.dart.org/prod/docs/default-source/procurement/dartprocurementregulations.pdf", null) },
    ],
    missing: ["When the board of directors votes.", "Whether DART can use co-ops. Its regulations leave out contracts with other public agencies."],
    notes: ["The board was asked to change the regulations on August 26, 2025, so what this presentation says may be out of date.", "The regulations themselves were read once, by ChatGPT. Agora couldn't open them to check the words."],
  },
  {
    agency: "City of Longmont", state: "CO", entity: "municipality", metro: "Denver", read_on: READ, main: LONGMONT,
    rules: [
      { id: "lgm-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000, the department buys directly, by card or purchase order.", quote: "Purchases totaling $10,000 or less are processed directly by the requesting department/division", source: LONGMONT },
      { id: "lgm-middle", kind: "quotes", from: 10_000, above: true, quotes: null, text: "The page says nothing about a purchase over $10,000 and up to $50,000. Ask purchasing.", quote: "Purchases totaling $10,000 or less are processed directly by the requesting department/division", source: LONGMONT },
      { id: "lgm-quotes", kind: "quotes", from: 50_000, above: true, quotes: 3, text: "Over $50,000 and under $250,000, Longmont gets informal quotes from at least three vendors.", quote: "at least three vendors known to provide the required good(s) and/or service(s)", source: LONGMONT },
      { id: "lgm-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, Longmont takes formal bids or proposals.", quote: "For purchases of goods and/or services costing over $250,000, formal competition is sought", source: LONGMONT },
    ],
    missing: ["What a purchase from $10,000 to $50,000 needs.", "Who approves.", "The city's rule on co-ops."],
    notes: ["The page has no date, so confirm it with the city before relying on it."],
  },
  {
    agency: "Town of Castle Rock", state: "CO", entity: "municipality", metro: "Denver", read_on: READ, main: CASTLE_ROCK,
    rules: [
      { id: "csr-small", kind: "discretion", from: 0, above: false, text: "Up to $1,000, the town needs no bids. Staff are encouraged to get two spoken ones.", quote: "or less do not require bids, but Town staff is encouraged to obtain two (2) verbal bids whenever possible.", source: CASTLE_ROCK },
      { id: "csr-verbal", kind: "quotes", from: 1_000, above: true, quotes: 3, text: "Over $1,000 and up to $5,000, the town gets three spoken bids. The town manager can approve fewer for a single source, an emergency or a lack of responsive bidders.", quote: "require three (3) verbal bids unless approved by the Town Manager on the basis of sole source, emergency or unresponsive bidders.", source: CASTLE_ROCK },
      { id: "csr-written", kind: "quotes", from: 5_000, above: true, quotes: 3, text: "Over $5,000 and up to $75,000, it gets three informal written bids, with the same exceptions. The town manager can ask for sealed bids instead.", quote: "require three (3) informal written bids unless approved by the Town Manager on the basis of sole source, emergency or unresponsive bidders.", source: CASTLE_ROCK },
      { id: "csr-formal", kind: "formal", from: 75_000, above: true, text: "Over $75,000, it takes formal sealed bids. For a single source, an emergency or a lack of responsive bidders, the town manager can waive them up to $250,000, and the town council above that.", quote: "require formal written sealed bids unless waived by the TOWN MANAGER FOR PURCHASES UP TO AND INCLUDING TWO HUNDRED FIFTY THOUSAND DOLLARS ($250,000.00) OR BY Town Council", source: CASTLE_ROCK },
      { id: "csr-manager", kind: "approval", from: 0, above: false, who: "Town manager", text: "In most cases the town manager approves contracts up to $250,000.", quote: "up to and including $250,000", source: CASTLE_ROCK },
      { id: "csr-council", kind: "approval", from: 250_000, above: true, who: "Town council", elected: true, text: "The town council approves larger contracts. The ordinance says so for waivers; for every contract it follows from the manager's limit.", quote: "up to and including $250,000", source: CASTLE_ROCK },
    ],
    missing: ["The town's rule on co-ops. The ordinance points to a list of exempt purchases in section 3.02.050, which hasn't been read."],
    notes: ["The ordinance is from 2022, so check for a later change."],
  },
  {
    agency: "City of Burleson", state: "TX", entity: "municipality", metro: "Dallas", read_on: READ, main: BURLESON,
    rules: [
      { id: "bur-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, the division picks the vendor and enters a requisition.", quote: "The ordering Division selects the vendor and enters a requisition in the automated procurement system.", source: BURLESON },
      { id: "bur-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, Burleson gets three or more quotes. Two vendors who decline to quote count as one quote.", quote: "Purchases totaling $10,000 to $50,000 will require three or more quotes. Two no quotes returned equal one quote.", source: BURLESON },
      { id: "bur-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, Burleson takes sealed bids or proposals, unless state law exempts the purchase.", quote: "Except as otherwise exempted by applicable state law, requisitions for item(s) whose aggregate total cost is more than $50,000 must be processed as a competitive solicitations", source: BURLESON },
      { id: "bur-manager", kind: "approval", from: 0, above: false, who: "City manager", text: "The city manager approves purchases up to $50,000, and the purchasing manager acts for the city manager.", quote: "Authority for purchasing goods and services is delegated to the City Manager provided the purchase does not exceed $50,000.", source: BURLESON },
      { id: "bur-council", kind: "approval", from: 50_000, above: true, who: "City council", elected: true, text: "The city council approves over $50,000 before a purchase order goes out.", quote: "All requisitions over $50,000 will require approval by Council prior to purchase order being issued.", source: BURLESON },
      { id: "bur-coop", kind: "coop", from: null, above: false, text: "The city can use co-op, joint and piggyback contracts through a signed interlocal agreement, which the city manager can sign.", quote: "Cooperative, Joint, and Piggybacking contracts are available for use through signed interlocal agreements. Interlocal agreements can be signed by the City Manager.", source: BURLESON },
      { id: "bur-coop-price", kind: "coop", step: "Attach proof that the co-op price is competitive with the current market.", from: 50_000, above: true, text: "A co-op quote over $50,000 needs written proof of the steps taken to check that its price is competitive.", quote: "Cooperative quotes that exceed $50,000 must also be accompanied by documentation of steps taken to provide assurance that the cooperative price is competitive with current market pricing.", source: BURLESON },
    ],
    missing: ["The March 2025 version of this policy. The research found that the city changed it then, and Agora has only the October 2023 one."],
    notes: ["Computer equipment and supplies need the technology department's approval first.", "This is the October 2023 policy, and the city changed it in March 2025. State law has asked for a bid only above $100,000 since September 1, 2025, so the city's $50,000 line may have moved. Ask purchasing.", "Purchases over $25,000 are reported to the city council each month."],
  },
  {
    agency: "Deer Valley Unified School District 97", state: "AZ", entity: "school_district", aka: ["Deer Valley Unified School District", "Deer Valley USD 97"], metro: "Phoenix", read_on: READ, main: DEER_VALLEY,
    rules: [
      { id: "dvs-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 and under $100,000, the district asks at least three vendors for written quotes. It counts what the whole district spends on similar items in a year.", quote: "Written price quotations will be requested from at least three vendors for expenditures of at least $10,000 but less than $100,000.", source: DEER_VALLEY },
      { id: "dvs-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, the district takes sealed bids or proposals. It counts what the whole district spends on similar items in a year.", quote: "Sealed bids or proposals will be requested for expenditures of $100,000 or more. The above thresholds are based on the annual cumulative amount of similar items purchased by the entire district.", source: DEER_VALLEY },
    ],
    missing: ["What a purchase under $10,000 needs.", "Who approves.", "The district's rule on co-ops."],
    notes: ["The guideline is from March 2023. The state's own start for three quotes rose from $10,000 to $15,000 on July 1, 2026. The district's lower figure decides until it changes it."],
  },
  {
    agency: "City of Avondale", state: "AZ", entity: "municipality", metro: "Phoenix", read_on: READ, main: AVONDALE,
    rules: [
      { id: "avd-quotes", kind: "quotes", from: 5_000, above: false, quotes: null, text: "Between $5,000 and $100,000, Avondale sends an informal request for quotes. It needs no public notice, and the page gives no number.", quote: "Goods, equipment and services between $5,000 and $100,000", source: AVONDALE },
      { id: "avd-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, Avondale takes formal bids or proposals with public notice. Professional services take a request for qualifications.", quote: "Goods, equipment and services $100,000 or greater", source: AVONDALE },
      { id: "avd-director", kind: "approval", from: 0, above: false, who: "Department director", text: "A department director approves up to $5,000.", quote: "Up to $5,000", source: once("City of Avondale Comprehensive Financial Policies, Resolution 1027-0526", "https://avondaleaz.gov/app/uploads/2026/05/RES-1027-0526.pdf", "May 2026") },
      { id: "avd-manager", kind: "approval", from: 5_000, above: true, who: "City manager", text: "The city manager approves over $5,000 and up to $100,000.", quote: "$5,001 – $100,000", source: once("City of Avondale Comprehensive Financial Policies, Resolution 1027-0526", "https://avondaleaz.gov/app/uploads/2026/05/RES-1027-0526.pdf", "May 2026") },
      { id: "avd-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council approves over $100,000. It can let staff approve some larger awards already in the budget.", quote: "Over $100,000", source: once("City of Avondale Comprehensive Financial Policies, Resolution 1027-0526", "https://avondaleaz.gov/app/uploads/2026/05/RES-1027-0526.pdf", "May 2026") },
      { id: "avd-coop", kind: "coop", from: null, above: false, text: "The city's policy is to get the best value through co-op agreements and competition.", quote: "cooperative purchase agreements", source: once("City of Avondale Comprehensive Financial Policies, Resolution 1027-0526", "https://avondaleaz.gov/app/uploads/2026/05/RES-1027-0526.pdf", "May 2026") },
    ],
    missing: ["Whether a purchase under $5,000 needs a quote."],
    notes: ["The page has no date, so confirm it with the city before relying on it.", "Who approves comes from the city's May 2026 financial policies, read once, by ChatGPT. Agora couldn't open them to check the words.", "The co-op S.A.V.E. listed the city as a member as of September 25, 2026."],
  },
  {
    agency: "City of Maricopa", state: "AZ", entity: "municipality", metro: "Phoenix", read_on: READ, main: MARICOPA_50,
    rules: [
      { id: "mcp-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, the purchasing director orders directly.", quote: "without further formality", source: MARICOPA_50 },
      { id: "mcp-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, the city gets three written quotes.", quote: "on vendor letterhead, if possible", source: MARICOPA_50 },
      { id: "mcp-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the three-quote step ends and the city uses its formal bidding process.", quote: "The city may make purchases or award contracts for services without a formal bidding process", source: MARICOPA_150 },
      { id: "mcp-council", kind: "approval", from: 50_000, above: true, who: "City council", elected: true, text: "Over $50,000, the council approves first, in the yearly budget or as its own item.", quote: "In all other instances, council approval must be obtained prior to the purchase being made.", source: MARICOPA_30 },
      { id: "mcp-coop", kind: "coop", step: "Have the purchasing director find that a new bid wouldn't get a lower price.", from: null, above: false, text: "No formal bid is needed when another government already bid the same thing and the purchasing director thinks a new bid wouldn't get a lower price.", quote: "The city may make purchases or award contracts for services without a formal bidding process", source: MARICOPA_150 },
    ],
    missing: ["Who approves at $50,000 or less. The research read the code as leaving it to the city manager.", "Whether the council's vote over $50,000 also covers a co-op purchase. Agora reads the code as saying it does."],
    notes: [],
  },
];
