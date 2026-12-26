// Data model for the Agora prototype. Mirrors section 5 of the build spec.

export type Source =
  | "own_contract"
  | "state_contract"
  | "coop_contract"
  | "reseller"
  | "gsa"
  | "no_approval";

export type ContractSource = Exclude<Source, "no_approval">;

export type EdgeTier = "discover" | "win" | "position";

export type Role = "buyer" | "procurement" | "supplier";

export type EntityType = "municipality" | "county" | "school_district" | "special_district" | "state_agency" | "higher_education" | "tribal";

/** Who is buying, asked at intake. Decides which contracts they may use. */
export interface Buyer {
  name: string;
  /** Two-letter state code. */
  state: string;
  entity_type: EntityType;
  population: number | null;
  /** Website domain, matched against co-op member lists to detect memberships. */
  domain?: string;
  /** The government's id in Agora's co-op directory (lib/directory.ts), when picked from it. */
  directory_id?: string;
}

/** Who may buy from a contract vehicle. */
export interface Eligibility {
  /** Two-letter state codes, or "any" for national co-ops. */
  states: string[] | "any";
  entity_types?: EntityType[];
  /** Only these named agencies (an agency's own, non-piggybackable contract). */
  agencies?: string[];
  /** Plain-language rule shown to buyers, e.g. "New Jersey public entities". */
  note: string;
  /** Anything the buyer must have first, e.g. a free co-op membership. */
  requires?: string;
  /** Local governments that signed their own participating addendum, outside the listed states. */
  adopters?: { name: string; state: string }[];
}

export type Payer = "local_government" | "supplier" | "card_network" | "partner";

export const CATEGORIES = [
  "Office supplies",
  "Furniture",
  "Janitorial",
  "IT hardware",
  "Software and services",
  "Facilities and MRO",
  "Fleet and parts",
  "Public works materials",
  "Safety and uniforms",
  "Professional services",
  "Other",
] as const;
export type Category = (typeof CATEGORIES)[number];

export interface Agency {
  id: string;
  name: string;
  population: number;
  budget: number;
  quick_buy_threshold: number;
  preferences: { local: boolean; mbe: boolean; sustainable: boolean };
  departments: { id: string; name: string; address: string }[];
}

export interface CityMarketplace {
  id: string;
  agency_name: string;
  distance_miles: number;
}

export interface Supplier {
  id: string;
  name: string;
  city: string;
  state: string;
  is_local: boolean;
  certifications: string[];
  verified: { insurance: boolean; bond: boolean };
  edge_tier: EdgeTier;
  rating: number;
  review_count: number;
  sponsored: boolean;
  categories: Category[];
  /** A featured storefront's own copy. Absent for a basic storefront. */
  profile?: SupplierProfile;
  /** The checks behind the Verified badge. Only demo suppliers carry results. */
  checks?: VerificationCheck[];
  /** Someone from the company has claimed this storefront. */
  claim?: SupplierClaim;
  /** Paid storefront plan: a profile ($500/yr) or a profile with a catalog ($1,500/yr). */
  plan?: SupplierPlan;
  /** Off-contract suppliers pay a listing fee to appear; their listings show only while it's current. */
  listing_fee_through?: string;
  website?: string;
  /** The services a supplier offers, for buyers searching for a service (lib/service-listing.ts). Free for now; could become part of a paid plan. */
  services?: SupplierService[];
  /** Where the supplier works: counties in one state, named as the government directory names them. */
  service_area?: { state: string; counties: string[] };
  /** Public work the supplier says it has done, each matched against the government directory. */
  past_work?: PastWork[];
  /** Certifications the supplier claims, each with the result of a live check where Agora can run one. */
  certification_claims?: CertificationClaim[];
}

export interface SupplierService {
  id: string;
  name: string;
  detail?: string;
  /** Other words buyers use for it: "window cleaning" for window washing. */
  aliases?: string[];
  /** A fixed package price, when the supplier offers one; otherwise the service is priced by quote. */
  price?: { amount: number; unit: string } | null;
}

/** A public contract or purchase the supplier lists. Self-reported; `match` says whether the government is in Agora's directory. */
export interface PastWork {
  id: string;
  /** The government as the supplier named it. */
  agency: string;
  state: string;
  what: string;
  year: number | null;
  /** Where the award can be read: a council agenda, an award notice, a purchase order. */
  url?: string | null;
  /** The directory record it matched, by the supplier's pick or by name within the state; null when none did. */
  match: { directory_id: string; name: string; county?: string; entity_type: EntityType; how: "picked" | "name" } | null;
  added_at: string;
}

