// Governments mostly outside the metro areas whose own buying rules are read and quoted, in the shape lib/local-rules.ts
// describes. Their documents are in seed/rules/source/. Client-safe.

import type { LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const doc = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "official" });

const GOFFSTOWN = doc("Town of Goffstown Purchasing Policy", "https://goffstownnh.gov/DocumentCenter/View/1453/PurchasingPolicyAmended01242022", "December 9, 2024");
const LONDONDERRY = doc("Town of Londonderry Municipal Code, chapter VI, Purchasing Policy", "https://londonderrynh.gov/DocumentCenter/View/2450/TC-910-Purchasing-Policy-PDF", "April 1, 2013");
const MATSU = doc("How to Do Business With the Matanuska-Susitna Borough Purchasing Division", "https://matsugov.us/docs/general/18842/how-to-do-business-with-the-msb-purchasing-division.pdf", "December 2017");
const CLARK_SCHOOLS = doc("Clark County School District Regulation 3312", "https://ccsd.net:443/district/policies-regulations/pdf/3312_R.pdf", "August 14, 2025");
const LITTLE_ROCK = doc("City of Little Rock Purchasing Guidelines", "https://littlerock.gov/wp-content/uploads/procurment-policies-and-procedures.pdf", "October 2022");
const NEWARK = doc("City of Newark Purchasing Manual", "https://newarkde.gov/DocumentCenter/View/19323/Newark-Purchasing-Manual_FINAL", "2024");
const BOISE_COUNTY = doc("Boise County Procurement Policy and Procedure Manual, Resolution 2023-01", "https://www.boisecounty.us/wp-content/uploads/2023/01/Res-2023-01-Procurement-Policy-Procedure-Manual.pdf", "2023");
const MERIDIAN = doc("City of Meridian Procurement Policy", "https://hansen8train.meridiancity.org/media/laamqtjn/procurement-policy-12-9-2024-final.pdf", "December 9, 2024");
const POLK = doc("Polk County Internal Procurement Policies", "https://www.polkcountyiowa.gov/media/itjlvsob/internal-procurement-policies.pdf", "June 2023");
const BILLINGS = doc("City of Billings Purchasing Procedures", "https://billingsmt.gov/DocumentCenter/View/53808/2025-PURCHASING-PROCEDURES", "June 19, 2025");
const YELLOWSTONE = doc("Yellowstone County Purchasing Policy 25-139", "https://www.yellowstonecountymt.gov/BOCCDocs/2025/BOCCREG/20251230_1525/15899_Yellowstone_County_Purchasing_Policy_25-139.pdf", "December 30, 2025");
const MISSOULA_COUNTY = doc("Missoula County Purchasing Policy 2022-2", "https://www.missoulacounty.us/media/yi4p4wko/purchasing-policy-20222.pdf", "April 12, 2022");
const ALBUQUERQUE = doc("City of Albuquerque Procurement Manual", "https://www.cabq.gov/dfa/documents/city-of-albuquerque-procurement-manual_final-oct2025.pdf", "October 2025");
const SANTA_FE_CODE = doc("City of Santa Fe Ordinance 2026-8, Procurement Code", "https://santafenm.gov/media/ordinances_resolutions/2026-08_%28O%29.pdf", "March 25, 2026");
const SANTA_FE = doc("City of Santa Fe Procurement Manual", "https://santafenm.gov/2020_Procurement_Manual.pdf", "2020");
const PORTLAND = doc("City of Portland, procurement methods and thresholds", "https://www.portland.gov/procurement/inclusivecontracting/documents/procurement-methods-used-city-contracting/download", "January 1, 2025");
const MULTNOMAH = doc("Multnomah County Public Contract Review Board Rules", "https://multco.us/file/resolution_adopting_revised_multnomah_county_public_contract_review_board_rules_effective_may_21,_2026/download", "May 21, 2026");
const MULTNOMAH_SERVICES = doc("Multnomah County Procedure PUR-1, Personal Services Contracts", "https://multco.us/file/pur-1_effective_1-01-25/download", "2025");
const SEDGWICK = doc("Sedgwick County Charter Resolution 68, Purchasing and Contracting Procedures", "https://sedgwickcounty.org/media/66401/2401-charter-68-purchasing-and-contracting-procedures.pdf", "April 10, 2017");
const MIAMI_DADE = doc("Miami-Dade County Implementing Order 3-38", "https://documents.miamidade.gov/ao-io/IO/IO-03-38.pdf", "April 11, 2025");
const FULTON = doc("Fulton County Purchasing Standard Operating Procedures", "https://fultoncountyga.gov/-/media/Departments/Purchasing-and-Contract-Compliance/Purchasing-SOP-Standard-Operating-Procedures-5-14-24.pdf", "July 12, 2022");
const OKLAHOMA_CITY = doc("City of Oklahoma City Purchasing Policies and Procedures Manual", "https://www.okc.gov/files/assets/city/v/1/hr/documents/policies/purchasing-policies-and-procedures-manual-february-2023_revised_61623_mb231-2.pdf", "February 2023");
const SAN_DIEGO = doc("City of San Diego Procurement Manual", "https://www.sandiego.gov/sites/default/files/sd_procurement_manual.pdf", null);
const ANNE_ARUNDEL = doc("Anne Arundel County Purchasing Regulations", "https://www.aacounty.org/sites/default/files/2023-03/purchasing-regulations.pdf", "August 13, 2026");
const WAYNE = doc("Wayne County Procurement Ordinance", "https://www.waynecountymi.gov/files/content/mainsite/v/12/government/departments/management-budget/procurement/procurement-ordinance.pdf", "March 2, 2026");
const GREENVILLE = doc("Greenville County Procurement Ordinance", "https://greenvillecountysc.gov/Procurement/pdf/ProcurementOrdinance.pdf", "2019");
const CHARLESTON_COUNTY = doc("Charleston County Procurement Ordinance", "https://charlestoncounty.org/departments/procurement/files/ProcurementOrdinance.pdf?v2", "May 10, 2022");
const MEMPHIS = doc("City of Memphis Purchasing Policies and Procedures", "https://memphistn.gov/download/134/business/3640/purchasing-process-and-procedures-manual", "March 2020");
const NASHVILLE = doc("Metro Nashville Regulations to the Procurement Code", "https://filetransfer.nashville.gov/portals/0/sitecontent/Finance/Purchasing/Procurement%20Standard/Procurement-Regulations.pdf", "November 2020");
const FAIRFAX = doc("Fairfax County Purchasing Resolution", "https://www.fairfaxcounty.gov/procurement/sites/procurement/files/assets/documents/FY2027%20Purchasing%20Resolution.pdf", "July 14, 2026");
const SEATTLE = doc("City of Seattle Bid Limits and Thresholds", "https://www.seattle.gov/documents/Departments/FAS/PurchasingAndContracting/Purchasing/fascpcsbidsthresholdstable.pdf", "2026");
const SEATTLE_CONSULTANTS = doc("City of Seattle Consultant Contract Guidelines", "https://www.seattle.gov/documents/Departments/FAS/PurchasingAndContracting/Consulting/fas-cpcs-consultant-contract-guidelines.pdf", null);
const CHEYENNE = doc("City of Cheyenne Purchasing Policy", "https://www.cheyennecity.org/files/sharedassets/public/v/1/departments/city-treasurer/purchasing/city-of-cheyenne-purchasing-policy.pdf", "May 2023");
const ALLEGHENY = doc("Allegheny County Supplier’s Guide", "https://www.alleghenycounty.us/files/assets/county/v/2/projects-and-initiatives/bids-and-solicitations/documents/suppliers-guide.pdf", "May 12, 2020");
const SALT_LAKE_COOPS = doc("Salt Lake County Policy 7020, State Contracts and Cooperative Agreements", "https://prod.saltlakecounty.gov/globalassets/1-site-files/policiesordinances/countywide/7020.pdf", null);
const SALT_LAKE_COUNTY = doc("Salt Lake County Policy 7021, Small Cost Purchasing Procedures", "https://prod.saltlakecounty.gov/globalassets/1-site-files/policiesordinances/countywide/7021.pdf", null);
const NEW_ORLEANS = doc("City of New Orleans Federal Grant Procurement Procedures, version 10", "https://www.nola.gov/getattachment/NEXT/Purchasing/Topics/Policies,-Procedures,-Forms-and-Templates/CNO-Federal-Purchasing-Procedures_v-10-3-26-24-FINAL.pdf/?lang=en-US", "March 26, 2024");
const LOS_ANGELES_COUNTY = doc("County of Los Angeles Purchasing Policy A-0300", "https://doingbusiness.lacounty.gov/wp-content/uploads/2018/01/A-0300.pdf", "November 22, 2016");
const ABQ_WATER = doc("Albuquerque Bernalillo County Water Utility Authority Purchasing Rules", "https://www.abcwua.org/wp-content/uploads/Builders_Info/Water_Authority_Purchasing_Rules_Eff070118.pdf", "July 1, 2018");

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
    notes: ["The policy lists its own exceptions: critical technology, one supplier, repairs that start with a diagnosis, emergencies, and repairs only the maker's shops may do. Each needs its own memo, and the finance director approves it.", "The town's link still names the January 2022 edition. The policy it opens was adopted December 9, 2024."],
  },
  {
    agency: "Town of Londonderry", state: "NH", entity: "municipality", metro: "Boston", read_on: "2026-12-26", main: LONDONDERRY,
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
    agency: "Clark County School District", state: "NV", entity: "school_district", metro: "Las Vegas", read_on: "2026-12-26", main: CLARK_SCHOOLS,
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
  {
    agency: "City of Little Rock", state: "AR", entity: "municipality", metro: null, read_on: "2026-12-26", main: LITTLE_ROCK,
    rules: [
      { id: "lr-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, the city doesn't ask for competing prices.", quote: "Purchases $5,000 and up require competitive bidding unless an exemption applies.", source: LITTLE_ROCK },
      { id: "lr-quick", kind: "quotes", from: 5000, above: false, quotes: null, text: "From $5,000 and under $25,000, an informal Quick Quote is enough. The guide sets no number of quotes.", quote: "Procurements of goods and services reasonably estimated to cost less than $25,000 may be procured either by formal process, or an informal Quick Quote.", source: LITTLE_ROCK },
      { id: "lr-formal", kind: "formal", from: 25_000, above: true, text: "Over $25,000, the city runs a formal bid or asks for proposals.", quote: "Procurement of goods and services that are reasonably estimated to exceed $25,000 require a formal competitive solicitation process", source: LITTLE_ROCK },
      { id: "lr-manager", kind: "approval", from: 35_000, above: true, who: "City manager or mayor", text: "Over $35,000, the city manager or mayor approves.", quote: "Any purchases over $35,000 will need the approval of the City Manager/Mayor.", source: LITTLE_ROCK },
      { id: "lr-board", kind: "approval", from: 50_000, above: true, who: "Board of Directors", elected: true, text: "Over $50,000, the Board of Directors approves.", quote: "Any purchases over $50,000 will need the approval of the Board of Directors.", source: LITTLE_ROCK },
      { id: "lr-coop", kind: "coop", from: null, above: false, text: "The city uses state contracts and several co-ops: Sourcewell, OMNIA Partners, NPP, H-GAC and Texas DIR.", quote: "currently utilizes the following partnerships for cooperative procurement", source: LITTLE_ROCK },
    ],
    missing: ["Who approves under $35,000."],
    notes: ["The guide prints the two approval amounts twice: for contracts, and for Dell computers. Its contracts page starts both at the amount itself ($35,000 and $50,000).", "The guide's own table starts formal bids for goods and services at $50,000, while its text says $25,000. Agora uses the lower one.", "Professional services go through a request for qualifications from $5,000."],
  },
  {
    agency: "City of Newark", state: "DE", entity: "municipality", metro: "Philadelphia", read_on: "2026-12-26", main: NEWARK,
    rules: [
      { id: "nwk-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, the department buys on the open market.", quote: "Less than $10,000: Open Market purchase", source: NEWARK },
      { id: "nwk-two", kind: "quotes", from: 10_000, above: false, quotes: 2, text: "From $10,000 and under $25,000, it gets two written quotes.", quote: "$10,000 to $24,999.99: 2 written quotes required", source: NEWARK },
      { id: "nwk-three", kind: "quotes", from: 25_000, above: false, quotes: 3, text: "From $25,000 and under $35,000, it gets three written quotes.", quote: "$25,000 to $34,999.99: 3 written quotes required", source: NEWARK },
      { id: "nwk-rfq", kind: "quotes", from: 35_000, above: false, quotes: null, text: "From $35,000 and under $50,000, it runs a formal request for quotes.", quote: "$35,000 to $49,999.99: Formal Request for Quote (RFQ) process", source: NEWARK },
      { id: "nwk-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the city takes formal bids.", quote: "$50,000 to $99,999.99: Formal bid and Council approval process (consent agenda)", source: NEWARK },
      { id: "nwk-council", kind: "approval", from: 50_000, above: false, who: "City Council", elected: true, text: "At $50,000 or more, the City Council approves. From $100,000, staff present it.", quote: "$100,000 and over: Formal bid and Council approval process (staff presentation)", source: NEWARK },
      { id: "nwk-coop", kind: "coop", from: null, above: false, text: "The city uses state and New Castle County contracts where they serve it best. The council still approves at its usual amounts.", quote: "While purchases made through state or New Castle County contracts are presented to City Council as bid waive recommendations, these purchases are subject to the same requirements as ITBs and RFPs put together by staff.", source: NEWARK },
    ],
    missing: ["Who approves under $50,000."],
    notes: ["Public works have their own steps: open market under $25,000, two quotes under $50,000, three under $75,000, a formal request for quotes under $100,000, then formal bids."],
  },
  {
    agency: "Boise County", state: "ID", entity: "county", metro: null, read_on: "2026-12-26", main: BOISE_COUNTY,
    rules: [
      { id: "boi-small", kind: "discretion", from: 0, above: false, text: "Under $2,500, competing prices are encouraged and not required.", quote: "Evidence of competition is encouraged, but not required, for all purchases less than $2,500.", source: BOISE_COUNTY },
      { id: "boi-quotes", kind: "quotes", from: 2500, above: false, quotes: 3, text: "At $2,500 or more, the county gets three quotes.", quote: "The Board requires that three (3) quotes be obtained for purchases of $2,500 or greater", source: BOISE_COUNTY },
      { id: "boi-informal", kind: "quotes", from: 50_000, above: false, quotes: 3, text: "From $50,000 up to $100,000, the county commissioners get at least three informal bids, asked for in writing.", quote: "three (3) informal bids, preferably from vendors", source: BOISE_COUNTY },
      { id: "boi-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the commissioners run a formal sealed bid.", quote: "Purchases and personal property leases in excess of $100,000 require a formal bid process.", source: BOISE_COUNTY },
      { id: "boi-head", kind: "approval", from: 0, above: false, who: "Elected official or department head", text: "Up to $2,500, an elected official or department head buys within the budget.", quote: "may be purchased by the Elected Official/Department Head without Board approval", source: BOISE_COUNTY },
      { id: "boi-board", kind: "approval", from: 2500, above: true, who: "Board of County Commissioners", elected: true, text: "Over $2,500, the Board of County Commissioners approves.", quote: "Any item with a value or cost equal to or under $2,500, and which is covered through the appropriated budget, may be purchased by the Elected Official/Department Head without Board approval.", source: BOISE_COUNTY },
      { id: "boi-coop", kind: "coop", from: null, above: false, text: "With the commissioners' approval, the county may use co-op contracts.", quote: "With approval of the BOCC, the County may purchase goods and services when they are participants in cooperative purchasing agreements", source: BOISE_COUNTY },
    ],
    missing: [],
    notes: ["Public works have higher steps: informal bids from $50,000 to $200,000, and sealed bids above that.", "The county's copy is a scan, so check a figure against the page before relying on it."],
  },
  {
    agency: "City of Meridian", state: "ID", entity: "municipality", metro: null, read_on: "2026-12-26", main: MERIDIAN,
    rules: [
      { id: "mrd-small", kind: "discretion", from: 0, above: false, text: "Up to $15,000, goods need no quote. Services need one.", quote: "Purchases up to $15,000 do not require a quote.", source: MERIDIAN },
      { id: "mrd-quotes", kind: "quotes", from: 15_000, above: true, quotes: 3, text: "Over $15,000 and up to $75,000, the city gets three written quotes.", quote: "Purchases greater than $15,000 to $75,000 require three written quotes.", source: MERIDIAN },
      { id: "mrd-informal", kind: "quotes", from: 75_000, above: true, quotes: 3, text: "Over $75,000 and up to $150,000, it runs an informal bid, sent to at least three suppliers and open for three days.", quote: "Purchases greater than $75,000 to $150,000 require an informal bid process.", source: MERIDIAN },
      { id: "mrd-formal", kind: "formal", from: 150_000, above: true, text: "Over $150,000, the city takes formal bids.", quote: "Purchases greater than $150,000 require a formal bid process.", source: MERIDIAN },
      { id: "mrd-staff", kind: "approval", from: 0, above: false, who: "Department director", text: "A department director, or staff they name, signs up to $15,000.", quote: "Purchase Orders and Contracts in this range may be signed by any Department Director or Authorized City Personnel.", source: MERIDIAN },
      { id: "mrd-manager", kind: "approval", from: 15_000, above: true, who: "Procurement manager or mayor", text: "Over $15,000, the procurement manager or the mayor signs.", quote: "Purchase Orders and Contracts in this range must be signed by either the Procurement Manager, the Mayor or their respective designees, prior to the purchase.", source: MERIDIAN },
      { id: "mrd-council", kind: "approval", from: 200_000, above: true, who: "City council", elected: true, text: "Contracts over $200,000 need legal review and the city council’s approval.", quote: "All contracts in this range require legal review and City Council approval.", source: MERIDIAN },
      { id: "mrd-coop", kind: "coop", step: "Check that the procurement manager has approved this co-op.", from: null, above: false, text: "The city can use a co-op that bid its contract, if the procurement manager approves. Construction is left out.", quote: "Purchases may also be completed utilizing any purchasing cooperative that offers goods and/or services as a result of competitive solicitation in accordance with I.C. §67-2807, and that have been approved by the Procurement Manager.", source: MERIDIAN },
      { id: "mrd-split", kind: "paperwork", from: 0, above: false, text: "Splitting a purchase to avoid competition isn’t allowed.", quote: "by splitting purchases or creating false emergency situations.", source: MERIDIAN },
    ],
    missing: [],
    notes: ["Construction has its own amounts: one quote up to $25,000, three up to $50,000, an informal bid up to $200,000 and formal bids over that.", "Engineers, architects, construction managers and surveyors are chosen on qualifications, with a formal request over $50,000."],
  },
  {
    agency: "Polk County", state: "IA", entity: "county", metro: null, read_on: "2026-12-26", main: POLK,
    rules: [
      { id: "polk-micro", kind: "discretion", from: 0, above: false, text: "Under $10,000, the county may buy without quotes if the price is reasonable.", quote: "Micro-purchases may be awarded without soliciting competitive price or rate quotations if Polk County considers the price to be reasonable", source: POLK },
      { id: "polk-quotes", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 and under $50,000, it gets informal quotes.", quote: "Informal Procurement Methods may be used for small purchases of property and services including Professional Services, costing between $10,000 and $49,999.", source: POLK },
      { id: "polk-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the county runs a formal bid. For public improvements the line is $100,000.", quote: "shall be used for the purchase of any property or service costing $50,000 or more ($100,000 for Public Improvement projects)", source: POLK },
      { id: "polk-coop", kind: "coop", from: null, above: false, text: "The county may use another government's current contract without more competition.", quote: "The County may utilize a current contract issued by another governmental agency to make a purchase without further competition.", source: POLK },
    ],
    missing: ["Who approves at each amount."],
    notes: ["County purchasing cards stop at $5,000 unless a department head has a higher limit approved."],
  },
  {
    agency: "City of Billings", state: "MT", entity: "municipality", metro: null, read_on: "2026-12-26", main: BILLINGS,
    rules: [
      { id: "bil-small", kind: "discretion", from: 0, above: false, text: "Under $25,000, the city doesn't usually need quotes.", quote: "Procurement of less than $25,000 generally does not require price quotes or bids", source: BILLINGS },
      { id: "bil-quotes", kind: "quotes", from: 25_000, above: false, quotes: 3, text: "From $25,000 and under $80,000, it gets three written quotes.", quote: "Procurement from $25,000 to $79,999.99 for goods, construction, etc. (other than what is outlined below), require three (3) written quotes.", source: BILLINGS },
      { id: "bil-formal", kind: "formal", from: 80_000, above: true, text: "Over $80,000, the city takes sealed bids.", quote: "in excess of $80,000, requires a competitive, sealed bid process", source: BILLINGS },
      { id: "bil-agent", kind: "approval", from: 0, above: false, who: "Purchasing agent, and the finance director from $1,000", text: "The purchasing agent approves a purchase order. The finance director joins from $1,000.", quote: "$1,000 to $9,999.99 → Department Designee → Purchasing Agent → Finance Director", source: BILLINGS },
      { id: "bil-admin", kind: "approval", from: 10_000, above: false, who: "City administrator", text: "At $10,000 or more, the city administrator approves the purchase order too.", quote: "$10,000 and above → Department Designee → Purchasing Agent → Finance Director→City Administrator", source: BILLINGS },
      { id: "bil-council", kind: "approval", from: 80_000, above: true, who: "City Council", elected: true, text: "The City Council approves the award of a sealed bid.", quote: "The bid award recommendation is submitted to City Council for final approval.", source: BILLINGS },
      { id: "bil-coop", kind: "coop", from: null, above: false, text: "The city may use state contracts without more competition, and co-ops it belongs to, such as NASPO ValuePoint, Sourcewell and OMNIA Partners.", quote: "City staff may utilize term contracts listed by the State without further competition. However, Council approval and a contract may still be required.", source: BILLINGS },
      { id: "bil-contract", kind: "paperwork", from: 25_000, above: true, text: "Services over $25,000 need a written contract.", quote: "Written contracts are required for all services in excess of $25,000.", source: BILLINGS },
    ],
    missing: [],
    notes: ["Over $80,000, the City Council also approves a co-op purchase or one with a single source.", "A used vehicle over $25,000 needs two quotes for comparable ones.", "Professional services can be negotiated directly up to $49,999.99. Above that, the city asks for proposals or qualifications."],
  },
  {
    agency: "Yellowstone County", state: "MT", entity: "county", metro: null, read_on: "2026-12-26", main: YELLOWSTONE,
    rules: [
      { id: "yel-formal", kind: "formal", from: 80_000, above: true, text: "Over $80,000, the county follows Montana's bidding law.", quote: "Purchases exceeding $80,000, in line with MCA limits.", source: YELLOWSTONE },
      { id: "yel-board", kind: "approval", from: 20_000, above: true, who: "Board of County Commissioners", elected: true, text: "The commissioners approve a contract over $20,000, or one longer than a year.", quote: "The contract is in excess of $20,000", source: YELLOWSTONE },
      { id: "yel-coop", kind: "coop", from: null, above: false, text: "The county may buy from a government's contract without bidding, as Montana law allows. Staff can't go over their own approval limits.", quote: "an agreement for Cooperative Purchasing may be entered into without procurement with", source: YELLOWSTONE },
      { id: "yel-sole", kind: "paperwork", from: 10_000, above: true, text: "Over $10,000 with no bid or proposals, the department fills in a sole source form.", quote: "if the purchase of goods/services exceeds $10,000, and no competitive bid or proposal process is used, a Sole Source Procurement Justification Form", source: YELLOWSTONE },
      { id: "yel-rte", kind: "paperwork", from: 5000, above: false, text: "Equipment of $5,000 or more that lasts a year needs a request to expend.", quote: "for all requests (costing $5,000 or more with a useful life of at least one year)", source: YELLOWSTONE },
    ],
    missing: ["Whether the county asks for quotes under $80,000."],
    notes: [
      "Goods or services the commissioners approved in the budget, under $80,000, don't need their approval again. Neither do routine operating and maintenance contracts (sections F and M).",
      "For a building project the commissioners already approved, the finance director may approve up to $50,000.",
      "Architects and engineers go through bids or proposals over $50,000. Technology goes to the county's technology office for review first.",
    ],
  },
  {
    agency: "Missoula County", state: "MT", entity: "county", metro: null, read_on: "2026-12-26", main: MISSOULA_COUNTY,
    rules: [
      { id: "mis-small", kind: "discretion", from: 0, above: false, text: "Under $20,000, the department chooses how to buy, from a reputable county vendor.", quote: "For purchases of goods and services less than $20,000, any purchasing technique may be used that best meets the needs of a department.", source: MISSOULA_COUNTY },
      { id: "mis-quotes", kind: "quotes", from: 20_000, above: true, quotes: 3, text: "Over $20,000 and under $40,000, it gets written quotes from at least three suppliers.", quote: "For purchases of goods or services more than $20,000 but less than $40,000, a written quote process is used.", source: MISSOULA_COUNTY },
      { id: "mis-limited", kind: "quotes", from: 40_000, above: true, quotes: 3, text: "Over $40,000 and under $80,000, it writes out what it needs and asks at least three suppliers.", quote: "A limited solicitation process is used for the procurement of goods and services greater than $40,000 but less than $80,000", source: MISSOULA_COUNTY },
      { id: "mis-formal", kind: "formal", from: 80_000, above: true, text: "Over $80,000, the county invites bids.", quote: "For procurement of goods, services, and equipment greater than $80,000 where vendor selection is determined primarily on price", source: MISSOULA_COUNTY },
      { id: "mis-sole", kind: "paperwork", from: 20_000, above: true, text: "Over $20,000 from a single source, the county auditor approves a form first.", quote: "For sole source purchases over $20,000, the department shall complete a sole source justification form prior to purchase and submit it to the County Auditor for approval.", source: MISSOULA_COUNTY },
      { id: "mis-coop", kind: "coop", from: null, above: false, text: "The county can buy through a purchasing alliance it belongs to, or a State of Montana contract, without its own bid.", quote: "Purchases made through a membership in a purchasing alliance. Under this exception, Missoula County has a membership in a purchasing alliance that serves public agencies.", source: MISSOULA_COUNTY },
    ],
    missing: ["Who approves at each amount.", "Which purchasing alliances the county belongs to."],
    notes: ["Architects, engineers and surveyors go through a request for qualifications over $50,000, and other professionals over $80,000.", "A service contract of 12 months or more is competed again at least every seven years. A sole source contract can’t run past five years, or a technology contract past ten."],
  },
  {
    agency: "City of Albuquerque", state: "NM", entity: "municipality", metro: null, read_on: "2026-12-26", main: ALBUQUERQUE,
    rules: [
      { id: "abq-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000, the department buys a one-time need itself after checking prices.", quote: "Is the purchase a one-time purchase under $10,000? You can use the small purchase method.", source: ALBUQUERQUE },
      { id: "abq-quotes", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000 and up to $100,000, it gets at least three quotes.", quote: "A minimum of three quotes shall be obtained.", source: ALBUQUERQUE },
      { id: "abq-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city takes sealed bids or proposals.", quote: "Items over the RFQ limits as defined in § 5-5-28 of the Ordinance shall be made by competitive sealed bid.", source: ALBUQUERQUE },
      { id: "abq-coop", kind: "coop", from: null, above: false, text: "The city may use another public contract or a co-op's when the price is as good or better.", quote: "Goods or services may be purchased from an entity under a contract with a public agency or cooperative procurement agency at prices that are equal or better", source: ALBUQUERQUE },
    ],
    missing: ["Who approves at each amount. The manual sends a single-source purchase over the ordinance's limit to the City Council, and doesn't give that amount."],
    notes: [
      "The manual doesn't cover construction in the capital program, social services, redevelopment, real estate or sponsorships. Each has rules of its own.",
      "A department can handle an emergency of up to $75,000 itself. Above that the chief procurement officer approves (ch. 1).",
      "For a GSA contract, the contractor itself must agree in writing to give the city its price, and the city issues its own price agreement first (ch. 6).",
      "A small purchase goes to a local vendor unless that isn't feasible or costs too much. A local price within 20% of the other price is close enough (ch. 1).",
      "The city is home rule and says its own ordinance replaces New Mexico's Procurement Code.", "Professional and technical services under $100,000 can be contracted without competition."],
  },
  {
    agency: "City of Santa Fe", state: "NM", entity: "municipality", metro: null, read_on: "2026-12-26", main: SANTA_FE_CODE,
    rules: [
      { id: "sfe-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $60,000 before tax, the city can buy straight from a supplier with a purchase order. Its 2020 manual asks for one written quote.", quote: "a value not exceeding sixty thousand dollars ($60,000), excluding applicable state and local gross receipts taxes, by issuing a direct purchase order to a contractor", source: SANTA_FE_CODE },
      { id: "sfe-three", kind: "quotes", from: 60_000, above: true, quotes: 3, text: "Over $60,000 and up to $100,000, the city follows the small purchase steps in its manual. The 2020 manual asks for at least three written quotes.", quote: "value not exceeding one hundred thousand dollars ($100,000), or more if the New Mexico Legislature increases the threshold in NMSA 1978, Section 13-1-125.", source: SANTA_FE_CODE },
      { id: "sfe-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city takes formal bids or proposals. The line rises if the state raises its own.", quote: "value not exceeding one hundred thousand dollars ($100,000), or more if the New Mexico Legislature increases the threshold in NMSA 1978, Section 13-1-125.", source: SANTA_FE_CODE },
      { id: "sfe-manager", kind: "approval", from: 0, above: false, who: "City manager", text: "The city manager can approve up to $60,000.", quote: "For purchases that exceed the approval authority for the City Manager, above $60,000", source: SANTA_FE },
      { id: "sfe-body", kind: "approval", from: 60_000, above: true, who: "Governing Body", elected: true, text: "Over $60,000, the Governing Body approves.", quote: "Any amount exceeding the purchase amount permitted for the City Manager’s approval must be approved by the Governing Body", source: SANTA_FE },
      { id: "sfe-coop", kind: "coop", from: null, above: false, text: "The city may use existing contracts, federal supply contracts among them, but not for professional services.", quote: "The City may contract for goods, services or construction using existing contracts as follows with the exception of professional services", source: SANTA_FE },
    ],
    missing: ["The procurement manual as it stands today. The one on file is from 2020."],
    notes: ["An ordinance of March 2026 raised the city's limits from $20,000 and $60,000 to $60,000 and $100,000. Who approves still comes from the 2020 manual.", "The sentence on the Governing Body sits in the manual's section on emergencies. Its section on contracts sets the same $60,000 line.", "A bid from a Santa Fe business counts as 3 percent lower than it is, and up to 6 percent with local subcontractors.", "A contract for professional services can run up to eight years."],
  },
  {
    agency: "City of Portland", state: "OR", entity: "municipality", metro: "Portland", read_on: "2026-12-26", main: PORTLAND,
    rules: [
      { id: "pdx-small", kind: "discretion", from: 0, above: false, text: "Up to $25,000 for goods and services, competing prices are encouraged and not required.", quote: "encouraged but not required.", source: PORTLAND },
      { id: "pdx-informal", kind: "quotes", from: 25_000, above: true, quotes: null, text: "Over $25,000 and up to $250,000, the city asks for quotes or proposals by email. Nothing is advertised.", quote: "conducted and includes emailed", source: PORTLAND },
      { id: "pdx-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, the city advertises.", quote: "More than $250K; Solicitation is", source: PORTLAND },
      { id: "pdx-coop", kind: "coop", from: null, above: false, text: "Staff look at the city's own price agreements first, then OregonForward, and use a co-op before a new bid.", quote: "4. Direct Contracting 5. Cooperative Agreements 6. ORS 190 Agreements (IGA’s) 7. Solicitation", source: PORTLAND },
    ],
    missing: ["Who approves at each amount."],
    notes: ["These figures are for goods and services. Design and personal services turn formal over $150,000, and construction goes to the city's purchasing office over $25,000.", "They come from slides the city uses to train staff, not from its code."],
  },
  {
    agency: "Multnomah County", state: "OR", entity: "county", metro: "Portland", read_on: "2026-12-26", main: MULTNOMAH,
    rules: [
      { id: "mlt-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "Up to $250,000, the county asks for quotes. The smallest purchases are exempt, up to an amount kept in another county rule.", quote: "Small Procurements are exempt from Competitive Solicitation; however, Departments shall where practicable, obtain Quotes as provided in Rule 47-0270.", source: MULTNOMAH },
      { id: "mlt-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, the county takes sealed bids or proposals.", quote: "less than or equal to $250,000, a Department may Award a Contract as an Intermediate Procurement", source: MULTNOMAH },
      { id: "mlt-coop", kind: "coop", from: null, above: false, text: "The county may join co-op contracts.", quote: "The County may participate in, sponsor, conduct or administer Interstate Cooperative Procurements to establish Contracts or Price Agreements for the acquisition of Goods or Services, but not Public Improvements", source: MULTNOMAH },
      { id: "mlt-services", kind: "paperwork", from: 25_000, above: true, text: "Personal services, such as consultants, take a competition by the department over $25,000 and by Central Purchasing over $250,000. Up to $25,000, the department can pick.", quote: "Personal Services purchases less than or equal to the Small Purchase Threshold may be fulfilled by Departments without soliciting competitive offers.", source: MULTNOMAH_SERVICES },
      { id: "mlt-notice", kind: "paperwork", from: 250_000, above: true, text: "Over $250,000 on some co-op contracts, the county first posts a notice and takes comments.", quote: "through a Permissive Cooperative Procurement if the estimated amount of the Procurement exceeds $250,000", source: MULTNOMAH },
    ],
    missing: ["The county's small purchase amount for goods, which is in its rule FIN-16. For personal services it is $25,000.", "Who approves at each amount."],
    notes: ["Some goods and services must come from Oregon's qualified nonprofit agencies when they offer them, before any of these steps."],
  },
  {
    agency: "Sedgwick County", state: "KS", entity: "county", metro: null, read_on: "2026-12-26", main: SEDGWICK,
    rules: [
      { id: "sgw-small", kind: "discretion", from: 0, above: false, text: "Under $10,000 for a one-time need, the county buys on the open market.", quote: "may be made without competition on the open market by any County employee upon pre-approval of his or her Division Director", source: SEDGWICK },
      { id: "sgw-informal", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 and under $25,000, it asks at least three vendors, by informal bid or request for quotes.", quote: "The Purchasing Division will send the RFQ/informal solicitation to at least three (3) vendors", source: SEDGWICK },
      { id: "sgw-formal", kind: "formal", from: 25_000, above: false, text: "At $25,000 or more, it takes sealed bids or proposals.", quote: "Purchases of $25,000 or more shall be offered by means of a sealed bid/proposal process", source: SEDGWICK },
      { id: "sgw-director", kind: "approval", from: 0, above: false, who: "Division director", text: "The division director approves under $10,000 beforehand.", quote: "upon pre-approval of his or her Division Director", source: SEDGWICK },
      { id: "sgw-purchasing", kind: "approval", from: 10_000, above: false, who: "Purchasing director", text: "From $10,000 and under $25,000, the purchasing director decides.", quote: "the Purchasing Director shall make the final determination as to which bidder(s) meets the required threshold", source: SEDGWICK },
      { id: "sgw-manager", kind: "approval", from: 25_000, above: false, who: "County manager", text: "From $25,000 and under $50,000, the county manager decides, and may send it to the Bid Board.", quote: "the County Manager shall make the final determination as to which bidder(s) meets the required threshold", source: SEDGWICK },
      { id: "sgw-board", kind: "approval", from: 50_000, above: false, who: "Board of County Commissioners", elected: true, text: "At $50,000 or more, the county commissioners decide, after the Bid Board recommends.", quote: "the Board of County Commissioners shall make the final determination as to which bidder(s) meets the required threshold", source: SEDGWICK },
      { id: "sgw-coop", kind: "coop", from: null, above: false, text: "The county may use other governments' contracts and groups of governments when that serves it best.", quote: "when it is in the best interest of the County to purchase supplies, services and equipment from contracts and agreement of other governmental agencies or consortiums thereof", source: SEDGWICK },
    ],
    missing: ["A newer edition. This one took effect April 10, 2017."],
    notes: ["A contract of several years counts at its full cost, year by year added up.", "The county opted out of parts of Kansas's county bidding law by this charter resolution."],
  },
  {
    agency: "Miami-Dade County", state: "FL", entity: "county", metro: "Miami", read_on: "2026-12-26", main: MIAMI_DADE,
    rules: [
      { id: "mdc-small", kind: "discretion", from: 0, above: false, text: "Up to $25,000, the department issues a small purchase order itself.", quote: "Small purchase orders represent the decentralized delegation of purchase authority to authorized personnel in County departments.", source: MIAMI_DADE },
      { id: "mdc-informal", kind: "quotes", from: 25_000, above: true, quotes: null, text: "Over $25,000 and up to $250,000, the county follows its purchasing office's guidelines, which allow informal bids.", quote: "Purchases over $25,000 and up to $250,000 shall be in accordance with the SPD Procurement Guidelines.", source: MIAMI_DADE },
      { id: "mdc-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, the county takes formal sealed bids.", quote: "Formal sealed written bids shall be solicited from vendors for purchases over $250,000", source: MIAMI_DADE },
      { id: "mdc-mayor", kind: "approval", from: 0, above: false, who: "County mayor, or the purchasing director", text: "The county mayor, or the purchasing director for the mayor, awards up to $5,000,000.", quote: "Award contracts and/or reject bids/proposals up to $5,000,000.", source: MIAMI_DADE },
      { id: "mdc-board", kind: "approval", from: 5_000_000, above: true, who: "Board of County Commissioners", elected: true, text: "Over $5,000,000, the Board of County Commissioners awards.", quote: "the Board of County Commissioners shall award all contracts greater than $5,000,000", source: MIAMI_DADE },
      { id: "mdc-coop", kind: "coop", from: null, above: false, text: "The purchasing director may use another government's bid contract when the county has none at the same price or lower.", quote: "may award a contract by accessing the competitively solicited contract of any other governmental or quasi-governmental entity or not-for-profit organization", source: MIAMI_DADE },
    ],
    missing: ["How many quotes staff get from $25,000 to $250,000."],
    notes: [
      "The county's guidance manual has the purchasing director award up to $500,000, and the mayor from there to $5,000,000.",
      "A single source, a bid waiver or keeping an existing system has lower lines: the department up to $25,000, the purchasing director up to $250,000 and the board above that (manual, § 3.1).",
      "Staff must always consider another government's contract before starting a bid (Resolution R-252-25).",
      "From $25,000 to $250,000, a purchase is set aside for certified small firms when at least two can do it.",
      "A county purchasing card stops at $1,000 a transaction.",
      "A firm needs a county tax receipt at least a year old to count as local (Ordinance 26-62).",
      "With federal money, the local and small business preferences don't apply, and a price over $250,000 needs a cost or price analysis.",
    ],
  },
  {
    agency: "Fulton County", aka: ["Fulton County Government"], state: "GA", entity: "county", metro: "Atlanta", read_on: "2026-12-26", main: FULTON,
    rules: [
      { id: "ful-small", kind: "discretion", from: 0, above: false, text: "Up to $5,000, no quotes are needed.", quote: "No bids or quotes required; however, competition should be obtained whenever practical.", source: FULTON },
      { id: "ful-quote", kind: "quotes", from: 5000, above: true, quotes: null, text: "Over $5,000 and up to $100,000, Purchasing gets quotes online.", quote: "Commodities and time and material services are procured via an electronic quote through Purchasing.", source: FULTON },
      { id: "ful-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the county takes sealed bids or proposals.", quote: "greater than $100,000 Formal sealed Invitation to Bid or Request for Proposal.", source: FULTON },
      { id: "ful-services", kind: "paperwork", from: 0, above: false, text: "The Board of Commissioners approves every professional or consultant contract, at any amount.", quote: "must be approved by the Board of Commissioners and require a written contractual agreement regardless of the cost", source: FULTON },
      { id: "ful-coop", kind: "coop", from: null, above: false, text: "The county may use state contracts, and other governments' contracts that were bid. Over $100,000, the Board of Commissioners votes on their use.", quote: "The Chief Purchasing Agent must ensure that the contract was competitively procured; is in the best interest of the County", source: FULTON },
    ],
    missing: ["Who approves goods at each amount."],
    notes: [
      "Every single-source purchase goes to the Board of Commissioners, after five business days’ public notice.",
      "The county’s technology department approves technology, and a vehicle needs both Finance and Fleet.",
      "The board confirms every emergency purchase afterward.",
      "The county posted this in May 2024. The procedures themselves were last revised July 12, 2022.", "County purchasing cards stop at $2,500."],
  },
  {
    agency: "City of Oklahoma City", state: "OK", entity: "municipality", metro: "Oklahoma City", read_on: "2026-12-26", main: OKLAHOMA_CITY,
    rules: [
      { id: "okc-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, the department compares prices and decides.", quote: "will be made at the discretion of departments based on reasonable and informed price comparisons", source: OKLAHOMA_CITY },
      { id: "okc-quotes", kind: "quotes", from: 5000, above: false, quotes: 3, text: "From $5,000 up to $50,000, it gets at least three informal quotes.", quote: "based on the documentation of at least three informal competitive price quotations", source: OKLAHOMA_CITY },
      { id: "okc-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000 across the whole city in a year, the city takes formal bids.", quote: "Formal contract items are more than $50,000 per category code or commodity.", source: OKLAHOMA_CITY },
      { id: "okc-agent", kind: "approval", from: 0, above: false, who: "Purchasing agent", text: "The purchasing agent approves up to $50,000.", quote: "The Purchasing Agent is authorized and may execute purchasing agreements and contracts with a value of $50,000 or less", source: OKLAHOMA_CITY },
      { id: "okc-council", kind: "approval", from: 50_000, above: true, who: "City Council", elected: true, text: "Over $50,000, only the City Council can award.", quote: "The Oklahoma City Council is the only body that can award and approve formal contracts exceeding the amount of $50,000.", source: OKLAHOMA_CITY },
      { id: "okc-coop", kind: "coop", from: null, above: false, text: "The city may use state contracts. Over $50,000, the council approves the state contract first. It approves co-op purchases too.", quote: "prior to a purchase under a State contract for any sum in excess of $50,000.00, the agent shall present the State contract to Council for its approval", source: OKLAHOMA_CITY },
      { id: "okc-sole", kind: "paperwork", from: 10_000, above: true, text: "Over $10,000 from a single source, the department head signs a memo.", quote: "for sole source purchases in excess of $10,000", source: OKLAHOMA_CITY },
    ],
    missing: [],
    notes: ["The $50,000 counts everything the city buys of one kind in a year, not one order."],
  },
  {
    agency: "City of San Diego", state: "CA", entity: "municipality", metro: "San Diego", read_on: "2026-12-26", main: SAN_DIEGO,
    rules: [
      { id: "sdg-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $25,000, the department gets one quote.", quote: "Up to $25,000 1 quote", source: SAN_DIEGO },
      { id: "sdg-two", kind: "quotes", from: 25_000, above: true, quotes: 2, text: "Over $25,000 and up to $50,000, it gets two quotes.", quote: "$25,000.01 - 2 quotes", source: SAN_DIEGO },
      { id: "sdg-five", kind: "quotes", from: 50_000, above: true, quotes: 5, text: "Over $50,000 and under $150,000, it gets five quotes.", quote: "$50,000.01 - 5 quotes", source: SAN_DIEGO },
      { id: "sdg-formal", kind: "formal", from: 150_000, above: false, text: "At $150,000 or more, the city takes formal bids.", quote: "$150,000 Formal Bid", source: SAN_DIEGO },
      { id: "sdg-council", kind: "approval", from: 3_000_000, above: true, who: "City Council", elected: true, text: "Over $3 million, the City Council approves.", quote: "Contracts for goods and services worth over $3 million must go to City Council for approval.", source: SAN_DIEGO },
      { id: "sdg-coop", kind: "coop", from: null, above: false, text: "The city may use co-op contracts.", quote: "SDMC allows the City to engage in cooperative purchasing agreements.", source: SAN_DIEGO },
    ],
    missing: ["The manual's date.", "Who approves under $3 million."],
    notes: ["A contract longer than five years also goes to the City Council."],
  },
  {
    agency: "Anne Arundel County", state: "MD", entity: "county", metro: "Baltimore", read_on: "2026-12-26", main: ANNE_ARUNDEL,
    rules: [
      { id: "aac-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000, the department can buy at the point of sale.", quote: "If the procurement is $10,000 or less, the procurement can be made as a point of sale transaction by the Using Agency or by the Purchasing Division.", source: ANNE_ARUNDEL },
      { id: "aac-quotes", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000 and up to $100,000, the county tries for three written quotes.", quote: "If the Small Procurement is more than $10,000, and if practical, attempts must be made to obtain at least three (3) written price Quotations.", source: ANNE_ARUNDEL },
      { id: "aac-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the county takes sealed bids.", quote: "Competitive Sealed Bidding is the preferred formal Procurement method for procurements over $100,000.", source: ANNE_ARUNDEL },
      { id: "aac-division", kind: "approval", from: 10_000, above: true, who: "Purchasing Division", text: "Over $10,000 and up to $100,000, the Purchasing Division approves.", quote: "If the procurement is over $10,000 but equal to or less than $100,000 the procurement shall be approved by the Purchasing Division.", source: ANNE_ARUNDEL },
      { id: "aac-coop", kind: "coop", from: null, above: false, text: "The purchasing agent may use another government's contract if it was set up in a way that fits the county's code.", quote: "the Purchasing Agent may use Piggyback contracts established by other public jurisdictions if the Contract was established in a manner consistent with", source: ANNE_ARUNDEL },
      { id: "aac-funds", kind: "paperwork", from: 10_000, above: true, text: "Over $10,000, the controller certifies the money first.", quote: "Before making any Small Procurement in excess of $10,000, the Controller must certify the availability of funds.", source: ANNE_ARUNDEL },
    ],
    missing: ["Who approves over $100,000."],
    notes: [
      "The purchasing agent can waive the three quotes in writing.",
      "The county tries for one quote from a minority, small, women-owned or veteran-owned business.",
      "A small purchase award lasts only for the fiscal year.",
      "Technology follows the Office of Information Technology’s rules as well.",
    ],
  },
  {
    agency: "Wayne County", state: "MI", entity: "county", metro: "Detroit", read_on: "2026-12-26", main: WAYNE,
    rules: [
      { id: "way-small", kind: "discretion", from: 0, above: false, text: "Up to $5,000, the county needs no quotes if the price is fair.", quote: "Any purchase not exceeding $5,000 may be accomplished without securing competitive quotations if the prices are considered to be fair and reasonable.", source: WAYNE },
      { id: "way-quotes", kind: "quotes", from: 5000, above: true, quotes: 3, text: "Over $5,000 and up to $50,000, it asks at least three suppliers for quotes.", quote: "solicitations of verbal or written quotes from a minimum of three qualified sources of supply shall be made", source: WAYNE },
      { id: "way-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county takes sealed bids or proposals.", quote: "Any contract not exceeding $50,000 may be made in accordance with the small purchase procedures", source: WAYNE },
      { id: "way-ceo", kind: "approval", from: 0, above: false, who: "County executive", text: "The county executive approves under $150,000.", quote: "The Chief Executive Officer is delegated the authority to fully approve and execute contracts for or on behalf of the Executive Branch of less than $150,000.00 for supplies and services", source: WAYNE },
      { id: "way-commission", kind: "approval", from: 150_000, above: false, who: "County Commission", elected: true, text: "At $150,000 or more, the County Commission votes.", quote: "Payment requests of $150,000.00 or more shall require a resolution of the County Commission", source: WAYNE },
      { id: "way-coop", kind: "coop", from: null, above: false, text: "The purchasing director may use co-op contracts, such as Michigan's own and GSA's.", quote: "Examples of such cooperative purchasing is State of Michigan contracts, U.S. General Services Administration (GSA) contracts", source: WAYNE },
    ],
    missing: [],
    notes: [
      "CHECK FIRST: the ordinance says these raised dollar limits end on September 30, 2026 unless the County Commission acts (§ 120-263). Agora hasn’t seen whether it did.",
      "The Department of Technology must recommend every technology purchase in writing (§ 120-41.1).",
      "The limits count everything bought from one business for the same kind of thing in a fiscal year (§ 120-125).",
      "Contracts over five years, and agreements with other governments, always need the County Commission.",
      "A co-op must be on the Commission’s approved list, and more than $150,000 a year through one co-op by one department needs the Commission.",
      "Co-op purchases over $10,000 are reported to the County Commission every quarter."],
  },
  {
    agency: "Greenville County", state: "SC", entity: "county", metro: "Greenville", read_on: "2026-12-26", main: GREENVILLE,
    rules: [
      { id: "gvl-small", kind: "discretion", from: 0, above: false, text: "Up to $2,000, the county needs no quotes if the price is fair.", quote: "Any purchase not exceeding $2,000 may be accomplished without securing competitive quotations if the prices are considered to be fair and reasonable.", source: GREENVILLE },
      { id: "gvl-two", kind: "quotes", from: 2000, above: true, quotes: 2, text: "Over $2,000 and up to $7,500, it asks at least two suppliers.", quote: "solicitations of verbal or written quotes from a minimum of 2 qualified sources of supply shall be made", source: GREENVILLE },
      { id: "gvl-written", kind: "quotes", from: 7500, above: true, quotes: 3, text: "Over $7,500 and up to $35,000, it asks at least three.", quote: "solicitations of verbal or written quotes from a minimum of 3 qualified sources of supply shall be made", source: GREENVILLE },
      { id: "gvl-formal", kind: "formal", from: 35_000, above: true, text: "Over $35,000, the county takes sealed bids or proposals.", quote: "Any contract not exceeding $35,000 may be made in accordance with the small purchase procedures", source: GREENVILLE },
      { id: "gvl-director", kind: "approval", from: 0, above: false, who: "Procurement director", text: "The procurement director approves awards up to $70,000.", quote: "The Procurement Director shall approve the award of contracts up to $70,000", source: GREENVILLE },
      { id: "gvl-deputy", kind: "approval", from: 70_000, above: true, who: "Deputy county administrator", text: "Over $70,000, the deputy county administrator approves.", quote: "The Deputy County Administrator shall approve the award of contracts over $70,000", source: GREENVILLE },
      { id: "gvl-coop", kind: "coop", from: null, above: false, text: "The county may use co-op contracts, such as South Carolina's own and GSA's.", quote: "Examples of such cooperative purchasing is State of South Carolina contracts, General Services Administration (GSA) contracts", source: GREENVILLE },
    ],
    missing: [],
    notes: [
      "The county administrator approves any change of more than $25,000 to a building contract.",
      "The county attorney and county administrator are consulted before a lawyer is hired.",
      "A contract longer than five years needs the county administrator or county council.",
      "The purchasing card stops at $2,000.",
    ],
  },
  {
    agency: "Charleston County", aka: ["Charleston County Government"], state: "SC", entity: "county", metro: null, read_on: "2026-12-26", main: CHARLESTON_COUNTY,
    rules: [
      { id: "chs-council", kind: "approval", from: 100_000, above: true, who: "County Council, for equipment and construction", elected: true, text: "Over $100,000 for one piece of equipment or a construction project, the County Council approves.", quote: "Bids exceeding $100,000.00 on all single items of capital goods or construction projects (to be performed by outside contractors), shall be subject to review and approval by county council.", source: CHARLESTON_COUNTY },
      { id: "chs-coop", kind: "coop", from: null, above: false, text: "The county may use co-op contracts, and South Carolina's own.", quote: "may participate in, sponsor, conduct or administer a cooperative purchasing agreement for the procurement of supplies, services, or construction with one or more public procurement units", source: CHARLESTON_COUNTY },
    ],
    missing: ["The county's small purchase amount and when bidding starts. The ordinance leaves both to its regulations.", "Who approves other purchases."],
    notes: [
      "One of the three quotes for a small purchase comes from a certified small business, if there is one (§ 2-279(b)).",
      "Delinquent property taxes can bar a firm.",
      "Design-build style contracts over $5,000,000 go to the council.",
    ],
  },
  {
    agency: "City of Memphis", state: "TN", entity: "municipality", metro: "Memphis", read_on: "2026-12-26", main: MEMPHIS,
    rules: [
      { id: "mem-small", kind: "discretion", from: 0, above: false, text: "Up to $5,000 in a fiscal year, the division negotiates directly.", quote: "may negotiate the purchase of such necessary goods or services directly with the vendor", source: MEMPHIS },
      { id: "mem-bids", kind: "quotes", from: 5000, above: true, quotes: null, text: "Over $5,000 and under $25,000, the purchasing department gets competing prices.", quote: "Purchases costing between $5,000.01 and $24,999.99 (excluding construction services).", source: MEMPHIS },
      { id: "mem-written", kind: "quotes", from: 25_000, above: false, quotes: null, text: "From $25,000 and under $50,000, it asks for written informal bids.", quote: "The purchasing department will solicit written, informal bids for the necessary goods and/or services.", source: MEMPHIS },
      { id: "mem-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, or for more than one year, the city takes formal sealed bids.", quote: "Goods or services costing $50,000 or more, or having an agreement/service term of more than one year, must be obtained via written formal sealed bids", source: MEMPHIS },
      { id: "mem-director", kind: "approval", from: 0, above: false, who: "Division director", text: "The division director approves up to $5,000.", quote: "The division, upon the division director's approval", source: MEMPHIS },
      { id: "mem-mayor", kind: "approval", from: 50_000, above: false, who: "Mayor", elected: true, text: "At $50,000 or more, the mayor signs a written contract.", quote: "such purchase must be consummated by a written contract signed by the Mayor", source: MEMPHIS },
      { id: "mem-coop", kind: "coop", from: null, above: false, text: "The city may use Tennessee's statewide contracts, and join other Tennessee governments' purchases.", quote: "The City may purchase goods or services under a statewide contract entered into by the state of Tennessee Department of General Services.", source: MEMPHIS },
    ],
    missing: ["A newer edition. This one was last revised in March 2020.", "Who approves from $5,000 to $50,000."],
    notes: [
      "The chief information officer approves every technology purchase.",
      "Construction of $10,000 or more is advertised.",
      "The city buys from the state’s prison industries (TRICOR) and work centers for the blind and disabled when they have the item.",
      "With federal money, a single-source purchase over $150,000 needs the federal agency’s approval.",
      "The city's office of business diversity reviews a purchase over $5,000 before it goes out."],
  },
  {
    agency: "Metropolitan Government of Nashville & Davidson County", aka: ["Metropolitan Government of Nashville & Davidson County, Tennessee", "Metro Government of Nashville and Davidson County", "Metropolitan Government of Nashville and Davidson County"], state: "TN", entity: "county", metro: "Nashville", read_on: "2026-12-26", main: NASHVILLE,
    rules: [
      { id: "nsh-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $1,000, one quote is enough.", quote: "No more than one quote is required on small purchases of less than $1,000 in value.", source: NASHVILLE },
      { id: "nsh-other", kind: "quotes", from: 1000, above: false, quotes: null, text: "From $1,000, the other methods in the regulations apply. Agora hasn't found their number of quotes.", quote: "If these methods are not used, the other methods of", source: NASHVILLE },
      { id: "nsh-publish", kind: "paperwork", from: 10_000, above: true, text: "Over $10,000, the purchase is published.", quote: "Every procurement of goods or services in excess of $10,000 shall be published to the public", source: NASHVILLE },
      { id: "nsh-coop", kind: "coop", from: null, above: false, text: "A department may order from current Metro or state contracts.", quote: "In making such purchases through current Metro or state contracts, the Department shall issue directly to the vendor a Purchase Order", source: NASHVILLE },
    ],
    missing: ["The amount where sealed bids start, which is in Metro's own code.", "Who approves at each amount."],
    notes: ["A purchase can't be split to stay under $25,000, the regulations say."],
  },
  {
    agency: "Fairfax County", aka: ["Fairfax County Government"], state: "VA", entity: "county", metro: "Washington DC", read_on: "2026-12-26", main: FAIRFAX,
    rules: [
      { id: "ffx-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, a purchase is small and free of the bidding rules.", quote: "when the estimated cost is less than $10,000, shall be deemed a small purchase and shall not be subject to the rules governing the competitive bidding process", source: FAIRFAX },
      { id: "ffx-quiet", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 and under $200,000, the county still competes a service, without having to announce it.", quote: "Requirements where the compensation for non-professional services is estimated to be less than $200,000 may be accomplished without public announcement.", source: FAIRFAX },
      { id: "ffx-formal", kind: "formal", from: 200_000, above: true, text: "Over $200,000, the county runs a formal, public competition.", quote: "for non-professional services where the compensation is estimated to exceed $200,000", source: FAIRFAX },
      { id: "ffx-coop", kind: "coop", from: null, above: false, text: "The county may join co-op purchases and use other governments' contracts, but not for architects, engineers or construction.", quote: "may participate in, sponsor, conduct or administer a cooperative procurement agreement on behalf of or in conjunction with one or more other public bodies", source: FAIRFAX },
    ],
    missing: ["Who approves goods at each amount."],
    notes: ["Professional services over $80,000 go through a selection committee."],
  },
  {
    agency: "City of Seattle", state: "WA", entity: "municipality", metro: "Seattle", read_on: "2026-12-26", main: SEATTLE,
    rules: [
      { id: "sea-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000 before tax, the department buys without competition.", quote: "Direct Voucher: $10,000 or less (excluding sales tax) without", source: SEATTLE },
      { id: "sea-quotes", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000 and under $71,000, it gets three quotes.", quote: "For acquisitions above $10,000 (excluding sales tax) with a total anticipated spend under $71,000, obtain 3 quotes.", source: SEATTLE },
      { id: "sea-formal", kind: "formal", from: 71_000, above: true, text: "Over $71,000, the city's purchasing office runs the bid.", quote: "Acquisitions above $71,000 require Purchasing to conduct acquisition process.", source: SEATTLE },
      { id: "sea-roster", kind: "paperwork", from: 71_000, above: false, text: "A consultant contract from $71,000 and under $420,000 can come from the city's consultant roster. Above that, it is advertised.", quote: "The Consultant Roster is a good choice for work under $420,000.", source: SEATTLE_CONSULTANTS },
      { id: "sea-blanket", kind: "paperwork", from: 0, above: false, text: "Staff check the city's own blanket contracts first and use one if it fits.", quote: "Blanket contracts must be used if available", source: SEATTLE },
    ],
    missing: ["Who approves at each amount.", "Any rule on co-ops."],
    notes: ["Consultants can be picked directly under $71,000. Architects and engineers never can.", "A department can't spend more than $71,000 a year with one supplier by direct voucher."],
  },
  {
    agency: "City of Cheyenne", state: "WY", entity: "municipality", metro: null, read_on: "2026-12-26", main: CHEYENNE,
    rules: [
      { id: "chy-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, the department looks for the best price it can.", quote: "It is each department’s responsibility to make every effort to obtain the best price possible for any expenditure of public funds.", source: CHEYENNE },
      { id: "chy-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 and under $75,000, it gets three quotes.", quote: "There is a $10,000.00 to $74,999.99 limit for which departments may purchase goods and services with three (3) competitive price quotes.", source: CHEYENNE },
      { id: "chy-formal", kind: "formal", from: 75_000, above: false, text: "At $75,000 or more, the city advertises for bids.", quote: "Purchases of goods and services less than $75,000.00 do not require formally advertised bids", source: CHEYENNE },
      { id: "chy-council", kind: "approval", from: 75_000, above: false, who: "Governing Body", elected: true, text: "The Governing Body approves the award of a bid.", quote: "After Governing Body approval of the award of a bid, a requisition shall be entered", source: CHEYENNE },
      { id: "chy-po", kind: "paperwork", from: 10_000, above: false, text: "From $10,000, the city issues a purchase order.", quote: "The award of goods or services from $10,000.00 to $74,999.99 shall be encumbered via a City of Cheyenne issued Purchase Order.", source: CHEYENNE },
    ],
    missing: ["Who approves under $75,000.", "Any rule on co-ops."],
    notes: [
      "The city’s information technology department approves computers and software.",
      "No repair over $75,000 goes ahead without the Governing Body.",
      "A single-source purchase over $75,000 is advertised twice and approved by the Governing Body.",
      "Construction below the bid limit goes to Wyoming contractors.",
      "A purchasing card stops at $2,500.",
      "New motor vehicles need the Governing Body's approval at any amount."],
  },
  {
    agency: "Allegheny County", state: "PA", entity: "county", metro: "Pittsburgh", read_on: "2026-12-26", main: ALLEGHENY,
    rules: [
      { id: "alg-informal", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $10,000 a year, the purchasing division gets spoken or written quotes informally.", quote: "to issue a purchase order based on verbal or written quotations obtained through an informal process", source: ALLEGHENY },
      { id: "alg-three", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 and under $30,000 a year, it asks for at least three quotes where it can.", quote: "Whenever possible there should be at least three (3) written or electronic quotes", source: ALLEGHENY },
      { id: "alg-formal", kind: "formal", from: 30_000, above: false, text: "At $30,000 or more a year, the county takes bids or proposals.", quote: "$30,000 or more, require a competitive solicitation", source: ALLEGHENY },
    ],
    missing: ["Who approves at each amount.", "Any rule on co-ops."],
    notes: ["The guide is from May 2020 and is written for suppliers."],
  },
  {
    agency: "Salt Lake County", state: "UT", entity: "county", metro: "Salt Lake City", read_on: "2026-12-26", main: SALT_LAKE_COUNTY,
    rules: [
      { id: "slc-small", kind: "discretion", from: 0, above: false, text: "Small purchases are left to the county's agencies.", quote: "County agencies may make small-cost purchases to acquire goods or services below the small-cost limit.", source: SALT_LAKE_COUNTY },
      { id: "slc-quotes", kind: "quotes", from: 5000, above: true, quotes: 3, text: "Over $5,000 and under the amount for a formal bid, the county should ask at least three suppliers for written quotes.", quote: "should solicit written quotes from at least three", source: SALT_LAKE_COUNTY },
      { id: "slc-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county runs a formal solicitation.", quote: "Formal Bid Limit requires formal solicitation.", source: { label: "Salt Lake County Procurement 101 training slides", url: "https://prod.saltlakecounty.gov/globalassets/1-site-files/contracts---new/county-employees/training-resources/procurement-101-2025-01-27-slides.pdf", dated: "January 27, 2025", how: "once" } },
      { id: "slc-mayor", kind: "approval", from: 0, above: false, who: "Mayor or a delegate", text: "Only the mayor or someone the mayor names can sign a contract.", quote: "only the Mayor or her Designee", source: { label: "Salt Lake County Procurement 101 training slides", url: "https://prod.saltlakecounty.gov/globalassets/1-site-files/contracts---new/county-employees/training-resources/procurement-101-2025-01-27-slides.pdf", dated: "January 27, 2025", how: "once" } },
      { id: "slc-coop", kind: "coop", from: null, above: false, text: "The county may use state contracts and co-ops, once it has the reviews and signatures its ordinance asks for.", quote: "or by cooperative associations of government entities within the scope of the contract", source: SALT_LAKE_COOPS },
    ],
    missing: ["Whether the county council approves any purchase."],
    notes: ["The $50,000 line comes from the county's own training slides, read once. Policy 7021 leaves that limit to the county's ordinance."],
  },
  {
    agency: "City of New Orleans", state: "LA", entity: "municipality", metro: "New Orleans", read_on: "2026-12-26", main: NEW_ORLEANS,
    rules: [
      { id: "nola-small", kind: "quotes", from: 0, above: false, quotes: 3, text: "Up to $10,000, the department asks for quotes on goods and ordinary services, and should seek three or more.", quote: "Departments should seek to obtain three (3) or more quotes to demonstrate that the purchase is fair and reasonable.", source: NEW_ORLEANS },
      { id: "nola-itq", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000 and under $60,000, Purchasing posts an invitation to quote. The city needs at least three answers.", quote: "the City must receive no less than three quotes in response to an ITQ", source: NEW_ORLEANS },
      { id: "nola-formal", kind: "formal", from: 60_000, above: true, text: "Over $60,000, goods and ordinary services go out to competitive bids.", quote: "For all bids for goods and non-professional services valued at $60,000.01 and above, the City utilizes a competitive bidding procurement process.", source: NEW_ORLEANS },
      { id: "nola-pro", kind: "paperwork", from: 15_000, above: true, text: "Professional services over $15,000 go through competitive proposals. Up to $15,000, the city wants three written proposals and accepts two.", quote: "Professional Services valued over $15,000 are procured through a competitive proposal process", source: NEW_ORLEANS },
      { id: "nola-works", kind: "paperwork", from: 0, above: false, text: "Building work gets at least three quotes up to $50,000, and is advertised above that.", quote: "reach out to vendors and obtain at least 3 quotes", source: NEW_ORLEANS },
      { id: "nola-dbe", kind: "paperwork", from: 15_000, above: true, text: "Bids over $15,000 require disadvantaged businesses to take part.", quote: "goods and non-professional services over $15,000 require DBE participation", source: NEW_ORLEANS },
    ],
    missing: ["The city’s rules for purchases with its own money. These are its procedures for federal grants, which call themselves the methods the city uses.", "Who approves each purchase, and which co-ops the city can use."],
    notes: ["Something bought again and again over 12 months goes to sealed bids rather than an invitation to quote (section 1.2)."],
  },
  {
    agency: "Los Angeles County", state: "CA", entity: "county", metro: "Los Angeles", read_on: "2026-12-26", main: LOS_ANGELES_COUNTY,
    rules: [
      { id: "lac-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $1,500, one quote is enough. Two are encouraged.", quote: "Up to $1,500 – Only one quote is required.", source: LOS_ANGELES_COUNTY },
      { id: "lac-three", kind: "quotes", from: 1_500, above: true, quotes: 3, text: "Over $1,500, the department gets three quotes. One is enough from a certified local small, social or disabled veteran business up to $5,000.", quote: "A Minimum of three quotes are required, unless a department uses a PPE to fulfill the requirement", source: LOS_ANGELES_COUNTY },
      { id: "lac-dept", kind: "approval", from: 0, above: false, who: "Department", text: "A department can buy up to $5,000 itself when no county agreement covers the item. Some departments are cleared for $15,000.", quote: "County departments with Level One authority may purchase non-agreement goods or services up to $5000 without the direct involvement of the Purchasing Agent.", source: LOS_ANGELES_COUNTY },
      { id: "lac-agent", kind: "approval", from: 5_000, above: true, who: "Purchasing agent", text: "Over $5,000, the request goes to the county’s Purchasing Division, unless the department is cleared for $15,000.", quote: "any requirements over $5,000", source: LOS_ANGELES_COUNTY },
      { id: "lac-web", kind: "paperwork", from: 10_000, above: true, text: "A request for prices over $10,000 is posted on the county’s bid page.", quote: "Any solicitation over $10,000 must be posted on the County’s bid webpage", source: LOS_ANGELES_COUNTY },
      { id: "lac-sole", kind: "paperwork", from: 5_000, above: true, text: "A purchase from the only source over $5,000 is reported to the Board of Supervisors and isn’t left to the department.", quote: "Sole source purchases over $5,000, which are reported to the Board by the Purchasing Agent on a monthly basis", source: LOS_ANGELES_COUNTY },
      { id: "lac-formal", kind: "formal", from: 10_000, above: true, text: "Over $10,000, the county takes formal sealed bids when no county agreement covers the item. A single source, an emergency and a purchase from a certified small business are left out.", quote: "for non-agreement purchases exceeding $10,000 and for all applicable agreement purchases", source: doc("Los Angeles County Purchasing Policy and Procedure Manual", "https://lacounty.gov/wp-content/uploads/2022/03/Purchasing-Policy-and-Procedure-Manual.pdf", "March 2019") },
      { id: "lac-services", kind: "approval", from: 100_000, above: true, who: "Board of Supervisors, for services", elected: true, text: "Services over $100,000 a year for one project go to the Board of Supervisors as a contract. Goods don't have this limit, and neither does a purchase where services are 30% of the cost or less.", quote: "Service requirements that are projected to exceed this threshold must be processed for Board approval as a service contract by the respective County department(s).", source: doc("Los Angeles County Purchasing Policy and Procedure Manual", "https://lacounty.gov/wp-content/uploads/2022/03/Purchasing-Policy-and-Procedure-Manual.pdf", "March 2019") },
      { id: "lac-equipment", kind: "approval", from: 250_000, above: false, who: "Board of Supervisors, for equipment and services", elected: true, text: "The Board of Supervisors approves equipment that costs $250,000 or more each before the request goes to the purchasing agent.", quote: "County departments must obtain Board approval to purchase or finance any equipment with a unit cost, or a fixed asset system with an aggregate total cost, of $250,000 or greater", source: doc("Los Angeles County Purchasing Policy and Procedure Manual", "https://lacounty.gov/wp-content/uploads/2022/03/Purchasing-Policy-and-Procedure-Manual.pdf", "March 2019") },
      { id: "lac-coop-order", kind: "coop", from: null, above: false, step: "Over $5,000, send the co-op's complete contract to the purchasing agent.", text: "The county can order from a state or co-op contract without bidding again. A department can do so itself up to $5,000 on a contract the purchasing agent has approved.", quote: "County departments are authorized to purchase items from cooperative contracts approved by the Purchasing Agent, up to $5,000.", source: doc("Los Angeles County Purchasing Policy and Procedure Manual", "https://lacounty.gov/wp-content/uploads/2022/03/Purchasing-Policy-and-Procedure-Manual.pdf", "March 2019") },
      { id: "lac-ppe", kind: "paperwork", from: 5_000, above: true, text: "From $5,001 to $24,999, a department can buy straight from certified local small, social or disabled veteran businesses with two bids.", quote: "A Minimum of two quotes are required from a PPE.", source: LOS_ANGELES_COUNTY },
    ],
    missing: ["A newer edition of the policy, which took effect November 22, 2016. The manual is from March 2019.", "Which co-op contracts the purchasing agent has approved."],
    notes: [
      "A new lease of equipment needs the Chief Executive Office and the purchasing agent (§ 16.4).",
      "New software, upgrades and software support over $5,000 need the county’s technology office first (§ 16.10).",
      "Work the county could do itself but contracts out (Proposition A) goes to the Board at $25,000 or more (§ 10.1).",
      "County agreements come first. Buying the same thing elsewhere is allowed only at a lower price (page 2).", "Orders on a county agreement have limits of their own: $250,000 for copiers, and $100,000 for computers and for furniture (page 1).", "The county’s manual of March 2019 takes formal bids over $10,000. The 2016 policy lets a department cleared for $15,000 get three quotes up to that amount. Ask the Purchasing Division which one applies between the two."],
  },
  {
    agency: "Albuquerque Bernalillo County Water Utility Authority", state: "NM", entity: "special_district", metro: null, read_on: "2026-12-26", main: ABQ_WATER,
    rules: [
      { id: "abw-small", kind: "discretion", from: 0, above: false, text: "Up to $20,000 before tax, the authority buys at the best price it can get.", quote: "based upon the Best Obtainable Price", source: ABQ_WATER },
      { id: "abw-quotes", kind: "quotes", from: 20_000, above: true, quotes: 3, text: "Over $20,000 and up to $100,000, it asks at least three businesses in writing.", quote: "no fewer than three businesses shall be solicited via written requests", source: ABQ_WATER },
      { id: "abw-formal", kind: "formal", from: 100_000, above: true, text: "Its small purchase steps stop at $100,000. Above that, it takes sealed bids or proposals.", quote: "having a value not exceeding $100,000, excluding applicable state and local gross receipts taxes, in accordance with the applicable small purchase rules", source: ABQ_WATER },
      { id: "abw-director", kind: "approval", from: 0, above: false, who: "Executive director", text: "The executive director or someone they name approves up to $500,000.", quote: "All other purchases shall be approved by the Executive Director or his/her designee", source: ABQ_WATER },
      { id: "abw-board", kind: "approval", from: 500_000, above: true, who: "Governing board", elected: true, text: "The authority’s board approves any purchase over $500,000.", quote: "in an amount exceeding $500,000", source: ABQ_WATER },
      { id: "abw-coop", kind: "coop", from: null, above: false, text: "The authority can use another public agency’s or a co-op’s contract that was competed under that agency’s rules, and state price agreements.", quote: "at a current Contract price obtained by any other public agency, Local Public Body, External Procurement Unit or cooperative purchasing agency using competitive solicitation processes", source: ABQ_WATER },
      { id: "abw-pro", kind: "paperwork", from: 80_000, above: true, text: "Professional services can be bought at the best price up to $80,000. Engineers and architects follow their own steps.", quote: "may procure Professional Services having a value not exceeding $80,000", source: ABQ_WATER },
    ],
    missing: ["A newer edition. This one took effect July 1, 2018."],
    notes: [
      "A sole source notice is posted 15 days before the award, and an emergency notice within three business days.",
      "Heavy road equipment never counts as an emergency.",
      "Cars and light trucks must be assembled in North America, except hybrids and police vehicles.",
      "Used items over $20,000 need quotes, and can’t cost more than book value.",
      "Preferences add up to no more than 15%, and don’t apply to federal money.",
      "It can also buy at or below a supplier’s federal schedule price if the supplier agrees in writing (section 2-371)."],
  },
];
