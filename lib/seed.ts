// Seed data for Agora and the City of Riverbend's city marketplace. IDs are stable so the demo
// script in section 8 of the spec is repeatable after every reset.

import { SEED_COOPS, coopIdForVehicle } from "./coops";
import { glCode } from "./orders";
import { demoChecks } from "./verification";
import { matchGovernment } from "./directory";
import { REGIONS } from "./service-listing";
import type { Category, Coop, Db, Listing, Order, OrderStatus, Source } from "./types";
import { fireMonthlyLines } from "./revenue_rules";
import tylerCatalog from "../seed/catalogs/tyler-technologies-2025-03.json";
import tylerNaspo from "../seed/catalogs/tyler-technologies-naspo-ar3764-2026-09.json";
import naspoCitizenEngagement from "../seed/catalogs/naspo-citizen-engagement-platforms.json";
import naspoAccess from "../seed/catalogs/naspo-contract-access.json";
import coopInsights from "../seed/coops/insights.json";
import memberLists from "../seed/coops/member-lists.json";
import catalogReconcile from "../seed/catalog/reconcile.json";

/** Governments the co-op directory places on each co-op (lib/directory.ts), from seed/coops/insights.json. */
function withRosterCount(c: Coop): Coop {
  const counts = (coopInsights.coop_counts as Record<string, Record<string, number>>)[c.id];
  // A list read name by name since (seed/coops/member-lists.json) counts the governments it could be matched to.
  const list = (memberLists as unknown as Record<string, { read: string; members: { id: string | null }[] }>)[c.id];
  if (!counts && list) return { ...c, roster_count: new Set(list.members.flatMap((m) => m.id ?? [])).size, roster_retrieved: list.read };
  if (!counts) return { ...c };
  const total = Object.values(counts).reduce((s, n) => s + n, 0);
  return { ...c, members: c.members?.map((m) => ({ ...m })), roster_count: total, roster_retrieved: coopInsights.retrieved };
}

const DAY = 86_400_000;
const isoDate = (offsetDays: number) => new Date(Date.now() + offsetDays * DAY).toISOString().slice(0, 10);

function L(
  id: string,
  supplier_id: string,
  contract_id: string | null,
  source: Source,
  sku: string,
  title: string,
  category: Category,
  unit_price: number,
  unit: string,
  lead_time_days: number,
  detail?: string,
): Listing {
  return {
    id,
    supplier_id,
    contract_id,
    source,
    sku,
    title,
    category,
    unit_price,
    unit,
    lead_time_days,
    extracted_item_id: null,
    marketplace_ids: ["mkt_riverbend"],
    detail,
  };
}