export type CertificationKind = "tx_cmbl_small_business" | "tx_vethub" | "other";

/** A certification as the supplier claims it, and what a live check of the issuing registry found. */
export interface CertificationClaim {
  id: string;
  kind: CertificationKind;
  /** As the supplier names it: "Texas small business (CMBL)", "NCTRCA SBE". */
  label: string;
  /** Who issues it. */
  issuer: string;
  claimed_at: string;
  /** The latest live check. Absent until one runs; kinds with no registry Agora can query stay self-reported. */
  check?: CertificationCheck;
}

export interface CertificationCheck {
  /** confirmed: the registry lists the company with the claimed status. not_listed: the registry has the company, without it.
   * not_found: no company by that name. unreachable: the registry didn't answer. */
  status: "confirmed" | "not_listed" | "not_found" | "unreachable";
  checked_at: string;
  source: string;
  source_url: string;
  /** What the registry lists, kept to the company's name, city and status flags (no contacts, no vendor ID). */
  listed?: { name: string; city: string | null; small_business: boolean | null; cmbl: string | null; vethub: string | null };
  /** How many companies matched the name, when more than one did. */
  matches?: number;
  note?: string;
}

export interface SupplierProfile {
  tagline: string;
  about: string;
  /** Families (Listing.family) shown first on the storefront. */
  featured_families?: string[];
  /** Shown under the storefront header, e.g. where the content comes from. */
  disclaimer?: string;
}

export interface Review {
  id: string;
  supplier_id: string;
  agency_name: string;
  rating: number;
  text: string;
  date: string;
  response?: string;
}

export interface Contract {
  id: string;
  supplier_id: string;
  source: ContractSource;
  owner: string;
  title: string;
  contract_number: string;
  start: string;
  end: string;
  piggybackable: boolean;
  piggyback_clause_text: string;
  payment_terms: string;
  delivery_terms: string;
  marketplace_ids: string[];
  source_document_id: string | null;
  /** Whether option 2 (onboarding) has been billed for this contract. */
  onboarding_billed: boolean;
  /** Short purchasing-program name shown on routes, e.g. "NJSTART", "Sourcewell". */
  vehicle?: string;
  eligibility?: Eligibility;
  /** How a buyer gets a price: a published schedule, a discount off list, or a quote. */
  pricing_basis?: "published_price" | "discount_from_list" | "quote";
  /** Where the terms come from: a source document we hold, research to verify, or demo data. */
  verification?: "source_document" | "research_lead" | "demo" | "agency_register";
  source_url?: string;
  /** Master agreement other states can adopt, e.g. "NASPO ValuePoint AR3758". */
  master_agreement?: string;
  /** Route covers every product the supplier sells (e.g. a discount-off-list co-op award). */
  covers_supplier_catalog?: boolean;
  /** A state's participating addendum to another contract in Agora, at that contract's published prices. */
  adopts?: string;
  /** Plain-language note on how this contract relates to others, shown on product pages. */
  relation_note?: string;
  /** Source documents: master agreement, price files, participating addenda. */
  documents?: { label: string; url: string }[];
  /** The same contract in the co-op catalog (lib/catalog.ts), so search doesn't show it twice. */
  catalog_id?: string;
  /** The co-op that awarded it (co-op contracts only). */
  coop_id?: string;
  /** Scope words beyond the title, e.g. the categories a master agreement covers. */
  scope?: string;
  /** Added from this agency's contract register; visible only to that agency. */
  register_of?: string;
  /** Not-to-exceed amount from the register, if given. */
  ceiling?: number;
}

/** A purchasing cooperative. Agora sends buyers to its contract pages rather
 * than selling through it, so the co-op sees the traffic, unless the co-op has
 * agreed to let its members buy inside Agora. */
