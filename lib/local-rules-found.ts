// Governments' own buying rules that Agora's metro research had looked for and not found, in the shape lib/local-rules.ts
// describes. Each was read in the document itself, and every quotation was matched against that document's text. Where one of
// these governments is also on a list of gaps (METRO_GAPS and the rest), the rules here are the ones that count.
// The documents are kept in research/documents/, under each metro area. Client-safe.

import type { LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const read = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "official" });

const MIDLAND = read("City of Midland Purchasing Policy P-100", "https://midlandtexas.gov/DocumentCenter/View/10772/Purchasing-Policy-Rev-081225", "September 1, 2025");
const ODESSA = read("City of Odessa Purchasing page", "https://www.odessa-tx.gov/263/Purchasing", null);
const ECTOR = read("Ector County Procurement Policies and Procedures", "https://newtools.cira.state.tx.us/upload/page/7969/docs/Purchasing/Procurement%20Policies%20and%20Procedures.pdf", null);
const TEXARKANA = read("City of Texarkana Purchasing Policy Manual (2025-114, exhibit A)", "https://texarkanatexas.gov/DocumentCenter/View/11504/Purchasing-Policy-Manual-Updated-2025", "2025");
const VICTORIA = read("City of Victoria Procurement Manual", "https://victoriatx.org/DocumentCenter/View/4609/Procurement-Manual", "September 2025");
const COLLEGE = read("City of College Station Purchasing Manual", "https://www.cstx.gov/media/g24eth3y/purchasing-manual.pdf", "February 2, 2026");
const EL_PASO = read("City of El Paso Procurement and Sourcing Policy, in a council agenda", "https://www2.elpasotexas.gov/municipal-clerk/agenda/04-17-18/6.1.1.pdf", "April 17, 2018");
const GREGG = read("Gregg County Purchasing Policies and Procedures Manual", "https://greggcounty.texas.gov/assets/main/purchasing/purchasing-manual-adopted-2021.pdf", "September 29, 2021");
const GREGG_WEB = read("Gregg County, How to do business", "https://greggcounty.texas.gov/departments/purchasing/how-to-do-business", null);
const TAYLOR = read("Taylor County Policy and Procedures Manual", "https://www.taylorcounty.texas.gov/DocumentCenter/View/1604", "December 1, 2026");
const NUECES = read("Nueces County Purchasing Policy and Procedures Manual", "https://nuecesco.com/home/showpublisheddocument/22459/636966439092930000", "February 7, 2018");
const EL_PASO_COUNTY = read("El Paso County Purchasing Policies and Procedures, revision 5", "https://www.epcountytx.gov/DocumentCenter/View/1285", "September 1, 2025");
const COLUMBUS = read("City of Columbus Supplier Development Program Manual", "https://www.columbus.gov/files/sharedassets/city/v/1/diversity-and-inclusion/2026-odi-supplier-development-program-manual-march-2026.pdf", "March 2026");
const LEWISVILLE = read("City of Lewisville, How to do business", "https://www.cityoflewisville.com/city-hall/city-departments/purchasing/how-to-do-business", null);
const MILWAUKEE_COUNTY = read("Milwaukee County Administrative Manual, procedure 15.01", "https://county.milwaukee.gov/files/county/administrative-services/AMOP/Chapter-15--CBDP/15.01---Contracting-Administration-Process.pdf", "July 21, 2026");
const WMATA = read("WMATA Procurement and Materials Best Practices Manual, revision 10", "https://www.wmata.com/content/dam/wmata-com/migrated-assets/business/procurement/upload/best-practices-manual.pdf", "May 28, 2026");
const WMATA_BOARD = read("WMATA board, procurement activity concurrence", "https://www.wmata.com/content/dam/wmata-com/migrated-assets/about/board/meetings/board-pdfs/upload/3a-procurement-activity-concurrence.pdf", "January 29, 2026");
const TARC = read("TARC Procurement Policy, in the board's April 2025 packet", "https://www.ridetarc.org/wp-content/uploads/2025/04/April-Finance-Committee-Meeting-Packet-4.15.2025.pdf", "April 23, 2025");
const CAPMETRO = read("CapMetro vendor guide", "https://capmetro.org/vendors", null);
const EAST_SIDE = read("East Side Union High School District Purchasing page", "https://esuhsd.org/Community/Purchasing", "2026");
const ATL = read("Atlanta-region Transit Link Authority Procurement and Contracting Policy", "https://atltransit.ga.gov/wp-content/uploads/2019/04/ATL-Procurement-Policy-Clean-2-6-19.pdf", "February 6, 2019");
const LTMI = read("Laredo Transit Management Purchasing and Procurement Policy, revision 4", "https://cityoflaredo.com/home/showpublisheddocument/1856/638106011492000000", "October 28, 2021");