export function seed(): Db {
  const db: Db = {
    agency: {
      id: "ag_riverbend",
      name: "City of Riverbend",
      population: 85_000,
      budget: 240_000_000,
      quick_buy_threshold: 10_000,
      preferences: { local: true, mbe: true, sustainable: false },
      departments: [
        { id: "dept_parks", name: "Parks and Recreation", address: "410 Willow St, Riverbend, OR 97390" },
        { id: "dept_admin", name: "City Hall Administration", address: "100 Main St, Riverbend, OR 97390" },
        { id: "dept_pw", name: "Public Works", address: "2200 Industrial Way, Riverbend, OR 97390" },
        { id: "dept_police", name: "Police", address: "55 Court Ave, Riverbend, OR 97390" },
        { id: "dept_library", name: "Library", address: "301 Elm St, Riverbend, OR 97390" },
      ],
    },
    marketplaces: [
      { id: "mkt_riverbend", agency_name: "City of Riverbend", distance_miles: 0 },
      { id: "mkt_harper", agency_name: "Harper County", distance_miles: 12 },
      { id: "mkt_millbrook", agency_name: "Town of Millbrook", distance_miles: 8 },
      { id: "mkt_lakeview", agency_name: "Lakeview School District", distance_miles: 15 },
    ],
    suppliers: [
      {
        id: "sup_riverside",
        name: "Riverside Office Supply",
        city: "Riverbend",
        state: "OR",
        is_local: true,
        certifications: ["MBE"],
        verified: { insurance: true, bond: true },
        edge_tier: "position",
        rating: 4.7,
        review_count: 42,
        sponsored: false,
        categories: ["Office supplies", "Furniture", "Janitorial"],
      },
      {
        id: "sup_national",
        name: "National Furniture Co.",
        city: "Grand Rapids",
        state: "MI",
        is_local: false,
        certifications: [],
        verified: { insurance: true, bond: false },
        // Spec lists National as Discover, but the demo script needs its listing
        // sponsored, which requires Win or Position. Its sponsorship is a placement
        // (furniture, any state) in db.placements.
        edge_tier: "win",
        rating: 4.2,
        review_count: 118,
        sponsored: false,
        categories: ["Furniture"],
      },
      {
        id: "sup_cascade",
        name: "Cascade Commercial Furniture",
        city: "Portland",
        state: "OR",
        is_local: false,
        certifications: [],
        verified: { insurance: true, bond: true },
        edge_tier: "discover",
        rating: 4.4,
        review_count: 67,
        sponsored: false,
        categories: ["Furniture"],
      },
      {
        id: "sup_cleanline",
        name: "CleanLine Janitorial Supply",
        city: "Riverbend",
        state: "OR",
        is_local: true,
        certifications: ["WBE"],
        verified: { insurance: true, bond: false },
        edge_tier: "discover",
        rating: 4.5,
        review_count: 23,
        sponsored: false,
        categories: ["Janitorial"],
      },
      {
        id: "sup_techsource",
        name: "TechSource Government Solutions",
        city: "Austin",
        state: "TX",
        is_local: false,
        certifications: [],
        verified: { insurance: true, bond: true },
        edge_tier: "win",
        rating: 4.3,
        review_count: 205,
        sponsored: false,
        categories: ["IT hardware", "Software and services"],
      },
      {
        id: "sup_patriot",
        name: "Patriot Safety & Uniform",
        city: "Norfolk",
        state: "VA",
        is_local: false,
        certifications: ["SDVOB"],
        verified: { insurance: true, bond: false },
        edge_tier: "discover",
        rating: 4.6,
        review_count: 88,
        sponsored: false,
        categories: ["Safety and uniforms"],
      },
      {
        id: "sup_metromart",
        name: "Metro Mart Business",
        city: "Riverbend",
        state: "OR",
        is_local: true,
        certifications: [],
        verified: { insurance: false, bond: false },
        edge_tier: "discover",
        rating: 4.1,
        review_count: 15,
        sponsored: false,
        categories: ["Office supplies"],
      },
      {
        id: "sup_evergreen",
        name: "Evergreen Site Works",
        city: "Riverbend",
        state: "OR",
        is_local: true,
        certifications: ["DBE"],
        verified: { insurance: true, bond: true },
        edge_tier: "discover",
        rating: 4.8,
        review_count: 9,
        sponsored: false,
        categories: ["Public works materials", "Facilities and MRO"],
      },
    ],
    reviews: [
      { id: "rev_01", supplier_id: "sup_riverside", agency_name: "City of Riverbend", rating: 5, text: "Delivered 60 stacking chairs to the senior center two days early and set them up. Invoice matched the PO to the penny.", date: "2026-09-14" },
      { id: "rev_02", supplier_id: "sup_riverside", agency_name: "Harper County", rating: 5, text: "Our go-to for office supplies. Online ordering is simple and they flag when a contract price changes.", date: "2026-08-30" },
      { id: "rev_03", supplier_id: "sup_riverside", agency_name: "Town of Millbrook", rating: 4, text: "Good pricing on furniture. One backordered file cabinet took three weeks, but they kept us posted.", date: "2026-08-02" },
      { id: "rev_04", supplier_id: "sup_riverside", agency_name: "Lakeview School District", rating: 5, text: "Handled a 400-classroom back-to-school order without a single substitution.", date: "2026-07-21" },
      { id: "rev_05", supplier_id: "sup_riverside", agency_name: "City of Riverbend", rating: 4, text: "Responsive rep. Would like more sustainable paper options on contract.", date: "2026-06-10" },
      { id: "rev_06", supplier_id: "sup_riverside", agency_name: "Port of Riverbend", rating: 5, text: "Quick turnaround on breakroom restock every month. Always on time.", date: "2026-05-18" },
      { id: "rev_07", supplier_id: "sup_riverside", agency_name: "Harper County", rating: 5, text: "Their MBE certification helped us hit our diverse spend goal for the year.", date: "2026-04-03" },
      { id: "rev_08", supplier_id: "sup_riverside", agency_name: "Riverbend Water District", rating: 4, text: "Solid partner. Delivery windows could be narrower.", date: "2026-02-27" },
      { id: "rev_09", supplier_id: "sup_national", agency_name: "City of Ashford", rating: 4, text: "Large selection and co-op pricing made procurement easy. Freight was slow.", date: "2026-07-11" },
      { id: "rev_10", supplier_id: "sup_national", agency_name: "Harper County", rating: 4, text: "Tables held up well at the fairgrounds through a full summer season.", date: "2026-05-29" },
      { id: "rev_11", supplier_id: "sup_cleanline", agency_name: "City of Riverbend", rating: 5, text: "Local, fast, and they train our custodial staff on new products.", date: "2026-08-19" },
      { id: "rev_12", supplier_id: "sup_cascade", agency_name: "Town of Millbrook", rating: 4, text: "State contract pricing is good. Order portal is dated but works.", date: "2026-06-22" },
    ],
    contracts: [
      {
        id: "ctr_riv_own",
        supplier_id: "sup_riverside",
        source: "own_contract",
        owner: "City of Riverbend",
        title: "Office supplies and furniture",
        contract_number: "RB-2024-117",
        start: "2024-07-01",
        end: "2027-06-30",
        piggybackable: true,
        piggyback_clause_text: "Other public agencies may purchase under the terms of this agreement with the Contractor's consent.",
        payment_terms: "Net 30",
        delivery_terms: "FOB destination, inside delivery",
        marketplace_ids: ["mkt_riverbend"],
        source_document_id: null,
        onboarding_billed: false,
        vehicle: "Riverbend", verification: "demo", eligibility: { states: ["OR"], note: "Oregon public agencies (other agencies piggyback with the supplier's consent)" },
      },
      {
        id: "ctr_riv_state",
        supplier_id: "sup_riverside",
        source: "state_contract",
        owner: "State of Oregon DAS",
        title: "Breakroom and hospitality supplies",
        contract_number: "PA-4410-BR",
        start: "2025-01-01",
        end: "2027-12-31",
        piggybackable: true,
        piggyback_clause_text: "Available to all ORCPP members.",
        payment_terms: "Net 30",
        delivery_terms: "FOB destination",
        marketplace_ids: ["mkt_riverbend"],
        source_document_id: null,
        onboarding_billed: true,
        vehicle: "ORCPP", verification: "demo", eligibility: { states: ["OR"], note: "Oregon public agencies in the ORCPP program" },
      },
      {
        id: "ctr_cleanline_own",
        supplier_id: "sup_cleanline",
        source: "own_contract",
        owner: "City of Riverbend",
        title: "Custodial supplies",
        contract_number: "RB-2023-042",
        start: "2023-12-15",
        end: isoDate(45),
        piggybackable: false,
        piggyback_clause_text: "",
        payment_terms: "Net 30",
        delivery_terms: "FOB destination",
        marketplace_ids: ["mkt_riverbend"],
        source_document_id: null,
        onboarding_billed: true,
        vehicle: "Riverbend", verification: "demo", eligibility: { states: ["OR"], agencies: ["City of Riverbend"], note: "City of Riverbend only" },
      },
      {
        id: "ctr_cascade_state",
        supplier_id: "sup_cascade",
        source: "state_contract",
        owner: "State of Oregon DAS",
        title: "Statewide furniture",
        contract_number: "PA-5120-FN",
        start: "2025-03-01",
        end: "2028-02-28",
        piggybackable: true,
        piggyback_clause_text: "Available to all ORCPP members.",
        payment_terms: "Net 30",
        delivery_terms: "FOB destination",
        marketplace_ids: ["mkt_riverbend"],
        source_document_id: null,
        onboarding_billed: true,
        vehicle: "ORCPP", verification: "demo", eligibility: { states: ["OR"], note: "Oregon public agencies in the ORCPP program" },
      },
      {
        id: "ctr_natl_coop",
        supplier_id: "sup_national",
        source: "coop_contract",
        owner: "Western States Purchasing Cooperative",
        title: "Furniture and related services",
        contract_number: "WSPC-FN-0923",
        start: "2024-01-01",
        end: "2028-12-31",
        piggybackable: true,
        piggyback_clause_text: "Any public agency may use this contract upon registering with the Cooperative.",
        payment_terms: "Net 45",
        delivery_terms: "FOB destination, curbside",
        marketplace_ids: ["mkt_riverbend"],
        source_document_id: null,
        onboarding_billed: true,
        vehicle: "WSPC", verification: "demo", eligibility: { states: "any", note: "any public agency registered with the Cooperative" },
      },
      {
        id: "ctr_tech_reseller",
        supplier_id: "sup_techsource",
        source: "reseller",
        owner: "Authorized reseller under NASPO-style master agreement",
        title: "IT hardware and peripherals",
        contract_number: "TS-MA-7781",
        start: "2025-06-01",
        end: "2028-05-31",
        piggybackable: true,
        piggyback_clause_text: "Authorized for participating entities in member states.",
        payment_terms: "Net 30",
        delivery_terms: "FOB destination",
        marketplace_ids: ["mkt_riverbend"],
        source_document_id: null,
        onboarding_billed: true,
        vehicle: "Reseller", verification: "demo", eligibility: { states: "any", note: "participating public entities" },
      },
      {
        id: "ctr_patriot_gsa",
        supplier_id: "sup_patriot",
        source: "gsa",
        owner: "GSA Schedule 84 (Cooperative Purchasing)",
        title: "Safety equipment and uniforms",
        contract_number: "GS-07F-0412X",
        start: "2022-10-01",
        end: "2027-09-30",
        piggybackable: true,
        piggyback_clause_text: "Available to state and local governments under the Cooperative Purchasing program.",
        payment_terms: "Net 30",
        delivery_terms: "FOB origin",
        marketplace_ids: ["mkt_riverbend"],
        source_document_id: null,
        onboarding_billed: true,
        vehicle: "GSA", verification: "demo", eligibility: { states: "any", note: "state and local governments through GSA Cooperative Purchasing" },
      },
    ],
    documents: [],
    extracted: [],
    listings: [
      // Own contract: Riverside Office Supply
      L("lst_001", "sup_riverside", "ctr_riv_own", "own_contract", "RVS-FT6", "Folding table, 6 ft, heavy-duty", "Furniture", 264, "ea", 10, "Blow-molded top, steel frame, 1,000 lb rated"),
      L("lst_002", "sup_riverside", "ctr_riv_own", "own_contract", "RVS-SC01", "Stacking chair, poly shell", "Furniture", 48, "ea", 10),
      L("lst_003", "sup_riverside", "ctr_riv_own", "own_contract", "RVS-10010", "Copy paper, letter, 10-ream case", "Office supplies", 46.8, "cs", 2, "92 bright, 20 lb"),
      L("lst_004", "sup_riverside", "ctr_riv_own", "own_contract", "RVS-20112", "Ballpoint pens, black, box of 12", "Office supplies", 5.4, "bx", 2),
      L("lst_005", "sup_riverside", "ctr_riv_own", "own_contract", "RVS-DK60", "Desk, 60 x 30 in, laminate", "Furniture", 389, "ea", 14),
      L("lst_006", "sup_riverside", "ctr_riv_own", "own_contract", "RVS-TC22", "Task chair, mesh back", "Furniture", 219, "ea", 10),
      L("lst_007", "sup_riverside", "ctr_riv_own", "own_contract", "RVS-FC4", "File cabinet, 4-drawer, vertical", "Furniture", 310, "ea", 14),
      L("lst_008", "sup_riverside", "ctr_riv_own", "own_contract", "RVS-WB46", "Whiteboard, 4 x 6 ft, magnetic", "Office supplies", 189, "ea", 7),
      // Own contract: CleanLine (expires in 45 days)
      L("lst_009", "sup_cleanline", "ctr_cleanline_own", "own_contract", "CL-4045", "Trash liners, 40-45 gal, case of 250", "Janitorial", 38.5, "cs", 3),
      L("lst_010", "sup_cleanline", "ctr_cleanline_own", "own_contract", "CL-MSC1", "Multi-surface cleaner concentrate, 1 gal", "Janitorial", 21.75, "gal", 3),
      L("lst_011", "sup_cleanline", "ctr_cleanline_own", "own_contract", "CL-PT12", "Paper towels, roll, case of 12", "Janitorial", 44, "cs", 3),
      L("lst_012", "sup_cleanline", "ctr_cleanline_own", "own_contract", "CL-HSF", "Hand soap, foam refill, 1200 mL", "Janitorial", 14.2, "ea", 3),
      L("lst_013", "sup_cleanline", "ctr_cleanline_own", "own_contract", "CL-MH24", "Wet mop head, 24 oz", "Janitorial", 6.95, "ea", 3),
      // State contract: Cascade Commercial Furniture
      L("lst_014", "sup_cascade", "ctr_cascade_state", "state_contract", "CCF-T72", "Folding table, 6 ft, blow-molded", "Furniture", 259, "ea", 21, "Standard duty, 750 lb rated"),
      L("lst_015", "sup_cascade", "ctr_cascade_state", "state_contract", "CCF-FC4", "Folding chair, steel, 4-pack", "Furniture", 112, "pk", 21),
      L("lst_016", "sup_cascade", "ctr_cascade_state", "state_contract", "CCF-CT8", "Conference table, 8 ft", "Furniture", 640, "ea", 28),
      L("lst_017", "sup_cascade", "ctr_cascade_state", "state_contract", "CCF-LS2", "Lounge seating, 2-seat", "Furniture", 890, "ea", 35),
      // State contract: Riverside breakroom
      L("lst_018", "sup_riverside", "ctr_riv_state", "state_contract", "RVS-CF2", "Coffee, ground, 2 lb", "Office supplies", 18.4, "ea", 2),
      L("lst_019", "sup_riverside", "ctr_riv_state", "state_contract", "RVS-CP12", "Paper cups, 12 oz, case of 1000", "Office supplies", 62, "cs", 3),
      L("lst_020", "sup_riverside", "ctr_riv_state", "state_contract", "RVS-RF3", "Breakroom refrigerator, compact", "Facilities and MRO", 279, "ea", 10),
      // Co-op: National Furniture Co.
      L("lst_021", "sup_national", "ctr_natl_coop", "coop_contract", "NFC-6FT", "Folding table, 6 ft, commercial", "Furniture", 249, "ea", 18, "Plastic top, 800 lb rated"),
      L("lst_022", "sup_national", "ctr_natl_coop", "coop_contract", "NFC-8FT", "Folding table, 8 ft, commercial", "Furniture", 289, "ea", 18),
      L("lst_023", "sup_national", "ctr_natl_coop", "coop_contract", "NFC-ACT", "Activity table, adjustable height", "Furniture", 310, "ea", 21),
      L("lst_024", "sup_national", "ctr_natl_coop", "coop_contract", "NFC-CRT", "Table storage cart, mobile", "Furniture", 199, "ea", 18),
      L("lst_025", "sup_national", "ctr_natl_coop", "coop_contract", "NFC-STK", "Stacking chair, upholstered", "Furniture", 54, "ea", 18),
      // Reseller: TechSource
      L("lst_026", "sup_techsource", "ctr_tech_reseller", "reseller", "TS-LT14", "Laptop, 14 in, business class", "IT hardware", 1089, "ea", 7),
      L("lst_027", "sup_techsource", "ctr_tech_reseller", "reseller", "TS-DOCK", "Docking station, USB-C", "IT hardware", 189, "ea", 5),
      L("lst_028", "sup_techsource", "ctr_tech_reseller", "reseller", "TS-MN24", "Monitor, 24 in", "IT hardware", 159, "ea", 5),
      L("lst_029", "sup_techsource", "ctr_tech_reseller", "reseller", "TS-RGT", "Rugged tablet, field use", "IT hardware", 1420, "ea", 10),
      L("lst_030", "sup_techsource", "ctr_tech_reseller", "reseller", "TS-SW24", "Network switch, 24-port", "IT hardware", 612, "ea", 7),
      // GSA: Patriot Safety & Uniform
      L("lst_031", "sup_patriot", "ctr_patriot_gsa", "gsa", "PSU-V2", "Safety vest, hi-vis, Class 2", "Safety and uniforms", 9.8, "ea", 7),
      L("lst_032", "sup_patriot", "ctr_patriot_gsa", "gsa", "PSU-HH1", "Hard hat, Type 1", "Safety and uniforms", 16.5, "ea", 7),
      L("lst_033", "sup_patriot", "ctr_patriot_gsa", "gsa", "PSU-GL12", "Work gloves, cut-resistant, dozen", "Safety and uniforms", 58, "dz", 7),
      L("lst_034", "sup_patriot", "ctr_patriot_gsa", "gsa", "PSU-FA50", "First aid kit, 50-person", "Safety and uniforms", 74, "ea", 7),
      L("lst_035", "sup_patriot", "ctr_patriot_gsa", "gsa", "PSU-RJ", "Rain jacket, hi-vis", "Safety and uniforms", 42, "ea", 10),
      // No approval: Metro Mart (off-contract small purchase)
      L("lst_036", "sup_metromart", null, "no_approval", "MM-PNC12", "Pencils, #2, box of 12", "Office supplies", 3.29, "bx", 1),
      L("lst_037", "sup_metromart", null, "no_approval", "MM-PP500", "Printer paper, letter, 500 sheets", "Office supplies", 8.99, "ream", 1),
      L("lst_038", "sup_metromart", null, "no_approval", "MM-SN33", "Sticky notes, 3 x 3 in, 12-pack", "Office supplies", 11.49, "pk", 1),
      L("lst_039", "sup_metromart", null, "no_approval", "MM-AA24", "Batteries, AA, 24-pack", "Office supplies", 17.99, "pk", 1),
      L("lst_040", "sup_metromart", null, "no_approval", "MM-FAN12", "Desk fan, 12 in", "Facilities and MRO", 34.99, "ea", 1),
    ],
    requests: [],
    orders: [],
    solicitations: [
      {
        id: "sol_001",
        title: "Lighting upgrade, City Hall parking structure",
        scope: "Replace 220 metal-halide fixtures with high-efficiency fixtures, including disposal, controls and utility rebate paperwork.",
        quantity: "220 fixtures",
        est_budget: 185_000,
        criteria: ["Price (40%)", "Energy savings and rebate support (25%)", "Experience with public facilities (20%)", "Schedule (15%)"],
        piggybackable: true,
        status: "closed",
        category: "Facilities and MRO",
        awarded_supplier_id: null,
        awarded_listing_id: null,
      },
      {
        id: "sol_002",
        title: "Gymnasium floor refinishing, Westside rec center",
        scope: "Sand, seal and re-stripe 7,800 sq ft maple floor during the August closure.",
        quantity: "7,800 sq ft",
        est_budget: 42_000,
        criteria: ["Price (50%)", "Schedule (30%)", "References (20%)"],
        piggybackable: true,
        status: "closed",
        category: "Facilities and MRO",
        awarded_supplier_id: null,
        awarded_listing_id: null,
      },
      {
        id: "sol_003",
        title: "Playground safety surfacing, poured-in-place rubber",
        scope: "Supply and install poured-in-place rubber safety surfacing at three neighborhood parks.",
        quantity: "9,600 sq ft",
        est_budget: 210_000,
        criteria: ["Price (40%)", "Certified installer (25%)", "Warranty (20%)", "Local preference (15%)"],
        piggybackable: true,
        status: "awarded",
        category: "Public works materials",
        awarded_supplier_id: "sup_evergreen",
        awarded_listing_id: null,
        awarded_price: 19.75,
        awarded_unit: "sq ft",
      },
      {
        id: "sol_004",
        title: "Body-worn camera program",
        scope: "Cameras, docking, evidence storage and training for 90 sworn officers.",
        quantity: "90 officers",
        est_budget: 420_000,
        criteria: ["Technical fit (35%)", "Price (30%)", "Data security (25%)", "Support (10%)"],
        piggybackable: false,
        status: "open",
        category: "Software and services",
        awarded_supplier_id: null,
        awarded_listing_id: null,
      },
      {
        id: "sol_005",
        title: "Street tree pruning, annual service",
        scope: "Pruning of approximately 1,400 street trees on a three-year rotation.",
        quantity: "1,400 trees / yr",
        est_budget: 96_000,
        criteria: ["Price (45%)", "ISA-certified arborists (35%)", "Safety record (20%)"],
        piggybackable: true,
        status: "open",
        category: "Professional services",
        awarded_supplier_id: null,
        awarded_listing_id: null,
      },
      {
        id: "sol_006",
        title: "Ice arena dehumidification and refrigeration service",
        scope: "Annual maintenance of the Riverbend ice arena refrigeration plant and dehumidifiers.",
        quantity: "1 facility",
        est_budget: 58_000,
        criteria: ["Price (40%)", "Ammonia system certification (35%)", "Response time (25%)"],
        piggybackable: false,
        status: "closed",
        category: "Facilities and MRO",
        awarded_supplier_id: null,
        awarded_listing_id: null,
      },
      {
        id: "sol_007",
        title: "Custodial supplies, three-year term",
        scope: "Can liners, paper products, hand soap, floor care chemicals and mops for 14 City facilities, with monthly delivery and on-site product training.",
        quantity: "14 facilities",
        est_budget: 165_000,
        criteria: ["Price on a market basket (45%)", "Delivery and fill rate (25%)", "Sustainable products (15%)", "Local preference (15%)"],
        piggybackable: true,
        status: "closed",
        category: "Janitorial",
        awarded_supplier_id: "sup_cleanline",
        awarded_listing_id: null,
      },
    ],
    peers: [
      { id: "peer_01", agency_name: "Harper County", distance_miles: 12, listing_title: "Folding table, 6 ft, commercial heavy-duty (heavier model, 1,200 lb rated)", category: "Furniture", unit_price: 279, supplier_id: "sup_national", rating: 4.6, piggybackable: true, date: "2026-05-14", note: "Used at the fairgrounds; 120 tables" },
      { id: "peer_02", agency_name: "Town of Millbrook", distance_miles: 8, listing_title: "Stacking chair, poly shell, 4-leg", category: "Furniture", unit_price: 46, supplier_id: "sup_riverside", rating: 4.5, piggybackable: true, date: "2026-03-02" },
      { id: "peer_03", agency_name: "Lakeview School District", distance_miles: 15, listing_title: "Laptop, 14 in, business class", category: "IT hardware", unit_price: 1049, supplier_id: "sup_techsource", rating: 4.2, piggybackable: false, date: "2026-07-30" },
      { id: "peer_04", agency_name: "Harper County", distance_miles: 12, listing_title: "Safety vest, hi-vis, Class 3", category: "Safety and uniforms", unit_price: 12.4, supplier_id: "sup_patriot", rating: 4.7, piggybackable: true, date: "2026-06-11" },
      { id: "peer_05", agency_name: "City of Ashford", distance_miles: 22, listing_title: "Trash liners, 40-45 gal, case of 250", category: "Janitorial", unit_price: 34.9, supplier_id: "sup_cleanline", rating: 4.4, piggybackable: true, date: "2026-08-08" },
      { id: "peer_06", agency_name: "Town of Millbrook", distance_miles: 8, listing_title: "Copy paper, letter, 10-ream case", category: "Office supplies", unit_price: 44.1, supplier_id: "sup_riverside", rating: 4.8, piggybackable: true, date: "2026-09-19" },
      { id: "peer_07", agency_name: "Lakeview School District", distance_miles: 15, listing_title: "Whiteboard, 4 x 8 ft, porcelain", category: "Office supplies", unit_price: 265, supplier_id: "sup_national", rating: 4.3, piggybackable: false, date: "2026-02-15" },
      { id: "peer_08", agency_name: "City of Ashford", distance_miles: 22, listing_title: "Monitor, 24 in", category: "IT hardware", unit_price: 149, supplier_id: "sup_techsource", rating: 4.1, piggybackable: true, date: "2026-04-27" },
    ],
    revenue: [],
    unmet: [
      { id: "um_01", agency_name: "Harper County", search_text: "pickleball court resurfacing", category: "Facilities and MRO", date: "2026-10-21" },
      { id: "um_02", agency_name: "Town of Millbrook", search_text: "standing desk converters", category: "Furniture", date: "2026-10-18" },
      { id: "um_03", agency_name: "Lakeview School District", search_text: "ADA-compliant picnic tables", category: "Furniture", date: "2026-10-15" },
      { id: "um_04", agency_name: "City of Ashford", search_text: "compostable food service ware", category: "Office supplies", date: "2026-10-12" },
      { id: "um_05", agency_name: "Harper County", search_text: "bilingual wayfinding signage printing", category: "Office supplies", date: "2026-10-09" },
      { id: "um_06", agency_name: "City of Riverbend", search_text: "ergonomic split keyboards", category: "IT hardware", date: "2026-10-06" },
      { id: "um_07", agency_name: "Town of Millbrook", search_text: "electric leaf blowers", category: "Facilities and MRO", date: "2026-10-02" },
      { id: "um_08", agency_name: "Lakeview School District", search_text: "acoustic panels for library", category: "Furniture", date: "2026-09-28" },
      { id: "um_09", agency_name: "Harper County", search_text: "snow plow cutting edges", category: "Fleet and parts", date: "2026-09-24" },
      { id: "um_10", agency_name: "City of Ashford", search_text: "drone bridge inspection services", category: "Professional services", date: "2026-09-20" },
    ],
    upcoming: [
      { id: "up_01", agency_name: "Harper County", title: "Courthouse office furniture refresh", category: "Furniture", due: "2026-11-20", est_value: 140_000 },
      { id: "up_02", agency_name: "Lakeview School District", title: "District-wide classroom supplies, 2027-28", category: "Office supplies", due: "2026-12-05", est_value: 310_000 },
      { id: "up_03", agency_name: "Town of Millbrook", title: "Custodial supplies, three-year term", category: "Janitorial", due: "2026-12-12", est_value: 75_000 },
    ],
    expiring: [
      { id: "ex_01", agency_name: "City of Riverbend", title: "Custodial supplies (RB-2023-042)", category: "Janitorial", incumbent: "CleanLine Janitorial Supply", expires: isoDate(45) },
      { id: "ex_02", agency_name: "City of Ashford", title: "Office supplies", category: "Office supplies", incumbent: "Metro Mart Business", expires: "2027-01-31" },
      { id: "ex_03", agency_name: "Harper County", title: "Library furniture", category: "Furniture", incumbent: "National Furniture Co.", expires: "2027-02-28" },
    ],
    attention: [],
    apps: [
      { id: "app_bond", name: "Surety bond quote", partner: "BondLine", blurb: "Bid, performance and payment bond quotes in minutes, sized to the solicitation.", started: false },
      { id: "app_pofin", name: "PO financing", partner: "Fundbridge", blurb: "Get paid on approved government POs in 48 hours instead of net 30.", started: false },
      { id: "app_catalog", name: "Catalog content service", partner: "ListRight", blurb: "Product photos, specs and category tagging for every listing you publish.", started: false },
      { id: "app_cert", name: "Certification renewal", partner: "CertPath", blurb: "Track and renew MBE, WBE and DBE certifications before they lapse.", started: false },
      { id: "app_coi", name: "Insurance certificate tracking", partner: "COI Desk", blurb: "Keep certificates of insurance current for every agency you serve.", started: false },
    ],
    recent: [
      { title: "Stacking chair, poly shell", supplier: "Riverside Office Supply", date: "2026-10-14", qty: 60, listing_id: "lst_002" },
      { title: "Trash liners, 40-45 gal, case of 250", supplier: "CleanLine Janitorial Supply", date: "2026-10-09", qty: 12, listing_id: "lst_009" },
      { title: "Safety vest, hi-vis, Class 2", supplier: "Patriot Safety & Uniform", date: "2026-09-30", qty: 40, listing_id: "lst_031" },
      { title: "First aid kit, 50-person", supplier: "Patriot Safety & Uniform", date: "2026-09-22", qty: 6, listing_id: "lst_034" },
    ],
    shares: [],
    quotes: [],
    quote_rounds: [],
    coops: SEED_COOPS.map(withRosterCount),
    clicks: [],
    // Riverbend runs a city marketplace, so its setup is already done.
    memberships: [{ agency: "City of Riverbend", coop_id: "coop_wspc", source: "detected", evidence: "list", confirmed: true }],
    referrals: [],
    impressions: [],
    price_list_reads: [],
    // Harmon Lake has used four of its five free RFPs this year, so the limit shows in one click.
    agency_settings: [{ agency: "Harmon Lake Township", plan: "free", rfp_year: new Date().getFullYear(), rfp_used: 4, ad_free: false }],
    invites: [],
    handoffs: [],
    carts: [],
    // National Furniture's sponsorship, as a targeted placement: furniture, any state.
    placements: [{ id: "plc_001", supplier_id: "sup_national", category: "Furniture", state: "any", created_at: new Date().toISOString() }],
    session: { preference_answer: null, spend_dashboard_enabled: true, acting_supplier_id: "sup_riverside", buyer: null },
    counters: { revenue: 0, request: 0, order: 1040, solicitation: 7, contract: 0, listing: 40, doc: 0, item: 0, attention: 0, placement: 1 },
  };

  // Demo verification results for the fictional suppliers (real companies show "not checked yet").
  const VERIFY: Record<string, { samRenewsIn: number; certExpiresIn?: number }> = {
    sup_riverside: { samRenewsIn: 210, certExpiresIn: 40 },
    sup_national: { samRenewsIn: 300 },
    sup_cascade: { samRenewsIn: 180 },
    sup_cleanline: { samRenewsIn: 150, certExpiresIn: 365 },
    sup_techsource: { samRenewsIn: 90 },
    sup_patriot: { samRenewsIn: 240, certExpiresIn: 500 },
    sup_metromart: { samRenewsIn: 18 },
    sup_evergreen: { samRenewsIn: 330, certExpiresIn: 280 },
  };
  for (const sup of db.suppliers) if (VERIFY[sup.id]) sup.checks = demoChecks(sup, VERIFY[sup.id]);
  // The fictional suppliers already run their storefronts in the demo, so they're claimed.
  for (const sup of db.suppliers)
    if (VERIFY[sup.id]) sup.claim = { name: "Storefront owner (demo)", email: `owner@${sup.id.replace("sup_", "")}.example`, at: new Date().toISOString(), status: "verified" };
  addServiceListingDemo(db);
  // Off-contract suppliers pay a listing fee to appear; MetroMart's is current.
  const feeThrough = new Date(Date.now() + 300 * 86_400_000).toISOString().slice(0, 10);
  for (const sup of db.suppliers)
    if (db.listings.some((l) => l.supplier_id === sup.id) && db.listings.filter((l) => l.supplier_id === sup.id).every((l) => l.source === "no_approval")) sup.listing_fee_through = feeThrough;
  seedOrderHistory(db);

  addTylerCatalog(db);
  addMaximus(db);
  addCarahsoftLeads(db);
  addNaspoCitizenEngagement(db);
  addComputerEquipment(db);
  addNaspoParks(db);
  addNaspoLocalAdopters(db);
  if (!process.env.AGORA_SKIP_CATALOG_CORRECTIONS) applyCatalogCorrections(db);
  for (const c of db.contracts) if (c.source === "coop_contract") c.coop_id ??= coopIdForVehicle(c.vehicle);
  fireMonthlyLines(db);
  return db;
}