export interface Coop {
  id: string;
  name: string;
  website: string;
  /** Whether the co-op shares its member list; no formal relationship without one. */
  member_list_status: "none" | "partial" | "full";
  /** Where the member list came from. "demo" lists are illustrative, not from the co-op. */
  member_list_source?: "co-op" | "scraped" | "demo" | "published";
  members?: CoopMember[];
  /** Governments on the co-op's published roster, held in the directory (lib/directory.ts), not in members. */
  roster_count?: number;
  /** When the published roster was retrieved. */
  roster_retrieved?: string;
  member_list_updated_at?: string;
  /** How agencies get on it: a membership, or their state signing a participating addendum (NASPO ValuePoint). */
  access?: "membership" | "state_addendum";
  /** Members may check out or request quotes in Agora. Off unless the co-op has agreed. */
  buy_in_agora: boolean;
  /** Plain-language status shown to Sovra ops. */
  note: string;
}

/** One government on a co-op's member list. Matched to agencies by website, or by name and state. */
export interface CoopMember {
  name: string;
  domain: string;
  state?: string;
}

/** How Agora knows about a membership, weakest to strongest. A roster listing says the
 * agency registered; the agency's own pages say it uses the co-op; a purchase shows it bought. */
export type MembershipEvidence = "list" | "roster" | "agency" | "purchase";

/** An agency's membership in a co-op: detected from a member list, or added by the agency. */
/** A signed participation agreement, as purchasing recorded it. */
export interface MembershipAgreement {
  /** YYYY-MM-DD. */
  signed_on: string;
  reference: string | null;
  recorded_by: string;
  recorded_at: string;
}

/** A published contract another government holds for the same thing, not open to this agency. */
export interface SimilarContract {
  id: string;
  /** The state, or the county that let it. */
  holder: string;
  program: string;
  number: string;
  title: string;
  supplier: string;
  end: string | null;
  where: "same_state" | "next_state" | "farther";
  state: string;
  others_on_award: number;
  /** Where its own text speaks of other agencies using it, when a document on file does. */
  shared: CheckSource | null;
}

export interface CoopMembership {
  agency: string;
  coop_id: string;
  source: "detected" | "manual";
  /** What the detection rests on. "list" is a member list uploaded to Agora (or a demo list). */
  evidence?: MembershipEvidence;
  /** The member ID the co-op or the agency published, when there is one. */
  member_id?: string;
  /** Where the evidence was published. */
  source_url?: string;
  /** The purchasing admin has confirmed it. Detected memberships count before confirmation. */
  confirmed: boolean;
  agreement?: MembershipAgreement;
}

/** A requester asked purchasing to get the agency onto a co-op contract. */
export interface Referral {
  id: string;
  request_id: string | null;
  contract_id: string;
  coop_id: string;
  agency: string;
  need: string;
  fit: number;
  /** The account that asked. */
  user_id?: string;
  created_at: string;
  /** Kept on the referral for catalog contracts, which live on the server, not in the db. */
  contract_number?: string;
  supplier?: string;
  /** The contract has its own page on the co-op's site. */
  has_link?: boolean;
}

/** A co-op contract shown in results, for traffic reporting. */
export interface Impression {
  request_id: string;
  contract_id: string;
  coop_id: string;
  agency: string | null;
  rank: number;
  fit: number;
  member: boolean;
  created_at: string;
}

/** Per-agency setup: plan, free-tier usage and whether staff see sponsored placements. */
/** How an agency buys, by size (lib/buying-rules.ts). */
export interface BuyingRules {
  /** Staff buy on their own under this. */
  quick_buy_limit: number;
  /** Quotes are required from this amount, for a purchase no contract covers. */
  quote_threshold: number;
  quotes_required: number;
  /** A formal bid is required from this amount. */
  bid_threshold: number;
  approvers: { quick_buy: string; quotes: string; formal: string };
  /** Co-op purchases need purchasing's sign-off first. */
  coop_signoff: boolean;
  /** The federal micro-purchase threshold the agency applies, or null to use the federal figure (FEDERAL_MICRO_PURCHASE in lib/buying-rules.ts). */
  federal_micro_purchase: number | null;
  /** Which thresholds start above their amount ("over $100,000") and not at it ("$100,000 or more"). */
  above?: { quotes?: boolean; bid?: boolean };
}

/** What one written rule is about. */
export type RuleKind = "discretion" | "quotes" | "formal" | "approval" | "coop" | "federal" | "paperwork";

/** Where a rule was read. `official` is the government's own document, read whole; `excerpt` is only a passage a search
 * returned, so it still has to be checked; `once` was read by Agora's metro research and not opened again; `upload` is a document a person handed over. */