export const FOUND_POLICIES: LocalPolicy[] = [
  {
    agency: "City of Midland", state: "TX", entity: "municipality", metro: "Midland", read_on: "2026-12-26", main: MIDLAND,
    rules: [
      { id: "mid-small", kind: "discretion", from: 0, above: false, text: "Under $3,000, the department buys with one quote. More than one is encouraged.", quote: "One quote from a potential vendor is required; they may be obtained by the User Department if desired.", source: MIDLAND },
      { id: "mid-three", kind: "quotes", from: 3_000, above: false, quotes: 3, text: "From $3,000 to $100,000, the department gets at least three quotes.", quote: "A minimum of three quotes shall be obtained by the User Department.", source: MIDLAND },
      { id: "mid-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city takes formal bids or proposals, advertised for at least 15 days, unless an exception applies.", quote: "Purchases for goods and services over $100,000.00** are required by state law to be competitively solicited through a formal bid process unless there is an exception.", source: MIDLAND },
      { id: "mid-director", kind: "approval", from: 0, above: false, who: "General services director", text: "The general services director gives final approval up to $30,000.", quote: "The final approval for purchase for this range up to $30,000.00 is made by the General Services Director.", source: MIDLAND },
      { id: "mid-manager", kind: "approval", from: 30_000, above: false, who: "City manager", text: "From $30,000 to $100,000, the city manager gives final approval.", quote: "For amounts of $30,000.00 up to $100,000.00**, final approval for the purchase is made by the City Manager.", source: MIDLAND },
      { id: "mid-council", kind: "approval", from: 100_000, above: false, who: "City council", elected: true, text: "The city council awards purchases of $100,000 or more by resolution.", quote: "award a contract by resolution for purchases of $100,000.00 or more", source: MIDLAND },
      { id: "mid-coop", kind: "coop", step: "Ask the purchasing division whether this co-op is on its approved list.", from: null, above: false, text: "Only co-ops on the purchasing division's list may be used.", quote: "The Purchasing Division has a list of authorized purchasing cooperatives. Staff is not allowed to use non-approved purchasing cooperatives.", source: MIDLAND },
      { id: "mid-hub", kind: "paperwork", from: 3_000, above: true, text: "Between $3,000 and $100,000, at least two historically underutilized businesses in the county are contacted, if there are any.", quote: "at least two Historically Underutilized Businesses (HUBs) be contacted", source: MIDLAND },
    ],
    missing: ["Which co-ops are on the city's approved list."],
    notes: [
      "The general services director approves change orders up to $50,000.",
      "A department rents vehicles through the city's Garage Division.",
    ],
  },
  {
    agency: "City of Odessa", state: "TX", entity: "municipality", metro: "Odessa", read_on: "2026-12-26", main: ODESSA,
    rules: [
      { id: "ode-one", kind: "discretion", from: 0, above: false, text: "Purchases of $3,000 or less can rest on one quote. Purchasing cards are for $1,000 or less.", quote: "The Purchasing Department may make purchases of $3,000 or less on the basis of one (1) quotation.", source: ODESSA },
      { id: "ode-quotes", kind: "quotes", from: 3_000, above: true, quotes: null, text: "From $3,001 to $99,999, the purchasing department gets enough quotes to show the price is competitive. The page sets no number.", quote: "The Purchasing Department makes purchases of $3,001 to $99,999 on the basis of sufficient quotations to ensure competitive pricing.", source: ODESSA },
      { id: "ode-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, the city follows the state's competitive bidding law.", quote: "Purchases of 100,000 or more are made in accordance with competitive bid requirements as defined by State Law.", source: ODESSA },
    ],
    missing: ["How many quotes the city wants from $3,001 to $99,999.", "Who approves at each amount, and the city's rule on co-ops."],
    notes: ["This is the city's web page. Its written policy wasn't found."],
  },
  {
    agency: "Ector County", state: "TX", entity: "county", metro: "Odessa", read_on: "2026-12-26", main: ECTOR,
    rules: [
      { id: "ect-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, no bids are needed. A purchase order is needed from $500.", quote: "a. Less than $5,000: • Requires purchase order if over $499.99 • Does not require bids", source: ECTOR },
      { id: "ect-three", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 to $49,999.99, the county sends written specifications and gets three written responses, or buys through a co-op.", quote: "• Requires written specifications to vendors • Requires three written responses, or • May be purchased through a cooperative bid", source: ECTOR },
      { id: "ect-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the county takes formal bids or proposals on specifications the Commissioners Court approved.", quote: "Requires Formal Competitive bid/proposal specifications approved by Court", source: ECTOR },
      { id: "ect-court", kind: "approval", from: 50_000, above: false, who: "Commissioners Court", elected: true, text: "The Commissioners Court approves purchases of $50,000 or more.", quote: "Requires Commissioner’s Court approval for purchase", source: ECTOR },
      { id: "ect-coop", kind: "coop", step: "Show that the Commissioners Court approved this co-op purchase.", from: 50_000, above: false, text: "A co-op purchase of $50,000 or more needs no bids of its own if the Commissioners Court approves it.", quote: "Professional Services and Cooperative bids are exempt from Competitive bidding, if approved by Commissioner’s Court.", source: ECTOR },
    ],
    missing: ["The date of the policy."],
    notes: ["The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "City of Texarkana", state: "TX", entity: "municipality", metro: "Texarkana", read_on: "2026-12-26", main: TEXARKANA,
    rules: [
      { id: "txk-small", kind: "discretion", from: 0, above: false, text: "Under $3,000, the department director decides. Quotes are encouraged.", quote: "Department Directors have discretion regarding the purchase of goods or services within this range.", source: TEXARKANA },
      { id: "txk-three", kind: "quotes", from: 3_000, above: false, quotes: 3, text: "From $3,000 to $99,999.99, the department gets three written quotes. Two of them are asked of historically underutilized businesses, if there are any.", quote: "Must obtain three written quotes.", source: TEXARKANA },
      { id: "txk-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, the city advertises for bids for two weeks in a row. An existing city or co-op contract may be used instead.", quote: "Advertisement for requested Bid for two (2) consecutive weeks prior to Bid closing.", source: TEXARKANA },
      { id: "txk-admin", kind: "approval", from: 0, above: false, who: "Purchasing administrator", text: "The purchasing administrator signs purchase orders up to $99,999.99. The city manager signs all contracts.", quote: "The Purchasing Administrator shall have signature authority for all purchase orders from $0.01 to $99,999.99.", source: TEXARKANA },
      { id: "txk-council", kind: "approval", from: 100_000, above: false, who: "City council", elected: true, text: "The city council approves spending of $100,000 or more ahead of time.", quote: "the general purchasing policy requiring the pre-approval of the City Council for expenditures equaling or exceeding $100,000.00", source: TEXARKANA },
      { id: "txk-coop", kind: "coop", step: "Fill in the purchasing exemption form with the co-op, the contract number and its end date.", from: 3_000, above: false, text: "A co-op purchase takes a purchasing exemption form in place of three quotes, with the co-op and contract number for a state contract.", quote: "the Coop, Contract Number, and (if applicable) expiration date of Contract will need to be provided in your documentation to the Purchasing Administrator", source: TEXARKANA },
    ],
    missing: [],
    notes: ["The city awards on the lowest quote, with a 3% preference for local businesses."],
  },
  {
    agency: "City of Victoria", state: "TX", entity: "municipality", metro: "Victoria", read_on: "2026-12-26", main: VICTORIA,
    rules: [
      { id: "vic-three", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 to $100,000, the department gets at least three written quotes. Below that, quotes are recommended.", quote: "If under $100,000: If under $100,000: Professional Services exempt from competitive solicitation • Get 3 informal quotes", source: VICTORIA },
      { id: "vic-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city takes sealed bids or proposals with public notice and a public opening, unless exempt.", quote: "competitive sealed bid or a competitive sealed proposal process, including public notice, public opening of the bids and City Council award, be utilized", source: VICTORIA },
      { id: "vic-council", kind: "approval", from: 100_000, above: true, route: "open", who: "City council", elected: true, text: "The city council awards contracts over $100,000 that came from a formal competition.", quote: "The City Council must accept and award the contract for any project, and/or the procurement of goods and supplies and non-personal services that exceed $100,000", source: VICTORIA },
      { id: "vic-coop", kind: "coop", step: "Show that the city council approved the money for this purchase.", from: null, above: false, text: "The purchasing department issues co-op orders of any size, once the council has approved the money.", quote: "including purchases in excess of $100,000 provided funding for the purchase has been approved by the City Council", source: VICTORIA },
    ],
    missing: [],
    notes: ["The manual's flow chart asks for three quotes under $100,000. Its reference table starts that at $5,000, and Agora uses the table.", "The manual's own list of co-ops includes BuyBoard, TIPS, HGACBuy, OMNIA Partners, Choice Partners, Sourcewell and Texas DIR."],
  },
  {
    agency: "City of College Station", state: "TX", entity: "municipality", metro: "College Station-Bryan", read_on: "2026-12-26", main: COLLEGE,
    rules: [
      { id: "cst-small", kind: "discretion", from: 0, above: false, text: "Under $3,000, department directors or their staff buy without the purchasing division, usually on a city card.", quote: "Purchases under $3,000 should be made using a City-issued Procurement Card or Departmental Card", source: COLLEGE },
      { id: "cst-three", kind: "quotes", from: 3_000, above: true, quotes: 3, text: "From $3,000 to $100,000, the department and the purchasing division get three or more written quotes where they can.", quote: "shall coordinate to obtain three or more", source: COLLEGE },
      { id: "cst-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city takes sealed bids or proposals, unless an exception applies.", quote: "Generally, before a City may make a purchase of more than $100,000", source: COLLEGE },
      { id: "cst-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "Bids, contracts and other spending over $100,000 go to the city council.", quote: "generally all bids, contracts, and other expenditures greater than $100,000 for goods and general services must be presented to the City Council for approval", source: COLLEGE },
      { id: "cst-coop", kind: "coop", step: "Show the interlocal agreement with this co-op that the city council approved.", from: null, above: false, text: "The city council approves the agreement that lets the city use a co-op's contracts.", quote: "The City Council must approve the interlocal agreement authorizing the City’s use of these contracts", source: COLLEGE },
      { id: "cst-hub", kind: "paperwork", from: 3_000, above: true, text: "Between $3,000 and $100,000, the city contacts at least two historically underutilized businesses in Brazos County, in rotation, if there are any.", quote: "the City is required to contact at least two HUBs on a", source: COLLEGE },
    ],
    missing: [],
    notes: [
      "Technology purchases go through the IT department first, and vehicles through Fleet Services.",
      "Personal services, planning and studies of $50,000 or more need a request for proposals.",
      "A local bidder within 3% on goods, or 5% on smaller contracts, may win if the council finds it best.",
      "A renewal can’t raise unit prices more than 10%.",
      "The manual names OMNIA Partners, Texas SmartBuy, TXMAS, Texas DIR, BuyBoard, HGACBuy and Choice Partners among the city's co-op agreements."],
  },
  {
    agency: "City of El Paso", state: "TX", entity: "municipality", metro: "El Paso", read_on: "2026-12-26", main: EL_PASO,
    rules: [
      { id: "elp-small", kind: "discretion", from: 0, above: false, text: "Under $3,500, a one-time purchase needs no competition. The department checks that the cost is reasonable.", quote: "Competition is not required for one-time purchases under $3,500 dollars.", source: EL_PASO },
      { id: "elp-three", kind: "quotes", from: 3_500, above: true, quotes: 3, text: "From $3,501 to $49,999.99, the city gets three quotes, and asks at least two historically underutilized businesses.", quote: "to require three (3) quotes for non- commercially available purchases estimated between $3,501 and $49,999.99", source: EL_PASO },
      { id: "elp-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the city takes sealed bids, unless the purchasing director picks another formal method.", quote: "to conduct a competitive sealed bid on purchases estimated at $50,000 or more, unless the Purchasing Director determines that a different procurement method is most advantageous to the City", source: EL_PASO },
      { id: "elp-director", kind: "approval", from: 3_500, above: true, who: "Purchasing director", text: "The purchasing director signs contracts from $3,501 to $50,000 a year.", quote: "in an amount of $3,501 to $50,000 per annum", source: EL_PASO },
      { id: "elp-council", kind: "approval", from: 50_000, above: false, who: "City council", elected: true, text: "The city council approves every single purchase of $50,000 or more.", quote: "All single purchases equal to or greater than $50,000 must be approved by City Council upon review by the City Manager.", source: EL_PASO },
      { id: "elp-coop", kind: "coop", step: "Show that the city council approved this co-op.", from: null, above: false, text: "The city council approves a co-op before the city uses it. The policy's list has Texas DIR, HGACBuy, BuyBoard, Choice Partners, TXMAS, GSA and others.", quote: "require City Council approval prior to the use of said cooperative program", source: EL_PASO },
    ],
    missing: ["The policy in force now. A newer copy may be on the city's site, which Agora couldn't reach."],
    notes: ["Departments look in the city's EP MarketPlace first. Vehicles can't be bought there.", "Any vehicle needs the streets and maintenance director's approval beforehand.", "Local suppliers get a price preference of up to 5% on goods and services to $500,000, unless a grant forbids it.", "This copy is from 2018. The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "Gregg County", state: "TX", entity: "county", metro: "Longview", read_on: "2026-12-26", main: GREGG,
    rules: [
      { id: "greg-small", kind: "discretion", from: 0, above: false, text: "Under $3,000 over twelve months, the county buys from an approved vendor.", quote: "the county must solicit from approved vendors and purchase from that vendor", source: GREGG_WEB },
      { id: "greg-phone", kind: "quotes", from: 3_000, above: false, quotes: 3, text: "From $3,000 to $10,000 over twelve months, the county records prices from at least three vendors by phone.", quote: "the county must document price quoted from at least three (3) vendors", source: GREGG_WEB },
      { id: "greg-written", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 to $49,999 over twelve months, the county gets written quotes.", quote: "the county must solicit vendors through written quotations, to supply the particular", source: GREGG },
      { id: "greg-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county takes competitive bids. Purchases of one kind across the whole county in a year count together.", quote: "If cumulative purchases for a single commodity code are anticipated to exceed $50,000 in a fiscal year, then formal competitive bidding is required.", source: GREGG },
      { id: "greg-court", kind: "approval", from: 50_000, above: true, who: "Commissioners Court", elected: true, text: "The Commissioners Court approves purchases over $50,000.", quote: "Formal competitive bidding calls for formal approval by the commissioners court due to a required expenditure in excess of $50,000.", source: GREGG },
    ],
    missing: ["Which co-ops the county has signed agreements with."],
    notes: [
      "The purchasing agent can depart from the quote rules under $50,000 when that is in the county's interest.",
      "An item for the county's asset list that isn't in the budget goes to commissioners court first.",
      "A supplier has to be current on its county taxes.",
      "The 2021 manual starts phone quotes at $1,001. The county's web page starts them at $3,000, and Agora uses the page.", "The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "Detroit Public Schools Community District", aka: ["Detroit Public Schools"], state: "MI", entity: "school_district", metro: "Detroit", read_on: "2026-12-26", main: read("Detroit Public Schools Community District Policy 6320, Purchasing", "https://resources.finalsite.net/images/v1727223153/detroitk12org/efjbksyjh5foughldpav/po6320_purchasing.pdf", "February 2, 2018"),
    rules: [
      { id: "dpsc-super", kind: "approval", from: null, above: false, who: "Superintendent or a delegate", text: "The superintendent or a delegate can buy whatever the budget covers.", quote: "are authorized to purchase all items within the budget allocations.", source: read("Detroit Public Schools Community District Policy 6320, Purchasing", "https://resources.finalsite.net/images/v1727223153/detroitk12org/efjbksyjh5foughldpav/po6320_purchasing.pdf", "February 2, 2018") },
      { id: "dpsc-coop", kind: "coop", from: null, above: false, text: "The school board encourages buying through joint agreements with other governments.", quote: "The Board encourages the administration to seek advantages in savings that may accrue to this District through joint agreements for the purchase of supplies, equipment, or services", source: read("Detroit Public Schools Community District Policy 6320, Purchasing", "https://resources.finalsite.net/images/v1727223153/detroitk12org/efjbksyjh5foughldpav/po6320_purchasing.pdf", "February 2, 2018") },
    ],
    missing: ["Every everyday dollar limit. The policy points to a procurement manual that isn't posted."],
    notes: ["If two offers are otherwise equal, the policy strongly encourages the local one."],
  },
  {
    agency: "Taylor County", state: "TX", entity: "county", metro: "Abilene", read_on: "2026-12-26", main: TAYLOR,
    rules: [
      { id: "tay-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, no quote is needed if the purchasing agent finds the price reasonable.", quote: "Any purchase under $5,000.00 requires no quotation if the Purchasing Agent considers the price to be reasonable based on research, experience, and purchase history.", source: TAYLOR },
      { id: "tay-phone", kind: "quotes", from: 5_000, above: false, quotes: 2, text: "From $5,000 to $25,000, the county gets at least two quotes by phone.", quote: "Any purchase of $5,000.00 to $25,000.00 requires a minimum of two (2) telephone quotations.", source: TAYLOR },
      { id: "tay-written", kind: "quotes", from: 25_000, above: true, quotes: 2, text: "From $25,000.01 to $99,999.99, the county gets at least two written quotes, or uses a co-op contract or bids.", quote: "require either a minimum of two (2) written quotations, or purchased from a cooperative contract, or competitive bidding", source: TAYLOR },
      { id: "tay-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the county takes bids or proposals, or buys on a co-op contract through the purchasing department.", quote: "All items exceeding $100,000.00 must be bid or purchased from a Cooperative purchasing contract generated from the Purchasing Department.", source: TAYLOR },
      { id: "tay-court", kind: "approval", from: 0, above: false, who: "Commissioners Court", elected: true, text: "The Commissioners Court approves every contract.", quote: "All Contracts are to be approved by the Commissioners’ Court.", source: TAYLOR },
      { id: "tay-coop", kind: "coop", step: "Go through the purchasing department, which sets up the co-op contract.", from: 100_000, above: true, text: "Over $100,000, a co-op contract set up by the purchasing department can take the place of bids.", quote: "All items exceeding $100,000.00 must be bid or purchased from a Cooperative purchasing contract generated from the Purchasing Department.", source: TAYLOR },
    ],
    missing: ["Which co-ops the county uses."],
    notes: ["Some things always go through the purchasing department, whatever they cost: vehicles, computers, office supplies, furniture, phones, tools, fuel, insurance, service contracts and design services among them."],
  },
  {
    agency: "Nueces County", state: "TX", entity: "county", metro: "Corpus Christi", read_on: "2026-12-26", main: NUECES,
    rules: [
      { id: "nue-three", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 to $49,999, the department gets three quotes.", quote: "The process begins with the department obtaining three quotes from vendors for a purchase between $5,000 and $49,999.", source: NUECES },
      { id: "nue-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the county takes competitive bids or proposals.", quote: "Competitively Solicited Purchases Exceeding $50,000 There are two types of solicited purchases", source: NUECES },
      { id: "nue-court", kind: "approval", from: 25_000, above: false, who: "Commissioners Court", elected: true, text: "From $25,000, the Commissioners Court approves the purchase at a public meeting.", quote: "Purchases between $25,000 and $49,999 shall be forwarded to the Purchasing Agent so that a recommendation for the purchase can be presented to Commissioners Court at a noticed meeting for approval.", source: NUECES },
      { id: "nue-coop", kind: "coop", step: "Show the agreement with this co-op that the Commissioners Court approved.", from: null, above: false, text: "The Commissioners Court approves an agreement with each co-op before the county uses it.", quote: "The Commissioners Court approves an interlocal agreement acknowledging the terms and conditions for using each cooperative", source: NUECES },
    ],
    missing: ["The manual in force now. This one was revised in 2018, and came attached to a yearly financial report."],
    notes: ["The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "City of Lewisville", state: "TX", entity: "municipality", metro: "Dallas", read_on: "2026-12-26", main: LEWISVILLE,
    rules: [
      { id: "lew-verbal", kind: "quotes", from: 0, above: false, quotes: null, text: "Up to $1,000, the city takes quotes by phone or in person.", quote: "Verbal quotations are taken for items valued up to $1,000.", source: LEWISVILLE },
      { id: "lew-written", kind: "quotes", from: 3_000, above: false, quotes: null, text: "From $3,000 to $50,000, written quotes are required. The page sets no number.", quote: "Written quotations are required for items valued between $3,000 and $50,000.", source: LEWISVILLE },
      { id: "lew-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the city takes formal sealed bids.", quote: "Formal sealed bids are required for all goods and services costing $50,000 or more.", source: LEWISVILLE },
    ],
    missing: ["What the city asks for between $1,000 and $3,000, and how many written quotes it wants.", "Who approves at each amount, and the city's rule on co-ops."],
    notes: ["This is the city's web page. Its written policy wasn't found.", "The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "Milwaukee County", state: "WI", entity: "county", metro: "Milwaukee", read_on: "2026-12-26", main: MILWAUKEE_COUNTY,
    rules: [
      { id: "mkc-small", kind: "discretion", from: 0, above: false, text: "Under $10,000 for goods and general services, the department decides how to buy. For professional services that holds up to $49,999.", quote: "Under $10,000 Procuring department discretion", source: MILWAUKEE_COUNTY },
      { id: "mkc-three", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $24,999 for goods and general services, the county asks for three quotes.", quote: "Three (3) quotes must be solicited", source: MILWAUKEE_COUNTY },
      { id: "mkc-formal", kind: "formal", from: 25_000, above: false, text: "From $25,000 for goods and general services, the county takes sealed bids. From $50,000 it can ask for proposals instead. Professional services need a request for proposals from $50,000.", quote: "$25,000 to $49,999 Sealed bids required", source: MILWAUKEE_COUNTY },
      { id: "mkc-sign", kind: "paperwork", from: null, above: false, text: "A written contract isn't valid until the comptroller, the county executive and the corporation counsel, or people they name, have signed it.", quote: "Contracts cannot be valid without the signature of the Comptroller, OCC, and the County Executive, or each of their approved designees.", source: MILWAUKEE_COUNTY },
      { id: "mkc-coop", kind: "coop", step: "Ask the county's procurement office whether it has an agreement with this co-op.", from: null, above: false, text: "The county can buy on contracts that another government or an association already competed. The county's procurement office keeps its co-op agreements.", quote: "Purchases made through existing competitive solicitations that were performed by other units of government or association memberships.", source: MILWAUKEE_COUNTY },
    ],
    missing: ["The county board's approval amounts, in the manual's appendix A."],
    notes: ["Some contracts need a county board vote, depending on the kind, the money and the length.", "Health and human services, behavioral health and public works follow their own amounts for some services."],
  },
  {
    agency: "Washington Metropolitan Area Transit Authority", aka: ["WMATA"], state: "DC", entity: "special_district", apart: true, metro: "Washington DC", read_on: "2026-12-26", main: WMATA,
    rules: [
      { id: "wma-micro", kind: "discretion", from: 0, above: false, text: "Up to $15,000, no competing quotes are needed if the price is fair and reasonable. For construction under the federal wage law the line is $2,000.", quote: "may be awarded without obtaining competitive quotes, if the Contracting Officer considers the price to be fair and reasonable", source: WMATA },
      { id: "wma-simple", kind: "quotes", from: 15_000, above: true, quotes: null, text: "Over $15,000 and up to $350,000, the authority uses its simplified steps and seeks as much competition as is practical.", quote: "the Authority will promote competition to the maximum extent practicable", source: WMATA },
      { id: "wma-formal", kind: "formal", from: 350_000, above: true, text: "Over $350,000, the simplified steps can't be used and the authority runs a formal competition. The line follows federal rules, whoever pays.", quote: "simplified acquisition threshold shall be in accordance with federal law, as published at 2 CFR 200 (currently $350,000) for both Federally funded and Operating funded procurements", source: WMATA },
      { id: "wma-cpo", kind: "approval", from: 0, above: false, who: "The general manager or the chief procurement officer", text: "The board gave the general manager and the chief procurement officer authority to buy with no limit.", quote: "the Board of Directors has delegated unlimited procurement authority to the General Manager & Chief Executive Officer and the Chief Procurement Officer", source: WMATA },
      { id: "wma-board", kind: "approval", from: 15_000_000, above: false, who: "The board's finance committee", text: "New awards of $15 million or more go to the board's finance and capital committee first. So do sole-source contracts of $500,000 or more.", quote: "for new awards of $15 million or more", source: WMATA_BOARD },
    ],
    missing: [],
    notes: ["Maryland, Virginia and the District of Columbia made this authority by compact, and section 73 of the compact covers how it buys. So Agora doesn't lay D.C. purchasing law over these rules."],
  },
  {
    agency: "Transit Authority of River City", aka: ["TARC"], state: "KY", entity: "special_district", metro: "Louisville", read_on: "2026-12-26", main: TARC,
    rules: [
      { id: "tarc-micro", kind: "discretion", from: 0, above: false, text: "Up to $3,500 of local or state money, no quotes are needed. With federal money the line is $10,000.", quote: "TARC utilizes micro purchase procedures for federally funded procurements up to $10,000; and for state and/or locally funded purchases up to $3,500.", source: TARC },
      { id: "tarc-three", kind: "quotes", from: 3_500, above: true, quotes: 3, text: "Up to $100,000 of local or state money, the authority gets three quotes. With federal money it gets two, up to $250,000.", quote: "for state and/or locally funded purchases up to $100,000 with obtaining three (3) quotes", source: TARC },
      { id: "tarc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000 of local or state money, the authority takes competitive sealed bids. With federal money that starts over $250,000.", quote: "Greater than $100,000 Formal - Competitively Bid", source: TARC },
      { id: "tarc-director", kind: "approval", from: 0, above: false, who: "Executive director, or staff at smaller amounts", text: "The executive director approves up to $100,000. Department directors approve up to $15,000, and the chief operating or financial officer up to $65,000.", quote: "All Binding Documents with a value of $100,000 or less and not requiring approval by the Board of Directors", source: TARC },
      { id: "tarc-board", kind: "approval", from: 100_000, above: true, who: "Board of directors", text: "The board approves contracts over $100,000.", quote: "All Contracts for goods, non-professional services and professional services in excess of $100,000 must be approved by the Board of Directors", source: TARC },
    ],
    missing: [],
    notes: ["This is the copy that went to the board, which was asked to adopt it on April 23, 2025."],
  },
  {
    agency: "Capital Metropolitan Transportation Authority (CapMetro)", aka: ["Capital Metropolitan Transportation Authority", "CapMetro"], state: "TX", entity: "special_district", metro: "Austin", read_on: "2026-12-26", main: CAPMETRO,
    rules: [
      { id: "capmetro-single", kind: "discretion", from: 0, above: false, text: "Under $10,000, CapMetro can buy from one vendor if the price is fair and reasonable.", quote: "Purchases less than $10,000 are single-source.", source: CAPMETRO },
      { id: "capmetro-rfq", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 to $100,000, CapMetro asks vendors for written quotes. The guide sets no number.", quote: "RFQs are used for purchases between $10,000 and $100,000.", source: CAPMETRO },
      { id: "capmetro-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, CapMetro runs a full and open competition.", quote: "Anything in excess of $100,000 requires full and open competition.", source: CAPMETRO },
      { id: "capmetro-board", kind: "approval", from: 250_000, above: true, who: "Board of directors", text: "The board approves contracts over $250,000 before they are awarded.", quote: "Contracts in excess of $250,000 require approval by CapMetro's board of directors prior to their award.", source: CAPMETRO },
    ],
    missing: ["CapMetro's rule on co-ops, and its written policy."],
    notes: ["This is CapMetro's guide for vendors, with no date on it."],
  },
  {
    agency: "East Side Union High School District", state: "CA", entity: "school_district", metro: "San Jose", read_on: "2026-12-26", main: EAST_SIDE,
    rules: [
      { id: "esu-three", kind: "quotes", from: 25_000, above: true, quotes: 3, text: "From $25,001 to $119,100, equipment, materials and supplies need three written quotes.", quote: "$25,001 - $119,100 Three (3) Written Quotes", source: EAST_SIDE },
      { id: "esu-formal", kind: "formal", from: 119_100, above: true, text: "Over $119,100, the district runs a formal written solicitation. The state changes this figure each January.", quote: "Three (3) Written Quotes Over $119,100", source: EAST_SIDE },
    ],
    missing: ["What the district asks for up to $25,000, and who approves at each amount."],
    notes: ["The figure is the state's own bid limit for school districts, which changes each January."],
  },
  {
    agency: "El Paso County", state: "TX", entity: "county", metro: "El Paso", read_on: "2026-12-26", main: EL_PASO_COUNTY,
    rules: [
      { id: "epc-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $5,000, a verified price from one vendor is enough, written or spoken.", quote: "On purchases of less than $5,000.00 required to obtain/solicit a verified price from at least one qualified vendor, written or verbal.", source: EL_PASO_COUNTY },
      { id: "epc-three", kind: "quotes", from: 5_000, above: true, quotes: 3, text: "From $5,000.01 to $100,000, the county asks for at least three written quotes. A vendor that answers with no bid counts.", quote: "On purchases from $5,000.01 to $100,000.00 required to obtain/solicit a minimum of three (3) written quotations.", source: EL_PASO_COUNTY },
      { id: "epc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the county takes sealed bids. Purchases of one kind of item across the whole county in a year count together.", quote: "bids (Invitation for Bid, also called IFB) will be used for contracts exceeding or anticipated to exceed $100,000.", source: EL_PASO_COUNTY },
      { id: "epc-agent", kind: "approval", from: 0, above: false, who: "Purchasing agent", text: "The purchasing agent is responsible for purchases under $100,000.", quote: "aids in the purchasing process at all dollar levels and is directly responsible for purchases under $100,000", source: EL_PASO_COUNTY },
      { id: "epc-court", kind: "approval", from: 100_000, above: true, who: "Commissioners Court", elected: true, text: "The Commissioners Court approves awards over $100,000, on a co-op's contract too.", quote: "Awards greater than $100,000 must be approved by the Commissioners Court", source: EL_PASO_COUNTY },
      { id: "epc-coop", kind: "coop", from: null, above: false, step: "Check that the county has joined the co-op, with the Commissioners Court's approval.", text: "Beyond the state's own programs, the county can use a co-op's contract once it has joined that co-op with the Commissioners Court's approval.", quote: "the County must register as a participant in the cooperative as approved by Commissioners Court", source: EL_PASO_COUNTY },
    ],
    missing: [],
    notes: [
      "The county’s information technology department reviews every software and hardware purchase.",
      "Lists of qualified firms are opened to new firms every four years.",
      "A change order can’t raise a contract by more than 25%, and goes to the Commissioners Court when the total passes $100,000.",
      "The manual says two things about buying through an agreement with another government: page 28 says it doesn't go to the Commissioners Court, whatever it costs, and page 31 says it does at any amount. Plan for the Commissioners Court's approval until the purchasing agent says which is right.", "The purchasing agent can set aside the steps for purchases under $100,000 when that serves the county."],
  },
  {
    agency: "City of Columbus", state: "OH", entity: "municipality", metro: "Columbus", read_on: "2026-12-26", main: COLUMBUS,
    rules: [
      { id: "cbus-three", kind: "quotes", from: 0, above: false, quotes: 3, text: "Up to $50,000, the city asks at least three bidders, and one of them must be certified as a small regional business.", quote: "In the informal solicitation process, the contracting department is required to solicit participation from no less than three (3) bidders, including at least one SRBE-certified firm.", source: COLUMBUS },
      { id: "cbus-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, goods and services go to a formal sealed bid or proposal.", quote: "A competitive bid, price quotation, or proposal for goods or services valued at $50,000 or less that does not require a formal sealed bid or proposal", source: COLUMBUS },
    ],
    missing: ["Chapter 329 of the city code, which holds the full rules. It is on a site closed to automated readers.", "What the smallest purchases need, who approves, and the rule on co-ops."],
    notes: [
      "Goals for small regional businesses start at $100,000: 10% for construction, 15% for goods and services.",
      "A contract under $250,000 can be limited to certified small regional businesses.",
      "Construction over $500,000 needs a prequalified contractor. Bonds are waived under $100,000.",
      "These lines come from the city's manual for its small business program, which describes how the city buys. The code itself hasn't been read.", "City Council must approve spending over $100,000 on one of the city's own term contracts, by section 329.19(g) of the code, as cited in the City Bulletin of December 12, 2026.", "For professional services, the same bulletin says a contract over $20,000 needs the council, by section 329.24, and one over $50,000 goes through the full selection steps of sections 329.26 and 329.27. The council can waive this, and did for its parks department."],
  },
  {
    agency: "Atlanta-region Transit Link Authority", aka: ["The ATL"], state: "GA", entity: "special_district", metro: "Atlanta", read_on: "2026-12-26", main: ATL,
    rules: [
      { id: "atlk-micro", kind: "discretion", from: 0, above: false, text: "Up to $10,000, the authority buys without quotes. Someone writes down why the price is fair.", quote: "The ATL may acquire products and services valued at $10,000 or less without obtaining competitive quotations.", source: ATL },
      { id: "atlk-quotes", kind: "quotes", from: 10_000, above: true, quotes: 2, text: "Over $10,000 and up to $250,000, the authority gets two price quotes. Without federal transit money, it can skip them up to $24,999.99.", quote: "For small purchases two (2) price quotes shall be an adequate number of qualified sources.", source: ATL },
      { id: "atlk-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, the authority takes sealed bids or competitive proposals.", quote: "Large purchases are those purchases of products and services that cost greater than $250,000.", source: ATL },
      { id: "atlk-director", kind: "approval", from: 0, above: false, who: "Department director", text: "The director of the department that pays, or the executive director, approves up to $250,000.", quote: "Small purchases must be approved in writing by one of the following ATL employees: (1) Executive Director (2) Director of the ATL Department that will fund the products or services being acquired.", source: ATL },
      { id: "atlk-executive", kind: "approval", from: 250_000, above: true, who: "Executive director", text: "The executive director approves anything over $250,000 and can't hand that on.", quote: "Large purchases must be approved in writing by the ATL Executive Director.", source: ATL },
      { id: "atlk-state", kind: "coop", from: null, above: false, text: "The authority can buy straight from a State of Georgia contract instead of running its own competition.", quote: "The ATL may acquire products and services directly from State contract vendors in lieu of competitively procuring such products and services itself", source: ATL },
    ],
    missing: ["A newer policy. This one took effect on February 6, 2019."],
    notes: [
      "Federal supply schedules can be used only for technology and disaster recovery, and only as one of several quotes (§ 1.5.2(c)).",
      "The executive director signs every contract, and any purchase over $10,000 or with federal transit money goes to the procurement and contracts manager first (§ 2.2.2).",
      "Contracts normally run no longer than five years.",
      "The authority says it is exempt from the State of Georgia's purchasing requirements."],
  },
  {
    agency: "Laredo Transit Management", aka: ["El Metro", "Laredo Transit Management Inc."], state: "TX", entity: "special_district", metro: "Laredo", read_on: "2026-12-26", main: LTMI,
    rules: [
      { id: "ltmi-small", kind: "discretion", from: 0, above: false, text: "Under $1,000, purchasing uses its own judgment on the best price.", quote: "Purchased at the best price based on the personal judgment of Purchasing.", source: LTMI },
      { id: "ltmi-phone", kind: "quotes", from: 1_000, above: false, quotes: 3, text: "From $1,000 to $50,000, three quotes. They can be by phone up to $2,500, and are in writing above that.", quote: "Written quotations must be obtained from at least three different suppliers.", source: LTMI },
      { id: "ltmi-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, sealed bids are advertised.", quote: "Formal bid process required; required advertisement for competitive sealed bids.", source: LTMI },
      { id: "ltmi-agent", kind: "approval", from: 0, above: false, who: "Purchasing agent", text: "The purchasing agent approves up to $2,500, and the finance director up to $7,000.", quote: "Purchasing Agent - All purchases to $2,500.00, with the exception of all capital outlay purchases.", source: LTMI },
      { id: "ltmi-manager", kind: "approval", from: 7_000, above: true, who: "City manager", text: "The city manager or a designee approves from $7,001 to $50,000.", quote: "City Manager (or designee) - All purchases and change order between $7,001.00 to", source: LTMI },
      { id: "ltmi-board", kind: "approval", from: 50_000, above: true, who: "City council, as the Laredo Mass Transit Board", elected: true, text: "The city council, sitting as the transit board, approves anything over $50,000.", quote: "All purchases, contracts and change orders exceeding $50,000.00.", source: LTMI },
      { id: "ltmi-coop", kind: "coop", from: null, above: false, text: "Materials and supplies can come from an approved co-op contract, such as H-GAC, BuyBoard or TXMAS.", quote: "Materials and supplies may also be secured utilizing an approved cooperative purchasing contract (i.e. H-GAC, BuyBoard, TXMAS, etc.).", source: LTMI },
    ],
    missing: ["Whether the $50,000 bid limit rose with the state's in 2025. The policy is from 2021."],
    notes: [
      "A purchase over $35 needs a purchase order first.",
      "Every purchase, whatever its price, needs a written look at whether the price is fair.",
      "A contract for buses or bus parts can run five years at most.",
      "With federal money, no supplier can be favored for being local.",
      "Laredo Transit Management runs El Metro for the City of Laredo. Its policy puts federal transit rules and state law ahead of the city's."],
  },
];