/** Tyler Technologies' March 2025 price catalog, imported by
 * scripts/import-price-catalog.mjs. Only population-banded rows that fit this
 * agency are listed, so a buyer sees one price per product. */
function addTylerCatalog(db: Db) {
  db.suppliers.push({
    id: "sup_tyler",
    name: "Tyler Technologies",
    city: "Plano",
    state: "TX",
    is_local: false,
    certifications: [],
    verified: { insurance: false, bond: false },
    edge_tier: "discover",
    rating: 0, // no peer reviews seeded for a real vendor
    review_count: 0,
    sponsored: false,
    categories: ["Software and services", "Professional services"],
    website: "tylertech.com",
    profile: {
      tagline: "Software for courts, public safety, payments, records and open data",
      about:
        "Tyler Technologies sells software and services to state and local governments. Its Agora storefront carries the 100 products a city, county or school district is most likely to buy from its NASPO ValuePoint price list, from resident engagement and online payments to dispatch, jury management, permitting and open data.",
      featured_families: [],
      disclaimer:
        "Example storefront. Built by Agora from Tyler's public NASPO ValuePoint and NJSTART price files; not written or endorsed by Tyler Technologies.",
    },
  });
  const ar3764 = naspoCitizenEngagement.awards.find((a) => a.master_agreement === "AR3764")!;
  db.contracts.push({
    id: "ctr_tyler_naspo",
    supplier_id: "sup_tyler",
    source: "coop_contract",
    owner: `NASPO ValuePoint (lead state ${naspoCitizenEngagement.lead_state})`,
    title: `${naspoCitizenEngagement.portfolio}: platform management and master data management`,
    contract_number: "AR3764",
    start: ar3764.awarded ?? "",
    end: ar3764.expires ?? "",
    piggybackable: true,
    piggyback_clause_text: "",
    payment_terms: "Per your state's participating addendum",
    delivery_terms: "Software delivered electronically; services scheduled with the vendor",
    marketplace_ids: ["mkt_riverbend"],
    source_document_id: null,
    onboarding_billed: true,
    vehicle: "NASPO ValuePoint",
    verification: "source_document",
    pricing_basis: "published_price",
    source_url: ar3764.naspo_url,
    eligibility: {
      states: ar3764.pa_states,
      note: `public entities in the ${ar3764.pa_states.length} states with a participating addendum`,
      requires: "Your state's participating addendum (some cover state agencies only)",
    },
    documents: [
      ...(ar3764.documents.master_agreement ? [{ label: "Master agreement AR3764", url: ar3764.documents.master_agreement }] : []),
      ...ar3764.documents.price_files.map((url) => ({ label: "Price catalog, September 2026", url })),
      { label: "Supplier page on NASPO ValuePoint", url: ar3764.naspo_url },
    ],
  });
  db.contracts.push({
    id: "ctr_tyler_catalog",
    supplier_id: "sup_tyler",
    source: "state_contract",
    owner: "State of New Jersey (NJSTART)",
    title: "Tyler Technologies price catalog, March 2025",
    contract_number: "26-TELE-114629",
    start: "2025-03-01",
    end: "",
    piggybackable: false,
    piggyback_clause_text: "",
    payment_terms: "Per contract",
    delivery_terms: "Software delivered electronically; services scheduled with the vendor",
    marketplace_ids: ["mkt_riverbend"],
    source_document_id: null,
    onboarding_billed: true,
    vehicle: "NJSTART",
    verification: "source_document",
    pricing_basis: "published_price",
    master_agreement: "NASPO ValuePoint AR3764",
    adopts: "ctr_tyler_naspo",
    catalog_id: "con_nj_26-TELE-114629",
    relation_note:
      "New Jersey's participating addendum M4027 to NASPO AR3764. Its price file has the same products at the same prices as the NASPO catalog (203 of 204 rows match).",
    eligibility: { states: ["NJ"], note: "New Jersey state agencies and local public entities" },
  });
  // Tyler's national co-op award: a discount off list, so it carries no prices.
  db.contracts.push({
    id: "ctr_tyler_sourcewell",
    supplier_id: "sup_tyler",
    source: "coop_contract",
    owner: "Sourcewell",
    title: "Tyler Technologies software and services",
    contract_number: "060624-TTI",
    start: "",
    end: "",
    piggybackable: true,
    piggyback_clause_text: "",
    payment_terms: "Per quote",
    delivery_terms: "Per quote",
    marketplace_ids: ["mkt_riverbend"],
    source_document_id: null,
    onboarding_billed: true,
    vehicle: "Sourcewell",
    verification: "research_lead",
    pricing_basis: "discount_from_list",
    covers_supplier_catalog: true,
    source_url: "https://www.sourcewell-mn.gov/cooperative-purchasing/060624-TTI",
    eligibility: { states: "any", note: "government, education and nonprofit agencies nationwide", requires: "Free Sourcewell membership" },
  });
  let n = 0;
  // Only the 100 featured products (scripts/feature-tyler.mjs), under the plain
  // names from scripts/name-tyler.mjs; the rest stay in the file. Tiers are
  // listed smallest first, so the tier picker reads in order.
  const featured = tylerCatalog.items.filter((i) => i.featured && !i.hidden);
  const familyOrder = new Map<string, number>();
  featured.forEach((i) => familyOrder.has(i.family) || familyOrder.set(i.family, familyOrder.size));
  const size = (i: (typeof featured)[number]) => {
    const t = (i.tier ?? "").replace(/,/g, "");
    const m = t.match(/\d+(?:\.\d+)?/);
    if (!m) return 0;
    const n = Number(m[0]);
    // "Population 1–5 million" is a million-scale band; "500000–1 million" is not.
    return t.includes("million") && n < 1000 ? n * 1e6 : n;
  };
  featured.sort((a, b) => familyOrder.get(a.family)! - familyOrder.get(b.family)! || size(a) - size(b) || a.unit_price - b.unit_price);
  const sku = (s: string) => s.replace(/\s+/g, "").toUpperCase();
  const naspoRow = new Map(tylerNaspo.items.map((i) => [`${sku(i.sku)}|${i.title.replace(/\s+/g, " ").trim().toLowerCase()}`, i]));
  for (const item of featured) {
    const band = item.band;
    const onNaspo = naspoRow.get(`${sku(item.sku)}|${item.title.replace(/\s+/g, " ").trim().toLowerCase()}`);
    n++;
    db.listings.push({
      id: `lst_t${String(n).padStart(4, "0")}`,
      contract_id: onNaspo ? "ctr_tyler_naspo" : "ctr_tyler_catalog",
      supplier_id: "sup_tyler",
      source: onNaspo ? "coop_contract" : "state_contract",
      sku: item.sku,
      title: item.tier ? `${item.name} (${item.tier})` : (item.name ?? item.title),
      category: item.category as Category,
      unit_price: onNaspo?.unit_price ?? item.unit_price,
      unit: item.unit,
      lead_time_days: item.unit === "hr" ? 10 : 14,
      extracted_item_id: null,
      marketplace_ids: ["mkt_riverbend"],
      detail: item.summary ?? item.detail,
      // The catalog's own wording stays searchable alongside the plain name.
      keywords: `${item.path} ${item.title}`,
      path: item.path,
      family: item.family,
      variant: item.tier ?? undefined,
      band: band ? { min: band.min, max: band.max ?? null, label: band.label } : null,
    });
  }
  // Products the storefront leads with, one from each of the lines cities buy most.
  const lead = [
    "Jury management software",
    "Computer-aided dispatch: police, one jurisdiction",
    "Permitting and licensing software (per user)",
    "Online payments: ACH bank transfers",
    "Open data portal",
    "Police records management system",
  ];
  const tyler = db.suppliers.find((x) => x.id === "sup_tyler")!;
  tyler.profile!.featured_families = lead
    .map((name) => db.listings.find((l) => l.supplier_id === "sup_tyler" && (l.title === name || l.title.startsWith(`${name} (`)))?.family)
    .filter((f): f is string => !!f);
}