export interface RuleSource {
  label: string;
  url: string | null;
  /** The document's own date, as a person would say it, or null. */
  dated: string | null;
  how: "official" | "excerpt" | "once" | "upload";
}

/** One rule, with the words it rests on (lib/local-rules.ts, lib/policy-read.ts). */
export interface PolicyRule {
  id: string;
  kind: RuleKind;
  /** The amount it starts at, and whether it starts above that amount or at it. */
  from: number | null;
  above: boolean;
  quotes?: number | null;
  /** Who approves. */
  who?: string | null;
  /** The approver is an elected body, so it takes a vote. */
  elected?: boolean;
  /** Where it only matters on one kind of route: a co-op's contract, or the agency's own competition. */
  route?: "coop" | "open";
  /** What a buyer does first on a co-op purchase, where the rule asks for something: a council resolution, a waiver. */
  step?: string;
  text: string;
  quote: string | null;
  source: RuleSource;
}

/** One government's written rules, as far as Agora has read them. */
export interface Policy {
  agency: string;
  state: string;
  read_on: string;
  rules: PolicyRule[];
  /** What was looked for and not found. */
  missing: string[];
  /** Where two sources disagree, or one may be out of date. */
  notes: string[];
}

export interface AgencySettings {
  agency: string;
  plan: "free" | "paid";
  /** Year the RFP counter covers; it resets when the year turns. */
  rfp_year: number;
  /** Solicitations published this year, counted against the free plan's limit. */
  rfp_used: number;
  /** Hide sponsored placements from staff (paid plans only). */
  ad_free: boolean;
  /** The agency's own buying rules, once set in /procurement/setup or taken from its policy on /rules. */
  rules?: BuyingRules;
  /** The written rules those figures were read from, with their passages. */
  policy?: Policy;
  /** The state of the agency whose rules these are: there is a Dallas County in five states. */
  rules_state?: string;
}

/** "Is this paid for with grant or federal money?" */
export type FundingAnswer = "yes" | "no" | "not_sure";


/** A requester asked the agency's purchasing admin to finish setup. */
export interface Invite {
  id: string;
  agency: string;
  email: string;
  request_id: string | null;
  /** The account that asked. */
  user_id?: string;
  created_at: string;
}

/** A solicitation sent somewhere other than RFP Lite: Sovra's full RFP tool or the agency's own. */
export interface RfpHandoff {
  id: string;
  agency: string;
  request_id: string;
  tool: "sovra_rfp" | "euna" | "opengov" | "bonfire";
  title: string;
  /** The account that asked. */
  user_id?: string;
  created_at: string;
}

/** One outbound click to a contract page, logged by the /go redirect. */
export interface ClickEvent {
  id: string;
  contract_id: string;
  coop_id: string | null;
  listing_id: string | null;
  request_id: string | null;
  buyer_name: string | null;
  url: string;
  created_at: string;
}

export interface ContractDocument {
  id: string;
  filename: string;
  mime_type: string;
  file_hash: string;
  uploaded_by_role: Role;
  /** The account that uploaded it, so a read that is never published can be cleared with the account. */
  uploaded_by?: string;
  uploaded_at: string;
  page_count: number;
  parse_status: "pending" | "parsed" | "failed";
  parse_summary: { items_found: number; items_accepted: number; items_unresolved: number };
}

export interface TierPrice {
  min_qty: number;
  unit_price: number;
}

export interface ExtractedItem {
  id: string;
  document_id: string;
  row_index: number;
  sku: string | null;
  description: string;
  unit: string;
  unit_price: number | null;
  tier_pricing: TierPrice[] | null;
  category: Category;
  confidence: number;
  source_excerpt: string;
  source_page: number | null;
  source_file: string;
  status: "pending" | "accepted" | "rejected" | "unresolved" | "do_not_list";
  listing_id: string | null;
  /** Parser notes shown to the reviewer, e.g. why confidence is low. */
  flags: string[];
  /** Existing Agora listing this row appears to duplicate. */
  duplicate_of_listing_id?: string | null;
  /** Earlier row in the same upload this row duplicates. */
  duplicate_of_row?: number | null;
  replace_existing?: boolean;
}

export interface ContractHeader {
  supplier_name: string;
  contract_number: string;
  owner: string;
  source: ContractSource;
  title: string;
  start: string;
  end: string;
  piggyback_clause_present: boolean;
  piggyback_clause_text: string;
  payment_terms: string;
  delivery_terms: string;
}

