// Governments' own buying rules in 36 more metro areas, from the owner's metro research of December 25, 2026, in the shape
// lib/local-rules.ts describes. That research gave each area about five main agencies one quick reading. A line from `read`
// was then checked word for word against its document on December 26. One from `once` wasn't: the document couldn't be
// opened from here, or the line is the research's own summary. METRO_MORE_GAPS lists the governments whose rules were looked
// for and not found. Governments read earlier from their own documents stay in lib/local-rules-more.ts. Client-safe.

import type { LocalGap, LocalPolicy } from "./local-rules";
import type { RuleSource } from "./types";

const read = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "official" });
const once = (label: string, url: string, dated: string | null): RuleSource => ({ label, url, dated, how: "once" });

export const METRO_MORE_POLICIES: LocalPolicy[] = [
  // Austin
  {
    agency: "City of Austin", state: "TX", entity: "municipality", metro: "Austin", read_on: "2026-12-25", main: once("City of Austin, How the City buys goods and services page", "https://austintexas.gov/node/93467", null),
    rules: [
      { id: "atx-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $3,000, one quote is enough. Staff pay by purchase order or purchasing card.", quote: "Purchases made based on a single quote and may be authorized and/or paid using a purchasing order or purchasing card.", source: once("City of Austin, How the City buys goods and services page", "https://austintexas.gov/node/93467", null) },
      { id: "atx-quotes", kind: "quotes", from: 3_000, above: true, quotes: 3, text: "Over $3,000 and up to $50,000, Austin gets at least three quotes, two of them from certified minority- or women-owned firms where possible.", quote: "a minimum of three quotes", source: once("City of Austin, How the City buys goods and services page", "https://austintexas.gov/node/93467", null) },
      { id: "atx-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, Austin runs a formal solicitation.", quote: "$50,000.01 and above", source: once("City of Austin, How the City buys goods and services page", "https://austintexas.gov/node/93467", null) },
    ],
    missing: ["The amount above which the city council approves. The page says only that it may be needed.", "The city's procurement manual."],
    notes: ["The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "Travis County", state: "TX", entity: "county", metro: "Austin", read_on: "2026-12-25", main: once("Travis County Code, chapter 32, Purchasing Rules", "https://www.traviscountytx.gov/images/commissioners_court/Doc/county-code/subtitle2/Ch_32_Purchasing_Rules.pdf", "September 26, 2023"),
    rules: [
      { id: "trv-small", kind: "discretion", from: 0, above: false, text: "Up to $50,000, the purchasing agent can choose the vendor.", quote: "when the purchase is not over $50,000", source: once("Travis County Code, chapter 32, Purchasing Rules", "https://www.traviscountytx.gov/images/commissioners_court/Doc/county-code/subtitle2/Ch_32_Purchasing_Rules.pdf", "September 26, 2023") },
      { id: "trv-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county uses a competitive procedure.", quote: "Competitive Purchasing Procedures for Goods and services costing over $50,000.", source: once("Travis County Code, chapter 32, Purchasing Rules", "https://www.traviscountytx.gov/images/commissioners_court/Doc/county-code/subtitle2/Ch_32_Purchasing_Rules.pdf", "September 26, 2023") },
      { id: "trv-court", kind: "approval", from: 50_000, above: true, who: "Commissioners Court", elected: true, text: "The Commissioners Court approves a contract over $50,000.", quote: "Presenting the resulting contract to the Commissioners Court for approval if over $50,000.", source: once("Travis County Code, chapter 32, Purchasing Rules", "https://www.traviscountytx.gov/images/commissioners_court/Doc/county-code/subtitle2/Ch_32_Purchasing_Rules.pdf", "September 26, 2023") },
      { id: "trv-coop", kind: "coop", from: null, above: false, text: "The purchasing agent can sign contracts under an interlocal purchasing agreement.", quote: "sign all contracts for purchases under the terms of any interlocal purchasing agreement", source: once("Travis County Code, chapter 32, Purchasing Rules", "https://www.traviscountytx.gov/images/commissioners_court/Doc/county-code/subtitle2/Ch_32_Purchasing_Rules.pdf", "September 26, 2023") },
    ],
    missing: ["Quote steps. They may be in the county's Purchasing Procedures Guide, which hasn't been read."],
    notes: ["The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "Austin Independent School District", state: "TX", entity: "school_district", metro: "Austin", read_on: "2026-12-26", main: read("Austin ISD, Solicitation Process page", "https://www.austinisd.org/cp/doing-business/process", null),
    rules: [
      { id: "asd-quotes", kind: "quotes", from: 3_500, above: false, quotes: null, text: "From $3,500 to $50,000, the district gets quotes from several vendors.", quote: "For the purchase of goods valued between $3,500 and $50,000, the District utilizes quotes received from several vendors.", source: read("Austin ISD, Solicitation Process page", "https://www.austinisd.org/cp/doing-business/process", null) },
      { id: "asd-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000 in a year, the district runs a competition.", quote: "All contracts that exceed $50,000 in the aggregate within a one-year period are released for competition", source: read("Austin ISD, Solicitation Process page", "https://www.austinisd.org/cp/doing-business/process", null) },
      { id: "asd-board", kind: "approval", from: 50_000, above: true, who: "Board of Trustees", elected: true, text: "The Board of Trustees awards contracts at its monthly meetings. The page gives no amount, so Agora reads this from the bidding line.", quote: "Contract awards are made by the Board of Trustees at their monthly meetings", source: read("Austin ISD, Solicitation Process page", "https://www.austinisd.org/cp/doing-business/process", null) },
    ],
    missing: ["What a purchase under $3,500 needs.", "The board policy itself."],
    notes: ["The district belongs to the Central Texas Purchasing Alliance.", "The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  // Boston
  {
    agency: "City of Boston", state: "MA", entity: "municipality", metro: "Boston", read_on: "2026-12-26", main: read("City of Boston, How Boston's Bidding Process Works", "https://www.boston.gov/departments/procurement/how-bostons-bidding-process-works", "October 30, 2025"),
    rules: [
      { id: "bos-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, staff use sound business practices to find the best value.", quote: "For work below $10,000, the City uses “sound business practices” to find the suppliers that give us the best", source: read("City of Boston, How Boston's Bidding Process Works", "https://www.boston.gov/departments/procurement/how-bostons-bidding-process-works", "October 30, 2025") },
      { id: "bos-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, Boston asks at least three suppliers for written quotes, one of them certified as diverse.", quote: "For work between $10,000 and $50,000 ($100,000 for Boston Public Schools), the City asks for quotes from at least three suppliers, including one certified by the City of Boston’s Supplier Diversity Department or the State of Massachusetts’ Supplier Diversity Office", source: read("City of Boston, How Boston's Bidding Process Works", "https://www.boston.gov/departments/procurement/how-bostons-bidding-process-works", "October 30, 2025") },
      { id: "bos-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, Boston advertises for bids or proposals.", quote: "For work above $50,000 ($100,000 for Boston Public Schools), the City publicly advertises", source: read("City of Boston, How Boston's Bidding Process Works", "https://www.boston.gov/departments/procurement/how-bostons-bidding-process-works", "October 30, 2025") },
    ],
    missing: ["Who approves by amount, and whether the city can use co-ops."],
    notes: ["Quotes can be used up to $250,000 when they come only from certified small or diverse suppliers. The page says all construction uses the bid process."],
  },
  {
    agency: "City of Cambridge", state: "MA", entity: "municipality", metro: "Boston", read_on: "2026-12-26", main: read("City of Cambridge Guide to Procurement Practices", "https://cambridgema.gov/Departments/communitydevelopment/supplierdiversityprogram/guidetoprocurementpractices2024", "September 2024"),
    rules: [
      { id: "cbr-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, staff use sound business practices.", quote: "Purchases under $10,000 – Sound Business Practices", source: read("City of Cambridge Guide to Procurement Practices", "https://cambridgema.gov/Departments/communitydevelopment/supplierdiversityprogram/guidetoprocurementpractices2024", "September 2024") },
      { id: "cbr-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, Cambridge asks at least three suppliers for written quotes.", quote: "the City must solicit, or ask for written quotes from at least three (3) different suppliers.", source: read("City of Cambridge Guide to Procurement Practices", "https://cambridgema.gov/Departments/communitydevelopment/supplierdiversityprogram/guidetoprocurementpractices2024", "September 2024") },
      { id: "cbr-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, Cambridge takes bids or proposals. For its public schools the line is $100,000.", quote: "Purchases above $50,000 ($100,000 for Cambridge Public Schools) – Invitation for Bids/Request for Proposals.", source: read("City of Cambridge Guide to Procurement Practices", "https://cambridgema.gov/Departments/communitydevelopment/supplierdiversityprogram/guidetoprocurementpractices2024", "September 2024") },
    ],
    missing: ["Who approves by amount, and whether the city can use co-ops."],
    notes: [],
  },
  {
    agency: "Boston Public Schools", state: "MA", entity: "school_district", metro: "Boston", read_on: "2026-12-26", main: read("City of Boston, How Boston's Bidding Process Works", "https://www.boston.gov/departments/procurement/how-bostons-bidding-process-works", "October 30, 2025"),
    rules: [
      { id: "bps-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, staff use sound business practices to find the best value.", quote: "For work below $10,000, the City uses “sound business practices” to find the suppliers that give us the best", source: read("City of Boston, How Boston's Bidding Process Works", "https://www.boston.gov/departments/procurement/how-bostons-bidding-process-works", "October 30, 2025") },
      { id: "bps-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $100,000, at least three suppliers are asked for written quotes, one of them certified as diverse.", quote: "For work between $10,000 and $50,000 ($100,000 for Boston Public Schools), the City asks for quotes from at least three suppliers, including one certified by the City of Boston’s Supplier Diversity Department or the State of Massachusetts’ Supplier Diversity Office", source: read("City of Boston, How Boston's Bidding Process Works", "https://www.boston.gov/departments/procurement/how-bostons-bidding-process-works", "October 30, 2025") },
      { id: "bps-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the schools advertise for bids or proposals.", quote: "For work above $50,000 ($100,000 for Boston Public Schools), the City publicly advertises", source: read("City of Boston, How Boston's Bidding Process Works", "https://www.boston.gov/departments/procurement/how-bostons-bidding-process-works", "October 30, 2025") },
    ],
    missing: ["Who approves by amount, and whether the schools can use co-ops."],
    notes: [],
  },
  // Charlotte
  {
    agency: "City of Charlotte", state: "NC", entity: "municipality", metro: "Charlotte", read_on: "2026-12-25", main: once("City of Charlotte Contracting FAQs", "https://www.charlottenc.gov/Growth-and-Development/Doing-Business/ContractingFAQs", null),
    rules: [
      { id: "clt-small", kind: "discretion", from: 0, above: false, text: "Goods under $10,000 can be bought by any reasonable means.", quote: "Goods costing less than $10,000 may be handled by requesting agencies by any reasonable means.", source: once("City of Charlotte Contracting FAQs", "https://www.charlottenc.gov/Growth-and-Development/Doing-Business/ContractingFAQs", null) },
      { id: "clt-several", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 to $50,000, the city runs an informal solicitation with several quotes.", quote: "$10,000 to under $50,000: informal solicitation with multiple quotes.", source: once("City of Charlotte Contracting FAQs", "https://www.charlottenc.gov/Growth-and-Development/Doing-Business/ContractingFAQs", null) },
      { id: "clt-three", kind: "quotes", from: 50_000, above: false, quotes: 3, text: "From $50,000 to $100,000, goods need written quotes from at least three sources.", quote: "Goods costing $50,000 to $100,000 require written quotations from a minimum of three sources.", source: once("City of Charlotte Contracting FAQs", "https://www.charlottenc.gov/Growth-and-Development/Doing-Business/ContractingFAQs", null) },
      { id: "clt-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, Charlotte takes formal sealed bids or proposals.", quote: "a formal sealed bid process", source: once("City of Charlotte Contracting FAQs", "https://www.charlottenc.gov/Growth-and-Development/Doing-Business/ContractingFAQs", null) },
      { id: "clt-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council awards contracts over $100,000.", quote: "Formal contracts (more than $100,000) are officially awarded upon approval by the City Council or County Commissioners.", source: once("City of Charlotte Contracting FAQs", "https://www.charlottenc.gov/Growth-and-Development/Doing-Business/ContractingFAQs", null) },
    ],
    missing: ["The City Procurement Manual the page names.", "Whether the city can use co-ops."],
    notes: [],
  },
  {
    agency: "Union County", state: "NC", entity: "county", metro: "Charlotte", read_on: "2026-12-25", main: read("Union County Procurement Policy", "https://www.unioncountync.gov/home/showpublisheddocument/11606/639142734278070000", "December 8, 2025"),
    rules: [
      { id: "unc-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Goods under $30,000 need one written quote from the chosen vendor.", quote: "without soliciting multiple quotes or informal bids", source: read("Union County Procurement Policy", "https://www.unioncountync.gov/home/showpublisheddocument/11606/639142734278070000", "December 8, 2025") },
      { id: "unc-informal", kind: "quotes", from: 30_000, above: false, quotes: null, text: "Goods from $30,000 to $90,000 go through informal bids. Services from $50,000 to $150,000 need three written quotes or a request for proposals.", quote: "Greater than or equal to $30,000, but less than $90,000", source: read("Union County Procurement Policy", "https://www.unioncountync.gov/home/showpublisheddocument/11606/639142734278070000", "December 8, 2025") },
      { id: "unc-formal", kind: "formal", from: 90_000, above: false, text: "At $90,000 or more, goods need formal bids. Services need a request for proposals at $150,000, and construction needs formal bids at $500,000.", quote: "$90,000+", source: read("Union County Procurement Policy", "https://www.unioncountync.gov/home/showpublisheddocument/11606/639142734278070000", "December 8, 2025") },
      { id: "unc-coop", kind: "coop", from: null, above: false, text: "The county can use another agency's bid contract. The Board of County Commissioners approves it at a regular meeting, after 10 days' public notice.", quote: "at a regular meeting upon 10 days' public notice", source: read("Union County Procurement Policy", "https://www.unioncountync.gov/home/showpublisheddocument/11606/639142734278070000", "December 8, 2025") },
      { id: "unc-federal", kind: "federal", from: 0, above: false, text: "With federal money, the strictest of the rules applies.", quote: "the most restrictive purchasing requirement applies.", source: read("Union County Procurement Policy", "https://www.unioncountync.gov/home/showpublisheddocument/11606/639142734278070000", "December 8, 2025") },
    ],
    missing: ["The county manager's approval limit. Above it, the Board of County Commissioners approves."],
    notes: [
      "Lobbying and management consulting always need a request for proposals, at any amount.",
      "The Board of County Commissioners approves every sole source and every piggyback.",
      "Purchase orders of $30,000 or more need the county manager.",
      "With federal money, the grantor approves in writing before the county uses a co-op or state contract.",
    ],
  },
  // Detroit
  {
    agency: "City of Detroit", state: "MI", entity: "municipality", metro: "Detroit", read_on: "2026-12-25", main: once("City of Detroit, Procurement Planning and Management for HUD-Funded Programs", "https://detroitmi.gov/sites/detroitmi.localhost/files/2026-08/Procurement%20Planning%20and%20Management%20for%20HUD-Funded%20Programs_0.pdf", "June 23, 2026"),
    rules: [
      { id: "det-small", kind: "discretion", from: 0, above: false, text: "Up to $2,000, Detroit needs no quotes.", quote: "No quotes necessary", source: once("City of Detroit, Procurement Planning and Management for HUD-Funded Programs", "https://detroitmi.gov/sites/detroitmi.localhost/files/2026-08/Procurement%20Planning%20and%20Management%20for%20HUD-Funded%20Programs_0.pdf", "June 23, 2026") },
      { id: "det-quotes", kind: "quotes", from: 2_000, above: true, quotes: 3, text: "From $2,001 to $9,999, Detroit gets three quotes.", quote: "Requires three quotes", source: once("City of Detroit, Procurement Planning and Management for HUD-Funded Programs", "https://detroitmi.gov/sites/detroitmi.localhost/files/2026-08/Procurement%20Planning%20and%20Management%20for%20HUD-Funded%20Programs_0.pdf", "June 23, 2026") },
      { id: "det-formal", kind: "formal", from: 10_000, above: false, text: "At $10,000 or more, Detroit takes competitive bids.", quote: "the City requires a competitive bid for all purchases equal to or greater than $10,000", source: once("City of Detroit, Procurement Planning and Management for HUD-Funded Programs", "https://detroitmi.gov/sites/detroitmi.localhost/files/2026-08/Procurement%20Planning%20and%20Management%20for%20HUD-Funded%20Programs_0.pdf", "June 23, 2026") },
      { id: "det-council", kind: "approval", from: 25_000, above: false, who: "City council", elected: true, text: "The city council approves purchases of $25,000 or more.", quote: "Requires City Council Approval", source: once("City of Detroit, Procurement Planning and Management for HUD-Funded Programs", "https://detroitmi.gov/sites/detroitmi.localhost/files/2026-08/Procurement%20Planning%20and%20Management%20for%20HUD-Funded%20Programs_0.pdf", "June 23, 2026") },
    ],
    missing: ["The city's procurement ordinance, chapter 17. These lines come from its procedure for federally funded housing programs, which states the city's limits beside the federal ones.", "Whether the city can use co-ops."],
    notes: ["Contracts over $750,000 also go to a Mayor's office agenda, the research says."],
  },
  {
    agency: "Wayne County Airport Authority", state: "MI", entity: "special_district", metro: "Detroit", read_on: "2026-12-26", main: read("Wayne County Airport Authority Procurement and Contracting Ordinance", "https://cdn.metroairport.com/uploads/Procurement%20and%20Contracting%20Ordinance%20Revisions%20RES%2026-93.pdf", "July 15, 2026"),
    rules: [
      { id: "wca-small", kind: "discretion", from: 0, above: false, text: "Contracts of $50,000 or less need no competition.", quote: "any contract that may provide for the Airport Authority to pay or receive in excess of $50,000", source: read("Wayne County Airport Authority Procurement and Contracting Ordinance", "https://cdn.metroairport.com/uploads/Procurement%20and%20Contracting%20Ordinance%20Revisions%20RES%2026-93.pdf", "July 15, 2026") },
      { id: "wca-quotes", kind: "quotes", from: 50_000, above: true, quotes: 3, text: "Over $50,000 and up to $100,000, the authority can ask at least three businesses for written quotes instead of taking full bids.", quote: "A Solicitation for Quote may be used for Competitive Solicitation of the following: (1) contracts for Construction, Goods, or Services, the total costs of which will", source: read("Wayne County Airport Authority Procurement and Contracting Ordinance", "https://cdn.metroairport.com/uploads/Procurement%20and%20Contracting%20Ordinance%20Revisions%20RES%2026-93.pdf", "July 15, 2026") },
      { id: "wca-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the authority takes competitive bids or proposals.", quote: "any contract that may provide for the Airport Authority to pay or receive in excess of $50,000, shall be let through a Competitive Solicitation process.", source: read("Wayne County Airport Authority Procurement and Contracting Ordinance", "https://cdn.metroairport.com/uploads/Procurement%20and%20Contracting%20Ordinance%20Revisions%20RES%2026-93.pdf", "July 15, 2026") },
      { id: "wca-board", kind: "approval", from: 250_000, above: true, who: "Authority Board", text: "The Authority Board approves contracts over $250,000 that came from a competition.", quote: "$250,000 – Contracts procured through Competitive Solicitation", source: read("Wayne County Airport Authority Procurement and Contracting Ordinance", "https://cdn.metroairport.com/uploads/Procurement%20and%20Contracting%20Ordinance%20Revisions%20RES%2026-93.pdf", "July 15, 2026") },
      { id: "wca-coop", kind: "coop", from: null, above: false, text: "The authority can use another public agency's contract if that agency got its prices through a competition.", quote: "obtained pricing through Competitive Solicitation.", source: read("Wayne County Airport Authority Procurement and Contracting Ordinance", "https://cdn.metroairport.com/uploads/Procurement%20and%20Contracting%20Ordinance%20Revisions%20RES%2026-93.pdf", "July 15, 2026") },
    ],
    missing: [],
    notes: [
      "The board also approves emergencies over $500,000. A senior vice president can approve contracts up to $50,000 if the board has named them, and the procurement administrator up to $10,000.",
      "Certified small businesses get a 7% scoring credit, and local veteran-owned ones 2%, where no federal money is used.",
      "For quotes, the authority asks at least three businesses in writing (exhibit E, § 3).",
      "The cover says the ordinance takes effect July 15, 2026. One of its articles says September 17, 2025."],
  },
  // Minneapolis-St. Paul
  {
    agency: "City of Minneapolis", state: "MN", entity: "municipality", metro: "Minneapolis-St. Paul", read_on: "2026-12-26", main: read("City of Minneapolis, A Guide to Doing Business with the City", "https://www.minneapolismn.gov/media/-www-content-assets/documents/Doing-Business-with-the-City-Guide_July-2024_Final.pdf", "July 2024"),
    rules: [
      { id: "mpl-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, departments need no quotes.", quote: "Departments have discretion for making small purchases under $5,000.", source: read("City of Minneapolis, A Guide to Doing Business with the City", "https://www.minneapolismn.gov/media/-www-content-assets/documents/Doing-Business-with-the-City-Guide_July-2024_Final.pdf", "July 2024") },
      { id: "mpl-quotes", kind: "quotes", from: 5_000, above: false, quotes: 2, text: "From $5,000 to $175,000, Minneapolis gets at least two quotes or proposals when possible.", quote: "A minimum of two quotes or proposals are needed when possible.", source: read("City of Minneapolis, A Guide to Doing Business with the City", "https://www.minneapolismn.gov/media/-www-content-assets/documents/Doing-Business-with-the-City-Guide_July-2024_Final.pdf", "July 2024") },
      { id: "mpl-formal", kind: "formal", from: 175_000, above: true, text: "Over $175,000, Minneapolis takes sealed bids for goods, general services and construction.", quote: "Contracts over $175,000: | Contracts for goods and general services (including construction) require a formal sealed Call for Bids", source: read("City of Minneapolis, A Guide to Doing Business with the City", "https://www.minneapolismn.gov/media/-www-content-assets/documents/Doing-Business-with-the-City-Guide_July-2024_Final.pdf", "July 2024") },
    ],
    missing: ["Who approves by amount, and whether the city can use co-ops. This is the city's guide for vendors, not its policy."],
    notes: ["Up to $175,000, the city asks small businesses in its Target Market Program first, when at least three offer what it needs.", "Professional services over $175,000 go through a request for proposals."],
  },
  {
    agency: "City of Saint Paul", aka: ["City of St. Paul", "St Paul"], state: "MN", entity: "municipality", metro: "Minneapolis-St. Paul", read_on: "2026-12-26", main: read("City of Saint Paul Bidding page", "https://www.stpaul.gov/departments/human-rights-equal-economic-opportunity/procurement/bidding", "January 5, 2026"),
    rules: [
      { id: "stp-card", kind: "paperwork", from: 0, above: false, text: "Departments can pay for purchases of up to $2,500 with a purchasing card. The page doesn't say whether these need quotes.", quote: "make small purchases directly using a procurement card – limit: $2,500", source: read("City of Saint Paul Bidding page", "https://www.stpaul.gov/departments/human-rights-equal-economic-opportunity/procurement/bidding", "January 5, 2026") },
      { id: "stp-quotes", kind: "quotes", from: 0, above: false, quotes: 2, text: "Under $175,000, Saint Paul gets at least two quotes.", quote: "must receive at least two quotes", source: read("City of Saint Paul Bidding page", "https://www.stpaul.gov/departments/human-rights-equal-economic-opportunity/procurement/bidding", "January 5, 2026") },
      { id: "stp-formal", kind: "formal", from: 175_000, above: false, text: "At $175,000 or more, Saint Paul takes formal sealed bids.", quote: "Bid amounts of $175,000 or more The City of Saint Paul is required to use a formal, sealed, and competitive bidding process", source: read("City of Saint Paul Bidding page", "https://www.stpaul.gov/departments/human-rights-equal-economic-opportunity/procurement/bidding", "January 5, 2026") },
    ],
    missing: ["Who approves by amount, and whether the city can use co-ops. The city code and the purchasing procedures haven't been read."],
    notes: [],
  },
  {
    agency: "Hennepin County", state: "MN", entity: "county", metro: "Minneapolis-St. Paul", read_on: "2026-12-26", main: read("Minnesota Statutes § 383B.145, competitive bidding in Hennepin County", "https://www.revisor.mn.gov/statutes/2025/2025-10-19%2013:31:46+00:00/cite/383B.145/pdf", "2025"),
    rules: [
      { id: "hen-formal", kind: "formal", from: 10_000, above: false, text: "At $10,000 or more, a state law written for Hennepin County asks for public notice and sealed bids.", quote: "All bids estimated to cost $10,000 or more shall be sealed, in writing", source: read("Minnesota Statutes § 383B.145, competitive bidding in Hennepin County", "https://www.revisor.mn.gov/statutes/2025/2025-10-19%2013:31:46+00:00/cite/383B.145/pdf", "2025") },
      { id: "hen-admin", kind: "approval", from: 0, above: false, who: "County administrator", text: "The county administrator awards to the lowest bid that meets the specifications. Any other choice goes to the county board.", quote: "The administrator shall award the contract to the lowest bid meeting", source: read("Minnesota Statutes § 383B.145, competitive bidding in Hennepin County", "https://www.revisor.mn.gov/statutes/2025/2025-10-19%2013:31:46+00:00/cite/383B.145/pdf", "2025") },
    ],
    missing: ["The county's own purchasing rules under this law, and its steps below $10,000.", "Whether the county can use co-ops under its own rules."],
    notes: [
      "The law also ties the county to the state's general bidding law, which starts sealed bids at a much higher amount. It doesn't say how the two fit together for a purchase between them, so Agora uses the stricter one. Ask the county's purchasing office.",
      "Bidders must submit a statement that they didn't collude.",
    ],
  },
  {
    agency: "Metropolitan Council", aka: ["Metropolitan Council (Metro Transit)", "Metro Transit"], state: "MN", entity: "special_district", metro: "Minneapolis-St. Paul", read_on: "2026-12-26", main: read("Metropolitan Council Procurement Matrix", "https://content.govdelivery.com/attachments/MNORGMETC/2024/01/09/file_attachments/2740417/How_to_Purchase_Matrix_2024.pdf", "January 2024"),
    rules: [
      { id: "mcn-small", kind: "discretion", from: 0, above: false, text: "At $10,000 or less, staff pick a vendor using good business judgment. The line is $25,000 for vendors in the council's small business program.", quote: "Requests at $10,000 or below, the Requestor or Procurement selects a vendor using good business judgment", source: read("Metropolitan Council Procurement Matrix", "https://content.govdelivery.com/attachments/MNORGMETC/2024/01/09/file_attachments/2740417/How_to_Purchase_Matrix_2024.pdf", "January 2024") },
      { id: "mcn-quotes", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000 and up to $175,000, goods and general services need at least three documented quotes.", quote: "at least three documented quotes", source: read("Metropolitan Council Procurement Matrix", "https://content.govdelivery.com/attachments/MNORGMETC/2024/01/09/file_attachments/2740417/How_to_Purchase_Matrix_2024.pdf", "January 2024") },
      { id: "mcn-formal", kind: "formal", from: 175_000, above: true, text: "Over $175,000, the council takes formal bids for goods and construction, and proposals for professional services.", quote: "Greater than $175,000", source: read("Metropolitan Council Procurement Matrix", "https://content.govdelivery.com/attachments/MNORGMETC/2024/01/09/file_attachments/2740417/How_to_Purchase_Matrix_2024.pdf", "January 2024") },
      { id: "mcn-board", kind: "approval", from: 500_000, above: true, who: "Metropolitan Council", text: "The Metropolitan Council approves goods and services over $500,000, and construction over $10 million.", quote: "Greater than $500,000 as described above but requires Council approval.", source: read("Metropolitan Council Procurement Matrix", "https://content.govdelivery.com/attachments/MNORGMETC/2024/01/09/file_attachments/2740417/How_to_Purchase_Matrix_2024.pdf", "January 2024") },
      { id: "mcn-coop", kind: "coop", from: null, above: false, text: "A purchase through a joint purchasing agreement meets the council's competition rules.", quote: "Procurements made through Joint Purchasing Agreements satisfy the Council’s competitive procurement requirements.", source: read("Metropolitan Council Procurement Matrix", "https://content.govdelivery.com/attachments/MNORGMETC/2024/01/09/file_attachments/2740417/How_to_Purchase_Matrix_2024.pdf", "January 2024") },
      { id: "mcn-transit", kind: "federal", from: 0, above: false, text: "With federal transit money, the only co-op allowed is the state's Cooperative Purchasing Venture.", quote: "The FTA prohibits using any cooperatives except the State Circular, which is the State CPV.", source: read("Metropolitan Council Procurement Matrix", "https://content.govdelivery.com/attachments/MNORGMETC/2024/01/09/file_attachments/2740417/How_to_Purchase_Matrix_2024.pdf", "January 2024") },
    ],
    missing: [],
    notes: [],
  },
  // New York
  {
    agency: "City of New York", aka: ["City of New York City", "New York City"], state: "NY", entity: "municipality", metro: "New York", read_on: "2026-12-26", main: read("New York City Procurement Policy Board Rules, section 3-08", "https://www.nyc.gov/assets/mocs/downloads/Regulations/PPB/PPBRule3-08.pdf", "2023"),
    rules: [
      { id: "nyc-micro", kind: "discretion", from: 0, above: false, text: "Up to $20,000, or $35,000 for construction, no competition is needed. The price must be reasonable, and purchases are spread among vendors.", quote: "For procurements of goods and all services except construction the value of which is $20,000 or less, and for procurements of construction the value of which is $35,000 or less, no competition is required", source: read("New York City Procurement Policy Board Rules", "https://www.nyc.gov/assets/mocs/downloads/Regulations/PPB/PPBRules.pdf", "with changes through January 11, 2026") },
      { id: "nyc-small", kind: "quotes", from: 20_000, above: true, quotes: 5, text: "Over $20,000 and up to $100,000, the agency asks at least five vendors picked at random from the city's list, and needs answers from at least two. For construction this starts over $35,000.", quote: "at least five vendors must be solicited at random from the appropriate citywide small purchases bidders list", source: read("New York City Procurement Policy Board Rules", "https://www.nyc.gov/assets/mocs/downloads/Regulations/PPB/PPBRules.pdf", "with changes through January 11, 2026") },
      { id: "nyc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the city's small purchase method doesn't apply.", quote: "Small purchases are those procurements in value of not more than $100,000", source: read("New York City Procurement Policy Board Rules", "https://www.nyc.gov/assets/mocs/downloads/Regulations/PPB/PPBRules.pdf", "with changes through January 11, 2026") },
      { id: "nyc-coop", kind: "coop", from: null, above: false, step: "Get the agency's chief contracting officer to find it is in the city's best interest, and the city's chief procurement officer to approve.", text: "A city agency can join a co-op purchase with other public agencies, or buy on a state or federal contract.", quote: "Any City agency may participate in, sponsor, conduct, or administer a cooperative purchasing agreement for the procurement of goods, services, or construction with one or more public agencies or governmental entities.", source: read("New York City Procurement Policy Board Rules", "https://www.nyc.gov/assets/mocs/downloads/Regulations/PPB/PPBRules.pdf", "with changes through January 11, 2026") },
    ],
    missing: ["Who approves an ordinary purchase at each amount."],
    notes: ["Purchases of up to $1.5 million can go to a certified minority- or women-owned firm without full competition, under the City Charter as printed in the 2026 book of rules."],
  },
  {
    agency: "City of Jersey City", state: "NJ", entity: "municipality", metro: "New York", read_on: "2026-12-25", main: read("City of Jersey City Division of Purchasing page", "https://www.jerseycitynj.gov/purchasing", null),
    rules: [
      { id: "jcy-formal", kind: "formal", from: 53_000, above: true, text: "The city posts bids over $53,000 on its online bid site.", quote: "for all bids valued over $53,000.", source: read("City of Jersey City Division of Purchasing page", "https://www.jerseycitynj.gov/purchasing", null) },
    ],
    missing: ["Quotes for smaller purchases, the council's approval line and co-ops. They are in a city code on a site closed to automated readers."],
    notes: [],
  },
  {
    agency: "Metropolitan Transportation Authority", state: "NY", entity: "special_district", metro: "New York", read_on: "2026-12-25", main: read("MTA All Agency General Contract Procurement Guidelines", "https://www.mta.info/document/50901", "May 28, 2025"),
    rules: [
      { id: "mtny-small", kind: "quotes", from: 0, above: false, quotes: null, text: "At $1 million or less, an authorized officer sets the steps, which should be competitive where practicable. The guidelines give no number of quotes.", quote: "estimated to involve the expenditure of $1.0 million or less", source: read("MTA All Agency General Contract Procurement Guidelines", "https://www.mta.info/document/50901", "May 28, 2025") },
      { id: "mtny-formal", kind: "formal", from: 1_000_000, above: true, text: "Over $1 million, the MTA takes competitive bids, advertised for at least 15 business days.", quote: "estimated to involve the expenditure in excess of $1 million", source: read("MTA All Agency General Contract Procurement Guidelines", "https://www.mta.info/document/50901", "May 28, 2025") },
      { id: "mtny-coop", kind: "coop", from: null, above: false, text: "The MTA can use a contract of another public authority, the federal government, New York State, New York City or Nassau County when an authorized officer records why.", quote: "it is in the public interest to purchase an item through an existing General Contract of the State of New York, the City of New York, a different Authority, or any other public authority, where price and other commercial terms specified in such General Contract are satisfactory to the Authorized Officer.", source: read("MTA All Agency General Contract Procurement Guidelines", "https://www.mta.info/document/50901", "May 28, 2025") },
    ],
    missing: ["The MTA's guidelines for services."],
    notes: ["The MTA board votes on awards over $1 million made without competition, and on change orders over $1 million."],
  },
  // Philadelphia
  {
    agency: "New Castle County", state: "DE", entity: "county", metro: "Philadelphia", read_on: "2026-12-25", main: once("New Castle County New Bid Thresholds page", "https://www.newcastlede.gov/2694/New-Bid-Thresholds", null),
    rules: [
      { id: "ncc-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $100,000, goods and nonprofessional services are bought on quotes. The page gives no number.", quote: "QUOTES are Submitted for Projects UNDER the New Thresholds", source: once("New Castle County New Bid Thresholds page", "https://www.newcastlede.gov/2694/New-Bid-Thresholds", null) },
      { id: "ncc-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, goods and nonprofessional services need formal bids. The line is $150,000 for professional services and $250,000 for construction.", quote: "$100,000 or greater", source: once("New Castle County New Bid Thresholds page", "https://www.newcastlede.gov/2694/New-Bid-Thresholds", null) },
    ],
    missing: ["Who approves by amount, and whether the county can use co-ops."],
    notes: [],
  },
  {
    agency: "School District of Philadelphia", aka: ["Philadelphia City School District", "Philadelphia School District"], state: "PA", entity: "school_district", metro: "Philadelphia", read_on: "2026-12-26", main: read("School District of Philadelphia Procedures for Policy 610", "https://www.philasd.org/schoolboard/wp-content/uploads/sites/892/2019/06/610_Purchases-Subject-to-Competitive-Process_Adminstrative-Procedures.pdf", "May 2019"),
    rules: [
      { id: "phs-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Goods and construction under $10,000 need one quote, which can be spoken. Services up to $20,000 need no competition.", quote: "Contracts up to $9,999 require at least one (1) verbal price quote from a vendor", source: read("School District of Philadelphia Procedures for Policy 610", "https://www.philasd.org/schoolboard/wp-content/uploads/sites/892/2019/06/610_Purchases-Subject-to-Competitive-Process_Adminstrative-Procedures.pdf", "May 2019") },
      { id: "phs-three", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $18,500, goods and construction need at least three documented quotes.", quote: "Contracts in aggregate value of $10,000* to $18,500* require soliciting a minimum of three (3) documented quotes.", source: read("School District of Philadelphia Procedures for Policy 610", "https://www.philasd.org/schoolboard/wp-content/uploads/sites/892/2019/06/610_Purchases-Subject-to-Competitive-Process_Adminstrative-Procedures.pdf", "May 2019") },
      { id: "phs-formal", kind: "formal", from: 18_500, above: true, text: "Over $18,500, goods and construction need a formal solicitation. Services need one at $100,000.", quote: "Contracts in aggregate value of $18,500* to $99,999 require a formal solicitation", source: read("School District of Philadelphia Procedures for Policy 610", "https://www.philasd.org/schoolboard/wp-content/uploads/sites/892/2019/06/610_Purchases-Subject-to-Competitive-Process_Adminstrative-Procedures.pdf", "May 2019") },
      { id: "phs-coop", kind: "coop", from: null, above: false, text: "The district can use a public body's co-op contract in place of bids, if that body followed its own buying law and the item was in the award.", quote: "The District may utilize a cooperative purchasing agreement from an external public entity to satisfy the requirement to seek competitive bids", source: read("School District of Philadelphia Policy 613, Cooperative Purchasing", "https://www.philasd.org/schoolboard/wp-content/uploads/sites/892/2020/01/613_Cooperative-Purchasing_Policy_November.pdf", "January 30, 2020") },
    ],
    missing: ["The board's approval line."],
    notes: ["The $10,000 and $18,500 lines rise each year with inflation, so today's are higher than these from 2019."],
  },
  // San Antonio
  {
    agency: "City of San Antonio", state: "TX", entity: "municipality", metro: "San Antonio", read_on: "2026-12-25", main: read("City of San Antonio, Doing Business with the City", "https://www.sa.gov/Directory/Departments/Finance/About/Divisions/Procurement/Resources/Doing-Business", null),
    rules: [
      { id: "sat-informal", kind: "quotes", from: 3_000, above: true, quotes: null, text: "Over $3,000 and up to $50,000, San Antonio takes informal bids. The page gives no number.", quote: "more than $3,000 up to and including $50,000", source: read("City of San Antonio, Doing Business with the City", "https://www.sa.gov/Directory/Departments/Finance/About/Divisions/Procurement/Resources/Doing-Business", null) },
      { id: "sat-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, San Antonio takes formal bids.", quote: "valued at more than $50,000", source: read("City of San Antonio, Doing Business with the City", "https://www.sa.gov/Directory/Departments/Finance/About/Divisions/Procurement/Resources/Doing-Business", null) },
      { id: "sat-council", kind: "approval", from: 50_000, above: true, who: "City council", elected: true, text: "The city council approves contracts over $50,000.", quote: "All contracts in an amount of more than $50,000 must be approved by the City Council.", source: read("City of San Antonio, Doing Business with the City", "https://www.sa.gov/Directory/Departments/Finance/About/Divisions/Procurement/Resources/Doing-Business", null) },
    ],
    missing: ["What a purchase of $3,000 or less needs.", "The city's procurement policy, and whether the city can use co-ops."],
    notes: ["The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has."],
  },
  {
    agency: "City of New Braunfels", state: "TX", entity: "municipality", metro: "San Antonio", read_on: "2026-12-26", main: once("City of New Braunfels Purchasing Policy and Procedures", "https://newbraunfels.gov/3993/Purchasing-Policy-and-Procedures", "September 2024"),
    rules: [
      { id: "nbr-small", kind: "discretion", from: 0, above: false, text: "Up to $3,000, a department can buy directly from a vendor with its head's approval.", quote: "purchase goods and/or services up to $3,000 directly from a vendor", source: once("City of New Braunfels Purchasing Policy and Procedures", "https://newbraunfels.gov/3993/Purchasing-Policy-and-Procedures", "September 2024") },
      { id: "nbr-quotes", kind: "quotes", from: 3_000, above: false, quotes: 3, text: "From $3,000 to $50,000, New Braunfels gets three or more written quotes, at least two from historically underutilized businesses.", quote: "Three (3) or more competitive written quotes are required on all purchases of $3,000 or more.", source: once("City of New Braunfels Purchasing Policy and Procedures", "https://newbraunfels.gov/3993/Purchasing-Policy-and-Procedures", "September 2024") },
      { id: "nbr-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, a purchase needs advance approval and may need sealed bids or proposals.", quote: "Purchases of more than $50,000 (LGC 252.021) must be expressly approved in advance", source: once("City of New Braunfels Purchasing Policy and Procedures", "https://newbraunfels.gov/3993/Purchasing-Policy-and-Procedures", "September 2024") },
      { id: "nbr-coop", kind: "coop", from: null, above: false, text: "The city can use state co-op agreements and contracts of other governments. The policy says these meet the state's bidding rule.", quote: "Purchasing may utilize State Cooperative Purchasing Agreements, Interlocal and City purchasing contracts", source: once("City of New Braunfels Purchasing Policy and Procedures", "https://newbraunfels.gov/3993/Purchasing-Policy-and-Procedures", "September 2024") },
      { id: "nbr-federal", kind: "federal", from: 250_000, above: false, text: "With federal money, a purchase of $250,000 or more follows federal steps the policy lists.", quote: "Federal regulations require the following for every procurement action equal to or above $250,000:", source: once("City of New Braunfels Purchasing Policy and Procedures", "https://newbraunfels.gov/3993/Purchasing-Policy-and-Procedures", "September 2024") },
      { id: "nbr-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council approves purchases over $100,000. Up to that, the city manager can approve what is in the budget.", quote: "All items or services over $100,000 require City Council approval.", source: read("New Braunfels Purchasing, Frequently Asked Questions", "https://newbraunfels.gov/2696/Questions-and-Answers", null) },
    ],
    missing: [],
    notes: ["The state's own bidding line rose to $100,000 on September 1, 2025. Ask whether this one has.", "The city's September 2024 policy put the council's line at $50,000. The city's page quotes its charter, section 9.17, which says $100,000.", "The page names the city's co-ops: BuyBoard, Choice Partners, Sourcewell, OMNIA Partners, H-GAC, NPP, TX SmartBuy and TCPN."],
  },
  // San Francisco
  {
    agency: "City of Oakland", state: "CA", entity: "municipality", metro: "San Francisco", read_on: "2026-12-26", main: read("City of Oakland, Selling to the City of Oakland", "https://oaklandca.prelive.opencities.com/files/assets/city/v/1/workplace-employment-standards/documents/selling-to-the-city-of-oakland-2020-final.pdf", "2020"),
    rules: [
      { id: "oak-direct", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $5,000, staff ask vendors for quotes directly.", quote: "For purchases, less than $5,000.00, authorized City representatives may contact vendors by sending out Request for Quotation.", source: read("City of Oakland, Selling to the City of Oakland", "https://oaklandca.prelive.opencities.com/files/assets/city/v/1/workplace-employment-standards/documents/selling-to-the-city-of-oakland-2020-final.pdf", "2020") },
      { id: "oak-informal", kind: "quotes", from: 5_000, above: false, quotes: null, text: "From $5,000 to $50,000, Oakland sends an informal request for quotes through its online system.", quote: "For purchases of more than $5,000.00, but less than $50,000.00, Buyers will send informal Request for Quotation electronically through iSupplier to all vendors on the bid list", source: read("City of Oakland, Selling to the City of Oakland", "https://oaklandca.prelive.opencities.com/files/assets/city/v/1/workplace-employment-standards/documents/selling-to-the-city-of-oakland-2020-final.pdf", "2020") },
      { id: "oak-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, Oakland advertises a formal request.", quote: "For purchases exceeding $50,000.00, Buyers will send formal Request for Quotation electronically through iSupplier to all vendors on the bid list, U.S. Mail upon request as well as advertising in the City’s official newspaper.", source: read("City of Oakland, Selling to the City of Oakland", "https://oaklandca.prelive.opencities.com/files/assets/city/v/1/workplace-employment-standards/documents/selling-to-the-city-of-oakland-2020-final.pdf", "2020") },
      { id: "oak-council", kind: "approval", from: 250_000, above: true, who: "City council", elected: true, text: "The city council awards formal contracts over $250,000.", quote: "The City Council awards all formal contracts exceeding $250,000", source: read("City of Oakland, Selling to the City of Oakland", "https://oaklandca.prelive.opencities.com/files/assets/city/v/1/workplace-employment-standards/documents/selling-to-the-city-of-oakland-2020-final.pdf", "2020") },
      { id: "oak-coop", kind: "coop", from: null, above: false, text: "The city uses co-op contracts as well as its own bids.", quote: "The City of Oakland makes purchases with informal and formal competitive bids or utilizing cooperative contracts.", source: read("City of Oakland, Selling to the City of Oakland", "https://oaklandca.prelive.opencities.com/files/assets/city/v/1/workplace-employment-standards/documents/selling-to-the-city-of-oakland-2020-final.pdf", "2020") },
      { id: "oak-admin", kind: "approval", from: 0, above: false, who: "City administrator", text: "The city administrator can award contracts up to $250,000 when they were competed.", quote: "provided a competitive solicitation is done.", source: read("City of Oakland, City Administrator's Contract Authority Checklist", "https://oaklandca.prelive.opencities.com/files/assets/city/v/1/workplace-employment-standards/documents/contract-compliance/city-administrator-contract-authority-oca-new_2023-03-16-183320_lvys.pdf", "January 2023") },
    ],
    missing: ["The city's purchasing ordinance. This guide for vendors is from 2020, so its amounts may have changed."],
    notes: ["The city's checklist of January 2023 repeats the $50,000 and $250,000 lines. From $50,000, goods and professional services also carry a requirement for local businesses."],
  },
  {
    agency: "City and County of San Francisco", aka: ["City of San Francisco", "San Francisco"], state: "CA", entity: "municipality", metro: "San Francisco", read_on: "2026-12-25", main: once("San Francisco Administrative Code chapter 21, Rules and Regulations", "https://media.api.sf.gov/documents/Chapter_21_Rules_and_Regulations_Dec_2026_FINAL.pdf", "December 2026"),
    rules: [
      { id: "sfo-small", kind: "discretion", from: 0, above: false, text: "Up to $20,000, a department can buy with three written quotes encouraged but not required.", quote: "Where practical, departments are strongly encouraged to solicit three (3) written bids or written price quotations", source: once("San Francisco Administrative Code chapter 21, Rules and Regulations", "https://media.api.sf.gov/documents/Chapter_21_Rules_and_Regulations_Dec_2026_FINAL.pdf", "December 2026") },
      { id: "sfo-informal", kind: "quotes", from: 20_000, above: true, quotes: null, text: "Over $20,000, San Francisco takes informal bids, up to an amount its rules call the Minimum Competitive Amount.", quote: "Over $20,000 and up to the Minimum Competitive Amount: informal bidding for general services, informal solicitation for professional services.", source: once("San Francisco Administrative Code chapter 21, Rules and Regulations", "https://media.api.sf.gov/documents/Chapter_21_Rules_and_Regulations_Dec_2026_FINAL.pdf", "December 2026") },
      { id: "sfo-formal", kind: "formal", from: 200_000, above: true, text: "Over $200,000, San Francisco takes formal bids for goods and professional services. The line for general services is $1,000,000.", quote: "Minimum Competitive Amount: $200,000 for goods and professional services, $1,000,000 for general services.", source: once("San Francisco Ordinance 123-25", "https://sfbos.org/sites/default/files/o0123-25.pdf", "July 22, 2025") },
      { id: "sfo-coop", kind: "coop", from: null, above: false, text: "Departments can use another public agency's competitive contract, with a request to the Office of Contract Administration. It is generally not for professional services.", quote: "City departments may use competitive solicitations conducted by or for the benefit of other public agencies", source: once("San Francisco Administrative Code chapter 21, Rules and Regulations", "https://media.api.sf.gov/documents/Chapter_21_Rules_and_Regulations_Dec_2026_FINAL.pdf", "December 2026") },
    ],
    missing: ["The amount above which the Board of Supervisors approves."],
    notes: ["The rules name a Minimum Competitive Amount without a figure. The amounts come from a marked-up scan of the 2025 ordinance, so check them against sections 21.02 and 6.40 of the code. They reset on July 1, 2030."],
  },
  {
    agency: "San Francisco Unified School District", state: "CA", entity: "school_district", metro: "San Francisco", read_on: "2026-12-26", main: read("San Francisco Unified School District, Procurement Department", "https://www.sfusd.edu/es/node/8992", "July 30, 2026"),
    rules: [
      { id: "sfs-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Goods up to $119,100 need one quote. Services under $25,000 need none.", quote: "Services less than $25,000.00 no quotes required", source: read("San Francisco Unified School District, Procurement Department", "https://www.sfusd.edu/es/node/8992", "July 30, 2026") },
      { id: "sfs-three", kind: "quotes", from: 25_000, above: false, quotes: 3, text: "From $25,000 to $119,100, services need three tries at a quote, kept on file. Goods still need one.", quote: "Managers must attempt to get three quotes and keep time & date evidence of the quotes on site", source: read("San Francisco Unified School District, Procurement Department", "https://www.sfusd.edu/es/node/8992", "July 30, 2026") },
      { id: "sfs-formal", kind: "formal", from: 119_100, above: false, text: "At $119,100 or more, the district takes formal bids. This is the state's 2026 line, which changes each January.", quote: "The bid threshold that requires formal bidding (also known as a competitive solicitation) is in the amount equal to or greater than $119,100 (for calendar year 2026)", source: read("San Francisco Unified School District, Procurement Department", "https://www.sfusd.edu/es/node/8992", "July 30, 2026") },
      { id: "sfs-federal", kind: "federal", from: 15_000, above: true, text: "With federal money, the district gets three quotes over $15,000.", quote: "If making a federally funded purchase (Title I) of $15,000.01 or greater, but less than $119,100, you are required to obtain three quotes.", source: read("San Francisco Unified School District, Procurement Department", "https://www.sfusd.edu/es/node/8992", "July 30, 2026") },
      { id: "sfs-coop", kind: "coop", from: null, above: false, text: "Over the bid line, the district can use another agency's contract in place of its own competition.", quote: "Formal competitive solicitation, sole source or piggybacking", source: read("San Francisco Unified School District, Procurement Department", "https://www.sfusd.edu/es/node/8992", "July 30, 2026") },
    ],
    missing: ["The board's approval line, and which contracts and co-ops the district accepts."],
    notes: ["Educational materials don't need bids. Computers come only from the district's two approved vendors."],
  },
  {
    agency: "San Francisco Bay Area Rapid Transit District", aka: ["San Francisco Bay Area Rapid Transit District (BART)", "Bay Area Rapid Transit District", "BART"], state: "CA", entity: "special_district", metro: "San Francisco", read_on: "2026-12-26", main: read("BART Procurement Manual", "https://www.bart.gov/sites/default/files/docs/Procurement_Manual_2010.pdf", "June 2010"),
    rules: [
      { id: "bart-federal", kind: "federal", from: 2_500, above: false, text: "With federal money, BART gets competitive quotes from $2,500.", quote: "the threshold for obtaining competitive quotes shall be $2,500.", source: read("BART Procurement Manual", "https://www.bart.gov/sites/default/files/docs/Procurement_Manual_2010.pdf", "June 2010") },
      { id: "bart-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, supplies, materials and equipment are competitively bid. The line for public works is $10,000.", quote: "contracts involving expenditures estimated to be above $100,000 must be competitively bid", source: read("BART Procurement Manual", "https://www.bart.gov/sites/default/files/docs/Procurement_Manual_2010.pdf", "June 2010") },
      { id: "bart-board", kind: "approval", from: 100_000, above: true, who: "Board of Directors", elected: true, text: "The Board of Directors approves contracts over $100,000.", quote: "Board of Directors Competitive or non-competitive procurement actions Actions above $100,000", source: read("BART Procurement Manual", "https://www.bart.gov/sites/default/files/docs/Procurement_Manual_2010.pdf", "June 2010") },
    ],
    missing: ["Quote steps for purchases without federal money, and whether BART can use co-ops."],
    notes: ["This manual is from 2010, the newest one found. Ask whether its amounts have changed."],
  },
  // Seattle
  {
    agency: "Seattle Public Schools", aka: ["Seattle School District", "Seattle School District 1", "Seattle School District No. 1"], state: "WA", entity: "school_district", metro: "Seattle", read_on: "2026-12-26", main: read("Seattle Public Schools Policy 6220, Procurement", "https://www.seattleschools.org/wp-content/uploads/2026/07/6220.pdf", "March 11, 2026"),
    rules: [
      { id: "sps-board", kind: "approval", from: 500_000, above: true, who: "School Board", elected: true, text: "The School Board approves goods and services contracts over $500,000 before sales tax.", quote: "valued at more than $500,000 initial value, excluding sales tax and contingencies", source: read("Seattle Public Schools Policy 6220, Procurement", "https://www.seattleschools.org/wp-content/uploads/2026/07/6220.pdf", "March 11, 2026") },
      { id: "sps-services", kind: "paperwork", from: null, above: false, text: "Services under $40,000 need no competition, unless federal money pays. From $40,000 to $75,000, the district can take quotes or informal proposals. At $75,000 or more, it advertises.", quote: "competition is not required under $40,000, except for contracts paid using federal grant funds.", source: read("Seattle Public Schools Procedure 6220SP.D, Contracting for Services", "https://www.seattleschools.org/wp-content/uploads/2021/08/6220SP.D.pdf", "June 30, 2022") },
      { id: "sps-roster", kind: "paperwork", from: null, above: false, text: "Goods up to $75,000 can come from the state vendor roster, and works under $350,000 from its small works roster.", quote: "This is an informal procurement process and may be used for contracts up to $75,000.", source: read("Seattle Public Schools Procedure 6222SP, Rosters", "https://www.seattleschools.org/wp-content/uploads/2025/11/6222SP.pdf", "October 8, 2025") },
    ],
    missing: ["Quote and bid amounts for goods bought off the roster. The policy points to a separate procedure, 6220SP.E.", "Whether the district can use co-ops."],
    notes: [],
  },
  {
    agency: "Sound Transit", aka: ["Central Puget Sound Regional Transit Authority"], state: "WA", entity: "special_district", metro: "Seattle", read_on: "2026-12-26", main: read("Sound Transit Procurement, Agreements, and Delegated Authority Policy", "https://soundtransit.org/st_sharepoint/download/sites/PRDA/FinalRecords/2023/Resolution%20R2023-30.pdf", "March 27, 2025"),
    rules: [
      { id: "snd-formal", kind: "formal", from: 350_000, above: true, text: "Over $350,000, Sound Transit advertises for bids or proposals. The line rose from $250,000 on January 1, 2026.", quote: "Contracts that are estimated to exceed the SAT, excluding taxes, must be awarded through publicly advertised solicitations.", source: read("Sound Transit memo on the acquisition threshold", "https://www.soundtransit.org/st_sharepoint/download/sites/PRDA/ActiveDocuments/Memo%20-%20Standard%20Acquisition%20Threshold%20Increase%2012-18-25.pdf", "December 4, 2025") },
      { id: "snd-ceo", kind: "approval", from: 0, above: false, who: "Chief executive officer", text: "The chief executive approves competitive contracts of up to $10 million.", quote: "does not exceed $10,000,000, excluding taxes", source: read("Sound Transit Procurement, Agreements, and Delegated Authority Policy", "https://soundtransit.org/st_sharepoint/download/sites/PRDA/FinalRecords/2023/Resolution%20R2023-30.pdf", "March 27, 2025") },
      { id: "snd-committee", kind: "approval", from: 10_000_000, above: true, who: "Board committee", text: "A board committee approves contracts over $10 million and up to $50 million.", quote: "The standing Board committees with delegated responsibility for transaction approvals are authorized to award, execute, and modify contracts within their areas of delegated responsibility when the contract value does not exceed $50,000,000, excluding taxes.", source: read("Sound Transit Procurement, Agreements, and Delegated Authority Policy", "https://soundtransit.org/st_sharepoint/download/sites/PRDA/FinalRecords/2023/Resolution%20R2023-30.pdf", "March 27, 2025") },
      { id: "snd-board", kind: "approval", from: 50_000_000, above: true, who: "Board", text: "The full Board approves contracts over $50 million.", quote: "when the contract value exceeds $50,000,000, excluding taxes.", source: read("Sound Transit Procurement, Agreements, and Delegated Authority Policy", "https://soundtransit.org/st_sharepoint/download/sites/PRDA/FinalRecords/2023/Resolution%20R2023-30.pdf", "March 27, 2025") },
      { id: "snd-coop", kind: "coop", from: null, above: false, text: "Another government can buy for Sound Transit under that government's own law.", quote: "Work, goods, or services acquired for Sound Transit by a government in the manner prescribed by the provisions of applicable law, charter, or regulation of such government is authorized in lieu of the conditions of this section 2.11.", source: read("Sound Transit Procurement, Agreements, and Delegated Authority Policy", "https://soundtransit.org/st_sharepoint/download/sites/PRDA/FinalRecords/2023/Resolution%20R2023-30.pdf", "March 27, 2025") },
    ],
    missing: ["Quote steps for purchases of $350,000 or less."],
    notes: [],
  },
  // Tampa
  {
    agency: "City of Tampa", state: "FL", entity: "municipality", metro: "Tampa", read_on: "2026-12-26", main: read("City of Tampa, How to Do Business with the City", "https://www.tampa.gov/purchasing/how-do-business-city", "December 21, 2026"),
    rules: [
      { id: "tpa-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $2,000, one phone or written quote is enough.", quote: "One phone or written quote", source: read("City of Tampa, How to Do Business with the City", "https://www.tampa.gov/purchasing/how-do-business-city", "December 21, 2026") },
      { id: "tpa-quotewire", kind: "quotes", from: 2_000, above: false, quotes: null, text: "From $2,000 to $25,000, the city posts the request on OpenGov. If that brings nothing, one or more written quotes will do.", quote: "OpenGov or 1+ written quotes when OpenGov is unsuccessful", source: read("City of Tampa, How to Do Business with the City", "https://www.tampa.gov/purchasing/how-do-business-city", "December 21, 2026") },
      { id: "tpa-formal", kind: "formal", from: 25_000, above: false, text: "At $25,000 or more, Tampa takes formal bids or proposals.", quote: "$25,000.00 – $199,999.99 Purchasing Formal Competitive Bid", source: read("City of Tampa, How to Do Business with the City", "https://www.tampa.gov/purchasing/how-do-business-city", "December 21, 2026") },
      { id: "tpa-council", kind: "approval", from: 200_000, above: false, who: "City council", elected: true, text: "The city council approves purchases of $200,000 or more, or with a formal agreement, by resolution.", quote: "All purchases over $200,000, or those with a formal agreement, require City Council Approval by Resolution.", source: read("City of Tampa, How to Do Business with the City", "https://www.tampa.gov/purchasing/how-do-business-city", "December 21, 2026") },
    ],
    missing: ["Whether the city can use co-ops. This is the city's page for vendors, not its policy."],
    notes: ["The council's line was $100,000 in the city's 2024 guide. If three or more certified small local businesses sell the item, only they are asked for a quote or bid."],
  },
  {
    agency: "Hillsborough County", aka: ["Hillsborough County Board of County Commissioners"], state: "FL", entity: "county", metro: "Tampa", read_on: "2026-12-26", main: read("Hillsborough County Procurement Procedures, chapter 5", "https://hcfl.gov/businesses/doing-business-with-hillsborough/vendors/procurement-procedures/procurement-procedures-chapter-5-price-based-procurement", "October 14, 2026"),
    rules: [
      { id: "hlb-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000, no competition is needed, though staff compare prices where they can.", quote: "Small purchases of $10,000.00 or less shall not require competition", source: read("Hillsborough County Procurement Policy, chapter 3", "https://hcfl.gov/businesses/doing-business-with-hillsborough/vendors/procurement-policy/procurement-policy-chapter-3-source-selection-and-contract-formation/3-201-to-3-203", null) },
      { id: "hlb-quotes", kind: "quotes", from: 10_000, above: true, quotes: null, text: "Over $10,000 and up to $50,000, the county posts an invitation to quote.", quote: "Invitation to Quote (ITQ) (Informal/Small procurement greater than $10,000 and up to $50,000)", source: read("Hillsborough County Procurement Procedures, chapter 5", "https://hcfl.gov/businesses/doing-business-with-hillsborough/vendors/procurement-procedures/procurement-procedures-chapter-5-price-based-procurement", "October 14, 2026") },
      { id: "hlb-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county takes sealed bids.", quote: "Invitation to Bid (ITB) - Bids over $50,000", source: read("Hillsborough County Procurement Procedures, chapter 5", "https://hcfl.gov/businesses/doing-business-with-hillsborough/vendors/procurement-procedures/procurement-procedures-chapter-5-price-based-procurement", "October 14, 2026") },
      { id: "hlb-board", kind: "approval", from: 250_000, above: true, who: "Board of County Commissioners", elected: true, text: "The Board of County Commissioners approves purchases over $250,000.", quote: "the Board of County Commissioners shall approve procurements that exceed $250,000.00", source: read("Hillsborough County Procurement Policy, chapter 13", "https://hcfl.gov/businesses/doing-business-with-hillsborough/vendors/procurement-policy/chapter-13-award-authority", "July 29, 2025") },
    ],
    missing: ["The county's co-op rules, in chapter 10 of its procedures."],
    notes: [],
  },
  {
    agency: "Pinellas County", aka: ["County of Pinellas Board of County Commissioners"], state: "FL", entity: "county", metro: "Tampa", read_on: "2026-12-26", main: read("Pinellas County Purchasing Procedure Manual", "https://pinellas.gov/wp-content/uploads/2025/04/Purchasing-Manual_03-2025-1.pdf", "March 2025"),
    rules: [
      { id: "pinc-card", kind: "discretion", from: 0, above: false, text: "Up to $5,000, a department buys on a county purchasing card.", quote: "Originating Department $1 - $5,000 Purchasing Card", source: read("Pinellas County Purchasing Procedure Manual", "https://pinellas.gov/wp-content/uploads/2025/04/Purchasing-Manual_03-2025-1.pdf", "March 2025") },
      { id: "pinc-one", kind: "quotes", from: 5_000, above: true, quotes: 1, text: "Over $5,000 and up to $25,000, the department compares prices and orders on one quote.", quote: "$5,000 to $25,000 Small purchase threshold: purchase order issued with single quote attached to requisition request.", source: read("Pinellas County Purchasing Procedure Manual", "https://pinellas.gov/wp-content/uploads/2025/04/Purchasing-Manual_03-2025-1.pdf", "March 2025") },
      { id: "pinc-two", kind: "quotes", from: 25_000, above: true, quotes: 2, text: "Over $25,000 and up to $100,000, the county gets two quotes, one from a small business where one can supply it.", quote: "A purchase in the amount of $25,000.00 to $100,000.00. Use of the informal quote method may be utilized under the following conditions: 1. Two quotes and local preference is required", source: read("Pinellas County Purchasing Procedure Manual", "https://pinellas.gov/wp-content/uploads/2025/04/Purchasing-Manual_03-2025-1.pdf", "March 2025") },
      { id: "pinc-more", kind: "quotes", from: 100_000, above: true, quotes: null, text: "Over $100,000 and up to $150,000, the purchasing director takes competitive written quotes or runs a formal solicitation.", quote: "Purchasing Director Up to $150,000 (in a fiscal or calendar year) Competitive written quotes", source: read("Pinellas County Purchasing Procedure Manual", "https://pinellas.gov/wp-content/uploads/2025/04/Purchasing-Manual_03-2025-1.pdf", "March 2025") },
      { id: "pinc-formal", kind: "formal", from: 150_000, above: true, text: "Over $150,000 in a year, the county takes sealed bids.", quote: "costing more than $150,000 in a fiscal or calendar year is by sealed competitive bidding", source: read("Pinellas County Purchasing Procedure Manual", "https://pinellas.gov/wp-content/uploads/2025/04/Purchasing-Manual_03-2025-1.pdf", "March 2025") },
      { id: "pinc-administrator", kind: "approval", from: 150_000, above: true, who: "County administrator", text: "The county administrator approves purchases over $150,000 and up to $250,000.", quote: "exceeding $150,000 but not exceeding $250,000", source: read("Pinellas County Purchasing Procedure Manual", "https://pinellas.gov/wp-content/uploads/2025/04/Purchasing-Manual_03-2025-1.pdf", "March 2025") },
      { id: "pinc-board", kind: "approval", from: 250_000, above: true, who: "Board of County Commissioners", elected: true, text: "The Board of County Commissioners approves purchases over $250,000.", quote: "all contracts exceeding $250,000.00 in a fiscal or calendar year shall only be awarded by the Board.", source: read("Pinellas County Purchasing Procedure Manual", "https://pinellas.gov/wp-content/uploads/2025/04/Purchasing-Manual_03-2025-1.pdf", "March 2025") },
      { id: "pinc-coop", kind: "coop", from: null, above: false, text: "The county can use contracts of the state, the federal government, other governments and co-ops when that is in its best interest. The purchasing director decides.", quote: "the State of Florida, Federal Government (GSA), other governmental entity contracts and purchasing cooperatives", source: read("Pinellas County Purchasing Procedure Manual", "https://pinellas.gov/wp-content/uploads/2025/04/Purchasing-Manual_03-2025-1.pdf", "March 2025") },
    ],
    missing: ["The manual's rules for federal money, in section 17."],
    notes: [],
  },
  {
    agency: "Hillsborough County Public Schools", state: "FL", entity: "school_district", metro: "Tampa", read_on: "2026-12-25", main: once("Hillsborough County Public Schools Policy 6320, Procurement Procedures", "https://www.hillsboroughschools.org/Page/8636", null),
    rules: [
      { id: "hls-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, staff use good business practices and quotes are optional.", quote: "Use good business practices.", source: once("Hillsborough County Public Schools Policy 6320, Procurement Procedures", "https://www.hillsboroughschools.org/Page/8636", null) },
      { id: "hls-phone", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 to $10,000, the district gets three quotes, which can be by phone.", quote: "$5,000 to $9,999.99: three telephone quotes (non-federal money).", source: once("Hillsborough County Public Schools Policy 6320, Procurement Procedures", "https://www.hillsboroughschools.org/Page/8636", null) },
      { id: "hls-written", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, the district gets three written quotes.", quote: "$10,000 to $49,999.99: three written quotes obtained by Procurement.", source: once("Hillsborough County Public Schools Policy 6320, Procurement Procedures", "https://www.hillsboroughschools.org/Page/8636", null) },
      { id: "hls-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the district takes bids or proposals.", quote: "estimated to exceed $50,000 shall be processed formally", source: once("Hillsborough County Public Schools Policy 6320, Procurement Procedures", "https://www.hillsboroughschools.org/Page/8636", null) },
      { id: "hls-board", kind: "approval", from: 50_000, above: true, who: "School board", elected: true, text: "The school board approves spending over $50,000.", quote: "All District spend over $50,000 requires Board approval.", source: once("Hillsborough County Public Schools Policy 6320, Procurement Procedures", "https://www.hillsboroughschools.org/Page/8636", null) },
      { id: "hls-coop", kind: "coop", from: null, above: false, text: "The district can use another public agency's contract, or a co-op contract that was competitively bid, without its own bid.", quote: "Purchases made off of another contract or agreement written by another governmental or public agency.", source: once("Hillsborough County Public Schools Policy 6320, Procurement Procedures", "https://www.hillsboroughschools.org/Page/8636", null) },
    ],
    missing: [],
    notes: [],
  },
  // Washington DC
  {
    agency: "Prince George's County", aka: ["Prince Georges County", "Prince George's County Government"], state: "MD", entity: "county", metro: "Washington DC", read_on: "2026-12-26", main: read("Prince George's County Bill CB-13-2020, on County Code § 10A-115", "https://mgaleg.maryland.gov/pubs/LegisLegal/County-Legislation/2021-Prince-Georges-County-CB-13-2020.pdf", "July 14, 2020"),
    rules: [
      { id: "pgc-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000, the county's micro-purchase steps ask for no competition.", quote: "not require competition.", source: read("Prince George's County Bill CB-13-2020, on County Code § 10A-115", "https://mgaleg.maryland.gov/pubs/LegisLegal/County-Legislation/2021-Prince-Georges-County-CB-13-2020.pdf", "July 14, 2020") },
      { id: "pgc-quotes", kind: "quotes", from: 10_000, above: true, quotes: null, text: "Over $10,000 and up to $100,000, the county uses a simplified small purchase procedure. The code gives no number of quotes.", quote: "may be entered into according to a", source: read("Prince George's County Bill CB-13-2020, on County Code § 10A-115", "https://mgaleg.maryland.gov/pubs/LegisLegal/County-Legislation/2021-Prince-Georges-County-CB-13-2020.pdf", "July 14, 2020") },
      { id: "pgc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, a purchase is past the county's small purchase limit.", quote: "to exceed an aggregate amount of One Hundred", source: read("Prince George's County Bill CB-13-2020, on County Code § 10A-115", "https://mgaleg.maryland.gov/pubs/LegisLegal/County-Legislation/2021-Prince-Georges-County-CB-13-2020.pdf", "July 14, 2020") },
    ],
    missing: ["Who approves by amount, and whether the county can use co-ops.", "The regulations that set the steps for small and micro-purchases."],
    notes: ["The county's own web answer still says the small purchase line is $30,000. The council raised it to $100,000 in July 2020, so ask which one the buyer uses.", "Purchases of $1 million or less are set aside for small businesses based in the county (CB-030-2023)."],
  },
  {
    agency: "Fairfax County Public Schools", state: "VA", entity: "school_district", metro: "Washington DC", read_on: "2026-12-26", main: read("Fairfax County Purchasing Resolution", "https://www.fairfaxcounty.gov/procurement/sites/procurement/files/assets/documents/FY2027%20Purchasing%20Resolution.pdf", "July 14, 2026"),
    rules: [
      { id: "fps-small", kind: "discretion", from: 0, above: false, text: "Under $10,000 is a small purchase, and the resolution asks for no quotes.", quote: "when the estimated cost is less than $10,000, shall be deemed a small purchase", source: read("Fairfax County Purchasing Resolution", "https://www.fairfaxcounty.gov/procurement/sites/procurement/files/assets/documents/FY2027%20Purchasing%20Resolution.pdf", "July 14, 2026") },
      { id: "fps-informal", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 to $200,000, goods and nonprofessional services can be bought informally. The resolution gives no number of quotes.", quote: "If the estimated contract value is $200,000 or less", source: read("Fairfax County Purchasing Resolution", "https://www.fairfaxcounty.gov/procurement/sites/procurement/files/assets/documents/FY2027%20Purchasing%20Resolution.pdf", "July 14, 2026") },
      { id: "fps-formal", kind: "formal", from: 200_000, above: true, text: "Over $200,000, contracts are awarded by sealed bids or competitive negotiation.", quote: "shall be awarded after competitive sealed bidding or competitive negotiation", source: read("Fairfax County Purchasing Resolution", "https://www.fairfaxcounty.gov/procurement/sites/procurement/files/assets/documents/FY2027%20Purchasing%20Resolution.pdf", "July 14, 2026") },
      { id: "fps-coop", kind: "coop", from: null, above: false, text: "The schools can use another public body's contract, except for construction and for architects and engineers.", quote: "may purchase from another public body's contract", source: read("Fairfax County Purchasing Resolution", "https://www.fairfaxcounty.gov/procurement/sites/procurement/files/assets/documents/FY2027%20Purchasing%20Resolution.pdf", "July 14, 2026") },
    ],
    missing: ["The school board's approval line."],
    notes: ["The county's purchasing resolution covers the school system, except construction and related services, which the school board handles."],
  },
  // Baltimore
  {
    agency: "Baltimore County", state: "MD", entity: "county", metro: "Baltimore", read_on: "2026-12-25", main: read("Baltimore County Purchasing Division, Vendor Resources", "https://www.baltimorecountymd.gov/departments/budfin/purchasing/vendor-resources", null),
    rules: [
      { id: "blc-small", kind: "discretion", from: 0, above: false, text: "Up to $2,500 is a small purchase, and up to $5,000 is an open market purchase.", quote: "Small purchase Up to $2,500", source: read("Baltimore County Division of Purchasing", "https://www.baltimorecountymd.gov/departments/budfin/purchasing", null) },
      { id: "blc-quotes", kind: "quotes", from: 5_000, above: true, quotes: null, text: "From $5,000.01 to $15,000, the county asks for quotations.", quote: "Request for Quotation (RFQ) $5,000.01 to $15,000", source: read("Baltimore County Division of Purchasing", "https://www.baltimorecountymd.gov/departments/budfin/purchasing", null) },
      { id: "blc-formal", kind: "formal", from: 25_000, above: true, text: "Over $25,000, the county takes bids or proposals.", quote: "Request for Bid (RFB) Over $25,000", source: read("Baltimore County Division of Purchasing", "https://www.baltimorecountymd.gov/departments/budfin/purchasing", null) },
      { id: "blc-coop", kind: "coop", from: null, above: false, step: "Sign the county's own contract with the supplier.", text: "The county can use a co-op contract that was competitively bid. It signs its own separate contract.", quote: "In each instance, the County shall have its own separate and distinct contract from the other parties.", source: read("Baltimore County Division of Purchasing", "https://www.baltimorecountymd.gov/departments/budfin/purchasing", null) },
      { id: "blc-council", kind: "approval", from: 25_000, above: true, who: "County council", elected: true, text: "The county council approves a service contract worth more than $25,000 in a year, or one longer than two years.", quote: "For contracts exceeding $25,000 in value for any single year", source: read("Baltimore County Purchasing Division, Vendor Resources", "https://www.baltimorecountymd.gov/departments/budfin/purchasing/vendor-resources", null) },
    ],
    missing: ["What a purchase from $15,000 to $25,000 needs. The county's table skips it.", "How many quotes the county wants."],
    notes: ["The council's line is for services only.", "The county belongs to the Baltimore Regional Cooperative Purchasing Committee."],
  },
  {
    agency: "Howard County", aka: ["Howard County Government", "Howard County Maryland"], state: "MD", entity: "county", metro: "Baltimore", read_on: "2026-12-26", main: read("Howard County Vendor Guide", "https://www.howardcountymd.gov/procurement-contract-administration/resource/vendor-guide", null),
    rules: [
      { id: "hwd-card", kind: "discretion", from: 0, above: false, text: "Under $10,000, departments buy directly with a purchasing card.", quote: "Procurement Card ($9,999 or less) User agencies make direct purchases using procurement cards issued to individuals.", source: read("Howard County Vendor Guide", "https://www.howardcountymd.gov/procurement-contract-administration/resource/vendor-guide", null) },
      { id: "hwd-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $29,999, the county gets written quotes from at least three bidders.", quote: "Informal Quotes ($10,000 - $29,999) Office of Procurement and Contract Administration obtains written quotations from a minimum of three bidders.", source: read("Howard County Vendor Guide", "https://www.howardcountymd.gov/procurement-contract-administration/resource/vendor-guide", null) },
      { id: "hwd-formal", kind: "formal", from: 30_000, above: false, text: "At $30,000 or more, the county takes formal bids or proposals.", quote: "Formal Bids ($30,000 and over) Formal solicitations, Invitations for Bid or Requests for Proposals", source: read("Howard County Vendor Guide", "https://www.howardcountymd.gov/procurement-contract-administration/resource/vendor-guide", null) },
    ],
    missing: ["Who approves by amount, and whether the county can use co-ops. This is the county's guide for vendors."],
    notes: [],
  },
  // Buffalo
  {
    agency: "City of Buffalo", state: "NY", entity: "municipality", metro: "Buffalo", read_on: "2026-12-25", main: once("City of Buffalo Division of Purchase page", "https://www.buffalony.gov/179/Division-of-Purchase", null),
    rules: [
      { id: "bfl-informal", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $20,000, Buffalo asks for quotes through informal bids. The page gives no number.", quote: "Informal bids request quotations for goods and services with a projected cost of under $20,000.", source: once("City of Buffalo Division of Purchase page", "https://www.buffalony.gov/179/Division-of-Purchase", null) },
      { id: "bfl-formal", kind: "formal", from: 20_000, above: true, text: "Over $20,000, Buffalo takes formal bids.", quote: "Formal Bids request quotations for goods and services with a projected cost of over $20,000.", source: once("City of Buffalo Division of Purchase page", "https://www.buffalony.gov/179/Division-of-Purchase", null) },
    ],
    missing: ["Who approves by amount, and whether the city can use co-ops."],
    notes: [],
  },
  {
    agency: "Town of Amherst", state: "NY", entity: "municipality", metro: "Buffalo", read_on: "2026-12-25", main: once("Town of Amherst Procurement Policy", "https://amherst.ny.us/pdf/purchasing/260106_procurement.pdf", "January 5, 2026"),
    rules: [
      { id: "amh-verbal", kind: "quotes", from: 0, above: false, quotes: null, text: "At $5,000 or less, spoken quotes are enough. The research gives no number.", quote: "$5,000 or less", source: once("Town of Amherst Procurement Policy", "https://amherst.ny.us/pdf/purchasing/260106_procurement.pdf", "January 5, 2026") },
      { id: "amh-one", kind: "quotes", from: 5_000, above: true, quotes: 1, text: "Over $5,000 and up to $10,000, Amherst gets one written quote.", quote: "$5,001 to $10,000 needs one written quote", source: once("Town of Amherst Procurement Policy", "https://amherst.ny.us/pdf/purchasing/260106_procurement.pdf", "January 5, 2026") },
      { id: "amh-two", kind: "quotes", from: 10_000, above: true, quotes: 2, text: "Over $10,000 and up to $20,000, Amherst gets two written quotes.", quote: "$10,001 to $20,000 needs two.", source: once("Town of Amherst Procurement Policy", "https://amherst.ny.us/pdf/purchasing/260106_procurement.pdf", "January 5, 2026") },
      { id: "amh-formal", kind: "formal", from: 20_000, above: true, text: "Over $20,000, Amherst takes sealed bids. The line for public works is $35,000.", quote: "Over $20,000 (GML 103)", source: once("Town of Amherst Procurement Policy", "https://amherst.ny.us/pdf/purchasing/260106_procurement.pdf", "January 5, 2026") },
      { id: "amh-coop", kind: "coop", from: null, above: false, text: "The town can use county contracts, federal contracts and contracts other governments opened to it. It can't use one awarded to several vendors.", quote: "made available for use by other governmental entities", source: once("Town of Amherst Procurement Policy", "https://amherst.ny.us/pdf/purchasing/260106_procurement.pdf", "January 5, 2026") },
    ],
    missing: ["The town board's approval line for ordinary purchases. It approves professional services, sole-source purchases, vehicles and equipment."],
    notes: [],
  },
  {
    agency: "Erie County", state: "NY", entity: "county", metro: "Buffalo", read_on: "2026-12-26", main: read("Erie County Division of Purchase, Our Process", "https://www3.erie.gov/purchasing/our-process", null),
    rules: [
      { id: "eri-informal", kind: "quotes", from: 0, above: false, quotes: 3, text: "Under $20,000, the county asks for quotes, from at least three vendors whenever possible.", quote: "Whenever possible, we wish to have at least three vendor quotations.", source: read("Erie County Division of Purchase, Our Process", "https://www3.erie.gov/purchasing/our-process", null) },
      { id: "eri-formal", kind: "formal", from: 20_000, above: true, text: "Over $20,000, the county takes formal bids.", quote: "Formal Bids request quotations for goods and services with a projected cost of over $20000.00.", source: read("Erie County Division of Purchase, Our Process", "https://www3.erie.gov/purchasing/our-process", null) },
    ],
    missing: ["Who approves by amount, and whether the county can use co-ops."],
    notes: [],
  },
  {
    agency: "Niagara Frontier Transportation Authority", state: "NY", entity: "special_district", metro: "Buffalo", read_on: "2026-12-26", main: read("Niagara Frontier Transportation Authority Procurement Guidelines", "https://elements.nfta.com/media/stpatulz/procurement-guidelines-of-nfta-and-nftm-effective-4-24-24.pdf", "April 24, 2024"),
    rules: [
      { id: "nft-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, the authority needs no quotes.", quote: "Purchases up to Five Thousand Dollars ($5,000.00) may be made without quotes", source: read("Niagara Frontier Transportation Authority Procurement Guidelines", "https://elements.nfta.com/media/stpatulz/procurement-guidelines-of-nfta-and-nftm-effective-4-24-24.pdf", "April 24, 2024") },
      { id: "nft-quotes", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 to $50,000, the authority gets at least three written quotes.", quote: "At least three (3) written quotes must be solicited for purchases equal to or over Five Thousand Dollars ($5,000.00) and under Fifty Thousand Dollars ($50,000.00)", source: read("Niagara Frontier Transportation Authority Procurement Guidelines", "https://elements.nfta.com/media/stpatulz/procurement-guidelines-of-nfta-and-nftm-effective-4-24-24.pdf", "April 24, 2024") },
      { id: "nft-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the authority takes formal bids.", quote: "All procurements of goods or services having an actual or estimated value of Fifty Thousand Dollars ($50,000.00) or more shall be published in THE NEW YORK STATE CONTRACT REPORTER (NYSCR).", source: read("Niagara Frontier Transportation Authority Procurement Guidelines", "https://elements.nfta.com/media/stpatulz/procurement-guidelines-of-nfta-and-nftm-effective-4-24-24.pdf", "April 24, 2024") },
      { id: "nft-director", kind: "approval", from: 50_000, above: false, who: "Executive director", text: "The executive director approves awards from $50,000 to $150,000.", quote: "Contracts for goods or services equal to or in excess of Fifty Thousand Dollars ($50,000.00), but equal to or less than One Hundred Fifty Thousand Dollars ($150,000.00) may be awarded by the Executive Director or their designee", source: read("Niagara Frontier Transportation Authority Procurement Guidelines", "https://elements.nfta.com/media/stpatulz/procurement-guidelines-of-nfta-and-nftm-effective-4-24-24.pdf", "April 24, 2024") },
      { id: "nft-board", kind: "approval", from: 150_000, above: true, who: "Board", text: "The Board approves contracts over $150,000, and those longer than one year.", quote: "Board approval is required for each of the following: (A) All Contracts for Goods or Services in the actual or estimated value of greater than One Hundred Fifty Thousand Dollars ($150,000.00)", source: read("Niagara Frontier Transportation Authority Procurement Guidelines", "https://elements.nfta.com/media/stpatulz/procurement-guidelines-of-nfta-and-nftm-effective-4-24-24.pdf", "April 24, 2024") },
      { id: "nft-coop", kind: "coop", from: null, above: false, text: "The authority treats state and county contract prices as competitive prices.", quote: "The State Office of General Services contract prices and County contract prices are deemed competitive prices.", source: read("Niagara Frontier Transportation Authority Procurement Guidelines", "https://elements.nfta.com/media/stpatulz/procurement-guidelines-of-nfta-and-nftm-effective-4-24-24.pdf", "April 24, 2024") },
    ],
    missing: [],
    notes: [
      "Without competition, a contract over $1,000,000 also goes to the State Comptroller for review (article 12).",
      "The board also approves single-source awards that add up to more than $150,000 a year to one supplier.",
      "A general manager or director can award contracts under $15,000.",
      "Goods with steel parts over $50,000 need American steel, and so do public works over $100,000 (article 2).",
    ],
  },
  // Cincinnati
  {
    agency: "City of Cincinnati", state: "OH", entity: "municipality", metro: "Cincinnati", read_on: "2026-12-26", main: read("City of Cincinnati Procurement Manual", "https://www.cincinnati-oh.gov/purchasing/purchasing-resources/procurement-manual/", "February 16, 2016"),
    rules: [
      { id: "cin-small", kind: "discretion", from: 0, above: false, text: "At $5,000 or less, Cincinnati can buy without competition from a certified small business.", quote: "If the price for a supply, service, or construction is $5,000 or less", source: read("City of Cincinnati Procurement Manual", "https://www.cincinnati-oh.gov/purchasing/purchasing-resources/procurement-manual/", "February 16, 2016") },
      { id: "cin-quotes", kind: "quotes", from: 5_000, above: true, quotes: 2, text: "Over $5,000 and up to $50,000, Cincinnati gets two or three quotes, asking certified small businesses first.", quote: "At least two, but no more than, three quotes must first be obtained from certified SBEs, SLBEs, and ELBEs", source: read("City of Cincinnati Procurement Manual", "https://www.cincinnati-oh.gov/purchasing/purchasing-resources/procurement-manual/", "February 16, 2016") },
      { id: "cin-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, Cincinnati takes sealed bids or proposals.", quote: "If the estimate of the contract value is $50,000 or more", source: read("City of Cincinnati Procurement Manual", "https://www.cincinnati-oh.gov/purchasing/purchasing-resources/procurement-manual/", "February 16, 2016") },
      { id: "cin-manager", kind: "approval", from: 250_000, above: true, who: "City manager", text: "The city manager, or the board or commission buying, approves awards over $250,000.", quote: "additional formal approval by the City Manager or board or commission", source: read("City of Cincinnati Procurement Manual", "https://www.cincinnati-oh.gov/purchasing/purchasing-resources/procurement-manual/", "February 16, 2016") },
      { id: "cin-coop", kind: "coop", from: null, above: false, text: "The city can use state contracts, federal contracts and joint purchasing co-ops. Over $50,000, the city manager approves first.", quote: "shall seek City Manager approval prior to issuing the PO.", source: read("City of Cincinnati Procurement Manual", "https://www.cincinnati-oh.gov/purchasing/purchasing-resources/procurement-manual/", "February 16, 2016") },
    ],
    missing: [],
    notes: [
      "Before using a co-op, the department checks whether a certified small, minority-owned or women-owned business can supply it.",
      "The city manager approves putting out any request over $50,000.",
      "At $5,000 or less, the purchase goes to a certified small business unless the chief procurement officer finds that impractical or too costly.",
      "A service contract of $20,000 or more pays the city's living wage, except for professional work.",
      "The city's sewer district (MSDGC) has a manual of its own, also from 2016. For what only the sewer district buys, it follows Ohio's county bidding law: an emergency needs a unanimous vote of the county commissioners, and three estimates from $50,000 to $100,000.",
      "The manual is from 2016. The city code's chapter 321 may have newer amounts."],
  },
  {
    agency: "Hamilton County", aka: ["Hamilton County, Ohio"], state: "OH", entity: "county", metro: "Cincinnati", read_on: "2026-12-25", main: once("Hamilton County Purchasing Policy Manual", "https://hamiltoncountyohio.gov/UserFiles/Servers/Server_3788196/File/Government/Departments/Purchasing/Purchasing_Policy_Manual.pdf", "May 2023"),
    rules: [
      { id: "hmo-small", kind: "discretion", from: 0, above: false, text: "Under $2,500, quotes are optional.", quote: "$1.00 to $2,499.99 needs no quotes. Quotes are optional.", source: once("Hamilton County Purchasing Policy Manual", "https://hamiltoncountyohio.gov/UserFiles/Servers/Server_3788196/File/Government/Departments/Purchasing/Purchasing_Policy_Manual.pdf", "May 2023") },
      { id: "hmo-quotes", kind: "quotes", from: 2_500, above: false, quotes: 3, text: "From $2,500 to $50,000, the county gets at least three price quotes.", quote: "County Entities are required to obtain a minimum of three price quotes for goods or services.", source: once("Hamilton County Purchasing Policy Manual", "https://hamiltoncountyohio.gov/UserFiles/Servers/Server_3788196/File/Government/Departments/Purchasing/Purchasing_Policy_Manual.pdf", "May 2023") },
      { id: "hmo-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the county takes competitive bids or proposals.", quote: "County Entities are required to competitively bid goods or services estimated to cost $50,000.00 or more.", source: once("Hamilton County Purchasing Policy Manual", "https://hamiltoncountyohio.gov/UserFiles/Servers/Server_3788196/File/Government/Departments/Purchasing/Purchasing_Policy_Manual.pdf", "May 2023") },
      { id: "hmo-coop", kind: "coop", from: null, above: false, text: "The county needs no bid of its own when another government's contract was competitively awarded. A price comparison and the purchasing office's approval come first.", quote: "No separate bid is needed when another entity's contract was competitively awarded.", source: once("Hamilton County Purchasing Policy Manual", "https://hamiltoncountyohio.gov/UserFiles/Servers/Server_3788196/File/Government/Departments/Purchasing/Purchasing_Policy_Manual.pdf", "May 2023") },
    ],
    missing: ["The Board of County Commissioners' approval line."],
    notes: [],
  },
  // Cleveland
  {
    agency: "City of Cleveland", state: "OH", entity: "municipality", metro: "Cleveland", read_on: "2026-12-26", main: read("City of Cleveland Bidding Process page", "https://www.clevelandohio.gov/city-hall/departments/finance/divisions/purchases-supplies/bidding-process", null),
    rules: [
      { id: "cle-small", kind: "discretion", from: 0, above: false, text: "Up to $1,000, Cleveland can buy without competition at the best price it can get.", quote: "is authorized to procure these items by non-competitive purchase for the best price obtainable.", source: read("City of Cleveland Bidding Process page", "https://www.clevelandohio.gov/city-hall/departments/finance/divisions/purchases-supplies/bidding-process", null) },
      { id: "cle-three", kind: "quotes", from: 1_000, above: false, quotes: 3, text: "From $1,000 to $50,000, Cleveland asks at least three bidders.", quote: "All City of Cleveland purchases between $1,000 and $50,000 will be based on a minimum of three (3) bidders.", source: read("City of Cleveland Bidding Process page", "https://www.clevelandohio.gov/city-hall/departments/finance/divisions/purchases-supplies/bidding-process", null) },
      { id: "cle-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, Cleveland takes sealed bids.", quote: "Bids must be submitted in a sealed envelope", source: read("City of Cleveland Bidding Process page", "https://www.clevelandohio.gov/city-hall/departments/finance/divisions/purchases-supplies/bidding-process", null) },
      { id: "cle-control", kind: "approval", from: 50_000, above: true, who: "Board of Control", text: "The Board of Control approves every contract award.", quote: "No contract shall be awarded without the approval of the Board of Control", source: read("City of Cleveland Bidding Process page", "https://www.clevelandohio.gov/city-hall/departments/finance/divisions/purchases-supplies/bidding-process", null) },
    ],
    missing: ["The city council's approval line, and whether the city can use co-ops. The city code is on a site closed to automated readers."],
    notes: [],
  },
  {
    agency: "Greater Cleveland Regional Transit Authority", state: "OH", entity: "special_district", metro: "Cleveland", read_on: "2026-12-26", main: read("Greater Cleveland RTA Procurement page", "https://www.riderta.com/node/3317", null),
    rules: [
      { id: "rta-small", kind: "quotes", from: 0, above: false, quotes: null, text: "Up to $100,000 is a small purchase, solicited in ways that depend on what is bought.", quote: "Procurements not exceeding $100,000. Solicited through a variety of means, depending on nature of procurement.", source: read("Greater Cleveland RTA Procurement page", "https://www.riderta.com/node/3317", null) },
      { id: "rta-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, a purchase is past the small purchase limit, and sealed bids or proposals apply.", quote: "The small purchase limit remains $100,000.00", source: read("Greater Cleveland RTA board policy presentation", "https://www.riderta.com/sites/default/files/pdf/presentations/2017-11-14BoardPolicyUpdate.pdf", "November 14, 2017") },
    ],
    missing: ["The Board of Trustees' approval line for competitive purchases. It approves purchases over $100,000 made without competition.", "Whether the agency can use co-ops."],
    notes: ["The $100,000 line comes from Ohio Revised Code 306.43, which has been changed since. Ask for the current amount."],
  },
  {
    agency: "Northeast Ohio Regional Sewer District", state: "OH", entity: "special_district", metro: "Cleveland", read_on: "2026-12-26", main: read("Northeast Ohio Regional Sewer District Procurement page", "https://www.neorsd.org/business-home/procurement/", null),
    rules: [
      { id: "nrs-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $79,568, the purchasing office asks vendors for quotes. The page gives no number.", quote: "Materials and services costing less than $79,568 are processed by requisitions. After approval, the Purchasing Department requests vendor quotations and issues the purchase order to the lowest and best quoter", source: read("Northeast Ohio Regional Sewer District Procurement page", "https://www.neorsd.org/business-home/procurement/", null) },
      { id: "nrs-formal", kind: "formal", from: 79_568, above: true, text: "Over $79,568, the district advertises for bids for materials and requests proposals for services.", quote: "The Purchasing Department advertises for bids for materials or the user department issues a request for proposal", source: read("Northeast Ohio Regional Sewer District Procurement page", "https://www.neorsd.org/business-home/procurement/", null) },
      { id: "nrs-board", kind: "approval", from: 79_568, above: true, who: "Board of Trustees", text: "The Board of Trustees authorizes purchases over $79,568.", quote: "Materials and services costing more than $79,568 are processed only after the Board of Trustees’ authorization.", source: read("Northeast Ohio Regional Sewer District Procurement page", "https://www.neorsd.org/business-home/procurement/", null) },
    ],
    missing: ["Whether the district can use co-ops."],
    notes: [],
  },
  // Jacksonville
  {
    agency: "City of Jacksonville", aka: ["City of Jacksonville and Duval County"], state: "FL", entity: "municipality", metro: "Jacksonville", read_on: "2026-12-25", main: once("City of Jacksonville Procurement Operating Manual", "https://www.jacksonville.gov/departments/finance/docs/procurement/procurement-manual-07-01-2024.aspx", "July 2024"),
    rules: [
      { id: "jax-formal", kind: "formal", from: 150_000, above: true, text: "Over $150,000, supplies and services go through the city's formal process. The city's page lists $200,000 for capital improvements and $325,000 for construction design.", quote: "Per 126.301 (1), $150,000.", source: once("City of Jacksonville Procurement Operating Manual", "https://www.jacksonville.gov/departments/finance/docs/procurement/procurement-manual-07-01-2024.aspx", "July 2024") },
      { id: "jax-chief", kind: "approval", from: 0, above: false, who: "Chief of procurement", text: "The chief of procurement awards informal purchases.", quote: "For procurements under the informal thresholds, the Chief of Procurement is the awarding authority.", source: once("City of Jacksonville Procurement Operating Manual", "https://www.jacksonville.gov/departments/finance/docs/procurement/procurement-manual-07-01-2024.aspx", "July 2024") },
      { id: "jax-mayor", kind: "approval", from: 150_000, above: true, who: "Mayor", text: "Over $150,000, an awards committee recommends and the mayor approves.", quote: "Above the limit the Jacksonville Procurement Awards Committee recommends and the Mayor approves.", source: once("City of Jacksonville Procurement Operating Manual", "https://www.jacksonville.gov/departments/finance/docs/procurement/procurement-manual-07-01-2024.aspx", "July 2024") },
      { id: "jax-coop", kind: "coop", from: null, above: false, text: "The city can use another government's contract. Over the formal limit, the Office of General Counsel writes a formal contract.", quote: "a formal contract drafted and executed by the Office of General Counsel is required", source: once("City of Jacksonville Procurement Operating Manual", "https://www.jacksonville.gov/departments/finance/docs/procurement/procurement-manual-07-01-2024.aspx", "July 2024") },
    ],
    missing: ["Quote steps for purchases of $150,000 or less."],
    notes: ["The city code's chapter 126 has a November 4, 2026 edition that hasn't been read."],
  },
  {
    agency: "St. Johns County", aka: ["Saint Johns County"], state: "FL", entity: "county", metro: "Jacksonville", read_on: "2026-12-26", main: read("St. Johns County Purchasing Policy", "https://www.sjcfl.us/resource_library/purchasing-policy", null),
    rules: [
      { id: "sjfl-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000, a department needs no written quotes. The purchasing department approves the award.", quote: "Micro Purchases (Informal solicitations) up to $10,000 do not require written request for quotes.", source: read("St. Johns County Purchasing Policy", "https://www.sjcfl.us/resource_library/purchasing-policy", null) },
      { id: "sjfl-informal", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000 and up to $250,000, the purchasing department asks at least three suppliers for written quotes.", quote: "require a written request for quotes submitted to a minimum of three (3) competent Suppliers.", source: read("St. Johns County Purchasing Policy", "https://www.sjcfl.us/resource_library/purchasing-policy", null) },
      { id: "sjfl-department", kind: "approval", from: 0, above: false, who: "Department head", text: "A department head approves one-time purchases up to $10,000.", quote: "Approve one-time purchases up to $10,000", source: read("St. Johns County Purchasing Policy", "https://www.sjcfl.us/resource_library/purchasing-policy", null) },
      { id: "sjfl-director", kind: "approval", from: 10_000, above: true, who: "Purchasing director", text: "Over $10,000 and up to $400,000, the purchasing director or an assistant county administrator can approve. The purchasing manager approves up to $300,000.", quote: "Negotiate and Approve the award of contracts and purchases in compliance with this Policy up to $400,000.", source: read("St. Johns County Purchasing Policy", "https://www.sjcfl.us/resource_library/purchasing-policy", null) },
      { id: "sjfl-administrator", kind: "approval", from: 400_000, above: true, who: "County administrator", text: "Over $400,000 and under $500,000, the county administrator approves.", quote: "goods, services, and construction on behalf of the County up to $500,000.", source: read("St. Johns County Purchasing Policy", "https://www.sjcfl.us/resource_library/purchasing-policy", null) },
      { id: "sjfl-board", kind: "approval", from: 500_000, above: false, who: "Board of County Commissioners", elected: true, text: "The Board of County Commissioners approves purchases of $500,000 or more.", quote: "The Board has authority to approve award of purchases and contracts of $500,000 or more", source: read("St. Johns County Purchasing Policy", "https://www.sjcfl.us/resource_library/purchasing-policy", null) },
      { id: "sjfl-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, the county uses formal solicitations.", quote: "more than $250,000", source: once("St. Johns County Ordinance 2025-50", "https://www.sjcfl.us/wp-content/uploads/2026/01/ORD2025-50.pdf", "December 16, 2025") },
      { id: "sjfl-coop", kind: "coop", from: null, above: false, text: "The county can use another entity's competitively awarded contract if its wording lets others use it.", quote: "that has competitively awarded a contract that includes language allowing other entities to utilize the contract", source: once("St. Johns County Ordinance 2025-50", "https://www.sjcfl.us/wp-content/uploads/2026/01/ORD2025-50.pdf", "December 16, 2025") },
    ],
    missing: [],
    notes: [
      "The Board also awards insurance, employee health benefits, debt service and government affairs contracts at any amount (§ 4.1).",
      "On quotes up to $250,000 judged on price, a local business wins if it is within 10% of the lowest quote (§ 16.3).",
      "An emergency purchase over $250,000 goes to the Board afterward.", "The amounts match the county's Ordinance 2025-50 of December 16, 2025."],
  },
  {
    agency: "Jacksonville Transportation Authority", state: "FL", entity: "special_district", metro: "Jacksonville", read_on: "2026-12-26", main: read("Jacksonville Transportation Authority Procurement Rule 002", "https://sustainability.jtafla.com/media/y1xptpos/procurement-rule-no-002-final-082322.pdf", "September 1, 2022"),
    rules: [
      { id: "jta-small", kind: "discretion", from: 0, above: false, text: "Up to $35,000, or $10,000 with federal money, is a micro-purchase.", quote: "$10,000 or less for Federal funded or $35,000 or less for Non-Federal funded purchases.", source: read("Jacksonville Transportation Authority Procurement Rule 002", "https://sustainability.jtafla.com/media/y1xptpos/procurement-rule-no-002-final-082322.pdf", "September 1, 2022") },
      { id: "jta-quotes", kind: "quotes", from: 35_000, above: true, quotes: 3, text: "Over $35,000 and up to $250,000, the authority gets three quotes. With federal money, this starts at $10,000.", quote: "purchases over $10,000 for Federal funded or $35,000 for Non- Federal funded and up to $250,000.", source: read("Jacksonville Transportation Authority Procurement Rule 002", "https://sustainability.jtafla.com/media/y1xptpos/procurement-rule-no-002-final-082322.pdf", "September 1, 2022") },
      { id: "jta-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, the authority takes sealed bids or proposals.", quote: "three (3) quote process in which the compensation or price to be paid by JTA is not reasonably expected to exceed $250,000.", source: read("Jacksonville Transportation Authority Procurement Rule 002", "https://sustainability.jtafla.com/media/y1xptpos/procurement-rule-no-002-final-082322.pdf", "September 1, 2022") },
      { id: "jta-director", kind: "approval", from: 10_000, above: false, who: "Department director or assistant vice president", text: "From $10,000 to under $100,000, the department's director or assistant vice president approves. Under $10,000, its manager does.", quote: "Procurements between $10,000 and under $100,000 require approval of the Assistant Vice President/Director of the User Department (or designee).", source: read("Jacksonville Transportation Authority Procurement Rule 002", "https://sustainability.jtafla.com/media/y1xptpos/procurement-rule-no-002-final-082322.pdf", "September 1, 2022") },
      { id: "jta-vp", kind: "approval", from: 100_000, above: false, who: "Department senior vice president or vice president", text: "From $100,000 to under $200,000, the department's senior vice president or vice president approves.", quote: "Procurements between $100,000 and under $200,000 require approval of the Senior Vice President/Vice President of the User Department (or designee).", source: read("Jacksonville Transportation Authority Procurement Rule 002", "https://sustainability.jtafla.com/media/y1xptpos/procurement-rule-no-002-final-082322.pdf", "September 1, 2022") },
      { id: "jta-ceo", kind: "approval", from: 200_000, above: false, who: "Chief executive officer", text: "The chief executive approves purchases from $200,000 to $325,000.", quote: "Procurements between $200,000 and up to $325,000 require approval of the CEO (or designee).", source: read("Jacksonville Transportation Authority Procurement Rule 002", "https://sustainability.jtafla.com/media/y1xptpos/procurement-rule-no-002-final-082322.pdf", "September 1, 2022") },
      { id: "jta-board", kind: "approval", from: 325_000, above: true, who: "Board", text: "The Board, or someone it names, approves purchases over $325,000.", quote: "Procurements over $325,000 require approval by the Board or as delegated by the Board.", source: read("Jacksonville Transportation Authority Procurement Rule 002", "https://sustainability.jtafla.com/media/y1xptpos/procurement-rule-no-002-final-082322.pdf", "September 1, 2022") },
      { id: "jta-coop", kind: "coop", from: null, above: false, text: "The authority can use co-op contracts bought in line with Florida law. The procurement director and the department's vice president approve.", quote: "Upon approval by the Director of Procurement and User Department Vice President", source: read("Jacksonville Transportation Authority Procurement Rule 002", "https://sustainability.jtafla.com/media/y1xptpos/procurement-rule-no-002-final-082322.pdf", "September 1, 2022") },
    ],
    missing: [],
    notes: [
      "Contracts paid only from the local gas tax can give a business in the five-county area a 5% price preference.",
      "The Board hears each month about sole source and emergency purchases, and other purchases over $100,000 it didn't approve.",
      "With federal money, the authority's list of things that need no competition doesn't apply.",
    ],
  },
  // Kansas City
  {
    agency: "Jackson County", aka: ["Jackson County, Missouri"], state: "MO", entity: "county", metro: "Kansas City", read_on: "2026-12-25", main: read("Jackson County Code, chapter 10, Purchasing", "https://jacksongov.org/files/sharedassets/public/v/1/our-county/county-code/10-purchasing-7-10-24.pdf", "July 10, 2024"),
    rules: [
      { id: "jcm-small", kind: "discretion", from: 0, above: false, text: "At $5,000 or less, the county needs no competitive bidding.", quote: "Competitive bidding shall not be required on any purchase in the amount of five thousand dollars ($5,000) or less", source: read("Jackson County Code, chapter 10, Purchasing", "https://jacksongov.org/files/sharedassets/public/v/1/our-county/county-code/10-purchasing-7-10-24.pdf", "July 10, 2024") },
      { id: "jcm-three", kind: "quotes", from: 5_000, above: true, quotes: 3, text: "Over $5,000 and up to $25,000, the county gets at least three competitive bids.", quote: "At least three (3) competitive bids shall be obtained.", source: read("Jackson County Code, chapter 10, Purchasing", "https://jacksongov.org/files/sharedassets/public/v/1/our-county/county-code/10-purchasing-7-10-24.pdf", "July 10, 2024") },
      { id: "jcm-formal", kind: "formal", from: 25_000, above: true, text: "Over $25,000, the county takes formal bids.", quote: "when the estimated cost exceeds twenty-five thousand dollars ($25,000)", source: read("Jackson County Code, chapter 10, Purchasing", "https://jacksongov.org/files/sharedassets/public/v/1/our-county/county-code/10-purchasing-7-10-24.pdf", "July 10, 2024") },
      { id: "jcm-legislature", kind: "approval", from: 25_000, above: true, who: "County Legislature", elected: true, route: "open", text: "The County Legislature votes on a contract over $25,000 that was formally bid.", quote: "the purchase may be authorized by the affirmative vote of a majority of the members of the County Legislature", source: read("Jackson County Code, chapter 10, Purchasing", "https://jacksongov.org/files/sharedassets/public/v/1/our-county/county-code/10-purchasing-7-10-24.pdf", "July 10, 2024") },
      { id: "jcm-coop", kind: "coop", from: null, above: false, text: "The county can use other governments' fixed-price contracts when they beat local prices. Over $25,000, the County Legislature approves.", quote: "more advantageous to the County than local market prices for like items.", source: read("Jackson County Code, chapter 10, Purchasing", "https://jacksongov.org/files/sharedassets/public/v/1/our-county/county-code/10-purchasing-7-10-24.pdf", "July 10, 2024") },
      { id: "jcm-legcoop", kind: "approval", from: 25_000, above: true, who: "County Legislature", elected: true, route: "coop", text: "The County Legislature approves a purchase over $25,000 made through another government's contract.", quote: "Before a purchase is made pursuant to this subsection which has a purchase price in excess of twenty-five thousand dollars ($25,000), the Director of Finance and Purchasing shall submit the purchase to the County Legislature for approval and the purchase shall only be effective upon legislative approval.", source: read("Jackson County Code, chapter 10, Purchasing", "https://jacksongov.org/files/sharedassets/public/v/1/our-county/county-code/10-purchasing-7-10-24.pdf", "July 10, 2024") },
    ],
    missing: [],
    notes: ["A supplier in the county must be on its tax rolls and owe it no taxes.", "The $5,000 line counts everything alike bought from one supplier within a year."],
  },
  // Las Vegas
  {
    agency: "Clark County", state: "NV", entity: "county", metro: "Las Vegas", read_on: "2026-12-25", main: read("Doing Business with Clark County", "https://www.clarkcountynv.gov/assets/documents/business/business_opportunities/r-doing-business-with-clark-county-presentation-1-22-25-3.pdf", "January 22, 2025"),
    rules: [
      { id: "clk-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "Goods worth $100,000 a year or less are bought on informal quotes. The county gives no number.", quote: "These are for all of the same purchases above, but the total cost falls below the dollar threshold necessary to compete formally.", source: read("Doing Business with Clark County", "https://www.clarkcountynv.gov/assets/documents/business/business_opportunities/r-doing-business-with-clark-county-presentation-1-22-25-3.pdf", "January 22, 2025") },
      { id: "clk-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000 a year, the county takes formal bids.", quote: "Goods valued at an annual usage greater than $100,000 are solicited using a formal bid process.", source: read("Doing Business with Clark County", "https://www.clarkcountynv.gov/assets/documents/business/business_opportunities/r-doing-business-with-clark-county-presentation-1-22-25-3.pdf", "January 22, 2025") },
    ],
    missing: ["The county's own rule, Fiscal Directive 6.", "The county commission's approval line, and whether the county can use co-ops."],
    notes: ["The Water Reclamation District, the airport and the University Medical Center buy for themselves."],
  },
  // Milwaukee
  {
    agency: "City of Milwaukee", state: "WI", entity: "municipality", metro: "Milwaukee", read_on: "2026-12-26", main: read("City of Milwaukee, Tips on Doing Business", "https://city.milwaukee.gov/Purchasing/PP/Tips", null),
    rules: [
      { id: "mke-card", kind: "paperwork", from: 0, above: false, text: "Staff can pay for purchases of up to $5,000 with a purchasing card, without the purchasing division.", quote: "Procurement Cards (up to $5,000) can be used by City personnel", source: read("City of Milwaukee, Tips on Doing Business", "https://city.milwaukee.gov/Purchasing/PP/Tips", null) },
      { id: "mke-quotes", kind: "quotes", from: 0, above: false, quotes: 3, text: "Under $10,000, the purchasing division gets at least three quotes for a purchase order.", quote: "Purchase Orders (under $10,000) can also be issued by the Purchasing Division after the department receives at least three quotations.", source: read("City of Milwaukee, Tips on Doing Business", "https://city.milwaukee.gov/Purchasing/PP/Tips", null) },
      { id: "mke-informal", kind: "quotes", from: 10_000, above: false, quotes: null, text: "From $10,000 to $50,000, Milwaukee takes informal sealed bids, which it doesn't advertise.", quote: "Informal Bids (between $10,000 and $50,000), which are unadvertised and sealed, are awarded by the City Purchasing Director", source: read("City of Milwaukee, Tips on Doing Business", "https://city.milwaukee.gov/Purchasing/PP/Tips", null) },
      { id: "mke-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, Milwaukee advertises for sealed bids.", quote: "Formal Bids (over $50,000) are advertised, sealed, and opened at a public bid opening.", source: read("City of Milwaukee, Tips on Doing Business", "https://city.milwaukee.gov/Purchasing/PP/Tips", null) },
    ],
    missing: ["The common council's approval line, and whether the city can use co-ops."],
    notes: [],
  },
  {
    agency: "Waukesha County", state: "WI", entity: "county", metro: "Milwaukee", read_on: "2026-12-26", main: read("Waukesha County Code, chapter 7, Purchasing Policy", "https://www.waukeshacounty.gov/media/bhyh5gc4/chapter-7-administration.pdf", null),
    rules: [
      { id: "wks-small", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $25,000, the purchasing department takes a written bid and makes the award.", quote: "written bid and award made by the purchasing department.", source: read("Waukesha County Code, chapter 7, Purchasing Policy", "https://www.waukeshacounty.gov/media/bhyh5gc4/chapter-7-administration.pdf", null) },
      { id: "wks-formal", kind: "formal", from: 25_000, above: false, text: "At $25,000 or more, the county publishes a notice for bids or proposals where that is practicable.", quote: "and over (amount in 1990 dollars may be adjusted by the purchasing director annually based on inflation factors) shall be designated class A purchases which shall require, whenever practicable and advantageous to the county, published notification to bid or pr", source: read("Waukesha County Code, chapter 7, Purchasing Policy", "https://www.waukeshacounty.gov/media/bhyh5gc4/chapter-7-administration.pdf", null) },
      { id: "wks-finance", kind: "approval", from: 50_000, above: false, who: "Finance committee", elected: true, text: "The county board's finance committee reviews professional service contracts of $50,000 or more.", quote: "All professional services contracts for county commitment of fifty thousand dollars ($50,000) or greater prior to commitment shall be referred to the finance committee to make a finding", source: read("Waukesha County Code, chapter 7, Purchasing Policy", "https://www.waukeshacounty.gov/media/bhyh5gc4/chapter-7-administration.pdf", null) },
      { id: "wks-coop", kind: "coop", from: null, above: false, text: "The county can take part in, sponsor or run a co-op agreement.", quote: "Waukesha County may participate in, sponsor, conduct, or administer a cooperative purchasing agreement", source: read("Waukesha County Code, chapter 7, Purchasing Policy", "https://www.waukeshacounty.gov/media/bhyh5gc4/chapter-7-administration.pdf", null) },
    ],
    missing: ["The county board's approval line for other purchases."],
    notes: [
      "Public work up to $25,000 goes to a prequalified bidder, and the public works director asks for three bids when practical (§ 7-15).",
      "If the finance committee hasn't acted within 45 days, the county executive may (§ 7-87(c)(3)).",
      "The $25,000 is in 1990 dollars, and the purchasing director can raise it each year. Ask for the amount in use.", "The finance committee's review is for professional services only."],
  },
  {
    agency: "Milwaukee Public Schools", aka: ["Milwaukee School District"], state: "WI", entity: "school_district", metro: "Milwaukee", read_on: "2026-12-25", main: once("Milwaukee Public Schools Administrative Policy 3.09", "https://milwaukeepublic.ic-board.com//Reference_Library/ESB_Policies_and_Regulations/Policies/Administrative_Policy_03_09.pdf", "March 18, 2016"),
    rules: [
      { id: "mps-small", kind: "discretion", from: 0, above: false, text: "Under $5,000, goods and services need no competition.", quote: "For purchase of goods and services valued under $5,000, there are no competitive procurement requirements.", source: once("Milwaukee Public Schools Administrative Policy 3.09", "https://milwaukeepublic.ic-board.com//Reference_Library/ESB_Policies_and_Regulations/Policies/Administrative_Policy_03_09.pdf", "March 18, 2016") },
      { id: "mps-quotes", kind: "quotes", from: 5_000, above: false, quotes: 3, text: "From $5,000 to $50,000, the district gets at least three quotes.", quote: "provided that a minimum of three (3) competitive quotes are solicited.", source: once("Milwaukee Public Schools Administrative Policy 3.09", "https://milwaukeepublic.ic-board.com//Reference_Library/ESB_Policies_and_Regulations/Policies/Administrative_Policy_03_09.pdf", "March 18, 2016") },
      { id: "mps-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, the district takes sealed bids, or proposals for professional services.", quote: "a competitive sealed bid", source: once("Milwaukee Public Schools Administrative Policy 3.09", "https://milwaukeepublic.ic-board.com//Reference_Library/ESB_Policies_and_Regulations/Policies/Administrative_Policy_03_09.pdf", "March 18, 2016") },
      { id: "mps-board", kind: "approval", from: 50_000, above: false, who: "Board of School Directors", elected: true, text: "The Board approves single purchases of $50,000 or more, unless they fall under an agreement it already approved.", quote: "of $50,000 or over", source: once("Milwaukee Public Schools Administrative Policy 3.09", "https://milwaukeepublic.ic-board.com//Reference_Library/ESB_Policies_and_Regulations/Policies/Administrative_Policy_03_09.pdf", "March 18, 2016") },
      { id: "mps-coop", kind: "coop", from: null, above: false, text: "The district needs no bid of its own to buy through a contract set up by another government.", quote: "purchases made through existing contracts or bids", source: once("Milwaukee Public Schools Administrative Policy 3.09", "https://milwaukeepublic.ic-board.com//Reference_Library/ESB_Policies_and_Regulations/Policies/Administrative_Policy_03_09.pdf", "March 18, 2016") },
    ],
    missing: [],
    notes: ["The copy read is from March 2016. Ask whether its amounts have changed."],
  },
  // Nashville
  {
    agency: "Metropolitan Nashville Airport Authority", state: "TN", entity: "special_district", metro: "Nashville", read_on: "2026-12-26", main: read("Metropolitan Nashville Airport Authority Procurement Policy 35-001", "https://flynashville.com/wp-content/uploads/2020/02/MNAA-Procurement-Policy-2025-12-08.docx.pdf", "December 8, 2025"),
    rules: [
      { id: "mna-small", kind: "discretion", from: 0, above: false, text: "Up to $15,000, the authority needs no competition, but the choice must be justifiable.", quote: "Competition is not required, but the selection should be justifiable as the best overall solution", source: read("Metropolitan Nashville Airport Authority Procurement Policy 35-001", "https://flynashville.com/wp-content/uploads/2020/02/MNAA-Procurement-Policy-2025-12-08.docx.pdf", "December 8, 2025") },
      { id: "mna-three", kind: "quotes", from: 15_000, above: true, quotes: 3, text: "Over $15,000 and up to $100,000, the procurement department asks at least three businesses.", quote: "be solicited solely by the Department of Procurement from no less than three (3) businesses", source: read("Metropolitan Nashville Airport Authority Procurement Policy 35-001", "https://flynashville.com/wp-content/uploads/2020/02/MNAA-Procurement-Policy-2025-12-08.docx.pdf", "December 8, 2025") },
      { id: "mna-formal", kind: "formal", from: 100_000, above: false, text: "At $100,000 or more, the authority takes sealed bids or proposals.", quote: "competitive selection is required for the procurement of all Goods or Services that are $100,000.00 or more", source: read("Metropolitan Nashville Airport Authority Procurement Policy 35-001", "https://flynashville.com/wp-content/uploads/2020/02/MNAA-Procurement-Policy-2025-12-08.docx.pdf", "December 8, 2025") },
      { id: "mna-president", kind: "approval", from: 100_000, above: false, who: "President", text: "The president approves purchases over $100,000, up to a limit in the bylaws. Above that, the Board approves.", quote: "The President shall approve or deny procurements between $100,000 and the threshold established in the Bylaws.", source: read("Metropolitan Nashville Airport Authority Procurement Policy 35-001", "https://flynashville.com/wp-content/uploads/2020/02/MNAA-Procurement-Policy-2025-12-08.docx.pdf", "December 8, 2025") },
      { id: "mna-coop", kind: "coop", from: null, above: false, text: "The authority can use a co-op contract that was awarded through an open competition, once the procurement director approves the co-op agreement.", quote: "must have been solicited and awarded through an open and competitive sourcing process", source: read("Metropolitan Nashville Airport Authority Procurement Policy 35-001", "https://flynashville.com/wp-content/uploads/2020/02/MNAA-Procurement-Policy-2025-12-08.docx.pdf", "December 8, 2025") },
    ],
    missing: ["The amount above which the Board approves. It is in the authority's bylaws."],
    notes: [],
  },
  // New Orleans
  {
    agency: "Jefferson Parish", state: "LA", entity: "county", metro: "New Orleans", read_on: "2026-12-25", main: once("Jefferson Parish Vendor Manual", "https://www.jeffparish.gov/DocumentCenter/View/4379/Vendor-Manual---842026-Final", "August 4, 2026"),
    rules: [
      { id: "jfp-quotes", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $60,000, the parish gets price quotes from an adequate number of qualified sources.", quote: "must be obtained from an adequate number of qualified sources", source: once("Jefferson Parish Vendor Manual", "https://www.jeffparish.gov/DocumentCenter/View/4379/Vendor-Manual---842026-Final", "August 4, 2026") },
      { id: "jfp-formal", kind: "formal", from: 60_000, above: true, text: "Over $60,000, the parish takes sealed bids.", quote: "Sealed bids are used over $60,000.", source: once("Jefferson Parish Vendor Manual", "https://www.jeffparish.gov/DocumentCenter/View/4379/Vendor-Manual---842026-Final", "August 4, 2026") },
      { id: "jfp-council", kind: "approval", from: 60_000, above: true, who: "Parish Council", elected: true, text: "The Parish Council awards sealed bids by resolution.", quote: "are made via Council Resolution", source: once("Jefferson Parish Vendor Manual", "https://www.jeffparish.gov/DocumentCenter/View/4379/Vendor-Manual---842026-Final", "August 4, 2026") },
    ],
    missing: ["Whether the parish can use co-ops. The parish code hasn't been read."],
    notes: ["Requests for proposals are only for services or nonstandard items over $30,000."],
  },
  {
    agency: "Orleans Parish School Board", aka: ["NOLA Public Schools", "Orleans Parish School Board (NOLA Public Schools)", "New Orleans Public Schools"], state: "LA", entity: "school_district", metro: "New Orleans", read_on: "2026-12-26", main: read("Orleans Parish School Board Policy DJED, Bids and Quotations", "https://www.nolapublicschools.com/CAPS/Policies/DJED_-_Bids_and_Quotations_(Amended_12_17_20).htm", "December 17, 2020"),
    rules: [
      { id: "nps-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $30,000, materials and supplies need at least three documented quotes.", quote: "purchases of materials or supplies of at least $10,000, but not more than $30,000, shall be made by obtaining not less than three (3) documented quotations.", source: read("Orleans Parish School Board Policy DJED, Bids and Quotations", "https://www.nolapublicschools.com/CAPS/Policies/DJED_-_Bids_and_Quotations_(Amended_12_17_20).htm", "December 17, 2020") },
      { id: "nps-formal", kind: "formal", from: 30_000, above: true, text: "Over $30,000, materials and supplies are advertised and bid. Public works are bid over $250,000, and professional services of $50,000 or more need proposals.", quote: "All purchases of materials or supplies exceeding the sum of $30,000 shall be advertised and let by contract to the lowest responsible bidder who has bid according to the specifications as advertised.", source: read("Orleans Parish School Board Policy DJED, Bids and Quotations", "https://www.nolapublicschools.com/CAPS/Policies/DJED_-_Bids_and_Quotations_(Amended_12_17_20).htm", "December 17, 2020") },
      { id: "nps-coop", kind: "coop", from: null, above: false, text: "The district can use Louisiana state contracts, other Louisiana local governments' contracts, and school buying groups whose price beats the state contract.", quote: "The School Board may purchase materials, equipment, or supplies directly from or through a qualified group purchasing organization", source: read("Orleans Parish School Board Policy DJE, Purchasing", "https://nolapublicschools.com/CAPS/Policies/DJE_-_Purchasing_(Amended_11_17_22).htm", "November 17, 2022") },
      { id: "nps-federal", kind: "federal", from: 0, above: false, text: "With federal money, the district follows whichever is strictest: the federal, state or local steps.", quote: "All procurements using federal funds, in whole or in part, shall employ the most restrictive of the procurement procedures", source: read("Orleans Parish School Board Policy DJE, Purchasing", "https://nolapublicschools.com/CAPS/Policies/DJE_-_Purchasing_(Amended_11_17_22).htm", "November 17, 2022") },
    ],
    missing: ["What a purchase under $10,000 needs."],
    notes: ["Staff report bids to the School Board with a recommendation, unless the Board lets staff award."],
  },
  {
    agency: "Sewerage and Water Board of New Orleans", state: "LA", entity: "special_district", metro: "New Orleans", read_on: "2026-12-26", main: read("Sewerage and Water Board of New Orleans Procurement Procedures Manual", "https://council.nola.gov/getattachment/Committees/Public-Works-Sanitation-and-Environment-Committee/Procurement-Procedures-Manual.pdf/?lang=en-US", null),
    rules: [
      { id: "swb-small", kind: "discretion", from: 0, above: false, text: "Under $10,000 in total, one-time supplies or services need no competitive quotes.", quote: "Nonrecurring supplies or services, aggregate dollar amount that does not exceed $9,999.00", source: read("Sewerage and Water Board of New Orleans Procurement Procedures Manual", "https://council.nola.gov/getattachment/Committees/Public-Works-Sanitation-and-Environment-Committee/Procurement-Procedures-Manual.pdf/?lang=en-US", null) },
      { id: "swb-quotes", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000, the board gets at least three quotes: up to $30,000 for goods, $50,000 for nonprofessional services and $250,000 for construction.", quote: "solicit at least three (3) quotes.", source: read("Sewerage and Water Board of New Orleans Procurement Procedures Manual", "https://council.nola.gov/getattachment/Committees/Public-Works-Sanitation-and-Environment-Committee/Procurement-Procedures-Manual.pdf/?lang=en-US", null) },
      { id: "swb-formal", kind: "formal", from: 30_000, above: true, text: "Over $30,000, goods need sealed bids. The line is $50,000 for nonprofessional services and $250,000 for construction.", quote: "Goods and Materials o aggregate dollar amount valued over $30,000  Non-professional services o Aggregate dollar amount valued over $50,000", source: read("Sewerage and Water Board of New Orleans Procurement Procedures Manual", "https://council.nola.gov/getattachment/Committees/Public-Works-Sanitation-and-Environment-Committee/Procurement-Procedures-Manual.pdf/?lang=en-US", null) },
      { id: "swb-board", kind: "approval", from: 1_000_000, above: true, who: "Board of Directors", text: "The Board votes on awards over $1 million.", quote: "the SWBNO Board will vote on whether to approve the award via ratification of the Superintendent’s Report.", source: read("Sewerage and Water Board of New Orleans Procurement Procedures Manual", "https://council.nola.gov/getattachment/Committees/Public-Works-Sanitation-and-Environment-Committee/Procurement-Procedures-Manual.pdf/?lang=en-US", null) },
      { id: "swb-coop", kind: "coop", from: null, above: false, text: "The board can buy jointly with other governments, or use another Louisiana public entity's contract when the vendor agrees.", quote: "Purchasing done jointly with other political subdivisions or purchase made under a contract entered by another Louisiana public entity of the vendor consents.", source: read("Sewerage and Water Board of New Orleans Procurement Procedures Manual", "https://council.nola.gov/getattachment/Committees/Public-Works-Sanitation-and-Environment-Committee/Procurement-Procedures-Manual.pdf/?lang=en-US", null) },
    ],
    missing: ["The manual's chapter on joint buying."],
    notes: ["The copy on the City Council's site has no dates, so it may be a draft."],
  },
  // Oklahoma City
  {
    agency: "Oklahoma City Public Schools", state: "OK", entity: "school_district", metro: "Oklahoma City", read_on: "2026-12-25", main: once("Oklahoma City Public Schools Purchasing page", "https://www.okcps.org/Page/320", null),
    rules: [
      { id: "ocs-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, the purchasing office runs a formal request or bid. The line for construction is $50,000.", quote: "for construction in excess of $50,000 and for purchases in excess of $250,000.", source: once("Oklahoma City Public Schools Purchasing page", "https://www.okcps.org/Page/320", null) },
    ],
    missing: ["Quote steps, the board's approval line and co-ops. They are in Regulation C-11-R1, which wasn't found."],
    notes: [],
  },
  // Orlando
  {
    agency: "Orange County", aka: ["Orange County FL", "Orange County Board of County Commissioners"], state: "FL", entity: "county", metro: "Orlando", read_on: "2026-12-26", main: read("Orange County Procurement Procedures Manual", "https://www.orangecountyfl.net/Portals/0/resource%20library/vendor%20services/Procedures%20Manual%20-%20REV%2012.26%20FINAL.pdf", "December 1, 2026"),
    rules: [
      { id: "ocf-small", kind: "discretion", from: 0, above: false, text: "Up to $10,000, the county buys on the open market with or without competition.", quote: "Purchases up to $10,000 procured on the open market with or without competition.", source: read("Orange County Procurement Procedures Manual", "https://www.orangecountyfl.net/Portals/0/resource%20library/vendor%20services/Procedures%20Manual%20-%20REV%2012.26%20FINAL.pdf", "December 1, 2026") },
      { id: "ocf-quotes", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000 and up to $190,000, the county gets at least three written quotes.", quote: "procured via soliciting a minimum of three (3) written quotes from selected vendors.", source: read("Orange County Procurement Procedures Manual", "https://www.orangecountyfl.net/Portals/0/resource%20library/vendor%20services/Procedures%20Manual%20-%20REV%2012.26%20FINAL.pdf", "December 1, 2026") },
      { id: "ocf-formal", kind: "formal", from: 190_000, above: true, text: "Over $190,000, the procurement division takes formal bids or proposals. With federal money, the line is $250,000.", quote: "All requirements exceeding $190,000 are acquired through this process", source: read("Orange County Procurement Procedures Manual", "https://www.orangecountyfl.net/Portals/0/resource%20library/vendor%20services/Procedures%20Manual%20-%20REV%2012.26%20FINAL.pdf", "December 1, 2026") },
      { id: "ocf-board", kind: "approval", from: 500_000, above: true, who: "Board of County Commissioners", elected: true, text: "Over $500,000, the Board of County Commissioners approves. That covers bids, emergencies, sole sources and exemptions.", quote: "Applicable to solicitations, emergencies, sole sources and exemptions over $500,000.", source: read("Orange County Procurement Procedures Manual", "https://www.orangecountyfl.net/Portals/0/resource%20library/vendor%20services/Procedures%20Manual%20-%20REV%2012.26%20FINAL.pdf", "December 1, 2026") },
      { id: "ocf-coop", kind: "coop", from: null, above: false, text: "The county can use contracts that other governments and co-ops awarded by competition. The procurement division approves each contract first.", quote: "Approval shall be at the contract level and not at the cooperative entity or agency level.", source: read("Orange County Procurement Procedures Manual", "https://www.orangecountyfl.net/Portals/0/resource%20library/vendor%20services/Procedures%20Manual%20-%20REV%2012.26%20FINAL.pdf", "December 1, 2026") },
    ],
    missing: [],
    notes: ["The county raised its bid line from $150,000 to $190,000 in September 2025, for inflation. A 2022 manual had quotes only up to $100,000.", "Buying on another government's contract isn't allowed with federal grant money."],
  },
  {
    agency: "Osceola County", state: "FL", entity: "county", metro: "Orlando", read_on: "2026-12-26", main: read("Osceola County Procurement Authority Thresholds", "https://osceola.org/files/assets/county/v/1/doing-business/bids-amp-solicitations/documents/092623_procurement-authority-thresholds-and-guidelines-signed-09-26-2023.pdf", "September 26, 2023"),
    rules: [
      { id: "osc-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $10,000, one quote is enough. It can be spoken up to $1,000.", quote: "one verbal quote", source: read("Osceola County Procurement Authority Thresholds", "https://osceola.org/files/assets/county/v/1/doing-business/bids-amp-solicitations/documents/092623_procurement-authority-thresholds-and-guidelines-signed-09-26-2023.pdf", "September 26, 2023") },
      { id: "osc-quotes", kind: "quotes", from: 10_000, above: true, quotes: null, text: "Over $10,000 and up to $100,000, the county advertises a request for quotes for at least two weeks.", quote: "with an advertised period of at least 2 weeks.", source: read("Osceola County Procurement Authority Thresholds", "https://osceola.org/files/assets/county/v/1/doing-business/bids-amp-solicitations/documents/092623_procurement-authority-thresholds-and-guidelines-signed-09-26-2023.pdf", "September 26, 2023") },
      { id: "osc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, the county takes sealed bids or proposals.", quote: "submittal of sealed bids/proposals", source: read("Osceola County Procurement Authority Thresholds", "https://osceola.org/files/assets/county/v/1/doing-business/bids-amp-solicitations/documents/092623_procurement-authority-thresholds-and-guidelines-signed-09-26-2023.pdf", "September 26, 2023") },
      { id: "osc-manager", kind: "approval", from: 75_000, above: true, who: "County manager", text: "The county manager approves purchases up to $150,000. Other staff approve up to $75,000.", quote: "The County Manager has authority for all thresholds less than $150,000.", source: read("Osceola County Procurement Authority Thresholds", "https://osceola.org/files/assets/county/v/1/doing-business/bids-amp-solicitations/documents/092623_procurement-authority-thresholds-and-guidelines-signed-09-26-2023.pdf", "September 26, 2023") },
      { id: "osc-board", kind: "approval", from: 150_000, above: true, who: "Board of County Commissioners", elected: true, text: "The Board of County Commissioners approves purchases over $150,000.", quote: "Must be approved by BOCC.", source: read("Osceola County Procurement Authority Thresholds", "https://osceola.org/files/assets/county/v/1/doing-business/bids-amp-solicitations/documents/092623_procurement-authority-thresholds-and-guidelines-signed-09-26-2023.pdf", "September 26, 2023") },
      { id: "osc-coop", kind: "coop", from: null, above: false, text: "The county can join a co-op, or use another government's contract that was competitively bid and is still active.", quote: "the pricing and terms of a competitively solicited active Contract of another governmental entity", source: read("Osceola County Administrative Code, chapter 3, Procurement Code", "https://osceola.org/files/assets/county/v/1/government/policies/admin-code/2024-06-12_chapter-3-procurement-code.pdf", null) },
    ],
    missing: [],
    notes: [],
  },
  {
    agency: "Central Florida Regional Transportation Authority", aka: ["LYNX (Central Florida Regional Transportation Authority)", "Central Florida Regional Transportation Authority - DBA Lynx", "LYNX"], state: "FL", entity: "special_district", metro: "Orlando", read_on: "2026-12-26", main: read("LYNX Administrative Rule 4, Procurement and Contract Administration", "https://www.golynx.com/core/fileparse.php/150273/urlt/AdminRule4_ProcurementContractAministration.pdf", "May 22, 2014"),
    rules: [
      { id: "lnx-small", kind: "discretion", from: 0, above: false, text: "At $3,000 or less, LYNX needs no formal competition. The price must be fair, and purchases are spread among vendors.", quote: "$3,000.00 or less Does not require formal competitive process but does require that purchases generally be distributed among vendors and that the price be fair and reasonable in the opinion of the Authority.", source: read("LYNX Administrative Rule 4, Procurement and Contract Administration", "https://www.golynx.com/core/fileparse.php/150273/urlt/AdminRule4_ProcurementContractAministration.pdf", "May 22, 2014") },
      { id: "lnx-two", kind: "quotes", from: 3_000, above: true, quotes: 2, text: "Over $3,000 and up to $50,000, LYNX generally gets two or more quotes, by phone or email.", quote: "Generally a Request for Quotation which would require two or more quotes", source: read("LYNX Administrative Rule 4, Procurement and Contract Administration", "https://www.golynx.com/core/fileparse.php/150273/urlt/AdminRule4_ProcurementContractAministration.pdf", "May 22, 2014") },
      { id: "lnx-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, LYNX takes sealed bids or proposals.", quote: "equal to or in excess of $50,000.00 shall be competitively bid and awarded based on the submission of sealed Bids or Proposals", source: read("LYNX Administrative Rule 4, Procurement and Contract Administration", "https://www.golynx.com/core/fileparse.php/150273/urlt/AdminRule4_ProcurementContractAministration.pdf", "May 22, 2014") },
      { id: "lnx-ceo", kind: "approval", from: 0, above: false, who: "Chief executive officer", text: "The chief executive approves contracts of $150,000 or less.", quote: "the CEO shall have the authority to approve and execute all Minor Contracts.", source: read("LYNX Administrative Rule 4, Procurement and Contract Administration", "https://www.golynx.com/core/fileparse.php/150273/urlt/AdminRule4_ProcurementContractAministration.pdf", "May 22, 2014") },
      { id: "lnx-board", kind: "approval", from: 150_000, above: true, who: "Governing Board", text: "The Governing Board approves contracts over $150,000.", quote: "every Contract is a Major Contract requiring approval by the Governing Board, unless otherwise provided in these Administrative Rules.", source: read("LYNX Administrative Rule 4, Procurement and Contract Administration", "https://www.golynx.com/core/fileparse.php/150273/urlt/AdminRule4_ProcurementContractAministration.pdf", "May 22, 2014") },
      { id: "lnx-coop", kind: "coop", from: null, above: false, text: "Buying through another government's competitive contract needs no bid, but still needs approval.", quote: "Purchases of goods and/or services through joint utilization of existing governmental competitive contracts", source: read("LYNX Administrative Rule 4, Procurement and Contract Administration", "https://www.golynx.com/core/fileparse.php/150273/urlt/AdminRule4_ProcurementContractAministration.pdf", "May 22, 2014") },
    ],
    missing: [],
    notes: ["This copy is from 2014. A second copy on the same site hasn't been read and may be newer."],
  },
  // Portland
  {
    agency: "Washington County", state: "OR", entity: "county", metro: "Portland", read_on: "2026-12-25", main: once("Washington County Rules of Procurement", "https://washingtoncountyor.gov/procurement/documents/2024-rules-procurement-approved-january-2024/download", "January 23, 2024"),
    rules: [
      { id: "wco-small", kind: "discretion", from: 0, above: false, text: "Up to $25,000, the county can award in any practical way, with quotes when feasible.", quote: "may be awarded in any manner deemed practical or convenient by the County.", source: once("Washington County Rules of Procurement", "https://washingtoncountyor.gov/procurement/documents/2024-rules-procurement-approved-january-2024/download", "January 23, 2024") },
      { id: "wco-three", kind: "quotes", from: 25_000, above: true, quotes: 3, text: "Over $25,000 and up to $250,000, the county gets at least three informal written quotes or proposals.", quote: "seek at least three (3) informally solicited, written competitive price quotes or proposals.", source: once("Washington County Rules of Procurement", "https://washingtoncountyor.gov/procurement/documents/2024-rules-procurement-approved-january-2024/download", "January 23, 2024") },
      { id: "wco-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, the county follows its full competitive rules.", quote: "all purchases of goods or services exceeding $250,000 shall be awarded pursuant to the competitive requirements of these Rules.", source: once("Washington County Rules of Procurement", "https://washingtoncountyor.gov/procurement/documents/2024-rules-procurement-approved-january-2024/download", "January 23, 2024") },
      { id: "wco-board", kind: "approval", from: 300_000, above: true, who: "Board of County Commissioners", elected: true, text: "The Board of County Commissioners awards contracts over $300,000.", quote: "any expense contract more than $300,000 must be awarded by the Board.", source: once("Washington County Rules of Procurement", "https://washingtoncountyor.gov/procurement/documents/2024-rules-procurement-approved-january-2024/download", "January 23, 2024") },
    ],
    missing: ["The county's co-op rule, 30-175."],
    notes: [],
  },
  {
    agency: "Portland Public Schools", aka: ["Portland School District 1J", "Portland School District"], state: "OR", entity: "school_district", metro: "Portland", read_on: "2026-12-25", main: once("Portland Public Schools Public Contracting Rules", "https://www.pps.net/cms/lib/OR01913224/Centricity/Domain/73/2024%20Portland%20Public%20Schools%20Public%20Contracting%20Rules.pdf", "January 1, 2024"),
    rules: [
      { id: "pps-superintendent", kind: "approval", from: 0, above: false, who: "Superintendent", text: "The superintendent can approve contracts of $150,000 or less.", quote: "The total amount payable by the District under the individual District Contract does not exceed $150,000", source: once("Portland Public Schools Public Contracting Rules", "https://www.pps.net/cms/lib/OR01913224/Centricity/Domain/73/2024%20Portland%20Public%20Schools%20Public%20Contracting%20Rules.pdf", "January 1, 2024") },
      { id: "pps-board", kind: "approval", from: 150_000, above: true, who: "School Board", elected: true, text: "The School Board approves contracts over $150,000.", quote: "The School Board approves all district contracts, except that the Superintendent may approve contracts of $150,000 or less.", source: once("Portland Public Schools Public Contracting Rules", "https://www.pps.net/cms/lib/OR01913224/Centricity/Domain/73/2024%20Portland%20Public%20Schools%20Public%20Contracting%20Rules.pdf", "January 1, 2024") },
      { id: "pps-coop", kind: "coop", from: null, above: false, text: "The district can use co-ops. Some co-op purchases over $250,000 need a public notice.", quote: "Public notice is needed for permissive cooperative purchases over $250,000 (PPS 46-0440).", source: once("Portland Public Schools Public Contracting Rules", "https://www.pps.net/cms/lib/OR01913224/Centricity/Domain/73/2024%20Portland%20Public%20Schools%20Public%20Contracting%20Rules.pdf", "January 1, 2024") },
    ],
    missing: ["Quote and bid amounts for goods and services, in rules 47-0265 and 47-0270."],
    notes: [],
  },
  {
    agency: "Tri-County Metropolitan Transportation District of Oregon", aka: ["TriMet", "Tri-Met", "Tri-County Metropolitan Transportation District"], state: "OR", entity: "special_district", metro: "Portland", read_on: "2026-12-26", main: once("TriMet Procurement and Contracts page", "https://ko.trimet.org/procurement/index.htm", null),
    rules: [
      { id: "tri-small", kind: "discretion", from: 0, above: false, text: "Goods and services of up to $25,000 are a small procurement. The page doesn't say whether quotes are needed.", quote: "Small procurement is used to purchase goods and services that do not exceed $25,000.", source: once("TriMet Procurement and Contracts page", "https://ko.trimet.org/procurement/index.htm", null) },
      { id: "tri-mid", kind: "quotes", from: 25_000, above: true, quotes: null, text: "Over $25,000 and up to $250,000, TriMet uses an intermediate procurement.", quote: "contracts over $25,000 that do not to exceed $250,000", source: once("TriMet Procurement and Contracts page", "https://ko.trimet.org/procurement/index.htm", null) },
      { id: "tri-formal", kind: "formal", from: 250_000, above: true, text: "Over $250,000, TriMet uses a formal procurement. The line for public improvements is $100,000.", quote: "over $250,000", source: once("TriMet Procurement and Contracts page", "https://ko.trimet.org/procurement/index.htm", null) },
      { id: "tri-federal", kind: "federal", from: 0, above: false, text: "With federal money, TriMet follows the federal rules ahead of its own.", quote: "TriMet shall comply with applicable federal statutes and regulations for contracts funded with federal funds", source: read("TriMet Contract Review Board Rules", "https://www.tri-met.org/meetings/board/pdfs/2025-04-23/Exhibit%20A%20to%20Resolution%2025-04-23.pdf", "April 23, 2025") },
    ],
    missing: ["Who approves by amount, and whether TriMet can use co-ops. Its board rules don't say, and its contracting rules haven't been read."],
    notes: [],
  },
  // Providence
  {
    agency: "City of Fall River", state: "MA", entity: "municipality", metro: "Providence", read_on: "2026-12-25", main: read("City of Fall River Purchasing Policies and Procedures page", "https://fallriverma.gov/departments/city_administration/purchasing/resources/policies_and_procedures.php", null),
    rules: [
      { id: "flr-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, Fall River uses sound business practices and needs no quotes.", quote: "must use Sound business practices", source: read("City of Fall River Purchasing Policies and Procedures page", "https://fallriverma.gov/departments/city_administration/purchasing/resources/policies_and_procedures.php", null) },
      { id: "flr-three", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, Fall River asks at least three people for written quotes.", quote: "no fewer than 3 persons", source: read("City of Fall River Purchasing Policies and Procedures page", "https://fallriverma.gov/departments/city_administration/purchasing/resources/policies_and_procedures.php", null) },
      { id: "flr-formal", kind: "formal", from: 50_000, above: false, text: "At $50,000 or more, Fall River takes sealed bids or proposals.", quote: "Purchases $50,000 or more require a sealed bid or sealed proposal process", source: read("City of Fall River Purchasing Policies and Procedures page", "https://fallriverma.gov/departments/city_administration/purchasing/resources/policies_and_procedures.php", null) },
      { id: "flr-coop", kind: "coop", from: null, above: false, text: "The city can use Massachusetts statewide contracts.", quote: "Purchases made from an OSD statewide contract will be processed using a purchase order.", source: read("City of Fall River Purchasing Policies and Procedures page", "https://fallriverma.gov/departments/city_administration/purchasing/resources/policies_and_procedures.php", null) },
    ],
    missing: ["Who approves by amount."],
    notes: [],
  },
  // Raleigh
  {
    agency: "City of Raleigh", state: "NC", entity: "municipality", metro: "Raleigh", read_on: "2026-12-25", main: once("City of Raleigh Procurement Levels page", "https://raleighnc.gov/doing-business/services/procurement/procurement-levels", "November 23, 2026"),
    rules: [
      { id: "ral-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $30,000, goods and services need at least one written quote.", quote: "Small Dollar Procurement", source: once("City of Raleigh Procurement Levels page", "https://raleighnc.gov/doing-business/services/procurement/procurement-levels", "November 23, 2026") },
      { id: "ral-three", kind: "quotes", from: 30_000, above: false, quotes: 3, text: "From $30,000 to $90,000, services need at least three quotes, and goods go out as an informal bid on the state's vendor site.", quote: "Department solicits at least three quotes via an informal Request for Quotes (minimum one written quote).", source: once("City of Raleigh Procurement Levels page", "https://raleighnc.gov/doing-business/services/procurement/procurement-levels", "November 23, 2026") },
      { id: "ral-formal", kind: "formal", from: 90_000, above: false, text: "At $90,000 or more, goods and general services need a formal process. The line for construction is $500,000.", quote: "$90,000 and above", source: once("City of Raleigh Procurement Levels page", "https://raleighnc.gov/doing-business/services/procurement/procurement-levels", "November 23, 2026") },
    ],
    missing: ["Who approves by amount, and whether the city can use co-ops."],
    notes: [],
  },
  // Riverside-San Bernardino
  {
    agency: "City of Riverside", state: "CA", entity: "municipality", metro: "Riverside-San Bernardino", read_on: "2026-12-26", main: read("City of Riverside Resolution 24101, Purchasing Resolution", "https://www.RiversideCa.gov/finance/investor/pdf/otherreports/Purchasing%20Resolution%2024101%20Searchable%20(1).pdf", "March 19, 2024"),
    rules: [
      { id: "rvs-small", kind: "discretion", from: 0, above: false, text: "Under $10,000, Riverside needs no competition.", quote: "When the Procurement involved is less than $10,000.00", source: read("City of Riverside Resolution 24101, Purchasing Resolution", "https://www.RiversideCa.gov/finance/investor/pdf/otherreports/Purchasing%20Resolution%2024101%20Searchable%20(1).pdf", "March 19, 2024") },
      { id: "rvs-three", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, Riverside takes informal bids from at least three vendors if possible.", quote: "shall obtain Informal Bids from at least three different Persons, if possible.", source: read("City of Riverside Resolution 24101, Purchasing Resolution", "https://www.RiversideCa.gov/finance/investor/pdf/otherreports/Purchasing%20Resolution%2024101%20Searchable%20(1).pdf", "March 19, 2024") },
      { id: "rvs-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, goods and services need formal procurement.", quote: "is estimated to be more than Fifty Thousand Dollars ($50,000.00).", source: read("City of Riverside Resolution 24101, Purchasing Resolution", "https://www.RiversideCa.gov/finance/investor/pdf/otherreports/Purchasing%20Resolution%2024101%20Searchable%20(1).pdf", "March 19, 2024") },
      { id: "rvs-manager", kind: "approval", from: 0, above: false, who: "City manager", text: "The city manager approves goods and services of $100,000 or less.", quote: "Contracts and purchase orders for Goods, Services, and Professional Services, of $100,000 or less.", source: read("City of Riverside Resolution 24101, Purchasing Resolution", "https://www.RiversideCa.gov/finance/investor/pdf/otherreports/Purchasing%20Resolution%2024101%20Searchable%20(1).pdf", "March 19, 2024") },
      { id: "rvs-council", kind: "approval", from: 100_000, above: true, who: "City council", elected: true, text: "The city council, or a city board, approves goods and services over $100,000.", quote: "The City Manager is authorized to approve, execute, and bind the City to: (a) Contracts and purchase orders for Goods, Services, and Professional Services, of $100,000 or less", source: read("City of Riverside Resolution 24101, Purchasing Resolution", "https://www.RiversideCa.gov/finance/investor/pdf/otherreports/Purchasing%20Resolution%2024101%20Searchable%20(1).pdf", "March 19, 2024") },
      { id: "rvs-coop", kind: "coop", from: null, above: false, text: "A co-op purchase needs no competition of the city's own.", quote: "When Cooperative Purchasing is available and undertaken", source: read("City of Riverside Resolution 24101, Purchasing Resolution", "https://www.RiversideCa.gov/finance/investor/pdf/otherreports/Purchasing%20Resolution%2024101%20Searchable%20(1).pdf", "March 19, 2024") },
    ],
    missing: [],
    notes: [],
  },
  {
    agency: "Riverside County", state: "CA", entity: "county", metro: "Riverside-San Bernardino", read_on: "2026-12-25", main: once("Riverside County Ordinance 459", "https://rivcocob.org/sites/g/files/aldnop311/files/migrated/wp-content-uploads-2019-02-459.6.pdf", "February 5, 2019"),
    rules: [
      { id: "rvc-small", kind: "discretion", from: 0, above: false, text: "Up to $50,000, the purchasing agent can buy without notice or competitive bids.", quote: "without notice, advertisement or securing competitive bids up to an amount of $50,000.", source: once("Riverside County Ordinance 459", "https://rivcocob.org/sites/g/files/aldnop311/files/migrated/wp-content-uploads-2019-02-459.6.pdf", "February 5, 2019") },
      { id: "rvc-board", kind: "approval", from: 50_000, above: true, who: "Board of Supervisors", elected: true, route: "open", text: "The Board of Supervisors approves a purchase over $50,000 made without competitive bids.", quote: "Board of Supervisors approval is required for purchase of any item or service costing more than $50,000", source: once("Riverside County Ordinance 459", "https://rivcocob.org/sites/g/files/aldnop311/files/migrated/wp-content-uploads-2019-02-459.6.pdf", "February 5, 2019") },
      { id: "rvc-coop", kind: "coop", from: null, above: false, text: "The purchasing agent can use co-op agreements, including state contracts, to get lower prices.", quote: "Utilize cooperative purchasing arrangements", source: once("Riverside County Ordinance 459", "https://rivcocob.org/sites/g/files/aldnop311/files/migrated/wp-content-uploads-2019-02-459.6.pdf", "February 5, 2019") },
    ],
    missing: ["The amount above which formal bids are required, and any quote steps. They may be in the county's purchasing manual, which wasn't found."],
    notes: ["The Board also approves a purchase over $5,000 from anyone but the lowest qualified bidder."],
  },
  {
    agency: "San Bernardino County", state: "CA", entity: "county", metro: "Riverside-San Bernardino", read_on: "2026-12-26", main: read("San Bernardino County Policy 11-04, Procurement", "https://wp.sbcounty.gov/purchasing/wp-content/uploads/sites/3/2017/04/11-04-Remediated_01142026.pdf", "June 28, 2022"),
    rules: [
      { id: "sbc-small", kind: "discretion", from: 0, above: false, text: "Under $1,000, the county needs no competition.", quote: "Purchases under $1,000 do not require a competitive process.", source: read("San Bernardino County Policy 11-04, Procurement", "https://wp.sbcounty.gov/purchasing/wp-content/uploads/sites/3/2017/04/11-04-Remediated_01142026.pdf", "June 28, 2022") },
      { id: "sbc-compete", kind: "quotes", from: 1_000, above: false, quotes: null, text: "From $1,000, the county uses a competitive process. At $5,000 or more, the department gives the purchasing agent proof of it.", quote: "must be provided to the Purchasing Agent for all purchases of $5,000 or more.", source: read("San Bernardino County Policy 11-04, Procurement", "https://wp.sbcounty.gov/purchasing/wp-content/uploads/sites/3/2017/04/11-04-Remediated_01142026.pdf", "June 28, 2022") },
      { id: "sbc-rfp", kind: "formal", from: 100_000, above: true, text: "Services over $100,000 a year need a request for proposals. The policy names no such amount for goods.", quote: "in excess of $100,000 annually must submit a Request for Proposal (RFP) for approval by the County Executive Officer (CEO) or designee prior to release.", source: read("San Bernardino County Policy 11-04, Procurement", "https://wp.sbcounty.gov/purchasing/wp-content/uploads/sites/3/2017/04/11-04-Remediated_01142026.pdf", "June 28, 2022") },
      { id: "sbc-board", kind: "approval", from: 200_000, above: true, who: "Board of Supervisors", elected: true, text: "The Board of Supervisors approves services over $200,000 a year. The purchasing agent can approve goods of any amount bought through a competition.", quote: "(currently set at $200,000) may be approved by the Purchasing Agent. Any contract that exceeds this amount during a single annual period must be approved by the Board.", source: read("San Bernardino County Policy 11-04, Procurement", "https://wp.sbcounty.gov/purchasing/wp-content/uploads/sites/3/2017/04/11-04-Remediated_01142026.pdf", "June 28, 2022") },
    ],
    missing: ["How many quotes a competition takes, and whether the county can use co-ops."],
    notes: [],
  },
  {
    agency: "Omnitrans", state: "CA", entity: "special_district", metro: "Riverside-San Bernardino", read_on: "2026-12-26", main: read("Omnitrans Policy 2000, Purchasing Thresholds", "https://intranet.omnitrans.org/sites/default/files/policies-procedures/2000%20Purchasing%20Thresholds.pdf", "October 7, 2020"),
    rules: [
      { id: "omn-small", kind: "discretion", from: 0, above: false, text: "At $5,000 or less, a purchase needs only a fair and reasonable price.", quote: "Micro-procurements may be used for goods/services costing up to a $5,000 award amount.", source: read("Omnitrans Policy 2000, Purchasing Thresholds", "https://intranet.omnitrans.org/sites/default/files/policies-procedures/2000%20Purchasing%20Thresholds.pdf", "October 7, 2020") },
      { id: "omn-quotes", kind: "quotes", from: 5_000, above: true, quotes: null, text: "Over $5,000 and up to $150,000, Omnitrans gets price quotes. The policy gives no number.", quote: "Price or rate quotations obtained for small procurements shall be documented and filed", source: read("Omnitrans Policy 2000, Purchasing Thresholds", "https://intranet.omnitrans.org/sites/default/files/policies-procedures/2000%20Purchasing%20Thresholds.pdf", "October 7, 2020") },
      { id: "omn-formal", kind: "formal", from: 150_000, above: true, text: "Over $150,000, Omnitrans uses a formal competitive process.", quote: "Procurements for goods/services exceeding $150,000 per award require the use of a Formal Procurement process", source: read("Omnitrans Policy 2000, Purchasing Thresholds", "https://intranet.omnitrans.org/sites/default/files/policies-procedures/2000%20Purchasing%20Thresholds.pdf", "October 7, 2020") },
      { id: "omn-board", kind: "approval", from: 150_000, above: true, who: "Board of Directors", text: "The Board of Directors approves purchases over $150,000.", quote: "Formal – procurements for goods and services in excess of $150,000. These procurements are approved by the Omnitrans Board of Directors (BOD).", source: read("Omnitrans Policy 2000, Purchasing Thresholds", "https://intranet.omnitrans.org/sites/default/files/policies-procedures/2000%20Purchasing%20Thresholds.pdf", "October 7, 2020") },
    ],
    missing: ["Whether Omnitrans can use co-ops."],
    notes: [],
  },
  // Sacramento
  {
    agency: "City of Sacramento", state: "CA", entity: "municipality", metro: "Sacramento", read_on: "2026-12-26", main: read("City of Sacramento Procurement of Goods Policy", "https://www.cityofsacramento.gov/content/dam/portal/city-government/policies-procedures/ProcurementOfGoodsPolicy.pdf", "September 1, 2026"),
    rules: [
      { id: "sac-small", kind: "discretion", from: 0, above: false, text: "Up to $15,000, nothing Sacramento buys needs a set number of quotes. The policies for goods, services and building work all say so.", quote: "No minimum number of price quotations is required.", source: read("City of Sacramento Procurement of Goods Policy", "https://www.cityofsacramento.gov/content/dam/portal/city-government/policies-procedures/ProcurementOfGoodsPolicy.pdf", "September 1, 2026") },
      { id: "sac-three", kind: "quotes", from: 15_000, above: true, quotes: 3, text: "Over $15,000 and up to $100,000, Sacramento asks at least three suppliers for quotes. At least one is local, unless none can do it.", quote: "The Buyer shall be responsible for soliciting bids from at least three prospective contractors, unless the Buyer documents that the goods are not reasonably available from at least three contractors.", source: read("City of Sacramento Procurement of Goods Policy", "https://www.cityofsacramento.gov/content/dam/portal/city-government/policies-procedures/ProcurementOfGoodsPolicy.pdf", "September 1, 2026") },
      { id: "sac-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, goods, services and building work are advertised for bids or proposals.", quote: "IFBs or RFBs are required for the procurement of goods costing more than $100,000", source: read("City of Sacramento Procurement of Goods Policy", "https://www.cityofsacramento.gov/content/dam/portal/city-government/policies-procedures/ProcurementOfGoodsPolicy.pdf", "September 1, 2026") },
      { id: "sac-council", kind: "approval", from: 250_000, above: false, who: "City council", elected: true, text: "The city council awards contracts of $250,000 or more.", quote: "Contracts of $250,000 or more must be awarded by the City Council.", source: read("City of Sacramento Procurement of Goods Policy", "https://www.cityofsacramento.gov/content/dam/portal/city-government/policies-procedures/ProcurementOfGoodsPolicy.pdf", "September 1, 2026") },
      { id: "sac-coop", kind: "coop", from: null, above: false, text: "The city can use a co-op agreement that was competitively bid. The procurement manager reviews it first.", quote: "may obtain goods through competitively procured cooperative purchasing agreements", source: read("City of Sacramento Procurement of Goods Policy", "https://www.cityofsacramento.gov/content/dam/portal/city-government/policies-procedures/ProcurementOfGoodsPolicy.pdf", "September 1, 2026") },
    ],
    missing: [],
    notes: [],
  },
  {
    agency: "Sacramento County", state: "CA", entity: "county", metro: "Sacramento", read_on: "2026-12-26", main: read("Sacramento County Administrative Policy 8-2101, County Purchasing", "https://oce.saccounty.gov/us/en/policies/general-services/county-purchasing.html", "March 2022"),
    rules: [
      { id: "scc-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, goods and services need a formal competitive solicitation.", quote: "shall be made pursuant to formal competitive solicitation (bids, proposals, reverse auctions, etc.", source: read("Sacramento County Administrative Policy 8-2101, County Purchasing", "https://oce.saccounty.gov/us/en/policies/general-services/county-purchasing.html", "March 2022") },
    ],
    missing: ["Quote steps. They are in a guide open only to county staff.", "The Board of Supervisors' approval line, and whether the county can use co-ops."],
    notes: [],
  },
  {
    agency: "Placer County", state: "CA", entity: "county", metro: "Sacramento", read_on: "2026-12-25", main: once("Placer County Procurement Policy", "https://www.placer.ca.gov/DocumentCenter/View/115800/Placer-County-Procurement-Policy-8-11-2026", "August 11, 2026"),
    rules: [
      { id: "plc-small", kind: "discretion", from: 0, above: false, text: "At $9,500 or less, a department head can buy directly.", quote: "$9,500 or less", source: once("Placer County Procurement Policy", "https://www.placer.ca.gov/DocumentCenter/View/115800/Placer-County-Procurement-Policy-8-11-2026", "August 11, 2026") },
      { id: "plc-three", kind: "quotes", from: 9_500, above: true, quotes: 3, text: "Over $9,500 and up to $50,000, the county seeks at least three quotes.", quote: "A minimum of three quotes for the goods or services must be sought and evaluated", source: once("Placer County Procurement Policy", "https://www.placer.ca.gov/DocumentCenter/View/115800/Placer-County-Procurement-Policy-8-11-2026", "August 11, 2026") },
      { id: "plc-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the county runs a formal solicitation.", quote: "with an estimated total cost of more than $50,000.", source: once("Placer County Procurement Policy", "https://www.placer.ca.gov/DocumentCenter/View/115800/Placer-County-Procurement-Policy-8-11-2026", "August 11, 2026") },
      { id: "plc-agent", kind: "approval", from: 9_500, above: true, who: "Purchasing agent", text: "The purchasing agent approves contracts over $9,500 and up to $200,000.", quote: "The Purchasing Agent or designee up to $200,000.", source: once("Placer County Procurement Policy", "https://www.placer.ca.gov/DocumentCenter/View/115800/Placer-County-Procurement-Policy-8-11-2026", "August 11, 2026") },
      { id: "plc-board", kind: "approval", from: 200_000, above: true, who: "Board of Supervisors", elected: true, text: "The Board of Supervisors approves contracts over $200,000.", quote: "All contracts with a total cost of more than $200,000", source: once("Placer County Procurement Policy", "https://www.placer.ca.gov/DocumentCenter/View/115800/Placer-County-Procurement-Policy-8-11-2026", "August 11, 2026") },
      { id: "plc-coop", kind: "coop", from: null, above: false, text: "The county can use co-op programs without its own bid. The purchasing agent approves each request.", quote: "must be approved by the Purchasing Agent or designee", source: once("Placer County Procurement Policy", "https://www.placer.ca.gov/DocumentCenter/View/115800/Placer-County-Procurement-Policy-8-11-2026", "August 11, 2026") },
    ],
    missing: [],
    notes: [],
  },
  {
    agency: "Sacramento City Unified School District", state: "CA", entity: "school_district", metro: "Sacramento", read_on: "2026-12-25", main: once("Sacramento City Unified School District Procurement Threshold Limits", "https://scusd.edu/sites/main/files/file-attachments/scusd_procurement_procedure_requirements_jan._2025.pdf", "January 2025"),
    rules: [
      { id: "scs-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $7,500, one price source is enough, such as a phone or email price.", quote: "Up to $7,499 needs only a price source, such as a phone or email price.", source: once("Sacramento City Unified School District Procurement Threshold Limits", "https://scusd.edu/sites/main/files/file-attachments/scusd_procurement_procedure_requirements_jan._2025.pdf", "January 2025") },
      { id: "scs-two", kind: "quotes", from: 7_500, above: false, quotes: 2, text: "From $7,500 to $20,000, the district gets two quotes.", quote: "$7,500 to $19,999: two quotes.", source: once("Sacramento City Unified School District Procurement Threshold Limits", "https://scusd.edu/sites/main/files/file-attachments/scusd_procurement_procedure_requirements_jan._2025.pdf", "January 2025") },
      { id: "scs-three", kind: "quotes", from: 20_000, above: false, quotes: 3, text: "From $20,000 to $114,800, the district gets three written quotes.", quote: "Provide three (3) written quotes,", source: once("Sacramento City Unified School District Procurement Threshold Limits", "https://scusd.edu/sites/main/files/file-attachments/scusd_procurement_procedure_requirements_jan._2025.pdf", "January 2025") },
      { id: "scs-formal", kind: "formal", from: 114_800, above: true, text: "Over $114,800, the district takes formal bids. This is the state's 2025 line, which changes each January.", quote: "> $114,800", source: once("Sacramento City Unified School District Procurement Threshold Limits", "https://scusd.edu/sites/main/files/file-attachments/scusd_procurement_procedure_requirements_jan._2025.pdf", "January 2025") },
      { id: "scs-board", kind: "approval", from: 114_800, above: true, who: "Board of Education", elected: true, text: "The Board of Education approves purchases over $114,800.", quote: "Board of Education approves all purchases that exceed the bid threshold of $114,800", source: once("Sacramento City Unified School District Procurement Threshold Limits", "https://scusd.edu/sites/main/files/file-attachments/scusd_procurement_procedure_requirements_jan._2025.pdf", "January 2025") },
      { id: "scs-coop", kind: "coop", from: null, above: false, text: "The district can use state schedule, joint powers and other agencies' contracts. Another agency's contract needs a Board resolution.", quote: "CMAS, joint powers and piggyback contracts are allowed at any amount. Piggyback use needs a Board resolution that it is in the district's best interest.", source: once("Sacramento City Unified School District Procurement Threshold Limits", "https://scusd.edu/sites/main/files/file-attachments/scusd_procurement_procedure_requirements_jan._2025.pdf", "January 2025") },
    ],
    missing: [],
    notes: [],
  },
  {
    agency: "Sacramento Regional Transit District", state: "CA", entity: "special_district", metro: "Sacramento", read_on: "2026-12-26", main: read("Sacramento Regional Transit District Procurement Ordinance", "https://www.sacrt.com/wp-content/uploads/ORD_2022-12-001.pdf", "December 12, 2022"),
    rules: [
      { id: "srtd-three", kind: "quotes", from: 3_000, above: true, quotes: 3, text: "Over $3,000 and up to $125,000, supplies need at least three quotes, written or spoken, where practicable.", quote: "a minimum of three quotations shall be obtained, either written or oral, which permit prices and other terms to be compared.", source: read("Sacramento Regional Transit District Procurement Ordinance", "https://www.sacrt.com/wp-content/uploads/ORD_2022-12-001.pdf", "December 12, 2022") },
      { id: "srtd-formal", kind: "formal", from: 125_000, above: true, text: "Over $125,000, supplies need advertised bids or proposals. The line is $150,000 for nonprofessional services and $5,000 for public works.", quote: "federally-funded PUBLIC WORKS CONTRACTS over $5,000 or SUPPLY CONTRACTS over $125,000", source: read("Sacramento Regional Transit District Procurement Ordinance", "https://www.sacrt.com/wp-content/uploads/ORD_2022-12-001.pdf", "December 12, 2022") },
      { id: "srtd-board", kind: "approval", from: 150_000, above: true, who: "Board of Directors", text: "The Board approves contracts over $150,000.", quote: "all CONTRACTs involving an expenditure exceeding $150,000 must be awarded and/or approved by the BOARD.", source: read("Sacramento Regional Transit District Procurement Ordinance", "https://www.sacrt.com/wp-content/uploads/ORD_2022-12-001.pdf", "December 12, 2022") },
      { id: "srtd-coop", kind: "coop", from: null, above: false, text: "The district can use other public entities' contracts if their bidding met its ordinance.", quote: "enter into cooperative purchasing agreements for SUPPLIES or SERVICES through contracts of other public entities", source: read("Sacramento Regional Transit District Procurement Ordinance", "https://www.sacrt.com/wp-content/uploads/ORD_2022-12-001.pdf", "December 12, 2022") },
    ],
    missing: ["What a purchase of $3,000 or less needs."],
    notes: [],
  },
  // San Diego
  {
    agency: "San Diego County", aka: ["County of San Diego"], state: "CA", entity: "county", metro: "San Diego", read_on: "2026-12-26", main: read("County of San Diego Procurement Manual", "https://www.sandiegocounty.gov/content/dam/sdc/purchasing/docs/dpc_procurement_manual.pdf", "April 2026"),
    rules: [
      { id: "sdc-card", kind: "quotes", from: 4_000, above: true, quotes: 3, text: "A purchasing card purchase over $4,000 needs at least three quotes.", quote: "Cardholders are required to obtain at least three quotes for purchases", source: read("County of San Diego Procurement Manual", "https://www.sandiegocounty.gov/content/dam/sdc/purchasing/docs/dpc_procurement_manual.pdf", "April 2026") },
      { id: "sdc-rfq", kind: "quotes", from: 10_000, above: true, quotes: null, text: "Up to $500,000 a year, the county typically uses a request for quotes.", quote: "For procurements of goods and services up to $500,000 a Request for Quotation (RFQ) is typically used.", source: read("County of San Diego, Doing Business with the County", "https://www.sandiegocounty.gov/content/sdc/purchasing/DoingBusiness.html", null) },
      { id: "sdc-formal", kind: "formal", from: 500_000, above: true, text: "Over $500,000 a year, the county uses formal bids or proposals. The manual names no amount for these, so Agora reads it from where requests for quotes end.", quote: "For procurements of goods and services up to $500,000 a Request for Quotation (RFQ) is typically used.", source: read("County of San Diego, Doing Business with the County", "https://www.sandiegocounty.gov/content/sdc/purchasing/DoingBusiness.html", null) },
      { id: "sdc-board", kind: "approval", from: 2_000_000, above: true, who: "Board of Supervisors", elected: true, text: "The Board of Supervisors approves negotiated awards over $2 million a year. Formal bids have no such limit.", quote: "requires Board of Supervisors approval where the annual value exceeds $2,000,000.", source: read("County of San Diego Procurement Manual", "https://www.sandiegocounty.gov/content/dam/sdc/purchasing/docs/dpc_procurement_manual.pdf", "April 2026") },
      { id: "sdc-coop", kind: "coop", from: null, above: false, text: "The county can use another government's competitive contract or a co-op agreement, for the same goods at the same or a lower price.", quote: "The County may use competitively awarded government contracts or cooperative agreements to acquire the same commodities or services at the same or lower price.", source: read("County of San Diego Procurement Manual", "https://www.sandiegocounty.gov/content/dam/sdc/purchasing/docs/dpc_procurement_manual.pdf", "April 2026") },
    ],
    missing: [],
    notes: [],
  },
  {
    agency: "San Diego Metropolitan Transit System", aka: ["San Diego Metropolitan Transit"], state: "CA", entity: "special_district", metro: "San Diego", read_on: "2026-12-26", main: read("San Diego Metropolitan Transit System, Procurement Overview", "https://www.sdmts.com/sites/default/files/attachments/mts-procurement-overview.pdf", "2025"),
    rules: [
      { id: "mts-coop", kind: "coop", from: null, above: false, text: "MTS can join other agencies in one joint solicitation.", quote: "may also join other agencies in a joint procurement to issue a single solicitation", source: read("San Diego Metropolitan Transit System Policy 52, Procurement", "https://www.sdmts.com/sites/default/files/policy.52.procurement_of_goods_and_services_0.pdf", "January 1, 2018") },
      { id: "mts-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $5,000, MTS gets one quote.", quote: "One (1) quote", source: read("San Diego Metropolitan Transit System, Procurement Overview", "https://www.sdmts.com/sites/default/files/attachments/mts-procurement-overview.pdf", "2025") },
      { id: "mts-three", kind: "quotes", from: 5_000, above: true, quotes: 3, text: "Over $5,000 and up to $150,000, goods and services need at least three quotes.", quote: "Minimum of three (3) quotes", source: read("San Diego Metropolitan Transit System, Procurement Overview", "https://www.sdmts.com/sites/default/files/attachments/mts-procurement-overview.pdf", "2025") },
      { id: "mts-formal", kind: "formal", from: 150_000, above: true, text: "Over $150,000, goods and services need a formal procurement. The line for public works is $50,000.", quote: ">$150,000", source: read("San Diego Metropolitan Transit System, Procurement Overview", "https://www.sdmts.com/sites/default/files/attachments/mts-procurement-overview.pdf", "2025") },
      { id: "mts-ceo", kind: "approval", from: 0, above: false, who: "Chief executive officer", text: "The chief executive approves contracts up to $150,000. Below that, directors sign to $7,500 and chief officers to $75,000.", quote: "Chief Executive Officer Up To $ 150,000", source: read("San Diego Metropolitan Transit System Policy 41, Signature Authority", "https://sdmts.com/sites/default/files/policy-no.-41.pdf", "December 19, 2024") },
      { id: "mts-board", kind: "approval", from: 150_000, above: true, who: "Board of Directors", text: "The Board of Directors approves contracts over $150,000.", quote: "Board of Directors Over $ 150,000", source: read("San Diego Metropolitan Transit System Policy 41, Signature Authority", "https://sdmts.com/sites/default/files/policy-no.-41.pdf", "December 19, 2024") },
    ],
    missing: [],
    notes: ["Policy 52 from 2018 printed lower lines, $3,500 and $100,000. The co-op rule still comes from it.", "In an emergency, the chief executive can approve more than $150,000."],
  },
  {
    agency: "San Diego Association of Governments", aka: ["SANDAG"], state: "CA", entity: "special_district", metro: "San Diego", read_on: "2026-12-26", main: read("SANDAG Board Policy 016, Procurement and Contracting", "https://www.sandag.org/-/media/SANDAG/Documents/PDF/about/about-SANDAG/bylaws-and-policies/board-policy-no-016.pdf", "April 2025"),
    rules: [
      { id: "sndg-small", kind: "quotes", from: 0, above: false, quotes: 1, text: "Up to $10,000, SANDAG needs a bid only from the vendor it picks.", quote: "A bid is only required from the vendor of choice", source: read("SANDAG Board Policy 016, Procurement and Contracting", "https://www.sandag.org/-/media/SANDAG/Documents/PDF/about/about-SANDAG/bylaws-and-policies/board-policy-no-016.pdf", "April 2025") },
      { id: "sndg-three", kind: "quotes", from: 10_000, above: true, quotes: 3, text: "Over $10,000, goods need bids from at least three suppliers, written or documented. Services up to $150,000 need quotes from an adequate number of sources.", quote: "written bids or document oral bids from at least three suppliers", source: read("SANDAG Board Policy 016, Procurement and Contracting", "https://www.sandag.org/-/media/SANDAG/Documents/PDF/about/about-SANDAG/bylaws-and-policies/board-policy-no-016.pdf", "April 2025") },
      { id: "sndg-formal", kind: "formal", from: 150_000, above: true, text: "Over $150,000, services need written proposals. The line for construction is $50,000.", quote: "solicit proposals in writing", source: read("SANDAG Board Policy 016, Procurement and Contracting", "https://www.sandag.org/-/media/SANDAG/Documents/PDF/about/about-SANDAG/bylaws-and-policies/board-policy-no-016.pdf", "April 2025") },
      { id: "sndg-ceo", kind: "approval", from: 0, above: false, who: "Chief executive officer", text: "The chief executive approves awards.", quote: "The CEO will approve or reject the recommendation based upon information provided by the evaluation committee", source: read("SANDAG Board Policy 016, Procurement and Contracting", "https://www.sandag.org/-/media/SANDAG/Documents/PDF/about/about-SANDAG/bylaws-and-policies/board-policy-no-016.pdf", "April 2025") },
      { id: "sndg-board", kind: "approval", from: 5_000_000, above: false, who: "Board of Directors", text: "The Board approves service and job order awards of $5 million or more.", quote: "The Board approves service and job order solicitations or awards of $5,000,000 or more", source: once("SANDAG Board Policy 016, Procurement and Contracting", "https://www.sandag.org/-/media/SANDAG/Documents/PDF/about/about-SANDAG/bylaws-and-policies/board-policy-no-016.pdf", "April 2025") },
    ],
    missing: ["The amount above which goods need formal bids, and whether SANDAG can use another agency's contract."],
    notes: [],
  },
  // San Jose
  {
    agency: "City of San Jose", aka: ["City of San José"], state: "CA", entity: "municipality", metro: "San Jose", read_on: "2026-12-25", main: read("City of San José Vendor Guide", "https://www.sanjoseca.gov/home/showpublisheddocument/115630/639052009081130000", null),
    rules: [
      { id: "sjo-card", kind: "paperwork", from: 0, above: false, text: "Staff can pay by purchasing card up to $15,000. The guide doesn't say whether these purchases need quotes.", quote: "The 'P-Card Threshold' is $15,000", source: read("City of San José Purchasing Card Policy 5.1.2", "https://www.sanjoseca.gov/home/showpublisheddocument/17847/639070005617130000", "February 18, 2026") },
      { id: "sjo-informal", kind: "quotes", from: 15_000, above: false, quotes: null, text: "From $15,000 to $380,000, San José asks for informal quotes. The guide gives no number.", quote: "Request for Quote (RFQ): An informal solicitation process for procurements with values between $15,000 and $380,000.", source: read("City of San José Vendor Guide", "https://www.sanjoseca.gov/home/showpublisheddocument/115630/639052009081130000", null) },
      { id: "sjo-formal", kind: "formal", from: 380_000, above: true, text: "Over $380,000, San José takes formal bids or proposals.", quote: "Request for Bid (RFB): A formal solicitation process for procurements with estimated values greater than $380,000.", source: read("City of San José Vendor Guide", "https://www.sanjoseca.gov/home/showpublisheddocument/115630/639052009081130000", null) },
    ],
    missing: ["Who approves by amount, and whether the city can use co-ops. This is the city's guide for vendors, not its code."],
    notes: [],
  },
  {
    agency: "City of Santa Clara", state: "CA", entity: "municipality", metro: "San Jose", read_on: "2026-12-25", main: read("Doing Business with the City of Santa Clara", "https://santaclaraca.gov/home/showpublisheddocument/71183/637436171911970000", null),
    rules: [
      { id: "sclr-informal", kind: "quotes", from: 0, above: false, quotes: null, text: "Under $100,000, supplies and equipment are bought on informal quotes. The line for services is $50,000.", quote: "Informal solicitation generally less than $100,000 for supplies and equipment and $50,000 for services.", source: read("Doing Business with the City of Santa Clara", "https://santaclaraca.gov/home/showpublisheddocument/71183/637436171911970000", null) },
      { id: "sclr-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, supplies and equipment need formal bids.", quote: "Formal solicitation for supplies and equipment greater than $100,000.", source: read("Doing Business with the City of Santa Clara", "https://santaclaraca.gov/home/showpublisheddocument/71183/637436171911970000", null) },
    ],
    missing: ["Who approves by amount, and whether the city can use co-ops."],
    notes: ["The guide has no date, and its link is from December 2020."],
  },
  // St. Louis
  {
    agency: "Bi-State Development Agency", aka: ["Bi State Development", "Bi-State Development Agency (Metro Transit)", "Bi-State Development"], state: "MO", entity: "special_district", metro: "St. Louis", read_on: "2026-12-26", main: read("Bi-State Development Board Policies, chapter 50, Purchasing", "https://www.bistatedev.org/wp-content/uploads/Chapter-50-Purchasing-REVISED-CLEAN-06-24-22.pdf", "June 24, 2022"),
    rules: [
      { id: "bsd-ceo", kind: "approval", from: 0, above: false, who: "President and chief executive", text: "The president and chief executive approves competitive bid purchases, if the term is five years or less and the money is in the budget.", quote: "The President & CEO shall approve the following procurements, without further authorization by the Board of Commissioners, provided that (i) the term of such contract, including options does not exceed five (5) years", source: read("Bi-State Development Board Policies, chapter 50, Purchasing", "https://www.bistatedev.org/wp-content/uploads/Chapter-50-Purchasing-REVISED-CLEAN-06-24-22.pdf", "June 24, 2022") },
      { id: "bsd-board", kind: "approval", from: 500_000, above: true, who: "Board of Commissioners", text: "The Board of Commissioners approves negotiated purchases over $500,000, and purchases over $100,000 made without competition.", quote: "The Board of Commissioners shall approve the following procurements: a. Competitive Negotiation Procurements which exceed $500,000", source: read("Bi-State Development Board Policies, chapter 50, Purchasing", "https://www.bistatedev.org/wp-content/uploads/Chapter-50-Purchasing-REVISED-CLEAN-06-24-22.pdf", "June 24, 2022") },
    ],
    missing: ["Quote and bid amounts. The policy sets none.", "Whether the agency can use co-ops."],
    notes: ["The agency serves Missouri and Illinois."],
  },
  // Virginia Beach-Norfolk
  {
    agency: "City of Norfolk", state: "VA", entity: "municipality", metro: "Virginia Beach-Norfolk", read_on: "2026-12-26", main: read("City of Norfolk, Office of the Purchasing Agent", "https://norfolk.gov/4593/Purchasing", null),
    rules: [
      { id: "nfk-one", kind: "quotes", from: 0, above: false, quotes: 1, text: "Under $10,000, one quote is enough. From $5,000 it comes from a certified small, women-owned or minority-owned business.", quote: "$0.00-$9,999: direct quotes from one vendor.", source: read("City of Norfolk, Office of the Purchasing Agent", "https://norfolk.gov/4593/Purchasing", null) },
      { id: "nfk-three", kind: "quotes", from: 10_000, above: false, quotes: 3, text: "From $10,000 to $50,000, Norfolk gets three quotes, one of them from a certified small, women-owned or minority-owned business.", quote: "$10,000-$49,999: direct quotes from 3 vendors, one of which must be from a SWaM certified vendor", source: read("City of Norfolk, Office of the Purchasing Agent", "https://norfolk.gov/4593/Purchasing", null) },
      { id: "nfk-written", kind: "quotes", from: 50_000, above: false, quotes: null, text: "From $50,000 to $200,000, Norfolk sends out a request for quotes, and the lowest wins. The page gives no number.", quote: "Request for Quotes (RFQ) – competitive low bid award, $199,999 and under", source: read("City of Norfolk, Office of the Purchasing Agent", "https://norfolk.gov/4593/Purchasing", null) },
      { id: "nfk-formal", kind: "formal", from: 200_000, above: false, text: "At $200,000 or more, Norfolk takes bids or proposals.", quote: "Invitation for Bid (IFB) – competitive low-bid award, $200,000 and greater", source: read("City of Norfolk, Office of the Purchasing Agent", "https://norfolk.gov/4593/Purchasing", null) },
      { id: "nfk-coop", kind: "coop", from: null, above: false, text: "The city can join or buy from a contract another jurisdiction bid.", quote: "the City may participate in or purchase from an appropriate competitively bid contract issued by another jurisdiction", source: read("City of Norfolk, Office of the Purchasing Agent", "https://norfolk.gov/4593/Purchasing", null) },
    ],
    missing: ["Whether the city council approves by amount."],
    notes: ["The city's manual from 2009 had lower lines and a condition on co-ops: the other government had to say it was buying on behalf of others too. Ask whether that still holds.", "Only the city manager and a few authorized staff can sign a purchase agreement."],
  },
  {
    agency: "City of Chesapeake", state: "VA", entity: "municipality", metro: "Virginia Beach-Norfolk", read_on: "2026-12-26", main: read("City of Chesapeake, A Guide to Procurement Information and Opportunities", "https://chesapeakeva.biz/wp-content/uploads/2024/12/Guide-to-Procurement-Opportunities.pdf", "September 2010"),
    rules: [
      { id: "chs-department", kind: "discretion", from: 0, above: false, text: "Under $5,000, departments handle their own purchases. The guide doesn't say whether these need quotes.", quote: "The individual depart- ments handle procurements estimated at less than $5,000.", source: read("City of Chesapeake, A Guide to Procurement Information and Opportunities", "https://chesapeakeva.biz/wp-content/uploads/2024/12/Guide-to-Procurement-Opportunities.pdf", "September 2010") },
      { id: "chs-formal", kind: "formal", from: 50_000, above: true, text: "Over $50,000, the city posts the purchase publicly and can ask for proposals. The guide names no amount for sealed bids.", quote: "Those estimated at more than $50,000 are posted in the Purchasing office and on the City’s web-site.", source: read("City of Chesapeake, A Guide to Procurement Information and Opportunities", "https://chesapeakeva.biz/wp-content/uploads/2024/12/Guide-to-Procurement-Opportunities.pdf", "September 2010") },
    ],
    missing: ["Quote steps, who approves by amount, and whether the city can use co-ops."],
    notes: ["This guide for vendors is from 2010, so its amounts may have changed."],
  },
  {
    agency: "Virginia Beach City Public Schools", aka: ["The School Board of the City of Virginia Beach", "Virginia Beach Public Schools"], state: "VA", entity: "school_district", metro: "Virginia Beach-Norfolk", read_on: "2026-12-25", main: once("Virginia Beach City Public Schools Policy 3-32", "https://schoolboard.vbschools.com/policies/section-3/3-32", "May 27, 2025"),
    rules: [
      { id: "vbs-three", kind: "quotes", from: 50_000, above: false, quotes: 3, text: "From $50,000 to $200,000, the schools seek three informal offers when practicable.", quote: "the purchasing authority will, when practicable, obtain three informal solicitations or proposals.", source: once("Virginia Beach City Public Schools Policy 3-32", "https://schoolboard.vbschools.com/policies/section-3/3-32", "May 27, 2025") },
      { id: "vbs-formal", kind: "formal", from: 200_000, above: false, text: "At $200,000 or more, the schools take sealed bids or negotiate competitively. Under that, a purchase is exempt from both.", quote: "less than $200,000 in value", source: once("Virginia Beach City Public Schools Policy 3-32", "https://schoolboard.vbschools.com/policies/section-3/3-32", "May 27, 2025") },
    ],
    missing: ["What a purchase under $50,000 needs, the School Board's approval line, and co-ops."],
    notes: [],
  },
  {
    agency: "Hampton Roads Transit", aka: ["Transportation District Commission of Hampton Roads"], state: "VA", entity: "special_district", metro: "Virginia Beach-Norfolk", read_on: "2026-12-26", main: read("Hampton Roads Transit Procurement Policy and Procedures Manual", "https://gohrt.com/wp-content/uploads/2021/10/PRO-001-Procurement-Policy-and-Procedures-Manual-Rev.-16.pdf", "May 1, 2025"),
    rules: [
      { id: "hrt-small", kind: "discretion", from: 0, above: false, text: "Up to $50,000, HRT can buy without competitive quotes if the price is reasonable.", quote: "Micro-purchases are those purchases in which the aggregate dollar amount of the procurement transaction does not exceed $50,000 without obtaining competitive quotations if the price is determined reasonable", source: read("Hampton Roads Transit Procurement Policy and Procedures Manual", "https://gohrt.com/wp-content/uploads/2021/10/PRO-001-Procurement-Policy-and-Procedures-Manual-Rev.-16.pdf", "May 1, 2025") },
      { id: "hrt-quotes", kind: "quotes", from: 50_000, above: true, quotes: null, text: "Over $50,000 and up to $100,000, HRT gets quotes from an adequate number of sources. The line for professional services is $30,000.", quote: "aggregated dollar amount is more than $50,000 but does not exceed the small purchase limits established by HRT’s Procurement Policy and Procedures (currently $100,000)", source: read("Hampton Roads Transit Procurement Policy and Procedures Manual", "https://gohrt.com/wp-content/uploads/2021/10/PRO-001-Procurement-Policy-and-Procedures-Manual-Rev.-16.pdf", "May 1, 2025") },
      { id: "hrt-formal", kind: "formal", from: 100_000, above: true, text: "Over $100,000, HRT gives public notice and takes bids or proposals.", quote: "Procurements expected to exceed $100,000 require public notice", source: read("Hampton Roads Transit Procurement Policy and Procedures Manual", "https://gohrt.com/wp-content/uploads/2021/10/PRO-001-Procurement-Policy-and-Procedures-Manual-Rev.-16.pdf", "May 1, 2025") },
      { id: "hrt-board", kind: "approval", from: 100_000, above: true, who: "Board of Commissioners", text: "The HRT Board of Commissioners approves contracts over $100,000, or over $30,000 for professional services.", quote: "may be awarded without the advance written approval of the HRT Board", source: read("Hampton Roads Transit Procurement Policy and Procedures Manual", "https://gohrt.com/wp-content/uploads/2021/10/PRO-001-Procurement-Policy-and-Procedures-Manual-Rev.-16.pdf", "May 1, 2025") },
      { id: "hrt-coop", kind: "coop", from: null, above: false, text: "HRT can join other agencies in one solicitation. It can take over another agency's contract only after the checks its manual lists.", quote: "HRT may use the contractual rights through assignment after determining", source: read("Hampton Roads Transit Procurement Policy and Procedures Manual", "https://gohrt.com/wp-content/uploads/2021/10/PRO-001-Procurement-Policy-and-Procedures-Manual-Rev.-16.pdf", "May 1, 2025") },
    ],
    missing: ["Whether HRT can use an ordinary purchasing co-op's contracts. The manual speaks only to joint buying and contracts another agency assigns to it."],
    notes: [],
  },
];

export const METRO_MORE_GAPS: LocalGap[] = [
  // Austin
  { agency: "Williamson County", state: "TX", looked_on: "2026-12-25", found: "The county has a 2026 purchasing policy, on a site closed to automated readers. A person can open and save it.", url: "https://public.destinyhosted.com/wilcodocs/2026/COM/20260421_1971/39533_Williamson_County_Purchasing_Policy_2026_CLEAN.pdf" },
  { agency: "Capital Metropolitan Transportation Authority (CapMetro)", state: "TX", looked_on: "2026-12-25", found: "The authority's site couldn't be read, and no purchasing document turned up in a search.", url: "https://capmetro.org/vendors" },
  // Boston
  { agency: "Rockingham County", state: "NH", looked_on: "2026-12-25", found: "No purchasing policy turned up for the county. Its bids page is here.", url: "https://rockinghamcountynh.org/rfpbidding/" },
  { agency: "Massachusetts Bay Transportation Authority (MBTA)", state: "MA", looked_on: "2026-12-25", found: "No procurement manual or dollar limit turned up. The authority's bids page is here.", url: "https://www.mbta.com/business/bids-solicitations" },
  { agency: "City of Quincy", state: "MA", looked_on: "2026-12-25", found: "No purchasing policy turned up in a search. This is the city's website.", url: "https://www.quincyma.gov" },
  // Charlotte
  { agency: "Mecklenburg County", state: "NC", looked_on: "2026-12-25", found: "The county's site is closed to automated readers. The City of Charlotte says county commissioners approve formal contracts over $100,000, but the county's own rules haven't been read.", url: "https://fin.mecknc.gov/procurement" },
  { agency: "York County", state: "SC", looked_on: "2026-12-25", found: "The rules are in the county code, on a site closed to automated readers.", url: "https://codelibrary.amlegal.com/codes/yorkcounty/latest/yorkco_sc/0-0-0-28824" },
  { agency: "Charlotte Mecklenburg Schools", state: "NC", looked_on: "2026-12-25", found: "The district has a guide for vendors, dated August 2023, and the file no longer opens. Its September 2024 instructions to vendors were read and give no amounts.", url: "https://www.cmsk12.org/cms/lib/NC50000755/Centricity/Domain/392/Doing%20Business%20with%20CMS%20-%20A%20Guide%20for%20Vendors%20JRaug23.pdf" },
  // Detroit
  { agency: "Oakland County", state: "MI", looked_on: "2026-12-25", found: "The county posts its purchasing manual in 11 files, listed on this page. The site that holds them couldn't be checked for its rules on programs, so a person has to save them. Section 2300 covers bids and proposals.", url: "https://oakgov.com/government/purchasing/about-us/policies-procedures" },
  // Minneapolis-St. Paul
  { agency: "Minneapolis Public Schools", state: "MN", looked_on: "2026-12-25", found: "No purchasing policy with dollar limits turned up. The district's procurement site is here.", url: "https://procurement.mpls.k12.mn.us/Home" },
  // New York
  { agency: "Hudson County", state: "NJ", looked_on: "2026-12-25", found: "No purchasing document turned up for the county.", url: null },
  { agency: "New York City Department of Education", state: "NY", looked_on: "2026-12-25", found: "The department's Procurement Policy and Procedures didn't turn up.", url: "https://infohub.nyced.org/in-our-schools/working-with-the-doe/vendors" },
  // Philadelphia
  { agency: "Montgomery County", state: "PA", looked_on: "2026-12-25", found: "The county's site is closed to automated readers, and no purchasing policy turned up in a search.", url: "https://www.montgomerycountypa.gov/495/Procurement" },
  { agency: "Southeastern Pennsylvania Transportation Authority", state: "PA", looked_on: "2026-12-25", found: "Its procurement page was read and gives no dollar limit. No procurement manual turned up.", url: "https://www5.septa.org/business/procurement/" },
  // San Antonio
  { agency: "Northside Independent School District", state: "TX", looked_on: "2026-12-25", found: "The district's manual for federal money, dated July 1, 2025, has a purchasing section. The file no longer opens at its address.", url: "https://www.nisd.net/sites/default/files/attachments/file/2025/nisd-edgar-manual-20250701.pdf" },
  { agency: "VIA Metropolitan Transit", state: "TX", looked_on: "2026-12-25", found: "No purchasing document turned up for the agency.", url: null },
  // San Francisco
  { agency: "Alameda County", state: "CA", looked_on: "2026-12-25", found: "The county's goods and services manual is posted. Its site couldn't be read.", url: "https://aspawebq.acgov.org/gsa/documents/GoodsServicesPPManual.pdf" },
  // Seattle
  // Tampa
  { agency: "City of St. Petersburg", state: "FL", looked_on: "2026-12-25", found: "The city's site is closed to automated readers.", url: "https://stpete.org/business/procurement/supplier_resources.php" },
  // Washington DC
  { agency: "Montgomery County", state: "MD", looked_on: "2026-12-25", found: "The county's site is closed to automated readers, and its procurement regulations are on a code site that is too.", url: "https://montgomerycountymd.gov/PRO/vendor-resources/laws-regulations.html" },
  { agency: "Washington Metropolitan Area Transit Authority", state: "DC", looked_on: "2026-12-25", found: "The authority's board has given the general manager and the chief procurement officer unlimited buying authority, says its Best Practices Manual of January 18, 2023. The dollar limits are in later sections, and the file no longer opens at its address. In July 2020 the board was asked to raise the no-quote limit to $10,000 and the small purchase limit to $250,000, and nobody has seen the final policy.", url: "https://www.wmata.com/business/procurement/upload/Best-Practices-Manual_Version-4-signed.pdf" },
  // Baltimore
  { agency: "Baltimore City Public Schools", state: "MD", looked_on: "2026-12-25", found: "The district's procurement pages open, but their text doesn't load for automated readers.", url: "https://www.baltimorecityschools.org/page/procurement" },
  // Buffalo
  { agency: "Buffalo Public Schools", state: "NY", looked_on: "2026-12-25", found: "No purchasing policy with dollar limits was found for the district.", url: "https://www.buffaloschools.org/o/dept-purchase/page/purchase" },
  // Cincinnati
  { agency: "Kenton County", state: "KY", looked_on: "2026-12-25", found: "The rules are in the county code, on a site closed to automated readers.", url: "https://codelibrary.amlegal.com/codes/kentoncounty/latest/kentonco_ky/0-0-0-8422" },
  { agency: "Cincinnati Public Schools", state: "OH", looked_on: "2026-12-25", found: "The district's purchasing procedure, last reviewed in November 2014, makes the superintendent the purchasing agent and gives no quote or bid limits.", url: "https://mycps.cps-k12.org/wp-content/uploads/2024/09/6320-00-01_Policy_Purchasing_Of_Goods_and_Services_Steps.pdf" },
  { agency: "Southwest Ohio Regional Transit Authority", state: "OH", looked_on: "2026-12-25", found: "No purchasing policy with dollar limits was found for the agency.", url: "https://www.go-metro.com/about/doing-business/current-bids/" },
  // Cleveland
  { agency: "Cuyahoga County", state: "OH", looked_on: "2026-12-25", found: "The county's site opens only in a browser. A search result says a May 2025 change put quotes above $10,000, formal bids above $200,000, the Board of Control's approval up to $750,000 and County Council's above that. Nobody has opened the page to check.", url: "https://cuyahogacounty.gov/county-news/county-news-detail/2025/05/07/a-better-faster-way-to-do-business-with-cuyahoga-county" },
  { agency: "Cleveland Metropolitan School District", state: "OH", looked_on: "2026-12-25", found: "The district's purchasing policy, from December 17, 2019, gives no quote or bid amounts. A search result for another of its pages says three written quotes from $2,500 and formal bids from $50,000. The site turned the download away, so nobody has checked.", url: "https://www.clevelandmetroschools.org/Page/19852" },
  // Indianapolis
  { agency: "Hamilton County", state: "IN", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the county.", url: null },
  { agency: "Indianapolis Public Schools", state: "IN", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the district.", url: "https://www.myips.org/central-services/finance-doing-business-with-ips" },
  { agency: "Indianapolis Public Transportation Corporation", state: "IN", looked_on: "2026-12-25", found: "Slides from a 2021 webinar for vendors sort purchases as micro (up to $2,999), small ($3,000 to $49,999) and large (from $50,000). They don't say what each needs, and the policy itself wasn't found.", url: "https://www.indygo.net/wp-content/uploads/2021/06/Doing-Business-with-IndyGo-in-2021..pdf" },
  { agency: "Indianapolis Airport Authority", state: "IN", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the authority.", url: "https://www.ind.com/business/faq-solicitation-system" },
  // Jacksonville
  { agency: "Duval County Public Schools", state: "FL", looked_on: "2026-12-25", found: "No purchasing policy with dollar limits turned up. The district's purchasing page is here.", url: "https://www.duvalschools.org/page/purchasing/" },
  { agency: "Jacksonville Electric Authority", state: "FL", looked_on: "2026-12-25", found: "The utility's procurement code, from May 27, 2025, is on a site that checks for a person.", url: "https://www.jea.com/About/Procurement/Procurement_Code_2025_w_Resolution_5_27_25" },
  // Kansas City
  { agency: "Johnson County", state: "KS", looked_on: "2026-12-25", found: "The county's purchasing page gives no limits. Its supplier manual is on a site closed to automated readers. An old copy of its purchasing policy, with no date, is saved: quotes from $10,000 and public bids from $50,000. It is too old to rely on.", url: "https://public.powerdms.com/JohnsonCDC/tree" },
  { agency: "Kansas City Public Schools", state: "MO", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the district.", url: "https://www.kcpublicschools.org/about/departments/business-finance/purchasing" },
  { agency: "Kansas City Area Transportation Authority", state: "MO", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the authority.", url: "https://ridekc.org/kcata/business-procurement/" },
  // Las Vegas
  { agency: "City of Henderson", state: "NV", looked_on: "2026-12-25", found: "The city's purchasing page gives no dollar limits. It points to state law and city policies without linking to them.", url: "https://www.cityofhenderson.com/government/departments/finance/purchasing" },
  { agency: "Regional Transportation Commission of Southern Nevada", state: "NV", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the commission.", url: null },
  // Milwaukee
  { agency: "Milwaukee County", state: "WI", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the county.", url: "https://county.milwaukee.gov/EN/Businesses/Doing-Business-with-the-County/First-Steps-in-Doing-Business-with-Milwaukee-County" },
  { agency: "Milwaukee Metropolitan Sewerage District", state: "WI", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the district.", url: "https://mmsd.com/procurement" },
  // Nashville
  { agency: "City of Murfreesboro", state: "TN", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the city.", url: null },
  { agency: "Williamson County", state: "TN", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the county.", url: "https://public.destinyhosted.com/wilcodocs/2026/COM/20260421_1971/39533_Williamson_County_Purchasing_Policy_2026_CLEAN.pdf" },
  { agency: "Metro Nashville Public Schools", state: "TN", looked_on: "2026-12-25", found: "The district's procurement page says it uses co-op and interlocal agreements, and gives no dollar limits.", url: "https://www.mnps.org/about/departments/doing-business-with-mnps/procurement" },
  // New Orleans
  { agency: "New Orleans Regional Transit Authority", state: "LA", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the authority.", url: "https://www.norta.com/getattachment/41c19a02-e181-42a4-8c63-e34efde7586e/RFP-2026-003-Community-Outreach-Engagement.pdf" },
  // Pittsburgh
  { agency: "Pittsburgh Public Schools", state: "PA", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the district.", url: null },
  { agency: "Allegheny County Port Authority", state: "PA", looked_on: "2026-12-25", found: "No purchasing policy turned up in a search.", url: "https://www.rideprt.org/link/42b0694b36d64af692c60ca012d9b726.aspx" },
  { agency: "Allegheny County Airport Authority", state: "PA", looked_on: "2026-12-25", found: "No purchasing rules with dollar limits were found for the authority.", url: "https://acaacapitalprograms.submittable.com/" },
  // Columbus
  { agency: "City of Columbus", state: "OH", looked_on: "2026-12-25", found: "The city's rules are in chapter 329 of its code, on a site closed to automated readers. A March 2026 city manual says construction and professional services under $50,000 use informal quotes, and gives no line for goods.", url: "https://library.municode.com/oh/columbus/codes/code_of_ordinances" },
  { agency: "Franklin County", state: "OH", looked_on: "2026-12-25", found: "The link to the county's 2023 purchasing policy now opens the auditor's home page, so the policy couldn't be read.", url: "https://franklincountyauditor.com/AUDR-website/media/Documents/Fiscally%20Speaking/County%20Policies%20and%20Procedures/2023-Purchasing-Policy.pdf" },
  { agency: "Columbus City Schools", state: "OH", looked_on: "2026-12-25", found: "The district publishes a guide for vendors. Its site couldn't be read.", url: "https://oh01913306.schoolwires.net/cms/lib/OH01913306/Centricity/Domain/1706/Guide%20to%20Doing%20Business%20121125.pdf" },
  { agency: "Central Ohio Transit Authority", state: "OH", looked_on: "2026-12-25", found: "No procurement policy or manual turned up. The authority's procurement page is here.", url: "https://www.cota.com/community-business/procurement/" },
  { agency: "Columbus Regional Airport Authority", state: "OH", looked_on: "2026-12-25", found: "No purchasing rules turned up for the authority.", url: "https://flycolumbus.com/wp-content/uploads/2023/11/20191122074451-lck-dbe-program-8-23-19.pdf" },
  // Oklahoma City
  { agency: "Oklahoma County", state: "OK", looked_on: "2026-12-25", found: "The county's bidding guidelines give no dollar limits. Oklahoma counties buy under state law, and the county commissioners sign the award letter.", url: "https://oklahomacounty.org/Portals/0/Bidding%20Guidelines_OklahomaCounty-Purchasing_1.pdf" },
  { agency: "Central Oklahoma Transportation and Parking Authority", state: "OK", looked_on: "2026-12-25", found: "No purchasing policy was found. The agency is a public trust of Oklahoma City.", url: "https://www.embarkok.com/procurement-opportunities" },
  // Orlando
  { agency: "City of Orlando", state: "FL", looked_on: "2026-12-25", found: "No purchasing policy or code page with limits turned up. The city's procurement page is here.", url: "https://www.orlando.gov/Our-Government/Departments-Offices/OBFS/Procurement" },
  { agency: "Orange County Public Schools", state: "FL", looked_on: "2026-12-25", found: "The district's 2021 procedures manual no longer opens at its address.", url: "https://apopkaes.ocps.net/UserFiles/Servers/Server_54619/Image/Departments/Procurement%20Services/Procurement%20&%20Contracting/Procurement%20Services%20Procedures%20Manual%20(5-13-2021).pdf" },
  // Providence
  { agency: "City of Providence", state: "RI", looked_on: "2026-12-25", found: "The Board of Contract and Supply approves the city's contracts. The city's pages give no dollar limits, which are in a city code on a site closed to automated readers.", url: "https://www.providenceri.gov/purchasing/policies/" },
  { agency: "City of Warwick", state: "RI", looked_on: "2026-12-25", found: "No purchasing rules turned up for the city.", url: "https://www.warwickri.gov/sites/g/files/vyhlif12206/f/agendas/pco-35-17_purchasing_update_bidder_list_0.pdf" },
  { agency: "Providence Public School District", state: "RI", looked_on: "2026-12-25", found: "No purchasing policy turned up. The district's bids page is here.", url: "https://www.providenceschools.org/Page/4633" },
  { agency: "Rhode Island Public Transit Authority", state: "RI", looked_on: "2026-12-25", found: "The only policy found was repealed as a state regulation on April 17, 2017, so Agora doesn't use its limits. The current ones weren't found.", url: "https://risos-apa-production-public.s3.amazonaws.com/RIPTA/8516.pdf" },
  // Raleigh
  { agency: "Town of Cary", state: "NC", looked_on: "2026-12-25", found: "The town's transit division has a manual for federal transit money, dated June 2024. The rules for the rest of the town weren't found.", url: "https://gocary.org/sites/default/files/publications/gocary-fta-procurement-manual_june-2024.pdf" },
  { agency: "Wake County", state: "NC", looked_on: "2026-12-25", found: "The county's site is closed to automated readers.", url: "https://wake.gov/departments-government/finance/how-do-business-wake-county" },
  { agency: "Wake County Public School System", state: "NC", looked_on: "2026-12-25", found: "The district's page says purchases follow state and federal law, and gives no dollar limits.", url: "https://www.wcpss.net/Page/269" },
  { agency: "Raleigh-Durham Airport Authority", state: "NC", looked_on: "2026-12-25", found: "The authority's page lists open contracts and gives no limits.", url: "https://www.rdu.com/do-business-with-rdu/business-opportunities/" },
  // Riverside-San Bernardino
  { agency: "Corona-Norco Unified School District", state: "CA", looked_on: "2026-12-25", found: "No purchasing policy with limits turned up. The district's page on construction bidding is here.", url: "https://cnusdk12.ss18.sharpschool.com/departments/business_services/purchasing/cupccaa" },
  // San Diego
  { agency: "San Diego Unified School District", state: "CA", looked_on: "2026-12-25", found: "The district has a purchasing regulation. The file couldn't be opened.", url: "https://birdrock.sandiegounified.org//UserFiles/DBFiles/server_27732394/202001/28203563/3300_ar_procurement_system.pdf" },
  // San Jose
  { agency: "Santa Clara County", state: "CA", looked_on: "2026-12-25", found: "No purchasing rules turned up for the county.", url: "https://santaclara.courts.ca.gov/system/files/civil/no-single-source-truth-county-santa-clara-countywide-procurement.pdf" },
  { agency: "East Side Union High School District", state: "CA", looked_on: "2026-12-25", found: "The district's purchasing page gives no dollar limits. Only its purchasing department can issue purchase orders.", url: "https://www.esuhsd.org/Community/Purchasing/General-Purchasing/index.html" },
  { agency: "Santa Clara Valley Transportation Authority", state: "CA", looked_on: "2026-12-25", found: "The authority's procurement policy, from August 1, 2024, gives no buying limits. They may be in its administrative code.", url: "https://www.vta.org/media/41736" },
  // St. Louis
  { agency: "City of Saint Louis", state: "MO", looked_on: "2026-12-25", found: "City departments make purchases under $500 themselves, and the Supply Commissioner's office buys the rest. The city's pages give no quote or bid limit. The rules are in the city charter, article XV, and the city code, title 5.", url: "https://www.stlouis-mo.gov/government/departments/supply/Office-of-the-Supply-Commissioner.cfm" },
  { agency: "Saint Louis County", state: "MO", looked_on: "2026-12-25", found: "The county has posted a draft of its procurement code, chapter 107. Its site couldn't be read.", url: "https://stlouiscountymo.gov/st-louis-county-government/county-executive/procurement-code-section-107/draft-procurement-code/chapter-107-draft/" },
  { agency: "Saint Charles County", state: "MO", looked_on: "2026-12-25", found: "The rules appear to be in the county's code, which hasn't been read.", url: "https://ecode360.com/27751441" },
  { agency: "Saint Louis Public Schools", state: "MO", looked_on: "2026-12-25", found: "The district has an October 2025 procurement manual, and the file no longer opens at its address. A purchasing manual from September 2024 is posted too, and hasn't been opened.", url: "https://www.slps.org/cms/lib/MO01001157/Centricity/Domain/101/SLPS%20Purchasing%20Manual%20FY25%20Final-%20PDF-%20conflict%20of%20interest%2009.01.2024.pdf" },
];