/** Maximus US Services on NJSTART 26-TELE-115813, adopted from NASPO ValuePoint
 * master agreement AR3758. Rates checked against the scanned Attachment C price
 * schedule (2 pages). */
function addMaximus(db: Db) {
  db.suppliers.push({
    id: "sup_maximus",
    name: "Maximus US Services",
    city: "Tysons",
    state: "VA",
    is_local: false,
    certifications: [],
    verified: { insurance: false, bond: false },
    edge_tier: "discover",
    rating: 0,
    review_count: 0,
    sponsored: false,
    categories: ["Professional services", "Software and services"],
  });
  db.contracts.push({
    id: "ctr_maximus_njstart",
    supplier_id: "sup_maximus",
    source: "state_contract",
    owner: "State of New Jersey (NJSTART)",
    title: "Platform management and social listening",
    contract_number: "26-TELE-115813",
    start: "",
    end: "",
    piggybackable: false,
    piggyback_clause_text: "",
    payment_terms: "Per contract",
    delivery_terms: "Services scheduled with the vendor",
    marketplace_ids: ["mkt_riverbend"],
    source_document_id: null,
    onboarding_billed: true,
    vehicle: "NJSTART",
    verification: "source_document",
    pricing_basis: "published_price",
    master_agreement: "NASPO ValuePoint AR3758",
    catalog_id: "con_nj_26-TELE-115813",
    relation_note: "New Jersey's adoption of NASPO ValuePoint AR3758, per the NJSTART price schedule.",
    eligibility: { states: ["NJ"], note: "New Jersey state agencies and local public entities" },
  });
  const rows: [string, string, string, string, number, string, Category][] = [
    ["max:platform", "Platform management services", "AR3758 / PM-0", "Project Manager", 210.39, "hr", "Professional services"],
    ["max:platform", "Platform management services", "AR3758 / PM-1", "Developer", 184.4, "hr", "Professional services"],
    ["max:platform", "Platform management services", "AR3758 / PM-2", "Development Manager", 204.51, "hr", "Professional services"],
    ["max:platform", "Platform management services", "AR3758 / PM-3", "Software Engineer", 169.46, "hr", "Professional services"],
    ["max:platform", "Platform management services", "AR3758 / PM-4", "Process Architect", 163.0, "hr", "Professional services"],
    ["max:platform", "Platform management services", "AR3758 / PM-5", "Tester", 199.81, "hr", "Professional services"],
    ["max:platform", "Platform management services", "AR3758 / PM-6", "Analyst", 143.8, "hr", "Professional services"],
    ["max:platform", "Platform management services", "AR3758 / PM-7", "Subject Matter Expert", 127.23, "hr", "Professional services"],
    ["max:platform", "Platform management services", "AR3758 / PM-8", "Project Lead", 180.18, "hr", "Professional services"],
    ["max:hosting", "Platform licenses and hosting", "AR3758 / PM-LH", "Licenses & Hosting", 6680.08, "mo", "Software and services"],
    ["max:social", "Social listening", "AR3758 / SL-0", "Operations Analysis", 127.49, "hr", "Software and services"],
    ["max:social", "Social listening", "AR3758 / SL-1", "Data Science", 165.86, "hr", "Software and services"],
    ["max:social", "Social listening", "AR3758 / SL-2", "Project Lead", 180.18, "hr", "Software and services"],
    ["max:social", "Social listening", "AR3758 / SL-3", "Social Listening Interactions", 1.64, "interaction", "Software and services"],
  ];
  rows.forEach(([family, title, sku, variant, price, unit, category], i) => {
    db.listings.push({
      id: `lst_m${String(i + 1).padStart(3, "0")}`,
      contract_id: "ctr_maximus_njstart",
      supplier_id: "sup_maximus",
      source: "state_contract",
      sku,
      title,
      category,
      unit_price: price,
      unit,
      lead_time_days: 14,
      extracted_item_id: null,
      marketplace_ids: ["mkt_riverbend"],
      detail:
        family === "max:social"
          ? "Social listening analysis using ML/NLP models, with staffing and AWS hosting included in the per-interaction rate."
          : family === "max:hosting"
            ? "Monthly fixed fee for platform licenses and hosting."
            : "Hourly labor categories for platform delivery, development, architecture, testing and project support.",
      keywords: `Maximus platform management digital government social listening resident engagement ${variant}`,
      family,
      variant,
      band: null,
    });
  });
}