export interface Listing {
  id: string;
  contract_id: string | null;
  supplier_id: string;
  source: Source;
  sku: string;
  title: string;
  category: Category;
  unit_price: number;
  unit: string;
  lead_time_days: number;
  extracted_item_id: string | null;
  marketplace_ids: string[];
  /** Short spec line shown under the title. */
  detail?: string;
  /** Extra words search should match, e.g. a catalog's category path. */
  keywords?: string;
  /** Where the product sits in the vendor's catalog, shown under its name. */
  path?: string;
  /** Listings sharing a family are tiers of one product, shown as one card. */
  family?: string;
  /** This tier's label within its family, e.g. "50k - 150k" or "Developer". */
  variant?: string;
  /** Population band the price applies to, if any. */
  band?: { min: number; max: number | null; label: string } | null;
}

export interface QuoteRequest {
  id: string;
  listing_id: string;
  contract_id: string;
  buyer: Buyer;
  quantity: number;
  note: string;
  /** The account that asked. */
  user_id?: string;
  created_at: string;
}

export interface ParsedRequest {
  category: Category | null;
  item: string;
  quantity: number;
  deadline: string | null;
  department: string;
  est_total: number;
}

/** The blanks in a purchase that no record holds. */
export interface RequestDetails {
  /** The requester's name, when they aren't signed in. */
  from?: string | null;
  department?: string | null;
  purpose?: string | null;
  needed_by?: string | null;
  deliver_to?: string | null;
  account_code?: string | null;
}

export interface Request {
  id: string;
  raw_text: string;
  parsed: ParsedRequest;
  parse_mode: "llm" | "offline";
  preference_answer: "yes" | "no" | "always_ask" | null;
  created_at: string;
  outcome: "ordered" | "solicitation" | "abandoned" | null;
  /** Who made the search: an account id, or "v:<browser id>" before signing in. Seeded requests have none. */
  owner?: string;
  /** What the requester confirmed with the personal shopper (lib/shopper.ts): the catalog item, or null for "by quote". */
  shopper?: { listing_id: string | null; add_ons: { listing_id: string; quantity: number }[]; confirmed_at: string };
  /** A co-op or state contract product the buyer chose on the homepage, read from the catalog on the server. It stands
   * for the item in the purchase file until another item is confirmed. */
  pick?: CatalogPick;
  /** Whether grant or federal money pays for it. Absent until asked. */
  funding?: FundingAnswer;
  /** The agency the request was made for. */
  agency?: string | null;
  /** That agency's state: two states can each have a City of Dallas. */
  agency_state?: string;
  /** When it went to purchasing: sent by the requester, or on its own because they weren't sure who pays. */
  sent_to_purchasing?: string;
  /** What was sent and what purchasing said. Absent when only the funding question went. */
  review?: PurchasingReview;
  /** What only the requester can say, for the memo and the requisition. Absent until given. */
  details?: RequestDetails;
  /** The total the requester found themselves, for a purchase small enough to make from anyone. */
  price_entered?: number | null;
  /** Where its quotes stand. The round itself, with the suppliers' links, stays on the server. */
  quotes?: QuoteSummary;
}

/** A supplier's answer, by its own link or written down by the buyer from an email or a call. */
export interface QuoteAnswer {
  declined: boolean;
  unit_price: number | null;
  /** Delivery for the whole order. */
  delivery: number | null;
  /** Make and model, or what is offered. */
  offering: string | null;
  lead_time: string | null;
  valid_until: string | null;
  note: string | null;
  via: "link" | "recorded";
  /** Who answered, or who wrote the answer down. */
  by: string;
  at: string;
  /** How many times the supplier has changed it. */
  revised: number;
}

export interface QuoteAsk {
  id: string;
  /** The secret in the supplier's link. Sent only to the person who asked. */
  token: string;
  supplier: string;
  new_to_agency: boolean;
  answer: QuoteAnswer | null;
}

export interface QuoteRound {
  id: string;
  request_id: string;
  agency: string;
  created_by: { id: string; name: string };
  created_at: string;
  /** Last day to answer, YYYY-MM-DD. */
  due: string;
  item: string;
  quantity: number;
  details: string;
  deliver_to: string | null;
  needed_by: string | null;
  /** The quote is for a price under a contract already in place, so its holder is the only one asked. */
  on_contract: boolean;
  asks: QuoteAsk[];
  chosen: { ask_id: string; reason: string | null; by: string; at: string } | null;
}

