// Governments around Dallas, Denver and Phoenix whose buying rules came with the owner's second rules handoff of December 26,
// 2026, in the shape lib/local-rules.ts describes. The research read each page once and nobody has opened it again, since these
// sites refuse Agora's tools, so every line says so. A figure it gave without the page's own words isn't a
// rule here: it is in `missing`, as something to confirm. Client-safe.

import type { LocalGap, LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const once = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "once" });
const READ = "2026-12-26";

const IRVING = once("Doing Business with Irving", "https://irvingtx.gov/doing-business-with-irving", null);
const IRVING_CODE = once("Irving City Code, chapter 16, § 16-27(2)", "https://ecode360.com/45598597", null);
const RICHARDSON = once("Doing Business with the City of Richardson", "https://www.cor.net/departments/purchasing/doing-business-with-the-city", null);
const NCTCOG = once("NCTCOG Purchasing page", "https://nctcog.org/Agency-Administration/Purchasing", "December 13, 2026");
const DART = once("DART board presentation on its Procurement Regulations, chapters 5 to 11", "https://dartorgcmsblob.dart.org/prod/docs/default-source/about-dart/(item-16)-dpr-mods-chapters-5-11_board-presentation.pdf?sfvrsn=e60ffae1_1", "August 27, 2024");
const LONGMONT = once("City of Longmont, Procurement Process", "https://longmontcolorado.gov/purchasing-and-contracts/procurement-process/", null);
const CASTLE_ROCK = once("Castle Rock Ordinance 2022-015, on Code section 3.02.060", "https://mcclibraryfunctions.azurewebsites.us/api/ordinanceDownload/18037/1175951/pdf", "2022");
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
    notes: ["The page has no date. It shows the $100,000 figure that state law has used since September 1, 2025."],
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
      { id: "ntc-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the council takes sealed bids with a newspaper notice.", quote: "Some exceptions may apply to the above bidding thresholds.", source: NCTCOG },
    ],
    missing: ["Its own words on smaller purchases. The research read its page as asking for three quotes from $3,000 to $49,999, a good-faith effort to find the best price below that, and the executive board's approval from $50,000. Follow those until the council says otherwise.", "Its own words on co-ops. The research read the page as letting state and co-op contracts be used at any amount without a bid.", "The council's purchasing policy itself."],
    notes: ["The page still says $50,000. State law has asked for a bid only above $100,000 since September 1, 2025. The council's lower figure decides until it changes it."],
  },
  {
    agency: "Dallas Area Rapid Transit", state: "TX", entity: "special_district", aka: ["Dallas Area Rapid Transit (DART)", "DART"], metro: "Dallas", read_on: READ, main: DART,
    rules: [
      { id: "drt-small", kind: "quotes", from: 0, above: false, quotes: null, text: "At $50,000 or less, DART uses its small-purchase steps (Procurement Regulations, section 3-204). How many quotes they take wasn't read.", quote: "$50,000 or less may made in accordance with", source: DART },
      { id: "drt-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, DART runs a formal procurement, as its state law asks.", quote: "which are expected to be greater than $50,000.", source: DART },
    ],
    missing: ["The Procurement Regulations themselves, which DART's site keeps from automated readers: the quotes a small purchase takes, who approves, and what they say about co-ops."],
    notes: ["The board was asked to change the regulations on August 26, 2025, so what this presentation says may be out of date."],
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
      { id: "csr-verbal", kind: "quotes", from: 1_000, above: true, quotes: 3, text: "Over $1,000 and up to $5,000, the town gets three spoken bids, unless the town manager agrees otherwise.", quote: "require three (3) verbal bids unless approved by the Town Manager.", source: CASTLE_ROCK },
      { id: "csr-written", kind: "quotes", from: 5_000, above: true, quotes: 3, text: "Over $5,000 and up to $75,000, it gets three informal written bids, unless the town manager agrees otherwise.", quote: "require three (3) informal written bids unless approved by the Town Manager.", source: CASTLE_ROCK },
      { id: "csr-formal", kind: "formal", from: 75_000, above: true, text: "Over $75,000, it takes formal sealed bids. The town manager can waive them up to $250,000, and the council above that.", quote: "unless waived by the TOWN MANAGER.", source: CASTLE_ROCK },
      { id: "csr-manager", kind: "approval", from: 0, above: false, who: "Town manager", text: "The town manager approves contracts up to $250,000.", quote: "up to and including $250,000", source: CASTLE_ROCK },
      { id: "csr-council", kind: "approval", from: 250_000, above: true, who: "Town council", elected: true, text: "The town council approves larger contracts. The ordinance says so for waivers; for every contract it follows from the manager's limit.", quote: "up to and including $250,000", source: CASTLE_ROCK },
    ],
    missing: ["Its own words on purchases up to $1,000. The research read the ordinance as asking for no bids.", "The town's rule on co-ops."],
    notes: ["The ordinance is from 2022, so check for a later change."],
  },
  {
    agency: "City of Avondale", state: "AZ", entity: "municipality", metro: "Phoenix", read_on: READ, main: AVONDALE,
    rules: [
      { id: "avd-quotes", kind: "quotes", from: 5_000, above: false, quotes: null, text: "Between $5,000 and $100,000, Avondale sends an informal request for quotes. It needs no public notice, and the page gives no number.", quote: "Goods, equipment and services between $5,000 and $100,000", source: AVONDALE },
      { id: "avd-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, Avondale takes formal bids or proposals with public notice. Professional services take a request for qualifications.", quote: "Goods, equipment and services $100,000 or greater", source: AVONDALE },
    ],
    missing: ["What a purchase under $5,000 needs.", "Who approves.", "The city's rule on co-ops. The co-op S.A.V.E. listed it as a member as of September 25, 2026."],
    notes: ["The page has no date, so confirm it with the city before relying on it."],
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

/** Read once by the research, which gave the figures and not the page's own words, so neither is a rule yet. */
export const HANDOFF_GAPS: LocalGap[] = [
  { agency: "City of Burleson", state: "TX", looked_on: "2026-12-26", found: "The research read the city's October 2023 policy as asking for written proof, on a co-op purchase over $50,000, that the price is competitive (section 5.12(d)). Its words weren't copied, and the policy was changed in March 2025.", url: "https://burlesontx.com/DocumentCenter/View/35754/Policy-36---Purchasing-Policy-rev-10-16-2023" },
  { agency: "Deer Valley Unified School District", state: "AZ", looked_on: "2026-12-26", found: "The research read the district's March 2023 guideline as asking for three written quotes from $10,000 and sealed bids from $100,000. Its words weren't copied. The state's own start for three quotes rose to $15,000 on July 1, 2026, so ask which figure the district uses.", url: "https://portal.dvusd.org/cms/browser/file/secure/45022" },
];