/** Carahsoft vehicles located in research but with no price files loaded yet.
 * Listed so the contract directory shows them as leads, never as prices. */
function addCarahsoftLeads(db: Db) {
  db.suppliers.push({
    id: "sup_carahsoft",
    name: "Carahsoft Technology Corp.",
    city: "Reston",
    state: "VA",
    is_local: false,
    certifications: [],
    verified: { insurance: false, bond: false },
    edge_tier: "discover",
    rating: 0,
    review_count: 0,
    sponsored: false,
    categories: ["Software and services"],
  });
  const lead = (id: string, owner: string, number: string, url: string, note: string) =>
    db.contracts.push({
      id,
      supplier_id: "sup_carahsoft",
      source: "reseller",
      owner,
      title: "Government software reseller catalog",
      contract_number: number,
      start: "",
      end: "",
      piggybackable: true,
      piggyback_clause_text: "",
      payment_terms: "Per quote",
      delivery_terms: "Per quote",
      marketplace_ids: ["mkt_riverbend"],
      source_document_id: null,
      onboarding_billed: true,
      vehicle: owner.split(" ")[0],
      verification: "research_lead",
      pricing_basis: "quote",
      source_url: url,
      eligibility: { states: "any", note },
    });
  lead("ctr_carahsoft_iowa", "Iowa / NASPO ValuePoint AR2472", "2024-BUS-0226", "https://bidopportunities.iowa.gov/Home/ContractInfo?contractId=39e5d203-5faa-4e4a-a031-eca76be5ae6f", "states that have adopted NASPO ValuePoint AR2472");
  lead("ctr_carahsoft_coretrust", "CoreTrust", "24COR-018GR", "https://www.carahsoft.com/buy/slg-contracts/coretrust-24cor-018gr", "CoreTrust members");
}