export interface QuoteSummary {
  quantity: number;
  on_contract: boolean;
  due: string;
  asked: number;
  priced: number;
  chosen: { supplier: string; total: number; unit_price: number; delivery: number; offering: string | null; valid_until: string | null; quoted_at: string; lowest: boolean; reason: string | null } | null;
}

/** What a request would buy and how, as it stood at one moment: enough to tell when it has changed. */
export interface RouteSnapshot {
  kind: "staff" | "quotes" | "act_first" | "purchasing";
  label: string;
  total: number | null;
  contract: string | null;
  supplier: string | null;
}

export interface PurchasingReview {
  sent_by: string | null;
  note: string | null;
  route: RouteSnapshot | null;
  decision: { answer: "approved" | "returned"; reply: string | null; by: string; at: string; route: RouteSnapshot } | null;
}

/** A catalog product chosen for a request. `price` is a price the buyer would pay, never a list price. */
export interface CatalogPick {
  offering_id: string;
  contract_id: string;
  name: string;
  sku: string | null;
  supplier: string;
  program: string;
  contract_number: string;
  price: number | null;
  /** What kind of number the price is: "Awarded bid, base model", "Published price", "Price by quote". */
  price_note: string;
  unit: string | null;
  vintage: string | null;
  /** The agency may buy it now, through the cart: the contract is open to it and, for a co-op, it is on the co-op. */
  usable?: boolean;
  /** Who may use the contract, or why this agency can't yet. */
  access?: string;
  /** The co-op the agency would join to use it, when joining is all it takes. */
  join?: string;
}

export type OrderStatus = "placed" | "pending_approval" | "approved" | "shipped" | "delivered" | "invoiced" | "reconciled";

export interface Order {
  id: string;
  request_id: string | null;
  listing_id: string;
  quantity: number;
  total: number;
  payment: "pcard" | "po";
  status: OrderStatus;
  department: string;
  created_at: string;
  /** Who asked for it, and the cart it came from, if any. */
  requester?: string;
  /** The account that placed it and the agency it was placed for, when someone was signed in. Used for approval notices. */
  user_id?: string;
  agency?: string;
  agency_state?: string;
  cart_id?: string | null;
  /** Each step the order has been through, oldest first. */
  events?: { status: OrderStatus; at: string; note: string }[];
  /** PO orders: the supplier's invoice, matched against the PO and the receipt. */
  invoice?: { number: string; amount: number };
  /** Where finance codes it, e.g. "100-410-6100". */
  gl_code?: string;
  /** A catalog product bought under a co-op or state contract; `listing_id` is then "cat:<offering id>". */
  catalog?: CatalogLine;
}

export interface CartLine {
  /** An Agora listing's id, or "cat:<offering id>" for a catalog product (then `catalog` says what it is). */
  listing_id: string;
  quantity: number;
  request_id?: string | null;
  catalog?: CatalogLine;
}

/** A co-op or state contract product from the catalog (lib/catalog.ts), bought through the cart. Read from the catalog
 * on the server when it was added, so the price, contract and supplier come from the data. `unit_price` is a price the
 * buyer would pay (an awarded bid, a contract net price or a published price), never a list price. */
export interface CatalogLine {
  offering_id: string;
  contract_id: string;
  supplier_id: string;
  supplier: string;
  title: string;
  sku: string | null;
  source: "coop_contract" | "state_contract";
  program: string;
  contract_number: string;
  unit_price: number;
  unit: string;
  price_note: string;
  vintage: string | null;
  /** Who may use the contract, as the catalog says. */
  access: string;
}

/** A shopping cart. Built by a requester, optionally handed to someone who can buy,
 * sent for approval when any supplier's share needs a PO, then checked out into orders. */
export interface Cart {
  id: string;
  /** The agency it's bought for. Null while a visitor fills it: it's attached when they sign in, and follows the agency they buy for until checkout. */
  agency: string | null;
  /** That agency's state, from checkout on. */
  agency_state?: string;
  status: "draft" | "pending" | "approved" | "rejected";
  lines: CartLine[];
  created_by: string;
  /** The account that started the cart, when someone was signed in. Used for approval notices. */
  user_id?: string;
  /** Whose draft this is: an account id, or "v:<browser id>" for a visitor who hasn't signed in. A draft is its owner's alone. */
  owner?: string;
  /** Who has the cart now: the requester, or whoever it was handed to. */
  holder: string;
  handoff?: { from: string; to: string; division: string; ship_to: string; notes: string; at: string };
  submitted_at?: string;
  decided_by?: string;
  decided_at?: string;
  reject_reason?: string;
  order_ids: string[];
  created_at: string;
  updated_at: string;
}