/** NASPO ValuePoint's Citizen Engagement Platforms portfolio (lead state Utah,
 * solicitation KM21-47), read from naspovaluepoint.org by
 * scripts/import-naspo.mjs. Tyler's award (AR3764) is loaded with its prices
 * above; the rest are listed with their real terms and participating states but
 * no prices, since their price files aren't loaded. */
function addNaspoCitizenEngagement(db: Db) {
  const portfolio = naspoCitizenEngagement;
  const supplierFor: Record<string, string> = { AR3764: "sup_tyler", AR3758: "sup_maximus" };
  for (const a of portfolio.awards) {
    if (!a.master_agreement || a.master_agreement === "AR3764") continue;
    let supplierId = supplierFor[a.master_agreement];
    if (!supplierId) {
      supplierId = `sup_naspo_${a.master_agreement.toLowerCase()}`;
      db.suppliers.push({
        id: supplierId,
        name: a.supplier.replace(/,? (Inc|LLC|Corp)\.?$/, ""),
        city: "",
        state: "",
        is_local: false,
        certifications: [],
        verified: { insurance: false, bond: false },
        edge_tier: "discover",
        rating: 0,
        review_count: 0,
        sponsored: false,
        categories: ["Software and services"],
        website: a.website ?? undefined,
      });
    }
    const scope = a.scope.map((c) => c.replace(/^Category \d+: /, "")).join(", ");
    db.contracts.push({
      id: `ctr_naspo_${a.master_agreement.toLowerCase()}`,
      supplier_id: supplierId,
      source: "coop_contract",
      owner: `NASPO ValuePoint (lead state ${portfolio.lead_state})`,
      title: `${portfolio.portfolio}: ${scope.toLowerCase()}`,
      contract_number: a.master_agreement,
      start: a.awarded ?? "",
      end: a.expires ?? "",
      piggybackable: true,
      piggyback_clause_text: "",
      payment_terms: "Per your state's participating addendum",
      delivery_terms: "Per quote",
      marketplace_ids: ["mkt_riverbend"],
      source_document_id: null,
      onboarding_billed: true,
      vehicle: "NASPO ValuePoint",
      verification: "source_document",
      pricing_basis: "quote",
      covers_supplier_catalog: true,
      source_url: a.naspo_url,
      relation_note: a.documents.price_files.length
        ? "NASPO ValuePoint publishes a price file for this award; it isn't loaded into Agora yet, so the supplier quotes."
        : "No price file is posted for this award; the supplier quotes.",
      eligibility: {
        states: a.pa_states,
        note: a.pa_states.length
          ? `public entities in states with a participating addendum (${a.pa_states.join(", ")})`
          : "states that sign a participating addendum (none listed yet)",
        requires: "Your state's participating addendum",
      },
      documents: [
        ...(a.documents.master_agreement ? [{ label: `Master agreement ${a.master_agreement}`, url: a.documents.master_agreement }] : []),
        ...a.documents.price_files.map((url) => ({ label: "Price file", url })),
        { label: "Supplier page on NASPO ValuePoint", url: a.naspo_url },
      ],
    });
  }
}