export type SupplierPlan = "basic" | "profile" | "profile_catalog";

export interface SupplierClaim {
  name: string;
  email: string;
  /** The account that made the claim. Absent on the fictional suppliers' seeded demo claims. */
  user_id?: string;
  at: string;
  /** "verified" when the email's domain matches the company's website; otherwise it waits for Sovra review. */
  status: "verified" | "pending";
}

/** A supplier pays to be shown as Sponsored for a category, in one state or anywhere. */
export interface Placement {
  id: string;
  supplier_id: string;
  category: Category;
  /** Two-letter state, or "any". */
  state: string;
  created_at: string;
}

/** One check behind a supplier's "Verified" badge. */
export interface VerificationCheck {
  id: "sam_registration" | "sam_exclusions" | "section_889" | "insurance" | "bond" | "certification";
  label: string;
  status: "pass" | "fail" | "expiring" | "not_checked";
  detail: string;
  source: string;
  checked_at: string | null;
}

export interface Solicitation {
  id: string;
  title: string;
  scope: string;
  quantity: string;
  est_budget: number;
  criteria: string[];
  piggybackable: boolean;
  status: "draft" | "open" | "awarded" | "closed";
  category: Category;
  awarded_supplier_id: string | null;
  awarded_listing_id: string | null;
  awarded_price?: number;
  awarded_unit?: string;
  request_id?: string | null;
  published_at?: string;
  based_on_id?: string | null;
}

export interface PeerPurchase {
  id: string;
  agency_name: string;
  distance_miles: number;
  listing_title: string;
  category: Category;
  unit_price: number;
  supplier_id: string;
  rating: number;
  piggybackable: boolean;
  date: string;
  note?: string;
}

export interface RevenueEvent {
  id: string;
  option: number;
  option_name: string;
  payer: Payer;
  amount: number;
  trigger: string;
  related_id: string | null;
  created_at: string;
}

export interface UnmetDemand {
  id: string;
  agency_name: string;
  search_text: string;
  category: Category;
  date: string;
}

export interface UpcomingSolicitation {
  id: string;
  agency_name: string;
  title: string;
  category: Category;
  due: string;
  est_value: number;
}

export interface ExpiringContract {
  id: string;
  agency_name: string;
  title: string;
  category: Category;
  incumbent: string;
  expires: string;
}

export interface AttentionItem {
  id: string;
  supplier_id: string;
  contract_id: string;
  document_id: string;
  extracted_item_id: string;
  description: string;
  reason: string;
  source_excerpt: string;
  created_at: string;
  resolved: boolean;
}

export interface PartnerApp {
  id: string;
  name: string;
  partner: string;
  blurb: string;
  started: boolean;
}

/** Sovra ops traffic, counted on the server so the browser never receives other agencies' clicks, impressions or referrals (app/api/state). */
export interface OpsSummary {
  by_coop: Record<string, { clicks: number; shown: number; referred: number }>;
  /** The latest outbound clicks. Another agency's name is replaced with "Another agency". */
  recent_clicks: ClickEvent[];
}

export interface Db {
  agency: Agency;
  marketplaces: CityMarketplace[];
  suppliers: Supplier[];
  reviews: Review[];
  contracts: Contract[];
  coops: Coop[];
  clicks: ClickEvent[];
  memberships: CoopMembership[];
  referrals: Referral[];
  impressions: Impression[];
  /** Catalog and price-list documents Sovra ops sent through the contract reader (/coops/price-lists). */
  price_list_reads: PriceListRead[];
  agency_settings: AgencySettings[];
  carts: Cart[];
  placements: Placement[];
  invites: Invite[];
  handoffs: RfpHandoff[];
  documents: ContractDocument[];
  extracted: ExtractedItem[];
  listings: Listing[];
  requests: Request[];
  orders: Order[];
  solicitations: Solicitation[];
  peers: PeerPurchase[];
  revenue: RevenueEvent[];
  unmet: UnmetDemand[];
  upcoming: UpcomingSolicitation[];
  expiring: ExpiringContract[];
  attention: AttentionItem[];
  quotes: QuoteRequest[];
  /** Quotes gathered for a request. Never sent to the browser with the state: they hold the suppliers' links. */
  quote_rounds: QuoteRound[];
  /** Purchase packets shared by link. Never sent to the browser with the state (app/api/state). */
  shares: PacketShare[];
  apps: PartnerApp[];
  recent: { title: string; supplier: string; date: string; qty: number; listing_id: string }[];
  session: {
    preference_answer: "yes" | "no" | "always_ask" | null;
    spend_dashboard_enabled: boolean;
    acting_supplier_id: string;
    /** Who is buying this session; null until asked at intake. */
    buyer: Buyer | null;
  };
  counters: Record<string, number>;
}