/** Where the co-op catalog (seed/catalog/reconcile.json, built by scripts/import-catalog.ts)
 * confirms or corrects a seeded co-op contract: dates the co-op publishes, NASPO's
 * participating states, the co-op's own page for the contract, and contract numbers
 * that disagree with the co-op's index (Dell's NASPO award is 23004, not 23026). Flagged
 * differences are left alone and listed on /data. */
function applyCatalogCorrections(db: Db) {
  for (const c of catalogReconcile.confirmations) {
    const contract = db.contracts.find((x) => x.id === c.contract_id);
    if (contract) contract.catalog_id = c.catalog_contract;
  }
  for (const fix of catalogReconcile.corrections) {
    if (fix.action !== "apply") continue;
    const c = db.contracts.find((x) => x.id === fix.contract_id);
    if (!c) continue;
    if (fix.field === "end") c.end = fix.catalog;
    else if (fix.field === "start") c.start = fix.catalog;
    else if (fix.field === "states" && c.eligibility) {
      const states = fix.catalog.split(", ");
      c.eligibility = { ...c.eligibility, states, note: `public entities in the ${states.length} states with a participating addendum` };
    } else if (fix.field === "source_url") {
      if (c.source_url && !(c.documents ?? []).some((d) => d.url === c.source_url)) (c.documents ??= []).push({ label: "Earlier link", url: c.source_url });
      c.source_url = fix.catalog;
      (c.documents ??= []).unshift({ label: "Supplier page on the co-op's site", url: fix.catalog });
    } else if (fix.field === "contract_number") {
      const was = c.contract_number;
      c.contract_number = fix.catalog;
      c.relation_note = `${fix.note} Agora had ${was}, from the supplier's own posted document.${c.relation_note ? ` ${c.relation_note}` : ""}`;
    }
  }
}

/** NASPO ValuePoint's Parks and Recreation Equipment and Installation portfolio, from
 * the Contract Access tab of the co-op workbook (scripts/import-coop-data.ts). Each
 * award lists the states with a participating addendum and links each addendum. Terms
 * and dates aren't in the workbook, so these are research leads, quote only. */
function addNaspoParks(db: Db) {
  const { parks, source } = naspoAccess;
  for (const a of parks.awards) {
    const slug = a.supplier.toLowerCase().replace(/\bdba\b.*$/, "").replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 40);
    const supplierId = `sup_parks_${slug}`;
    const name = /\bdba\b/i.test(a.supplier) ? a.supplier.split(/\bdba\b/i)[1].trim() : a.supplier.replace(/,? (Inc|LLC|Co|Corp)\.?(,? LLC)?$/i, "");
    db.suppliers.push({
      id: supplierId,
      name,
      city: "",
      state: "",
      is_local: false,
      certifications: [],
      verified: { insurance: false, bond: false },
      edge_tier: "discover",
      rating: 0,
      review_count: 0,
      sponsored: false,
      categories: ["Facilities and MRO"],
    });
    db.contracts.push({
      id: `ctr_naspo_parks_${slug}`,
      supplier_id: supplierId,
      source: "coop_contract",
      owner: "NASPO ValuePoint",
      title: `${parks.portfolio}: playgrounds, park and recreation equipment`,
      scope: "playground play structure park recreation equipment installation shade structure surfacing site furnishings outdoor fitness splash pad",
      contract_number: a.master_agreement || "Parks and Recreation award",
      start: "",
      end: "",
      piggybackable: true,
      piggyback_clause_text: "",
      payment_terms: "Per your state's participating addendum",
      delivery_terms: "Per quote, including installation",
      marketplace_ids: [],
      source_document_id: null,
      onboarding_billed: true,
      vehicle: "NASPO ValuePoint",
      verification: "research_lead",
      pricing_basis: "quote",
      covers_supplier_catalog: true,
      source_url: source,
      relation_note: "Agreement number as listed on NASPO ValuePoint's portfolio page; confirm the current term and your state's participating addendum before ordering.",
      eligibility: {
        states: a.pa_states,
        note: `public entities in states with a participating addendum (${a.pa_states.join(", ")})`,
        requires: "Your state's participating addendum",
      },
      documents: [
        { label: "Parks and Recreation portfolio on NASPO ValuePoint", url: source },
        ...a.addenda.map((d) => ({ label: `Participating addendum, ${d.state}`, url: d.url })),
      ],
    });
  }
}

/** Local governments that signed their own NASPO participating addendum (San Joaquin
 * County, City of Albany…): they may use every award in that portfolio even where their
 * state hasn't signed. */
function addNaspoLocalAdopters(db: Db) {
  const portfolioOf = (c: Db["contracts"][number]) =>
    c.vehicle !== "NASPO ValuePoint" ? null : c.title.startsWith("Citizen Engagement") ? "Citizen engagement" : c.title.startsWith("Parks and Recreation") ? "Parks and recreation" : null;
  for (const c of db.contracts) {
    const p = portfolioOf(c);
    const adopters = p ? naspoAccess.adopters.filter((a) => a.portfolio === p).map((a) => ({ name: a.name, state: a.state })) : [];
    if (adopters.length && c.eligibility) c.eligibility.adopters = adopters;
  }
}

/** Laptop and computer contracts on NASPO ValuePoint and Sourcewell, for the
 * co-op membership demo. Master agreement numbers come from public documents
 * (a Hawaii SPO vendor list, Dell's posted master agreement, a Sourcewell CDW
 * rate card); terms aren't confirmed, so they're research leads and quote only. */
function addComputerEquipment(db: Db) {
  const HAWAII_LIST =
    "https://spo.hawaii.gov/wp-content/uploads/2026/Vendor-List-24-03-Change-No.-21-NASPO-Computer-Equipment-Desktop-Laptops-Tablets-Servers-Storage-including-Related-Peripherals-Services-07-23-2026-2remediated.pdf";
  const supplier = (id: string, name: string, city: string, state: string, website: string) =>
    db.suppliers.push({ id, name, city, state, is_local: false, certifications: [], verified: { insurance: false, bond: false }, edge_tier: "discover", rating: 0, review_count: 0, sponsored: false, categories: ["IT hardware"], website });
  supplier("sup_dell", "Dell Technologies", "Round Rock", "TX", "dell.com");
  supplier("sup_hp", "HP Inc.", "Palo Alto", "CA", "hp.com");
  supplier("sup_lenovo", "Lenovo", "Morrisville", "NC", "lenovo.com");
  supplier("sup_apple", "Apple", "Cupertino", "CA", "apple.com");
  supplier("sup_cdw", "CDW Government", "Vernon Hills", "IL", "cdwg.com");
  supplier("sup_ideal", "Ideal System Solutions", "Minneapolis", "MN", "idealssi.com");

  const base = {
    piggybackable: true,
    piggyback_clause_text: "",
    delivery_terms: "Per quote",
    marketplace_ids: [] as string[],
    source_document_id: null,
    onboarding_billed: true,
    verification: "research_lead" as const,
    pricing_basis: "quote" as const,
    start: "",
    end: "",
  };
  const naspo = (id: string, supplier_id: string, number: string, url: string, docLabel: string) =>
    db.contracts.push({
      ...base,
      id,
      supplier_id,
      source: "coop_contract",
      owner: "NASPO ValuePoint (lead state Minnesota)",
      title: "Computer Equipment: desktops, laptops, tablets, servers and storage",
      scope: "notebook computer pc chromebook monitor peripheral rugged",
      contract_number: number,
      payment_terms: "Per your state's participating addendum",
      vehicle: "NASPO ValuePoint",
      source_url: url,
      relation_note: "Master agreement number from public documents; confirm the current term and your state's participating addendum before ordering.",
      eligibility: { states: "any", note: "public entities in states with a participating addendum to the Computer Equipment portfolio", requires: "Your state's participating addendum" },
      documents: [{ label: docLabel, url }],
    });
  naspo("ctr_naspo_ce_dell", "sup_dell", "23026", "https://www.delltechnologies.com/asset/en-us/solutions/oem-solutions/legal-pricing/dell-naspo-master-agreement-23026.pdf", "Dell's posted master agreement 23026");
  naspo("ctr_naspo_ce_hp", "sup_hp", "23011", HAWAII_LIST, "Hawaii SPO vendor list, NASPO Computer Equipment");
  naspo("ctr_naspo_ce_lenovo", "sup_lenovo", "23013", HAWAII_LIST, "Hawaii SPO vendor list, NASPO Computer Equipment");
  naspo("ctr_naspo_ce_apple", "sup_apple", "23003", HAWAII_LIST, "Hawaii SPO vendor list, NASPO Computer Equipment");

  const sourcewell = (id: string, supplier_id: string, number: string, url: string, note: string) =>
    db.contracts.push({
      ...base,
      id,
      supplier_id,
      source: "coop_contract",
      owner: "Sourcewell",
      title: "Technology products and services with related solutions",
      scope: "computer hardware notebook mobile device desktop tablet software support",
      contract_number: number,
      payment_terms: "Per quote",
      vehicle: "Sourcewell",
      pricing_basis: "discount_from_list",
      source_url: url,
      relation_note: note,
      eligibility: { states: "any", note: "government, education and nonprofit agencies nationwide", requires: "Free Sourcewell membership" },
      documents: [{ label: "Sourcewell contract document", url }],
    });
  sourcewell(
    "ctr_sw_cdw",
    "sup_cdw",
    "121923-CDW",
    "https://files.sourcewell.org/public/Shared%20Documents/Solicitations/10827/00005730/Additional%20Documents/121923%20CDW%20Product%20Rate%20Card%20August%202026.pdf",
    "Research lead (unverified): CDW's August 2026 rate card lists 5% off notebooks and mobile devices.",
  );
  sourcewell("ctr_sw_ideal", "sup_ideal", "121923-IDL", "https://www.idealssi.com/sourcewell/", "Research lead (unverified): computer hardware, software and support; listed maturity February 27, 2028.");
}

/** A few of Riverbend's earlier orders at different stages, so the oversight table
 * and reconciliation have something in them before the demo places anything. */
function seedOrderHistory(db: Db) {
  const at = (daysAgo: number, hour = 10) => {
    const d = new Date(Date.now() - daysAgo * 86_400_000);
    d.setHours(hour, 0, 0, 0);
    return d.toISOString();
  };
  const make = (
    n: number,
    listingId: string,
    quantity: number,
    department: string,
    requester: string,
    payment: "pcard" | "po",
    steps: [OrderStatus, number, string][],
  ): Order => {
    const listing = db.listings.find((l) => l.id === listingId)!;
    const total = Math.round(listing.unit_price * quantity * 100) / 100;
    const last = steps[steps.length - 1][0];
    return {
      id: `RB-${payment === "po" ? "PO" : "PC"}-${n}`,
      request_id: null,
      listing_id: listingId,
      quantity,
      total,
      payment,
      status: last,
      department,
      created_at: at(steps[0][1]),
      requester,
      cart_id: null,
      gl_code: glCode(db, department),
      events: steps.map(([status, daysAgo, note]) => ({ status, at: at(daysAgo), note })),
      ...(steps.some(([s]) => s === "invoiced") ? { invoice: { number: `INV-${n}`, amount: total } } : {}),
    };
  };
  db.orders.push(
    make(1036, "lst_009", 12, "Public Works", "Luis Ortega", "pcard", [
      ["placed", 9, "Ordered on the P-card; charged when it ships"],
      ["shipped", 8, "CleanLine Janitorial Supply shipped it"],
    ]),
    make(1035, "lst_031", 40, "Police", "Sgt. Amy Cole", "pcard", [
      ["placed", 16, "Ordered on the P-card; charged when it ships"],
      ["shipped", 14, "Patriot Safety & Uniform shipped it"],
      ["delivered", 12, "Received by Police"],
    ]),
    make(1034, "lst_002", 60, "Parks and Recreation", "Dana Whitfield", "po", [
      ["pending_approval", 33, "PO created and sent for approval"],
      ["approved", 32, "PO approved by Marcus Reyes, Purchasing"],
      ["shipped", 26, "Riverside Office Supply shipped it"],
      ["delivered", 24, "Received by Parks and Recreation"],
      ["invoiced", 21, "Invoice INV-1034 matches the PO and the receipt"],
    ]),
    make(1033, "lst_034", 6, "Library", "Priya Nair", "pcard", [
      ["placed", 52, "Ordered on the P-card; charged when it ships"],
      ["shipped", 51, "Patriot Safety & Uniform shipped it"],
      ["delivered", 49, "Received by Library"],
      ["reconciled", 40, "Card charge matched to the receipt and coded to 100-450-6100"],
    ]),
  );
}

/** A fictional Metroplex window-cleaning company with a service listing: services by quote, a service area, past public work and
 * a certification it claims. The company is invented; the governments its past work names are real records in Agora's directory,
 * matched the same way a supplier's own entries are (one names a government that doesn't exist, to show an unmatched entry). Its
 * certification starts self-reported: a live check finds no such company on the Comptroller's list, as it should. */
function addServiceListingDemo(db: Db) {
  const at = new Date().toISOString();
  const work = (agency: string, what: string, year: number) => {
    const g = matchGovernment(agency, "TX");
    return {
      id: `pw_demo_${agency.toLowerCase().replace(/[^a-z]+/g, "_")}`,
      agency: g?.name ?? agency,
      state: "TX",
      what,
      year,
      url: null,
      match: g ? { directory_id: g.id, name: g.name, ...(g.county ? { county: g.county } : {}), entity_type: g.entity_type, how: "name" as const } : null,
      added_at: at,
    };
  };
  const metroplex = REGIONS.find((r) => r.state === "TX")!.counties;
  db.suppliers.push({
    id: "sup_bluebonnet",
    name: "Bluebonnet Pane Window Care",
    city: "Arlington",
    state: "TX",
    is_local: false,
    certifications: [],
    verified: { insurance: false, bond: false },
    edge_tier: "discover",
    rating: 0,
    review_count: 0,
    sponsored: false,
    categories: ["Janitorial", "Facilities and MRO"],
    claim: { name: "Storefront owner (demo)", email: "owner@bluebonnet.example", at, status: "verified" },
    profile: {
      tagline: "Commercial window cleaning across the Metroplex",
      about: "A fictional demo company: commercial and public-building window cleaning, high-rise rope access and exterior pressure washing for cities, counties and school districts in the Dallas–Fort Worth area.",
      disclaimer: "Demo supplier. The company is fictional; its past work and certification are illustrations. The governments named are real records in Agora's directory, matched as a supplier's own entries would be.",
    },
    services: [
      { id: "svc_demo_windows", name: "Commercial window cleaning", detail: "Interior and exterior glass for offices, libraries, recreation centers and schools, on a schedule or one visit.", aliases: ["window washing", "glass cleaning"], price: null },
      { id: "svc_demo_highrise", name: "High-rise window cleaning", detail: "Rope access and lifts for buildings over three stories.", aliases: ["rope access window washing"], price: null },
      { id: "svc_demo_pressure", name: "Pressure washing", detail: "Building exteriors, sidewalks, plazas and parking structures.", aliases: ["power washing"], price: null },
    ],
    service_area: { state: "TX", counties: metroplex.filter((c) => ["Dallas", "Tarrant", "Collin", "Denton", "Johnson", "Ellis"].includes(c)) },
    past_work: [
      work("City of Arlington", "Exterior window cleaning, central library and two recreation centers", 2025),
      work("Tarrant County", "Quarterly window cleaning, county administration building", 2024),
      work("Grand Prairie ISD", "Summer window cleaning, 14 campuses", 2024),
      work("Trinity Basin Utility Authority", "Pressure washing, pump station exteriors", 2023),
    ],
    certification_claims: [{ id: "cert_demo_cmbl", kind: "tx_cmbl_small_business", label: "Texas small business (CMBL)", issuer: "Texas Comptroller, Centralized Master Bidders List", claimed_at: at }],
  });
}