/** The provisions 2 CFR 200's Appendix II lists, each with the sentence in the contract's own text that carries it. */
export interface FederalTerms {
  documents: number;
  /** Where the text refers to 2 CFR Part 200 as a whole. */
  refers: CheckSource | null;
  clauses: { id: string; label: string; when: string; source: CheckSource | null }[];
}

/** One government in Agora's co-op directory (lib/directory.ts), as the browser sees it. */
export interface DirectoryGovernment {
  id: string;
  name: string;
  /** Other names the same government is published under. */
  aliases: string[];
  state: string;
  city?: string;
  county?: string;
  entity_type: EntityType;
  /** "public": a source classifies it as a government. "inferred": the name reads as one. */
  status: "public" | "inferred";
  domain?: string;
  /** Where the website came from: CISA's .gov registry, or a federal registry's listing. */
  domain_source?: "gov" | "census" | "nces" | "ipeds";
  /** Permanent federal IDs: Census of Governments (CENSUS_ID_PID6), NCES district (LEAID), IPEDS college (UNITID). */
  ids?: { census?: string; nces?: string; ipeds?: string };
  /** The government this is an office of: a county's sheriff or district attorney points at the county. */
  parent?: { id: string; name: string };
  /** Census of Governments population (general-purpose governments) or school enrollment. */
  population?: number;
  enrollment?: number;
  coops: { coop_id: string; evidence: MembershipEvidence; member_id?: string; source_url?: string; /** On the co-op's own published list, whatever else shows it. */ listed: boolean }[];
  /** Contract routes that aren't co-ops (GSA, Texas DIR, TXMAS…), with the strongest evidence for each. */
  routes: Record<string, MembershipEvidence>;
  /** Texas DIR reported sales, September 2025–September 2026. */
  dir?: { sales: number; lines: number; first: string; last: string };
  purchases?: { date: string; route: string; supplier: string; category: string; contract: string; amount: number | null; status: string; note: string; url: string }[];
  /** Which sources mention it. */
  sources: string[];
}

/** One co-op catalog document sent through the contract reader. */
export interface PriceListRead {
  document_id: string;
  status: "read" | "failed";
  /** Priced rows the reader found. */
  items: number;
  supplier: string;
  message: string;
  at: string;
}

// ------------------------------------------------------------------ "Can we use this?" (lib/contract-check.ts)

export type CheckAnswer = "yes" | "no" | "unconfirmed";
export interface CheckSource {
  label: string;
  url: string | null;
  /** The words it rests on, copied from the source. */
  quote: string | null;
}
export interface CheckLine {
  id: "open" | "competed" | "shared" | "term" | "state";
  label: string;
  answer: CheckAnswer;
  text: string;
  source: CheckSource | null;
}
/** The fee on a contract: who pays the program that runs it, from the contract's own document. */
export interface ContractFee {
  status: "published" | "demo" | "not_published";
  text: string;
  detail: string | null;
  /** In percent, for sorting. */
  rate: number | null;
  source: CheckSource | null;
}
export interface ContractCheck {
  contract_id: string;
  contract: string;
  supplier: string;
  /** Documents on file that could be read. */
  documents: number;
  lines: CheckLine[];
  fee: ContractFee;
}

// ------------------------------------------------------------------ the purchase packet (lib/packet.ts)

/** A packet as it was when shared: a frozen copy, so the link shows only what the sharer saw. */
export interface PacketShare {
  /** The token in the link. */
  id: string;
  request_id: string;
  agency: string | null;
  shared_by: { id: string; name: string };
  created_at: string;
  expires_at: string;
  packet: unknown;
}
