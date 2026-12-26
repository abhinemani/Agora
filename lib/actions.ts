// Every state change in the demo goes through here, so revenue events fire in
// exactly one place per action.

import { randomBytes } from "node:crypto";
import { isRealBuyer } from "./demo";
import { bandFor, offContractLimit, quotesToAsk, rulesAt, rulesFor, rulesProblem, rulesFromPolicy } from "./buying-rules";
import { readingById } from "./policy-read";
import { buildResults, estimateTotal, finishCoopSection, kindMatch, namePhrase, requestTokens, tokens, findSimilarSolicitation, mentionsPreference, offlineParse, parseRequest, ruleFor, type Results } from "./assistant";
import { catalogAccess, catalogContract, catalogCoopHits, catalogIndex, catalogKindCandidates, catalogOffering, catalogProducts, catalogRetrieved, catalogStateRetrieved, catalogSupplierById, materializeSupplier, type CatalogProductHit } from "./catalog";
import { limitsFor } from "./buy-routes";
import { stateRuleFor } from "./state-rules";
import { currentScope, getDb, nextId, resetDb } from "./db";
import { isAdmin } from "./admin";
import { actingProblem, readableBy } from "./membership";
import { MEMBERSHIP_DATA, onMemberLists } from "./memberships";
import { dedupe, extractFile, findSupplier, parseContract, type InputFile } from "./parser";
import {
  onAppStarted,
  onContractOnboarded,
  onOrderPlaced,
  onReviewResponse,
  onSolicitationPublished,
  onSponsoredImpression,
  onMarketplaceAdded,
  fire,
  RATES,
} from "./revenue_rules";
import { CATEGORIES } from "./types";
import type { SupplierPlan } from "./types";
import type { CertificationKind, PastWork, SupplierService } from "./types";
import type { BuyingRules, FundingAnswer, PacketShare, QuoteAnswer, QuoteAsk, QuoteRound, RequestDetails, RouteSnapshot } from "./types";
import type { Buyer, Cart, CatalogLine, Category, Contract, Coop, CoopMember, Order, OrderStatus, ContractDocument, ContractHeader, Db, EdgeTier, ExtractedItem, Listing, Request, Role, Solicitation } from "./types";
import { BUYER_PRESETS, checkEligibility, STATES } from "./vehicles";
import { FREE_RFP_LIMIT, settingsFor } from "./agency";
import { parseRegister } from "./register";
import { cartAgency, cartGroups, cartTotal, cartOwner, catalogLineId, draftCart, glCode, lineListing, needsApproval, nextStep, PURCHASER, REQUESTER } from "./orders";
import { coopOf, detectCoops, isContractLevelUrl, isMember, linksOut, memberMatches, normalizeDomain } from "./coops";
import { parseMemberList } from "./members";
import { findGovernment, getGovernment, matchGovernment, peopleIn, stateCounties } from "./directory";
import { CERTIFICATION_KINDS, countyKey, regionIn, serviceFit, servesCounties, splitCounties, type LocalSupplierHit } from "./service-listing";
import { checkTexasCertification } from "./tx-cmbl";
import { buildPlan, CLEAR_MATCH_FIT, defaultSelection, shopperAddOns, shopperCandidates, type ShopperSelection } from "./shopper";
import { answerQuestion, shopperFacts, writeBrief, type ShopperTurn } from "./shopper-ai";
import { contractCheck, contractFee } from "./contract-check";
import { contractDetail } from "./contracts";
import { buildPacket, type Packet } from "./packet";
import { isOpen, MAX_SUPPLIERS, mustExplain, pricedAsks, summarize, withQuote } from "./quotes";
import { renewalBrief } from "./renewal-brief";
import { renewalsFor } from "./renewals";
import { amountOfRequest, statedAmount } from "./stated-amount";
import { decide, leadItem, resultsFacts, resultsVerdict, routeOf } from "./verdict";
import { askedFor, briefTemplate, neededBy, needSentence, questionFor, type Audience, type Brief, type BriefStart, type Said } from "./brief";
import { readMaterial, wordBrief } from "./brief-ai";
import { otherSuppliers, priceBasis, paperworkKinds, paperworkTemplate, type PaperworkKind } from "./paperwork";
import { polish } from "./paperwork-ai";
import { tellPurchasing, tellRequester } from "./notify";
import { askDocument, contractBrief, readableContracts } from "./docs";
import { searchDocuments, type DocumentHit } from "./doc-store";
import { hasDatabase } from "./pg";
import { applyFit, diveItems, priceNote, diveSearch, diveVerdict, diveWordCounts, offlineDiveFilters, type DiveFilter, type DiveItem, type DiveReading, type FitVerdict } from "./dive";
import { askNeed, checkNeed, judgeFit, readDiveMessage, writeVerdict, type FitInput } from "./dive-ai";
import { fitNow, loadFits, loadReading, readingNow, saveFits, saveReading } from "./dive-memo";
import { isSpecKey } from "./specs";
import { modelOn } from "./llm";
import { rate } from "./ai-log";

const EVIDENCE_RANK = { list: 0, roster: 1, agency: 2, purchase: 3 } as const;
const rankEvidence = (e: keyof typeof EVIDENCE_RANK | undefined) => EVIDENCE_RANK[e ?? "list"];
import { canSponsor, claimMatchesWebsite, isClaimed, isOffContract, mayActAs, listingFeeCurrent, PLANS } from "./suppliers";

const now = () => new Date().toISOString();

function fail(message: string): never {
  throw new ActionError(message);
}
export class ActionError extends Error {}

// ---------------------------------------------------------------- buyer

export async function createRequest(text: string, funding?: unknown, amount?: number | null) {
  const db = getDb();
  const raw = text.trim();
  if (!raw) fail("Tell me what you need.");
  const { parsed, mode } = await parseRequest(raw, db);
  const made = addRequest(raw, parsed, mode, funding);
  if (amount) made.request.price_entered = amount;
  return made;
}

/** Put a request that has been read on file, as this visitor's. */
function addRequest(raw: string, parsed: Omit<Request["parsed"], "est_total">, mode: Request["parse_mode"], funding?: unknown) {
  const db = getDb();
  const request: Request = {
    id: nextId(db, "request", "req"),
    raw_text: raw,
    parsed: { ...parsed, est_total: estimateTotal(db, parsed.item, parsed.quantity) },
    parse_mode: mode,
    preference_answer: null,
    agency: db.session.buyer?.name ?? null,
    agency_state: db.session.buyer?.state,
    created_at: now(),
    outcome: null,
    owner: currentScope()?.user?.id ?? (currentScope()?.visitor ? `v:${currentScope()!.visitor}` : undefined),
  };

  // Preference policies are on file only for the home agency.
  const prefs = db.agency.preferences;
  const isHome = !db.session.buyer || db.session.buyer.name === db.agency.name;
  const hasPolicy = isHome && (prefs.local || prefs.mbe || prefs.sustainable);
  const remembered = db.session.preference_answer;
  let needsPreference = false;
  if (mentionsPreference(raw)) request.preference_answer = /\b(no|not|don't)\b.*\b(local|mbe)\b/i.test(raw) ? "no" : "yes";
  else if (remembered === "yes" || remembered === "no") request.preference_answer = remembered;
  else needsPreference = hasPolicy;

  if (isFunding(funding)) applyFunding(request, funding);
  db.requests.unshift(request);
  return { request, needsPreference, needsBuyer: !db.session.buyer };
}

const isFunding = (v: unknown): v is FundingAnswer => v === "yes" || v === "no" || v === "not_sure";
function applyFunding(request: Request, answer: FundingAnswer) {
  // An answer from the requester that changes who pays reopens what purchasing decided.
  if (request.review?.decision && request.funding !== answer) request.review.decision = null;
  request.funding = answer;
  // "Not sure" goes to purchasing with the request. Anything the requester sent themselves stays sent.
  if (answer === "not_sure") request.sent_to_purchasing ??= now();
  else if (!request.review) delete request.sent_to_purchasing;
}

/** Whether grant or federal money pays for the request. */
export function setFunding(args: { requestId: string; answer: unknown }) {
  const request = myRequest(args.requestId);
  if (!isFunding(args.answer)) fail("Answer yes, no or not sure.");
  applyFunding(request, args.answer);
  return request;
}

/** The price the requester found on their own, for the whole purchase. Null takes it back. */
export function setPrice(args: { requestId: string; amount?: number | null }) {
  const request = myRequest(args.requestId);
  request.price_entered = args.amount && args.amount > 0 ? Math.round(args.amount * 100) / 100 : null;
  return request;
}

/** What only the requester can say: what it is for, when, where to, and which budget line. An empty answer clears it. */
export function setDetails(args: { requestId: string } & RequestDetails) {
  const request = myRequest(args.requestId);
  const said = (v: string | null | undefined, was: string | null | undefined) => (v === undefined ? (was ?? null) : clean(v, 300));
  const d = request.details ?? {};
  request.details = { from: said(args.from, d.from), department: said(args.department, d.department), purpose: said(args.purpose, d.purpose), needed_by: said(args.needed_by, d.needed_by), deliver_to: said(args.deliver_to, d.deliver_to), account_code: said(args.account_code, d.account_code) };
  return request.details;
}

/** A request this visitor made, or a seeded one: what /api/state shows them. */
/** The person asking has to work for the agency they are acting for (lib/membership.ts). Outside a request, as in the evals and
 * the scripts, there is nobody to check. */
function mustBeStaff() {
  const s = currentScope();
  const problem = s && actingProblem(s.user, getDb().session.buyer);
  if (problem) fail(problem);
}
/** The same, for a record that already belongs to an agency. */
function mustBeStaffFor(record: { agency?: string | null; agency_state?: string }) {
  const db = getDb();
  const buyer = db.session.buyer;
  if (!currentScope()) return;
  if ((record.agency ?? db.agency.name) !== (buyer?.name ?? db.agency.name) || (record.agency_state && buyer && record.agency_state !== buyer.state)) fail(`That belongs to ${record.agency ?? db.agency.name}. Select it as your agency first.`);
  mustBeStaff();
}

function myRequest(id: string) {
  const s = currentScope();
  const mine = [s?.user?.id, s?.visitor ? `v:${s.visitor}` : undefined];
  return getDb().requests.find((r) => r.id === id && (!r.owner || mine.includes(r.owner))) ?? fail("Request not found");
}

export function setBuyer(buyer: Buyer) {
  const db = getDb();
  if (!buyer?.name?.trim()) fail("Name the agency that's buying.");
  if (!STATES.some(([c]) => c === buyer.state)) fail("Pick the agency's state.");
  const pop = buyer.population == null || String(buyer.population) === "" ? null : Math.max(0, Math.round(Number(buyer.population)));
  const domain = normalizeDomain(buyer.domain) || undefined;
  const set: Buyer = { name: buyer.name.trim(), state: buyer.state, entity_type: buyer.entity_type, population: Number.isFinite(pop as number) ? pop : null, domain };
  // The co-op directory: published rosters, agencies' own pages and documented purchases.
  const gov = findGovernment({ ...set, directory_id: buyer.directory_id });
  if (gov) {
    set.directory_id = gov.id;
    if (!set.domain && gov.domain) set.domain = gov.domain;
  }
  db.session.buyer = set;
  for (const c of gov?.coops ?? []) {
    if (!db.coops.some((x) => x.id === c.coop_id)) continue;
    const existing = db.memberships.find((m) => m.agency === set.name && m.coop_id === c.coop_id);
    if (!existing) db.memberships.push({ agency: set.name, coop_id: c.coop_id, source: "detected", evidence: c.evidence, member_id: c.member_id, source_url: c.source_url, confirmed: false });
    else if (existing.source === "detected" && rankEvidence(c.evidence) > rankEvidence(existing.evidence)) Object.assign(existing, { evidence: c.evidence, member_id: c.member_id ?? existing.member_id, source_url: c.source_url ?? existing.source_url });
  }
  // Whole member lists read name by name (seed/coops/member-lists.json).
  for (const id of gov ? onMemberLists(gov.id) : [])
    if (db.coops.some((x) => x.id === id) && !isMember(db, set.name, id)) db.memberships.push({ agency: set.name, coop_id: id, source: "detected", evidence: "roster", source_url: MEMBERSHIP_DATA.programs.find((p) => p.id === id)?.list?.url, confirmed: false });
  // Member lists uploaded to Agora (and the demo lists), matched on website, then name and state.
  for (const coop of detectCoops(db, set))
    if (!isMember(db, set.name, coop.id)) db.memberships.push({ agency: set.name, coop_id: coop.id, source: "detected", evidence: "list", confirmed: false });
  return db.session.buyer;
}

/** Order numbers carry the buying agency's initials ("City of Riverbend" → RB,
 * "Harmon Lake Township" → HL); AG when no agency is set. */
function orderPrefix(name?: string) {
  if (!name) return "AG";
  if (name === "City of Riverbend") return "RB";
  const words = name.split(/\s+/).filter((w) => !/^(of|the|city|town|township|county|borough|village|state|department)$/i.test(w));
  return (words.map((w) => w[0]).join("").slice(0, 2) || name.slice(0, 2)).toUpperCase();
}

export function clearBuyer() {
  getDb().session.buyer = null;
  return null;
}

/** A co-op route priced off list: record the request for a supplier quote. */
export function requestQuote(args: { listingId: string; contractId: string; quantity: number; note?: string }) {
  const db = getDb();
  const listing = db.listings.find((l) => l.id === args.listingId) ?? fail("Listing not found");
  const contract = db.contracts.find((c) => c.id === args.contractId) ?? fail("Contract not found");
  const buyer = db.session.buyer ?? fail("Set your agency first (top right, Your agency) so the supplier knows who's asking.");
  const check = checkEligibility(contract, buyer);
  if (!check.eligible) fail(`${contract.vehicle ?? contract.owner} ${contract.contract_number} isn't open to ${buyer.name}: ${check.reason}.`);
  if (linksOut(db, contract)) fail(`Quotes on ${contract.vehicle ?? contract.owner} ${contract.contract_number} go through ${coopOf(db, contract)?.name}'s contract page.`);
  const quote = {
    id: nextId(db, "quote", "QR", 4).replace("_", "-"),
    listing_id: listing.id,
    contract_id: contract.id,
    buyer,
    quantity: Math.max(1, Math.floor(args.quantity || 1)),
    note: args.note?.trim() ?? "",
    user_id: currentScope()?.user?.id,
    created_at: now(),
  };
  db.quotes.unshift(quote);
  return quote;
}

export function setPreference(requestId: string, answer: "yes" | "no" | "always_ask") {
  const db = getDb();
  const r = db.requests.find((r) => r.id === requestId) ?? fail("Request not found");
  r.preference_answer = answer;
  db.session.preference_answer = answer;
  return r;
}

const impressionsBilled = new Set<string>();

/** Contracts whose stored documents mention a request's item (lib/doc-store.ts), kept a few minutes per item so the
 * results and the shopper's later steps for the same request agree. Filled by prepareResults before getResults. */
const docHitCache = ((globalThis as unknown as { __agoraDocHits?: Map<string, { at: number; hits: Map<string, DocumentHit> }> }).__agoraDocHits ??= new Map());
const docHitKey = (item: string) => item.trim().toLowerCase();
export async function prepareResults(requestId: string) {
  const db = getDb();
  const request = db.requests.find((r) => r.id === requestId);
  if (!request || !hasDatabase()) return;
  const key = docHitKey(request.parsed.item);
  const have = docHitCache.get(key);
  if (have && Date.now() - have.at < 10 * 60_000) return;
  const hits = await searchDocuments(request.parsed.item, { limit: 60 });
  docHitCache.set(key, { at: Date.now(), hits: new Map(hits.map((h) => [h.contract_id, h])) });
  if (docHitCache.size > 500) docHitCache.delete(docHitCache.keys().next().value!);
}

/** Suppliers whose service listings cover the request, in the place it names ("Metroplex") or else the buyer's county. With
 * neither, every supplier offering the service is listed with where it works. */
function localSuppliers(db: Db, request: Request): { hits: LocalSupplierHit[]; place: string | null; source: string | null } {
  const text = `${request.raw_text} ${request.parsed.item}`;
  const region = regionIn(text);
  const buyer = db.session.buyer;
  const gov = !region && buyer ? findGovernment(buyer) : null;
  const where = region ? { state: region.state, counties: region.counties, place: region.name, source: region.source } : gov?.county ? { state: gov.state, counties: splitCounties(gov.county), place: `${splitCounties(gov.county).join(" and ")} ${splitCounties(gov.county).length === 1 ? "County" : "counties"}, where ${gov.name} is`, source: "Agora's government directory" } : null;
  const hits: (LocalSupplierHit & { fit: number })[] = [];
  for (const s of db.suppliers) {
    const { fit, service } = serviceFit(s.services, request.parsed.item || request.raw_text);
    if (!service || fit < 0.6) continue;
    const covers = where ? servesCounties(s, where.state, where.counties) : false;
    if (where && !covers) continue;
    const near = new Set((where?.counties ?? []).map(countyKey));
    const work = s.past_work ?? [];
    hits.push({
      supplier_id: s.id,
      name: s.name,
      city: s.city,
      state: s.state,
      service: { name: service.name, ...(service.detail ? { detail: service.detail } : {}), price: service.price ?? null },
      area: s.service_area ? { ...s.service_area, covers } : null,
      certifications: (s.certification_claims ?? []).map((c) => ({ label: c.label, status: c.check?.status ?? "self_reported", checked_at: c.check?.checked_at ?? null })),
      past_work: { total: work.length, matched: work.filter((w) => w.match).length, nearby: work.filter((w) => w.match && splitCounties(w.match.county).some((c) => near.has(countyKey(c)))).length },
      claimed: isClaimed(s),
      fit,
    });
  }
  // Best fit first, then confirmed certifications, then work Agora could match to a government nearby.
  hits.sort((a, b) => b.fit - a.fit || b.certifications.filter((c) => c.status === "confirmed").length - a.certifications.filter((c) => c.status === "confirmed").length || b.past_work.nearby - a.past_work.nearby || a.name.localeCompare(b.name));
  return { hits: hits.slice(0, 8).map(({ fit: _f, ...h }) => h), place: where?.place ?? null, source: where?.source ?? null };
}

/** The limits on file for one buyer and one thing. The population comes from the directory when the buyer didn't give one,
 * since some laws turn on it. */
export function buyerLimits(buyer: Buyer | null, item: string) {
  return buyer ? limitsFor({ state: buyer.state, name: buyer.name, entity: buyer.entity_type, population: peopleIn(buyer) }, item) : null;
}

export function getResults(requestId: string) {
  const db = getDb();
  const request = db.requests.find((r) => r.id === requestId) ?? fail("Request not found");
  const results = buildResults(db, request);
  // The co-op catalog: every co-op's public contract directory, beyond the contracts Agora seeds, plus contracts
  // whose documents mention the item.
  const docHits = docHitCache.get(docHitKey(request.parsed.item))?.hits;
  const cat = catalogCoopHits(db, request.parsed.item, db.session.buyer, { category: request.parsed.category, docHits });
  if (cat.hits.length || cat.gsa.length) {
    const section = finishCoopSection(db, [...results.coops.hits, ...cat.hits], db.session.buyer?.name ?? null);
    results.coops = { ...section, catalog: { retrieved: catalogRetrieved(), more_member: cat.more_member, more_other: cat.more_other, gsa: cat.gsa, gsa_total: cat.gsa_total, state: cat.state, state_total: cat.state_total, state_retrieved: catalogStateRetrieved() } };
  }
  results.coops = { ...results.coops, state_rule: stateRuleFor(db.session.buyer, `${request.raw_text} ${request.parsed.item}`) };
  results.limits = buyerLimits(db.session.buyer, request.parsed.item);
  // Products on co-op and state contracts, with the model's reading of the request and its fit verdicts where it has
  // made them (from the dive, or from this page's second call, judgeResultProducts).
  const { products, pending } = resultProducts(db, request);
  if (products) results.catalog_products = products;
  results.catalog_pending = pending;
  // A listing that is only near the request (a folding table for "picnic tables") steps aside when the catalog holds the thing itself.
  const asked = requestTokens(request.parsed.item);
  if (products?.hits.some((h) => h.kind_match === 1 && h.fit >= 90))
    results.groups = results.groups.map((g) => ({ ...g, options: g.options.filter((o) => o.fit >= CLEAR_MATCH_FIT || kindMatch(asked, [tokens(namePhrase(o.listing.title))]) === 1) })).filter((g) => g.options.length);
  // With no listing to lead, the priced catalog product the home page would recommend does, when this buyer may use it.
  if (db.session.buyer && !request.shopper && !request.pick && !shopperCandidates(results).length) {
    const lead = leadItem(diveSearch(db, request.parsed.item, []).items, true);
    const pick = lead?.usable && lead.offering_id ? pickFrom(db, lead.offering_id) : null;
    if (pick?.usable && pick.price != null) results.request = { ...request, pick };
  }
  const local = localSuppliers(db, request);
  if (local.hits.length) results.local_suppliers = local;

  // Option 5: one impression per sponsoring supplier per results page. Keyed on
  // the request so re-renders and refreshes don't bill twice.
  const sponsors = new Set(results.groups.flatMap((g) => g.options.filter((o) => o.sponsored).map((o) => o.supplier)));
  for (const s of sponsors) {
    const key = `${request.id}:${s.id}`;
    if (impressionsBilled.has(key)) continue;
    impressionsBilled.add(key);
    onSponsoredImpression(db, s.name, request.id);
  }

  // Co-op contracts shown, for the traffic Sovra reports to each co-op. Once per request.
  results.coops.hits.forEach((h, rank) => {
    const key = `coopimp:${request.id}:${h.contract_id}`;
    if (impressionsBilled.has(key)) return;
    impressionsBilled.add(key);
    db.impressions.push({ request_id: request.id, contract_id: h.contract_id, coop_id: h.coop_id, agency: db.session.buyer?.name ?? null, rank: rank + 1, fit: h.fit, member: h.member, created_at: now() });
  });

  // Count each supplier's appearances in buyer results for their storefront stats.
  for (const sup of new Set(results.groups.flatMap((g) => g.options.map((o) => o.supplier.id)))) {
    const key = `appear:${request.id}:${sup}`;
    if (impressionsBilled.has(key)) continue;
    impressionsBilled.add(key);
    db.counters[`appear_${sup}`] = (db.counters[`appear_${sup}`] ?? 0) + 1;
  }

  // Requests nothing covers become unmet demand that suppliers can see.
  if (results.no_match && !db.unmet.some((u) => u.id === `um_${request.id}`)) {
    db.unmet.unshift({
      id: `um_${request.id}`,
      agency_name: db.agency.name,
      search_text: request.raw_text,
      category: (request.parsed.category ?? "Other") as Category,
      date: now().slice(0, 10),
    });
  }
  return results;
}

// ---------------------------------------------------------------- personal shopper

/** The requester confirms what they're buying: a catalog item (or "by quote"), how many, and any add-ons. */
export function confirmItems(args: { requestId: string; listingId: string | null; quantity: number; addOns?: { listingId: string; quantity: number }[] }) {
  const db = getDb();
  const request = db.requests.find((r) => r.id === args.requestId) ?? fail("Request not found");
  const quantity = Math.floor(Number(args.quantity));
  if (!Number.isFinite(quantity) || quantity < 1 || quantity > 100_000) fail("Enter how many you need.");
  const results = getResults(request.id);
  // Only items the rules already offered this buyer can be confirmed.
  const chosen = args.listingId ? (shopperCandidates(results).find((o) => o.listing.id === args.listingId) ?? fail("That item isn't one of the options open to you.")) : undefined;
  const allowed = new Set(shopperAddOns(db.listings, results, chosen).map((l) => l.id));
  const add_ons = (args.addOns ?? [])
    .filter((a) => allowed.has(a.listingId))
    .map((a) => ({ listing_id: a.listingId, quantity: Math.max(1, Math.floor(Number(a.quantity) || 1)) }));
  request.parsed = { ...request.parsed, quantity, est_total: estimateTotal(db, request.parsed.item, quantity) };
  request.shopper = { listing_id: chosen?.listing.id ?? null, add_ons, confirmed_at: now() };
  // Confirming here replaces a product picked on the homepage.
  delete request.pick;
  return request;
}

/** The front door's handoff: confirm a product the buyer picked on the homepage when the results for the new request
 * offer it, so the page opens on the buying plan. Null, not an error, when they don't: the page opens on the confirm step. */
export function confirmPick(args: { requestId: string; listingId: string; quantity: number }) {
  try {
    return confirmItems({ requestId: args.requestId, listingId: args.listingId, quantity: args.quantity });
  } catch (e) {
    if (e instanceof ActionError) return null;
    throw e;
  }
}

/** A catalog product as the purchase file records it: its price and contract from the data, and whether this buyer may use it. */
function pickFrom(db: Db, offeringId: string): NonNullable<Request["pick"]> | null {
  const o = catalogOffering(offeringId);
  const c = o && catalogContract(o.contract);
  if (!o || !c) return null;
  const product = catalogIndex().productById.get(o.product);
  const buyer = db.session.buyer;
  const access = catalogAccess(db, buyer, c);
  const notOnCoop = Boolean(buyer && !access.member && !c.state_contract && c.coop_id !== "gsa_mas");
  return {
    offering_id: o.id,
    contract_id: c.id,
    name: product?.name ?? o.sku ?? "Catalog product",
    sku: o.sku ?? product?.mpn ?? null,
    supplier: catalogSupplierById(o.supplier)?.name ?? catalogSupplierById(c.supplier)?.name ?? "",
    program: c.coop,
    contract_number: c.number,
    price: o.price,
    price_note: priceNote(o),
    unit: o.unit,
    vintage: o.vintage,
    usable: access.eligible && !notOnCoop,
    ...(notOnCoop && access.eligible && c.coop_id !== "coop_naspo" ? { join: c.coop_id } : {}),
    access: !access.eligible ? `Not open to ${buyer?.name ?? "this agency"}: ${access.reason}` : notOnCoop ? `${buyer!.name} isn't on ${c.coop} yet` : access.reason,
  };
}

/** The front door's handoff for a co-op or state contract product: the purchase file records that product, read
 * from the catalog here so its price and contract come from the data, not the page. */
export function pickOffering(args: { requestId: string; offeringId: string; quantity: number }) {
  const db = getDb();
  const request = db.requests.find((r) => r.id === args.requestId) ?? fail("Request not found");
  const pick = pickFrom(db, String(args.offeringId ?? "")) ?? fail("That product isn't in the catalog.");
  const quantity = Math.floor(Number(args.quantity) || request.parsed.quantity || 1);
  if (quantity < 1 || quantity > 100_000) fail("Enter how many you need.");
  request.pick = pick;
  request.parsed = { ...request.parsed, quantity, est_total: pick.price != null ? Math.round(pick.price * quantity * 100) / 100 : request.parsed.est_total };
  request.shopper = { listing_id: null, add_ons: [], confirmed_at: now() };
  return request;
}

/** Reopen the confirm step. */
export function editItems(requestId: string) {
  const db = getDb();
  const request = db.requests.find((r) => r.id === requestId) ?? fail("Request not found");
  delete request.shopper;
  return request;
}

function shopperContext(requestId: string) {
  const db = getDb();
  const request = db.requests.find((r) => r.id === requestId) ?? fail("Request not found");
  const results = getResults(request.id);
  const selection: ShopperSelection = defaultSelection(results, request);
  const plan = buildPlan({ results, listings: db.listings, rules: rulesFor(db, results.buyer, results.limits), selection });
  return { db, results, plan };
}

/** The plan in the shopper's words. Null means "keep the rule-based wording": no key, a failure, or an answer that didn't check out. */
export async function shopperBrief(requestId: string) {
  const { db, results, plan } = shopperContext(requestId);
  return writeBrief(db, results, plan);
}

/** A question about this purchase. Read-only: it never changes anything. */
export async function askShopper(args: { requestId: string; question: string; history?: ShopperTurn[] }) {
  const question = String(args.question ?? "").trim().slice(0, 500);
  if (!question) fail("Type a question first.");
  const { db, results, plan } = shopperContext(args.requestId);
  const history = (Array.isArray(args.history) ? args.history : []).slice(-4).map((t) => ({ question: String(t.question).slice(0, 500), answer: (Array.isArray(t.answer) ? t.answer : []).map((a) => String(a).slice(0, 1500)) }));
  return answerQuestion(db, results, plan, question, history);
}

/** A document drafted from the purchase file. The template is complete on its own; the model only tidies its wording. */
export async function draftPaperwork(args: { requestId: string; kind: PaperworkKind }) {
  const { db, results, plan: found } = shopperContext(args.requestId);
  const facts = resultsFacts(results, found, rulesFor(db, results.buyer, results.limits), results.request.funding);
  const verdict = decide(facts);
  const plan = withQuote(found, results.request, facts.contract);
  if (!paperworkKinds(plan, verdict).includes(args.kind)) fail("That document doesn't apply to this purchase.");
  const person = currentScope()?.user;
  const author = person ? { name: person.name, department: results.request.parsed.department } : null;
  return polish(paperworkTemplate(results, plan, args.kind, author, verdict), shopperFacts(db, results, plan), plan.refs.map((r) => r.n));
}

// ---------------------------------------------------------------- the purchase packet

/** Everything about one purchase in one place: the verdict, the rule behind it, the route, the sources and the drafts. */
export async function purchasePacket(args: { requestId: string }): Promise<Packet> {
  const db = getDb();
  const s = currentScope();
  const id = String(args.requestId ?? "");
  // The person who made it, or someone who works for the agency it was sent to purchasing for.
  const staff = s?.user && !actingProblem(s.user, db.session.buyer);
  const sent = staff && db.requests.find((r) => r.id === id && r.sent_to_purchasing && r.agency && readableBy(s.user, db.session.buyer, db.agency.name, new Set())(r));
  const request = sent || myRequest(id);
  await prepareResults(request.id);
  const { results, plan } = shopperContext(request.id);
  const mine = Boolean(s?.user && request.owner === s.user.id);
  return buildPacket(db, results, plan, mine ? { name: s!.user!.name, department: request.parsed.department } : null);
}

const SHARE_DAYS = 30;
const DRAFT_MAX = 12_000;

/** A read-only link to the packet as it stands, for 30 days. `drafts` carries the requester's own edits to the wording. */
export async function sharePacket(args: { requestId: string; drafts?: { kind: string; text: string }[] }) {
  const user = currentScope()?.user ?? fail("Sign in to share a packet.");
  const packet = await purchasePacket(args);
  for (const d of Array.isArray(args.drafts) ? args.drafts.slice(0, 6) : []) {
    const own = packet.drafts.find((x) => x.kind === d?.kind);
    if (own && typeof d.text === "string" && d.text.trim()) own.text = d.text.slice(0, DRAFT_MAX);
  }
  const db = getDb();
  const at = now();
  // Expired links are cleared as new ones are made.
  db.shares = db.shares.filter((x) => x.expires_at > at);
  const share: PacketShare = {
    id: randomBytes(18).toString("base64url"),
    request_id: args.requestId,
    agency: packet.agency?.name ?? null,
    shared_by: { id: user.id, name: user.name },
    created_at: at,
    expires_at: new Date(Date.now() + SHARE_DAYS * 864e5).toISOString(),
    packet: { ...packet, made_by: packet.made_by ?? user.name },
  };
  db.shares.unshift(share);
  return { token: share.id, expires_at: share.expires_at };
}

/** A shared packet, by its link. No account needed; nothing but the frozen copy is returned. */
export function sharedPacket(args: { token: string }) {
  const share = getDb().shares.find((x) => x.id === String(args.token ?? ""));
  if (!share || share.expires_at <= now()) fail("That link has expired, or it was never one of ours. Ask the person who sent it for a new one.");
  return { packet: share.packet as Packet, shared_by: share.shared_by.name, shared_at: share.created_at, expires_at: share.expires_at };
}

/** Purchasing records a signed participation agreement: the agency is then on the co-op, for every request. */
export async function recordAgreement(args: { requestId: string; signedOn: string; reference?: string | null }) {
  const user = currentScope()?.user ?? fail("Sign in to record an agreement.");
  mustBeStaff();
  const packet = await purchasePacket({ requestId: args.requestId });
  const db = getDb();
  const agency = db.session.buyer?.name ?? fail("Select an agency first.");
  const request = db.requests.find((r) => r.id === args.requestId)!;
  if (request.agency && request.agency !== agency) fail(`This request was made for ${request.agency}. Switch to that agency to record its agreement.`);
  const join = packet.verdict.join ?? fail("This request isn't waiting on a co-op agreement.");
  const signed_on = args.signedOn;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(signed_on) || Number.isNaN(Date.parse(signed_on)) || signed_on > day() || signed_on < "1970") fail("Enter the date it was signed, today or earlier.");
  const agreement = { signed_on, reference: clean(args.reference, 120), recorded_by: user.name, recorded_at: now() };
  const existing = db.memberships.find((m) => m.agency === agency && m.coop_id === join.coop_id);
  if (existing) Object.assign(existing, { confirmed: true, agreement });
  else db.memberships.push({ agency, coop_id: join.coop_id, source: "manual", confirmed: true, agreement });
  if (request.pick) request.pick = pickFrom(db, request.pick.offering_id) ?? request.pick;
  // An approval already given for this contract was for joining, which has now happened: it carries over when staff can buy.
  const decision = request.review?.decision;
  if (decision?.answer === "approved") {
    const route = await routeNow(request);
    if (route.kind === "staff" && route.contract === decision.route.contract && route.total === decision.route.total) decision.route = route;
  }
  return { coop: join.coop, agreement };
}

// ---------------------------------------------------------------- a brief: an email and a document from anything

const ASSUMED_ONE = "The notes don't say how many are needed. The figures here are for one.";

/** Read whatever a person handed over and put the purchase in it on file. The material is used here and not kept. */
export async function startBrief(args: { material: string; notes?: string[] }): Promise<BriefStart> {
  const db = getDb();
  if (!db.session.buyer) fail("Select an agency first: the route depends on who is buying.");
  const material = args.material.trim();
  if (!material) fail("Type or paste something, or attach a file.");
  const notes = [...(args.notes ?? [])];
  const reading = await readMaterial(material, db.agency.departments.map((d) => d.name));
  // Something short is the request as typed. Anything longer is put in a sentence.
  const short = material.length <= 300 && !material.includes("\n") ? material : null;
  let request: Request;
  let quantityStated: boolean;
  if (reading) {
    quantityStated = reading.quantity !== null;
    const { item, deadline, department, category } = reading;
    request = addRequest(short ?? reading.need, { item, quantity: reading.quantity ?? 1, deadline, department, category }, "llm", reading.funding).request;
  } else {
    const need = short ?? needSentence(material);
    quantityStated = /\d|\b(an?|one|two|three|four|five|six|ten|twelve|twenty|dozen)\b/i.test(need);
    const parsed = offlineParse(askedFor(need), db);
    request = addRequest(need, { ...parsed, deadline: parsed.deadline ?? neededBy(need) }, "offline").request;
    if (!short) notes.push("The notes were read by simple rules, so only the main request was taken from them.");
  }
  // The same fit check the results page makes, so both lead with the same product.
  if (modelOn()) await judgeResultProducts({ requestId: request.id }).catch((e) => console.warn("[brief] no fit check:", (e as Error).message));
  await prepareResults(request.id);
  const { results, plan } = shopperContext(request.id);
  if (!quantityStated) notes.push(plan.total !== null ? ASSUMED_ONE : "The notes don't say how many are needed.");
  const given = (funding: FundingAnswer | null) => decide(resultsFacts(results, plan, rulesFor(db, results.buyer, results.limits), funding));
  const [granted, own] = [given("yes"), given("no")];
  const verdict = given(request.funding ?? null);
  return {
    request_id: request.id,
    need: request.raw_text,
    quantity: request.parsed.quantity,
    said: reading?.said ?? [],
    also: reading?.also ?? [],
    notes,
    audience: reading?.audience ?? (verdict.kind === "act_first" || verdict.kind === "purchasing" ? "purchasing" : "leadership"),
    question: questionFor({ quantityStated, priced: plan.total !== null, fundingStated: Boolean(request.funding), fundingChangesIt: granted.kind !== own.kind || granted.approver !== own.approver }),
  };
}

/** The email and the document for a request made by startBrief. The person's statements come back from the page, which
 * is the only place they are held; the figures and the route are worked out again here. */
export async function writeUp(args: { requestId: string; audience: Audience; said?: Said[] | null; also?: string[] | null; notes?: string[] | null; quantity?: number | null; funding?: "yes" | "no" | null }): Promise<Brief> {
  const db = getDb();
  const request = myRequest(args.requestId);
  let notes = args.notes ?? [];
  if (args.quantity) {
    if (!Number.isInteger(args.quantity) || args.quantity < 1) fail("Enter a whole number, one or more.");
    request.parsed.quantity = args.quantity;
    request.parsed.est_total = estimateTotal(db, request.parsed.item, args.quantity);
    delete request.shopper;
    notes = notes.filter((n) => n !== ASSUMED_ONE);
  }
  if (args.funding) applyFunding(request, args.funding);
  const packet = await purchasePacket({ requestId: request.id });
  const { results, plan } = shopperContext(request.id);
  return wordBrief(briefTemplate(packet, { said: args.said ?? [], also: args.also ?? [], notes }, args.audience, priceBasis(results, withQuote(plan, results.request, packet.route.contract))));
}

// ---------------------------------------------------------------- quotes for a request

const roundFor = (requestId: string) => getDb().quote_rounds.find((r) => r.request_id === requestId);
const day = (at = Date.now()) => new Date(at).toISOString().slice(0, 10);
const clean = (v: string | null | undefined, max = 300) => v?.trim().slice(0, max) || null;

function dueDate(due: string): string {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(due) || Number.isNaN(Date.parse(due))) fail("Pick the last day suppliers can answer.");
  // Yesterday in UTC can still be today in Hawaii.
  if (due < day(Date.now() - 864e5) || due > day(Date.now() + 366 * 864e5)) fail("Pick a day from today to a year from now.");
  return due;
}

/** The suppliers' links go only to whoever asked for the quotes: a seeded request can be opened by anyone. */
const runs = (round: QuoteRound, request: Request) => {
  const id = currentScope()?.user?.id;
  return Boolean(id) && (round.created_by.id === id || request.owner === id);
};

type NewAsk = { name: string; isNew?: boolean | null };
function newAsks(suppliers: NewAsk[], already: QuoteAsk[]): QuoteAsk[] {
  const key = (n: string) => n.toLowerCase().replace(/[^a-z0-9]/g, "");
  const seen = new Set(already.map((a) => key(a.supplier)));
  const out: QuoteAsk[] = [];
  for (const s of suppliers) {
    const name = clean(s.name, 160);
    if (!name || seen.has(key(name))) continue;
    seen.add(key(name));
    out.push({ id: `ask_${randomBytes(6).toString("hex")}`, token: randomBytes(18).toString("base64url"), supplier: name, new_to_agency: Boolean(s.isNew), answer: null });
  }
  if (already.length + out.length > MAX_SUPPLIERS) fail(`Ask up to ${MAX_SUPPLIERS} suppliers.`);
  return out;
}

/** The quotes page for a request: the round if there is one, and who could be asked. For the person who made the request. */
export async function quoteRound(args: { requestId: string }) {
  const request = myRequest(args.requestId);
  await prepareResults(request.id);
  const { db, results, plan } = shopperContext(request.id);
  const rules = rulesFor(db, results.buyer, results.limits);
  const facts = resultsFacts(results, plan, rules, request.funding);
  const verdict = decide(facts);
  const round = roundFor(request.id) ?? null;
  const on_contract = round?.on_contract ?? facts.cover === "open";
  const suggestions = on_contract ? (facts.supplier ? [{ name: facts.supplier, from: `holds ${facts.contract_name ?? "the contract"}` }] : []) : [...(plan.supplier ? [{ name: plan.supplier, from: "has a price on file" }] : []), ...otherSuppliers(results, plan.supplier, 8)];
  return {
    item: request.parsed.item,
    quantity: request.parsed.quantity,
    words: request.raw_text,
    agency: results.buyer?.name ?? null,
    round: round && runs(round, request) ? round : null,
    /** Someone else asked for these quotes. */
    taken: Boolean(round && !runs(round, request)),
    required: on_contract ? 1 : quotesToAsk(verdict, rules),
    small: verdict.small,
    on_contract,
    suggestions,
    can_start: verdict.kind === "quotes",
    verdict: verdict.label,
  };
}

function roundToChange(requestId: string) {
  const user = currentScope()?.user ?? fail("Sign in to work on quotes.");
  const request = myRequest(requestId);
  const round = roundFor(request.id) ?? fail("No quotes have been asked for on this request.");
  if (!runs(round, request)) fail("Only the person who asked for these quotes can change them.");
  return { user, request, round };
}
const keep = (request: Request, round: QuoteRound) => {
  request.quotes = summarize(round);
  return round;
};

/** Ask suppliers for quotes on a request. Each gets a link of its own, which the buyer sends: Agora emails no supplier. */
export async function startQuotes(args: { requestId: string; suppliers: NewAsk[]; due: string; details?: string | null; deliverTo?: string | null }) {
  const user = currentScope()?.user ?? fail("Sign in to ask for quotes.");
  const db = getDb();
  const agency = db.session.buyer?.name ?? fail("Select an agency first, so suppliers know who is asking.");
  const request = myRequest(args.requestId);
  if (request.agency && request.agency !== agency) fail(`This request was made for ${request.agency}. Switch to that agency to ask for quotes.`);
  if (roundFor(request.id)) fail("Quotes have already been asked for on this request. Add suppliers to that round instead.");
  const ready = await quoteRound({ requestId: request.id });
  if (!ready.can_start) fail(`The verdict on this request is "${ready.verdict}", so it doesn't go out for quotes.`);
  const due = dueDate(args.due);
  // Under a contract only its holder can quote the contract's price.
  const suppliers = ready.on_contract && ready.suggestions.length ? ready.suggestions.map((s) => ({ name: s.name, isNew: false })) : args.suppliers;
  const asks = newAsks(suppliers, []);
  if (!asks.length) fail("Name at least one supplier to ask.");
  // The results were read above with awaits in between: another tab may have started the round.
  if (roundFor(request.id)) fail("Quotes have already been asked for on this request.");
  request.agency = agency;
  request.agency_state = db.session.buyer?.state;
  const round: QuoteRound = {
    id: nextId(db, "quote_round", "RQ", 4).replace("_", "-"),
    request_id: request.id,
    agency,
    created_by: { id: user.id, name: user.name },
    created_at: now(),
    due,
    item: request.parsed.item,
    quantity: request.parsed.quantity,
    details: clean(args.details, 2_000) ?? request.raw_text,
    deliver_to: clean(args.deliverTo),
    needed_by: request.parsed.deadline,
    on_contract: ready.on_contract,
    asks,
    chosen: null,
  };
  db.quote_rounds.unshift(round);
  return keep(request, round);
}

/** More suppliers, or a later day to answer. */
export function updateQuotes(args: { requestId: string; suppliers?: NewAsk[] | null; due?: string | null }) {
  const { request, round } = roundToChange(args.requestId);
  if (round.chosen) fail("A quote has been chosen. Undo that before changing the round.");
  if (args.suppliers?.length && round.on_contract) fail("This quote is under a contract, so only its holder can give one.");
  const due = args.due ? dueDate(args.due) : round.due;
  round.asks.push(...newAsks(args.suppliers ?? [], round.asks));
  round.due = due;
  return keep(request, round);
}

type AnswerInput = { declined?: boolean | null; unitPrice?: number | null; delivery?: number | null; offering?: string | null; leadTime?: string | null; validUntil?: string | null; note?: string | null };
function readAnswer(a: AnswerInput, via: QuoteAnswer["via"], by: string, before: QuoteAnswer | null): QuoteAnswer {
  const declined = Boolean(a.declined);
  if (!declined && !(Number(a.unitPrice) > 0)) fail("Enter a unit price above zero, or say no quote will be given.");
  if (a.validUntil && (!/^\d{4}-\d{2}-\d{2}$/.test(a.validUntil) || Number.isNaN(Date.parse(a.validUntil)))) fail("Enter the date the quote is valid until, or leave it blank.");
  return {
    declined,
    unit_price: declined ? null : Math.round(Number(a.unitPrice) * 100) / 100,
    delivery: declined ? null : Math.round(Number(a.delivery ?? 0) * 100) / 100,
    offering: declined ? null : clean(a.offering),
    lead_time: declined ? null : clean(a.leadTime),
    valid_until: declined ? null : a.validUntil || null,
    note: clean(a.note, 2_000),
    via,
    by,
    at: now(),
    revised: before ? before.revised + 1 : 0,
  };
}

/** Write down an answer that came by email or phone. An answer the supplier gave itself can't be written over. */
export function recordQuote(args: { requestId: string; askId: string } & AnswerInput) {
  const { user, request, round } = roundToChange(args.requestId);
  if (round.chosen) fail("A quote has been chosen. Undo that before changing an answer.");
  const ask = round.asks.find((a) => a.id === args.askId) ?? fail("That supplier isn't in this round.");
  if (ask.answer?.via === "link") fail(`${ask.supplier} answered through its own link, so only it can change the answer.`);
  ask.answer = readAnswer(args, "recorded", user.name, ask.answer);
  return keep(request, round);
}

/** How many quotes the rules ask for at the price being chosen, for the thing being bought. */
function quotesFor(request: Request, round: QuoteRound, askId: string): number {
  const db = getDb();
  const buyer = db.session.buyer?.name === round.agency ? db.session.buyer : null;
  const rules = rulesFor(db, buyer ?? { name: round.agency }, buyer && buyerLimits(buyer, request.parsed.item));
  const total = pricedAsks(round).find((p) => p.ask.id === askId)?.total ?? null;
  const free = isRealBuyer(buyer) && total !== null && !(rules.assumed ?? []).includes("quotes") && bandFor(total, rules, false).band === "quick_buy";
  return free ? 1 : rulesAt(rules, total).quotes_required;
}

/** Choose a quote, or undo the choice. Choosing one that isn't the lowest, or with too few in, needs a reason. */
export function chooseQuote(args: { requestId: string; askId: string | null; reason?: string | null }) {
  const { user, request, round } = roundToChange(args.requestId);
  if (!args.askId) round.chosen = null;
  else {
    if (!pricedAsks(round).some((p) => p.ask.id === args.askId)) fail("Choose a quote that has a price.");
    const reason = clean(args.reason, 1_000);
    const db = getDb();
    const why = mustExplain(round, args.askId, round.on_contract ? 1 : quotesFor(request, round, args.askId));
    if (why && !reason) fail(`Say why this one: ${why}.`);
    round.chosen = { ask_id: args.askId, reason, by: user.name, at: now() };
  }
  return keep(request, round);
}

function byToken(token: string) {
  for (const round of getDb().quote_rounds) for (const ask of round.asks) if (ask.token === token) return { round, ask };
  return fail("That link doesn't lead to a quote request. Ask the agency for a new one.");
}

/** What a supplier sees at its link: the request and its own answer, and nothing about anyone else's. */
export function supplierQuote(args: { token: string }) {
  const { round, ask } = byToken(args.token);
  return { supplier: ask.supplier, agency: round.agency, asked_by: round.created_by.name, item: round.item, quantity: round.quantity, details: round.details, deliver_to: round.deliver_to, needed_by: round.needed_by, due: round.due, open: isOpen(round), answer: ask.answer };
}

const MAX_REVISIONS = 10;
export function answerQuote(args: { token: string; name: string } & AnswerInput) {
  const { round, ask } = byToken(args.token);
  if (!isOpen(round)) fail(`${round.agency} is no longer taking answers on this request.`);
  const name = clean(args.name, 160) ?? fail("Enter your name.");
  if ((ask.answer?.revised ?? 0) >= MAX_REVISIONS) fail("This answer has been changed too many times. Contact the agency.");
  const first = ask.answer?.via !== "link";
  ask.answer = readAnswer(args, "link", name, first ? null : ask.answer);
  const request = getDb().requests.find((r) => r.id === round.request_id);
  if (request) keep(request, round);
  if (first) tellRequester(round.created_by.id, null, { subject: `${ask.supplier} answered your quote request: ${round.item}`, lines: [ask.answer.declined ? `${ask.supplier} won't be quoting on ${round.item}.` : `${ask.supplier} sent a quote for ${round.quantity} × ${round.item}.`], path: `/request/${round.request_id}/quotes`, label: "See the quotes" });
  return supplierQuote(args);
}

/** The route a request takes now, by its own agency's rules. */
async function routeNow(request: Request): Promise<RouteSnapshot> {
  await prepareResults(request.id);
  const { results, plan } = shopperContext(request.id);
  const facts = resultsFacts(results, plan, rulesFor(getDb(), results.buyer, results.limits), request.funding);
  return routeOf(facts, decide(facts));
}

const REPLY_MAX = 2_000;

/** Send a request to purchasing with its packet and a note. Sending it again asks for a new decision. */
export async function sendToPurchasing(args: { requestId: string; note?: string | null }) {
  const user = currentScope()?.user ?? fail("Sign in to send this to purchasing.");
  const agency = getDb().session.buyer?.name ?? fail("Select an agency first, so Agora knows whose purchasing office to send this to.");
  const request = myRequest(String(args.requestId ?? ""));
  if (request.agency && request.agency !== agency) fail(`This request was made for ${request.agency}. Switch to that agency to send it.`);
  const route = await routeNow(request);
  const note = args.note?.trim().slice(0, REPLY_MAX) || null;
  request.agency = agency;
  request.agency_state = getDb().session.buyer?.state;
  request.sent_to_purchasing = now();
  request.review = { sent_by: user.name, note, route, decision: null };
  tellPurchasing(agency, user, { subject: `A purchase for you to look at: ${request.parsed.item}`, lines: [`${user.name} sent a request to purchasing: "${request.raw_text}".`, `${route.label}.`, ...(note ? [`Their note: "${note}"`] : [])], path: `/request/${request.id}/packet`, label: "Open the packet" });
  return request;
}

/** Purchasing's answer: go ahead or send it back, with who pays settled first where nobody was sure. */
export async function decideRequest(args: { requestId: string; answer: "approved" | "returned"; reply?: string | null; funding?: "yes" | "no" | null }) {
  const db = getDb();
  const user = currentScope()?.user ?? fail("Sign in to answer for purchasing.");
  const agency = db.session.buyer?.name;
  const request = db.requests.find((r) => r.id === args.requestId && r.sent_to_purchasing && r.agency && r.agency === agency) ?? fail("That request isn't waiting on this agency's purchasing office.");
  mustBeStaffFor(request);
  if (request.review?.decision) fail("Purchasing has already answered this request.");
  const reply = args.reply?.trim().slice(0, REPLY_MAX) || null;
  if (args.answer === "returned" && !reply) fail("Say why, so the requester can fix it.");
  if (args.answer === "approved" && request.funding === "not_sure" && !args.funding) fail("Say whether grant or federal money pays for this first.");
  if (args.funding) request.funding = args.funding;
  const route = await routeNow(request);
  const decision = { answer: args.answer, reply, by: user.name, at: now(), route };
  request.review = { ...(request.review ?? { sent_by: null, note: null, route: null }), decision };
  const said = args.answer === "approved" ? "approved" : "sent back";
  tellRequester(request.owner, user, { subject: `Purchasing ${said} your request: ${request.parsed.item}`, lines: [`${user.name} ${said} "${request.raw_text}".`, ...(reply ? [`Their note: "${reply}"`] : [])], path: `/request/${request.id}/packet`, label: "Open the packet" });
  return request;
}

/** Requests sent to this agency's purchasing office, for its own staff: the ones waiting first, then the latest answered.
 * `closed` says why there is nothing to read for anyone else. */
export function purchasingInbox() {
  const db = getDb();
  const agency = db.session.buyer?.name;
  if (!agency) return { closed: null, items: [] };
  const s = currentScope();
  const closed = s ? actingProblem(s.user, db.session.buyer) : null;
  if (closed) return { closed, items: [] };
  const state = db.session.buyer?.state;
  const items = db.requests
    .filter((r) => r.sent_to_purchasing && r.agency === agency && (!r.agency_state || r.agency_state === state))
    .map((r) => ({ id: r.id, text: r.raw_text, sent_at: r.sent_to_purchasing!, funding: r.funding ?? null, review: r.review ?? null }))
    .sort((a, b) => Number(Boolean(a.review?.decision)) - Number(Boolean(b.review?.decision)) || b.sent_at.localeCompare(a.sent_at))
    .slice(0, 50);
  return { closed: null, items };
}

/** "Can we use this?", for one contract, with the fee on it. Read-only. */
export async function checkContract(args: { contractId: string }) {
  return (await contractCheck(getDb(), String(args.contractId ?? ""))) ?? fail("That contract isn't in Agora.");
}

/** The fee on each of several contracts, for the options table and the route. Read-only. */
export async function contractFees(args: { contractIds: string[] }) {
  const db = getDb();
  const ids = [...new Set((Array.isArray(args.contractIds) ? args.contractIds : []).map(String))].slice(0, 60);
  return Object.fromEntries(await Promise.all(ids.map(async (id) => [id, await contractFee(db, id)] as const)));
}

/** A thumbs up or down on something the model wrote, with an optional note on what was wrong. One vote per browser. */
export function rateAnswer(args: { id: string; vote: "up" | "down" | null; note?: string }) {
  const vote = args.vote === "up" || args.vote === "down" ? args.vote : null;
  const who = currentScope()?.user?.id ?? currentScope()?.visitor ?? "anonymous";
  if (!rate(String(args.id ?? ""), who, vote, typeof args.note === "string" ? args.note : undefined)) fail("That answer is no longer on file.");
  return { vote };
}

// ---------------------------------------------------------------- ask a contract

/** Contracts whose source documents Agora can read. */
export function contractsToAsk() {
  return readableContracts(getDb());
}

/** A question answered from one contract's documents, with the passages it rests on. Read-only. */
export async function askContract(args: { contractId: string; question: string }) {
  const question = String(args.question ?? "").trim().slice(0, 400);
  if (!question) fail("Type a question first.");
  return askDocument(getDb(), String(args.contractId ?? ""), question);
}

/** A contract's documents read into the same six fields every contract page shows. Read-only. */
export async function briefContract(args: { contractId: string }) {
  try {
    return await contractBrief(getDb(), String(args.contractId ?? ""));
  } catch (e) {
    fail((e as Error).message);
  }
}

// ---------------------------------------------------------------- product dive

const FILTER_KINDS = new Set(["price", "word", "not_word", "maker", "usable", "priced", "spec"]);
function cleanFilters(input: unknown): DiveFilter[] {
  const out: DiveFilter[] = [];
  for (const f of Array.isArray(input) ? input.slice(0, 20) : []) {
    if (!f || !FILTER_KINDS.has(f.kind)) continue;
    if (f.kind === "price") {
      const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) && v >= 0 ? v : undefined);
      if (num(f.min) !== undefined || num(f.max) !== undefined) out.push({ kind: "price", min: num(f.min), max: num(f.max) });
    } else if (f.kind === "usable" || f.kind === "priced") out.push({ kind: f.kind });
    else if (f.kind === "spec") {
      if (typeof f.key === "string" && isSpecKey(f.key) && typeof f.value === "string" && f.value.trim()) out.push({ kind: "spec", key: f.key, value: f.value.trim().slice(0, 40) });
    }
    else if (typeof f.value === "string" && f.value.trim()) out.push({ kind: f.kind, value: f.value.trim().slice(0, 80) });
  }
  // One filter of each one-off kind; the newest wins.
  const lastOf = (kind: string) => out.map((x) => x.kind).lastIndexOf(kind as DiveFilter["kind"]);
  // A spec filter is one per key: a newer answer about the cab replaces the last.
  const lastSpec = (key: string) => out.map((x): string => (x.kind === "spec" ? x.key : "")).lastIndexOf(key);
  return out.filter((f, i) => (f.kind === "spec" ? lastSpec(f.key) === i : !["price", "maker", "usable", "priced"].includes(f.kind) || lastOf(f.kind) === i));
}

/** What the front door needs beside the shortlist to show how a purchase would be bought: the agency's buying
 * rules and, for the buyer's state, the research finding on quotes and formal bids with its source. */
function buyingContext(db: ReturnType<typeof getDb>, need: string, item: string) {
  const buyer = db.session.buyer;
  const rule = stateRuleFor(buyer, need);
  return {
    // The agency's own rules, a demo set for a fictional agency, or a typical set, labelled as one.
    rules: rulesFor(db, buyer, buyerLimits(buyer, item)),
    rule: rule ? { state: rule.code, quotes: rule.quotes, formal_bid: rule.formal_bid, source: rule.threshold_source, researched: rule.researched } : null,
  };
}

/** One turn of the product dive. `need` starts a dive from the buyer's own words; `message` narrows an open one. Read-only.
 *
 * When the model is available it does two things the rules can't (lib/dive-ai.ts). It reads the request in the
 * catalog's own terms: the kinds of product it means, other words for it, and the requirements it states, which become
 * removable filters. And it judges how each product near the top of the shortlist fits, with a short reason, which
 * reorders the shortlist: what fits comes first, what doesn't comes last. Prices and eligibility stay the rules'. */
export async function dive(args: { need?: string; query?: string; filters?: unknown; message?: string; judge?: boolean }) {
  const db = getDb();
  let query = String(args.query ?? "").trim();
  let filters = cleanFilters(args.filters);
  let said = "";
  // Read from the buyer's words when a dive starts: how many, and whether they said so ("a police SUV" counts as one).
  let quantity: { value: number; stated: boolean } | null = null;
  let reading = query ? ((await loadReading(query)) ?? null) : null;
  if (!query) {
    const need = String(args.need ?? "").trim().slice(0, 300);
    if (!need) fail("Tell me what you're looking for.");
    // The same reader as search (the thing being bought, without the quantity or the purpose), and alongside it the
    // model's reading of the request in the catalog's terms.
    const offered = catalogKindCandidates(db, need, 60);
    const [{ parsed }, asked] = await Promise.all([parseRequest(need, db), askNeed(need, offered)]);
    query = parsed.item || need;
    quantity = { value: parsed.quantity, stated: parsed.quantity > 1 || /^\s*(?:(?:i|we)\s+need\s+)?(?:a|an|one|1)\b/i.test(need) };
    let readFilters: DiveFilter[] = [];
    if (asked) ({ reading, filters: readFilters } = settleReading(db, need, query, asked, offered));
    const first = diveSearch(db, query, [], reading ?? {});
    // A budget for the whole purchase isn't a limit on what one of them may cost.
    const paid = statedAmount(need, parsed.quantity);
    const perOne: DiveFilter[] = paid && !paid.whole && (paid.ceiling || paid.total / parsed.quantity < 25_000) ? [{ kind: "price", max: Math.round((paid.total / parsed.quantity) * 100) / 100 }] : [];
    filters = cleanFilters([...(paid ? readFilters.filter((f) => f.kind !== "price") : [...offlineDiveFilters(need, first).filter((f) => f.kind === "price"), ...readFilters]), ...perOne]);
  }
  const search = reading ? { kinds: reading.kinds, terms: reading.terms } : {};
  const message = String(args.message ?? "").trim().slice(0, 300);
  if (message) {
    const before = diveSearch(db, query, filters, search);
    const read = (await readDiveMessage(message, before)) ?? { filters: offlineDiveFilters(message, before), reply: "" };
    said = read.reply || (read.filters.length ? "" : "Nothing on the shortlist can be narrowed by that. Try one of the questions, or a word from a product's name.");
    filters = cleanFilters([...filters, ...read.filters]);
  }
  // The rules' top 16, judged by the model where it hasn't judged them for this request yet, then cut to 12. With
  // judge: false the turn returns at once with the judgments already made, and says whether more are to come, so a
  // page can show the shortlist and ask again for the rest.
  let state = diveSearch(db, query, filters, { ...search, limit: 16 });
  const need = reading?.need ?? query;
  await loadFits(query, state.items);
  const unjudged = state.items.filter((i) => !fitNow(query, i));
  let fitLog: string | null = null;
  const judging = args.judge !== false;
  if (unjudged.length && judging) {
    const judged = await judgeFit(need, reading?.read_as ?? null, unjudged);
    if (judged) {
      saveFits(query, unjudged.filter((i) => judged.fits.has(i.id)).map((i) => [i, { ...judged.fits.get(i.id)!, log_id: judged.log_id }]));
      fitLog = judged.log_id ?? null;
    }
  }
  const fits = new Map<string, { fit: FitVerdict; reason: string }>();
  for (const i of state.items) {
    const f = fitNow(query, i);
    if (f) {
      fits.set(i.id, f);
      fitLog ??= f.log_id ?? null;
    }
  }
  state = fits.size ? applyFit(state, fits, !db.session.buyer) : { ...state, items: state.items.slice(0, 12) };
  state.reading = reading ? { read_as: reading.read_as, kinds: reading.kinds, terms: reading.terms, log_id: reading.log_id } : null;
  state.fit_log = fits.size ? fitLog : null;
  return { state, said, quantity, context: { ...buyingContext(db, String(args.need ?? query), query), open: openContract(db, query, state.items) }, fit_pending: !judging && unjudged.length > 0 && modelOn() };
}

/** When nothing on a shortlist can be bought by this agency today, the contract it is already on that covers the item by
 * quote: the one the results page would lead with. */
export function openContract(db: Db, item: string, items: DiveItem[]): { supplier: string; program: string; contract_number: string; coop: string | null } | null {
  if (!db.session.buyer || leadItem(items, true)?.usable) return null;
  const parsed = offlineParse(item, db);
  const request: Request = { id: "dive", raw_text: item, parsed: { ...parsed, item, est_total: 0 }, parse_mode: "offline", preference_answer: null, created_at: "", outcome: null };
  const cat = catalogCoopHits(db, item, db.session.buyer, { category: parsed.category, docHits: docHitCache.get(docHitKey(item))?.hits });
  const h = finishCoopSection(db, [...buildResults(db, request).coops.hits, ...cat.hits], db.session.buyer.name).hits.find((x) => x.member && x.eligible);
  return h ? { supplier: h.supplier, program: h.coop, contract_number: h.contract_number, coop: h.program === "state" ? null : h.coop } : null;
}

/** Check the model's reading of a request against the catalog (lib/dive-ai.ts checkNeed), remember it by the request's
 * item, and return it with the filters it implies. */
function settleReading(db: Db, need: string, item: string, asked: NonNullable<Awaited<ReturnType<typeof askNeed>>>, offered: { kind: string }[]) {
  const finds = (t: string) => catalogProducts(db, t, null, 1).total > 0;
  const prelim = checkNeedKinds(asked.kinds, offered.map((o) => o.kind));
  const { words, pool } = diveWordCounts(db, item, { kinds: prelim, terms: asked.search_terms.filter(finds).slice(0, 3) });
  const read = checkNeed(asked, need, { offered: offered.map((o) => o.kind), finds, words, pool });
  const reading = { need, kinds: read.kinds, terms: read.terms, read_as: read.read_as, log_id: read.log_id };
  saveReading(item, reading);
  return { reading, filters: read.filters };
}

/** The products on the results page, before the fit judgment is applied: the request's item with the kinds it was read
 * as, merged with what each other word for it finds, the product that is the kind asked for first. */
function resultCandidates(db: Db, request: Request, n: number): { hits: CatalogProductHit[]; total: number } {
  const item = request.parsed.item;
  const reading = readingNow(item);
  const merged = new Map<string, CatalogProductHit>();
  let total = 0;
  for (const [i, q] of [item, ...(reading?.terms ?? [])].entries()) {
    const r = catalogProducts(db, q, db.session.buyer, i ? 8 : n, i ? {} : { kinds: reading?.kinds });
    if (!i) total = r.total;
    for (const h of r.hits) {
      const have = merged.get(h.product_id);
      merged.set(h.product_id, have ? { ...have, fit: Math.max(have.fit, h.fit), kind_match: Math.max(have.kind_match, h.kind_match) } : h);
    }
  }
  // As in the dive: what the buyer can use first (with no agency, what anyone can use before one state's contracts),
  // then the thing asked for, then an agency's own state contract before a co-op's.
  const buyer = db.session.buyer;
  const usable = (h: CatalogProductHit) => Number(h.routes.some((r) => r.eligible && (!buyer || r.member || r.coop_id === "gsa_mas")));
  const stateOnly = (h: CatalogProductHit) => Number(!buyer && h.routes.every((r) => r.trx));
  const ownState = (h: CatalogProductHit) => Number(Boolean(buyer) && h.routes.some((r) => r.trx && r.eligible));
  const order = [...merged.keys()];
  const hits = [...merged.values()].sort(
    (a, b) => usable(b) - usable(a) || stateOnly(a) - stateOnly(b) || b.kind_match - a.kind_match || ownState(b) - ownState(a) || b.fit - a.fit || order.indexOf(a.product_id) - order.indexOf(b.product_id),
  );
  return { hits: hits.slice(0, n), total: Math.max(total, merged.size) };
}

/** A catalog product as the fit judge reads it: the same id the dive gives it, so their verdicts are shared. */
const fitInputOf = (h: CatalogProductHit): FitInput => ({ id: `c:${h.product_id}`, name: h.name, kind: h.kind, maker: h.maker, unit: h.routes[0]?.unit ?? null, specs: h.specs });

/** The results page's products, with the model's reading and fit verdicts applied where it has made them: products
 * judged to fit first, those judged not to fit set aside with their reasons. When none fits there are no products to show. */
function resultProducts(db: Db, request: Request): { products: Results["catalog_products"]; pending: boolean } {
  const item = request.parsed.item;
  const reading = readingNow(item);
  const { hits, total } = resultCandidates(db, request, 16);
  let fitLog: string | null = null;
  const judged = hits.map((h) => {
    const f = fitNow(item, fitInputOf(h));
    if (!f) return h;
    fitLog ??= f.log_id ?? null;
    return { ...h, fit_verdict: f.fit, fit_reason: f.reason };
  });
  const rank = (h: CatalogProductHit) => (h.fit_verdict === "fits" ? 2 : h.fit_verdict === "no" ? 0 : 1);
  const ordered = judged.map((h, i) => ({ h, i })).sort((a, b) => rank(b.h) - rank(a.h) || a.i - b.i).map((x) => x.h);
  const fitting = ordered.filter((h) => h.fit_verdict !== "no");
  const shown = fitting.slice(0, 8);
  const pending = modelOn() && (!reading || hits.some((h) => !fitNow(item, fitInputOf(h))));
  if (!shown.length) return { products: undefined, pending };
  return {
    products: {
      hits: shown,
      total,
      retrieved: catalogRetrieved(),
      reading: reading ? { read_as: reading.read_as, log_id: reading.log_id } : null,
      fit_log: fitLog,
      set_aside: ordered.filter((h) => h.fit_verdict === "no"),
    },
    pending,
  };
}

/** The results page's second call: read the request in the catalog's terms if the model hasn't yet, judge the top
 * products it hasn't judged, and return the product section again. Read-only. */
export async function judgeResultProducts(args: { requestId: string }) {
  const db = getDb();
  const request = db.requests.find((r) => r.id === args.requestId) ?? fail("Request not found");
  const item = request.parsed.item;
  if (!(await loadReading(item))) {
    const offered = catalogKindCandidates(db, request.raw_text, 60);
    const asked = await askNeed(request.raw_text, offered);
    if (asked) settleReading(db, request.raw_text, item, asked, offered);
  }
  const reading = readingNow(item);
  const candidates = resultCandidates(db, request, 16).hits.map(fitInputOf);
  await loadFits(item, candidates);
  const unjudged = candidates.filter((p) => !fitNow(item, p));
  if (unjudged.length) {
    const judged = await judgeFit(reading?.need ?? request.raw_text, reading?.read_as ?? null, unjudged);
    if (judged) saveFits(item, unjudged.filter((p) => judged.fits.has(p.id)).map((p) => [p, { ...judged.fits.get(p.id)!, log_id: judged.log_id }]));
  }
  return { catalog_products: resultProducts(db, request).products ?? null };
}

/** The kinds a reading names that were offered, before the full check: the shortlist the must-have words are checked
 * against is built from them. */
function checkNeedKinds(kinds: string[], offered: string[]): string[] {
  const o = new Set(offered.map((k) => k.toLowerCase()));
  return [...new Set(kinds.map((k) => k.toLowerCase().trim()))].filter((k) => o.has(k)).slice(0, 4);
}

/** Two or three finalists side by side, with the rule-based read and, when available, the shopper's wording of it. */
export async function diveCompare(args: { query: string; ids: string[] }) {
  const db = getDb();
  const ids = (Array.isArray(args.ids) ? args.ids : []).map(String).slice(0, 3);
  // The same widened search the shortlist came from, so a product found by a kind or another word can be compared.
  const reading = await loadReading(String(args.query ?? ""));
  const items = diveItems(db, String(args.query ?? ""), ids, reading ? { kinds: reading.kinds, terms: reading.terms } : {});
  if (items.length < 2) fail("Pick two or three products to compare.");
  const verdict = diveVerdict(items);
  return { items, verdict, written: await writeVerdict(String(args.query ?? ""), items, verdict) };
}

export function placeOrder(args: { listingId: string; quantity: number; requestId?: string | null; department: string }) {
  const db = getDb();
  const listing = db.listings.find((l) => l.id === args.listingId) ?? fail("Listing not found");
  const qty = Math.max(1, Math.floor(args.quantity));
  const unit = unitPrice(db, listing, qty);
  const rule = ruleFor(db, { ...listing, unit_price: unit }, qty);
  return createOrder(db, { listing, quantity: qty, requestId: args.requestId ?? null, department: args.department, payment: rule.payment, preApproved: false });
}

function unitPrice(db: Db, listing: Listing, qty: number) {
  const tier = [...(db.extracted.find((e) => e.id === listing.extracted_item_id)?.tier_pricing ?? [])]
    .sort((a, b) => b.min_qty - a.min_qty)
    .find((t) => qty >= t.min_qty);
  return tier?.unit_price ?? listing.unit_price;
}

/** Every order, from checkout or a cart, goes through here: same checks, same revenue events. */
function createOrder(
  db: Db,
  args: { listing: Listing; quantity: number; requestId: string | null; department: string; payment: "pcard" | "po"; preApproved: boolean; cartId?: string; requester?: string; note?: string; catalog?: CatalogLine },
) {
  const { listing } = args;
  // A catalog product is checked again against the catalog: the agency may have changed since it went in the cart.
  const catalog = args.catalog ? { ...catalogLine(db, args.catalog.offering_id), unit_price: args.catalog.unit_price } : undefined;
  if (catalog && catalog.contract_id !== args.catalog!.contract_id) fail(`${catalog.title} has moved to another contract. Remove it and add it again.`);
  if (!catalog) {
    const contractFor = db.contracts.find((c) => c.id === listing.contract_id);
    const access = checkEligibility(contractFor, db.session.buyer);
    if (!access.eligible) fail(`This contract isn't open to ${db.session.buyer?.name}: ${access.reason}.`);
    if (linksOut(db, contractFor)) fail(`${contractFor?.vehicle} ${contractFor?.contract_number} is bought on ${coopOf(db, contractFor)?.name}'s own contract page, not in Agora.`);
  }
  const qty = args.quantity;
  const total = Math.round((catalog ? catalog.unit_price : unitPrice(db, listing, qty)) * qty * 100) / 100;
  const rules = rulesFor(db, db.session.buyer);
  if (listing.source === "no_approval" && total >= offContractLimit(rules)) fail(`Off-contract purchases need quotes from $${offContractLimit(rules).toLocaleString("en-US")}.`);

  const n = (db.counters.order = (db.counters.order ?? 0) + 1);
  const status: OrderStatus = args.payment === "po" ? (args.preApproved ? "approved" : "pending_approval") : "placed";
  const order: Order = {
    id: `${orderPrefix(db.session.buyer?.name)}-${args.payment === "po" ? "PO" : "PC"}-${n}`,
    request_id: args.requestId,
    listing_id: listing.id,
    quantity: qty,
    total,
    payment: args.payment,
    status,
    department: args.department,
    created_at: now(),
    requester: args.requester ?? REQUESTER,
    user_id: currentScope()?.user?.id,
    agency: db.session.buyer?.name,
    agency_state: db.session.buyer?.state,
    cart_id: args.cartId ?? null,
    gl_code: glCode(db, args.department),
    ...(catalog ? { catalog } : {}),
    events: [
      { status: args.payment === "po" ? "pending_approval" : "placed", at: now(), note: args.payment === "po" ? "PO created and sent for approval" : "Ordered on the P-card; charged when it ships" },
      ...(status === "approved" ? [{ status: "approved" as const, at: now(), note: args.note ?? `PO approved by ${PURCHASER}, Purchasing` }] : []),
    ],
  };
  db.orders.unshift(order);
  // A PO from checkout waits on purchasing. One placed from an approved cart is already decided.
  if (status === "pending_approval")
    tellPurchasing(order.agency, currentScope()?.user, {
      subject: `A purchase order is waiting for your approval: ${order.id}`,
      lines: [`${currentScope()?.user?.name ?? "A requester"} at ${order.agency} placed ${order.id}: ${qty} × ${listing.title}, $${total.toLocaleString("en-US")}. It needs approval before it goes to the supplier.`],
      path: "/procurement",
      label: "Review the order",
    });
  const req = db.requests.find((r) => r.id === args.requestId);
  if (req) req.outcome = "ordered";

  const supplierName = catalog?.supplier ?? db.suppliers.find((s) => s.id === listing.supplier_id)?.name ?? "Supplier";
  const events = onOrderPlaced(db, {
    orderId: order.id,
    total,
    source: listing.source,
    payment: order.payment,
    supplierName,
    // A catalog contract isn't one of Agora's onboarded contracts, so it bills no onboarding.
    contractId: catalog ? null : listing.contract_id,
  });
  return { order, events };
}

export function approveOrder(orderId: string) {
  const db = getDb();
  const o = db.orders.find((o) => o.id === orderId) ?? fail("Order not found");
  mustBeStaffFor(o);
  if (o.status !== "pending_approval") fail(`${o.id} isn't waiting on approval.`);
  o.status = "approved";
  (o.events ??= []).push({ status: "approved", at: now(), note: `PO approved by ${PURCHASER}, Purchasing` });
  tellRequester(o.user_id, currentScope()?.user, { subject: `Your purchase order was approved: ${o.id}`, lines: [`Purchasing approved ${o.id}. It has gone to the supplier.`], path: `/orders/${o.id}`, label: "Track the order" });
  return o;
}

/** Move an order to its next step: shipped, received, invoice matched, reconciled. */
export function advanceOrder(orderId: string) {
  const db = getDb();
  const o = db.orders.find((o) => o.id === orderId) ?? fail("Order not found");
  // Whoever placed it can say it arrived; anyone else has to work for the agency.
  if (!o.user_id || o.user_id !== currentScope()?.user?.id) mustBeStaffFor(o);
  const next = nextStep(o) ?? fail(o.status === "pending_approval" ? `${o.id} needs approval first.` : `${o.id} is already reconciled.`);
  const listing = lineListing(db, o);
  const supplier = o.catalog ? { name: o.catalog.supplier } : db.suppliers.find((s) => s.id === listing?.supplier_id);
  const seq = o.id.replace(/\D/g, "");
  let note = "";
  if (next.status === "shipped") note = `${supplier?.name ?? "Supplier"} shipped it; tracking 1Z${seq.padStart(6, "0")}4410`;
  if (next.status === "delivered") note = `Received by ${o.department}`;
  if (next.status === "invoiced") {
    o.invoice = { number: `INV-${seq}`, amount: o.total };
    note = `Invoice INV-${seq} for ${o.total.toLocaleString("en-US", { style: "currency", currency: "USD" })} matches the PO and the receipt`;
  }
  if (next.status === "reconciled")
    note = o.payment === "pcard" ? `Card charge matched to the receipt and coded to ${o.gl_code ?? glCode(db, o.department)}` : `Payment approved and the PO closed, coded to ${o.gl_code ?? glCode(db, o.department)}`;
  o.status = next.status;
  (o.events ??= []).push({ status: next.status, at: now(), note });
  return o;
}

// ---------------------------------------------------------------- carts

/** Who is filling a cart: the signed-in account, or this browser until its visitor signs in. */
function me(): string {
  const s = currentScope();
  return s?.user?.id ?? `v:${s?.visitor ?? "anonymous"}`;
}

const STALE_VISITOR_CART_MS = 30 * 86_400_000;

/** Fold one cart's lines into another, adding quantities for the same listing. */
function mergeLines(into: Cart, from: Cart) {
  for (const l of from.lines) {
    const have = into.lines.find((x) => x.listing_id === l.listing_id);
    if (have) have.quantity += l.quantity;
    else into.lines.push(l);
  }
  into.updated_at = now();
}

/**
 * This person's one open cart, if they have one. Carts used to be kept per agency, so an account may still hold
 * several drafts: they're folded into one here. A signed-in person's cart is for the agency they're buying for now;
 * a visitor's has none until they sign in.
 */
function myDraft(db: Db): Cart | undefined {
  const owner = me();
  const [cart, ...extra] = db.carts.filter((c) => c.status === "draft" && cartOwner(c) === owner);
  if (!cart) return undefined;
  for (const x of extra) mergeLines(cart, x);
  if (extra.length) db.carts = db.carts.filter((c) => !extra.includes(c));
  cart.agency = currentScope()?.user ? cartAgency(db) : null;
  return cart;
}

function activeCart(db: Db) {
  let cart = myDraft(db);
  if (!cart) {
    // Visitors' carts left untouched for 30 days go, so carts nobody will come back to don't pile up in the saved state.
    db.carts = db.carts.filter((c) => !(c.status === "draft" && c.owner?.startsWith("v:") && Date.now() - Date.parse(c.updated_at) > STALE_VISITOR_CART_MS));
    cart = { id: nextId(db, "cart", "cart", 3), agency: currentScope()?.user ? cartAgency(db) : null, status: "draft", lines: [], created_by: REQUESTER, user_id: currentScope()?.user?.id, owner: me(), holder: REQUESTER, order_ids: [], created_at: now(), updated_at: now() };
    db.carts.unshift(cart);
  }
  return cart;
}

/**
 * When a visitor signs in, the cart they filled in this browser becomes the account's, merged into the one the account
 * already has open, and is attached to the agency they're buying for.
 */
export function adoptVisitorCarts(visitor: string, userId: string) {
  const db = getDb();
  for (const cart of db.carts.filter((c) => c.status === "draft" && c.owner === `v:${visitor}`)) {
    const open = db.carts.find((c) => c !== cart && c.status === "draft" && cartOwner(c) === userId);
    if (open) {
      mergeLines(open, cart);
      open.agency = cartAgency(db);
      db.carts = db.carts.filter((c) => c !== cart);
    } else {
      Object.assign(cart, { owner: userId, user_id: userId, agency: cartAgency(db), updated_at: now() });
    }
  }
}

function cartById(db: Db, id: string) {
  return db.carts.find((c) => c.id === id) ?? fail("Cart not found");
}

export function addToCart(args: { listingId: string; quantity: number; requestId?: string | null }) {
  const db = getDb();
  const listing = db.listings.find((l) => l.id === args.listingId) ?? fail("Listing not found");
  const contract = db.contracts.find((c) => c.id === listing.contract_id);
  const access = checkEligibility(contract, db.session.buyer);
  if (!access.eligible) fail(`${listing.title} isn't open to ${db.session.buyer?.name}: ${access.reason}.`);
  if (linksOut(db, contract)) fail(`${listing.title} is bought on ${coopOf(db, contract)?.name}'s own site, so it can't go in the cart.`);
  const cart = activeCart(db);
  const qty = Math.max(1, Math.floor(args.quantity || 1));
  const line = cart.lines.find((l) => l.listing_id === listing.id);
  if (line) line.quantity += qty;
  else cart.lines.push({ listing_id: listing.id, quantity: qty, request_id: args.requestId ?? null });
  cart.updated_at = now();
  return cart;
}

/** A co-op or state contract product, read from the catalog: what it is, its contract price and whether this agency may
 * buy it now. Fails when it has no price the buyer would pay, or the agency can't use the contract yet. */
function catalogLine(db: Db, offeringId: string): CatalogLine {
  const o = catalogOffering(String(offeringId ?? "")) ?? fail("That product isn't in the catalog.");
  const c = catalogContract(o.contract) ?? fail("That product's contract isn't in the catalog.");
  const product = catalogIndex().productById.get(o.product);
  const title = product?.name ?? o.sku ?? "Catalog product";
  if (o.price == null) fail(`${title} has no contract price on file${o.list != null ? ", only a list price before the discount" : ""}, so it needs a quote under ${c.coop} ${c.number}.`);
  const buyer = db.session.buyer;
  const access = catalogAccess(db, buyer, c);
  if (!access.eligible) fail(`${c.coop} ${c.number} isn't open to ${buyer?.name ?? "this agency"}: ${access.reason}.`);
  // A co-op contract needs the agency on the co-op; state contracts and GSA's cooperative SINs don't.
  if (buyer && !access.member && !c.state_contract && c.coop_id !== "gsa_mas") fail(`${buyer.name} isn't on ${c.coop} yet, so ${c.coop} ${c.number} can't be used until it joins. Ask purchasing about joining.`);
  return {
    offering_id: o.id,
    contract_id: c.id,
    supplier_id: o.supplier,
    supplier: catalogSupplierById(o.supplier)?.name ?? catalogSupplierById(c.supplier)?.name ?? "Supplier",
    title,
    sku: o.sku ?? product?.mpn ?? null,
    source: c.state_contract ? "state_contract" : "coop_contract",
    program: c.coop,
    contract_number: c.number,
    unit_price: o.price,
    unit: o.unit ?? "each",
    price_note: priceNote(o),
    vintage: o.vintage,
    access: access.reason,
  };
}

/** Put a co-op or state contract product in the cart, at its contract price. The order goes to the supplier under that contract. */
export function addCatalogToCart(args: { offeringId: string; quantity: number; requestId?: string | null }) {
  const db = getDb();
  const item = catalogLine(db, args.offeringId);
  const cart = activeCart(db);
  const qty = Math.max(1, Math.min(100_000, Math.floor(Number(args.quantity) || 1)));
  const id = catalogLineId(item.offering_id);
  const line = cart.lines.find((l) => l.listing_id === id);
  if (line) {
    line.quantity += qty;
    line.catalog = item;
  } else cart.lines.push({ listing_id: id, quantity: qty, request_id: args.requestId ?? null, catalog: item });
  cart.updated_at = now();
  return cart;
}

export function updateCartLine(args: { listingId: string; quantity: number }) {
  const db = getDb();
  const cart = myDraft(db) ?? fail("There's no open cart.");
  const qty = Math.floor(args.quantity);
  cart.lines = qty > 0 ? cart.lines.map((l) => (l.listing_id === args.listingId ? { ...l, quantity: qty } : l)) : cart.lines.filter((l) => l.listing_id !== args.listingId);
  cart.updated_at = now();
  return cart;
}

/** Hand the cart to someone who can buy: the person who needs the items is often not the card holder. */
export function handoffCart(args: { to: string; division: string; shipTo: string; notes?: string }) {
  const db = getDb();
  const cart = myDraft(db) ?? fail("There's no open cart.");
  if (!cart.lines.length) fail("Add something to the cart first.");
  const to = args.to?.trim() || fail("Say who you're handing the cart to.");
  if (!args.division?.trim()) fail("Pick the division the purchase is for.");
  if (!args.shipTo?.trim()) fail("Add where it should be delivered.");
  cart.handoff = { from: cart.holder, to, division: args.division.trim(), ship_to: args.shipTo.trim(), notes: args.notes?.trim() ?? "", at: now() };
  cart.holder = to;
  cart.updated_at = now();
  return cart;
}

/** Check out: a cart where any supplier's share needs a PO goes to Purchasing first; otherwise it orders now.
 *  `total` is what the person saw when they pressed the button. Signing in can merge in a cart their account already had open,
 *  and nobody should order what they haven't seen. */
export function submitCart(args: { total?: number | null } = {}) {
  const db = getDb();
  const cart = myDraft(db) ?? fail("There's no open cart.");
  const groups = cartGroups(db, cart);
  if (!groups.length) fail("Add something to the cart first.");
  if (args.total != null && Math.abs(cartTotal(groups) - args.total) > 0.005) fail("This cart changed since you opened it. Your account may already have had items in its cart. Check what is here, then place the order.");
  const blocked = groups.find((g) => g.blocked);
  if (blocked) fail(blocked.blocked!);
  cart.submitted_at = now();
  cart.agency_state = db.session.buyer?.state;
  cart.updated_at = now();
  cart.user_id ??= currentScope()?.user?.id;
  if (needsApproval(groups)) {
    cart.status = "pending";
    const who = currentScope()?.user;
    tellPurchasing(cart.agency, who, {
      subject: `A cart is waiting for your approval: ${cart.id}`,
      lines: [`${who?.name ?? "A requester"} at ${cart.agency} sent cart ${cart.id} for approval. It has ${cart.lines.length} line${cart.lines.length === 1 ? "" : "s"}.`],
      path: "/procurement",
      label: "Review the cart",
    });
    return cart;
  }
  return placeCart(db, cart, false);
}

function placeCart(db: Db, cart: Cart, approved: boolean) {
  const department = cart.handoff?.division ?? db.agency.departments[0].name;
  for (const g of cartGroups(db, cart))
    for (const line of g.lines) {
      const { order } = createOrder(db, {
        listing: line.listing,
        quantity: line.quantity,
        requestId: line.request_id ?? null,
        department,
        payment: g.payment,
        preApproved: approved,
        cartId: cart.id,
        requester: cart.created_by,
        note: `PO approved by ${PURCHASER} with cart ${cart.id}`,
        catalog: line.catalog,
      });
      cart.order_ids.push(order.id);
    }
  cart.status = "approved";
  return cart;
}

export function approveCart(cartId: string) {
  const db = getDb();
  const cart = cartById(db, cartId);
  mustBeStaffFor(cart);
  if (cart.status !== "pending") fail(`Cart ${cart.id} isn't waiting on approval.`);
  cart.decided_by = PURCHASER;
  cart.decided_at = now();
  tellRequester(cart.user_id, currentScope()?.user, { subject: `Your cart was approved: ${cart.id}`, lines: [`Purchasing approved cart ${cart.id} for ${cart.agency}. The orders have been placed.`], path: "/orders", label: "See the orders" });
  return placeCart(db, cart, true);
}

export function rejectCart(args: { cartId: string; reason: string }) {
  const db = getDb();
  const cart = cartById(db, args.cartId);
  mustBeStaffFor(cart);
  if (cart.status !== "pending") fail(`Cart ${cart.id} isn't waiting on approval.`);
  const reason = args.reason?.trim() || fail("Say why, so the requester can fix it.");
  Object.assign(cart, { status: "rejected", reject_reason: reason, decided_by: PURCHASER, decided_at: now(), updated_at: now() });
  tellRequester(cart.user_id, currentScope()?.user, { subject: `Your cart was sent back: ${cart.id}`, lines: [`Purchasing sent cart ${cart.id} back with this note: "${reason}"`, "You can change the cart and send it again."], path: "/cart", label: "Open the cart" });
  return cart;
}

/** A rejected cart goes back to draft for changes (merged into any cart already open). */
export function reviseCart(cartId: string) {
  const db = getDb();
  const cart = cartById(db, cartId);
  if (!cart.user_id || cart.user_id !== currentScope()?.user?.id) mustBeStaffFor(cart);
  if (cart.status !== "rejected") fail("Only a rejected cart can be revised.");
  const open = myDraft(db);
  if (open && open.id !== cart.id) {
    mergeLines(open, cart);
    db.carts = db.carts.filter((c) => c.id !== cart.id);
    return open;
  }
  // The person revising it takes the draft back.
  Object.assign(cart, { status: "draft", owner: me(), updated_at: now() });
  return cart;
}

// ---------------------------------------------------------------- solicitations

export function draftSolicitation(requestId: string) {
  const db = getDb();
  const r = db.requests.find((r) => r.id === requestId) ?? fail("Request not found");
  const base = findSimilarSolicitation(db, r);
  const item = r.parsed.item.replace(/^\w/, (c) => c.toUpperCase());
  const where = r.raw_text.match(/\bfor (the )?(.+?)(,|$| delivered| by| before)/i)?.[2];
  const draft: Solicitation = {
    id: "",
    title: where ? `${item}, ${where}` : item,
    scope:
      `${r.raw_text.replace(/\.$/, "")}. ` +
      (base ? `Scope modeled on "${base.title}": ${base.scope}` : "Contractor to furnish all labor, materials and equipment."),
    quantity: r.parsed.quantity > 1 ? `${r.parsed.quantity}` : "1 project",
    est_budget: base?.est_budget ? Math.round(base.est_budget * 0.6 / 1000) * 1000 : 50_000,
    criteria: base?.criteria ?? ["Price (40%)", "Qualifications (30%)", "Schedule (30%)"],
    piggybackable: true,
    status: "draft",
    category: (r.parsed.category ?? base?.category ?? "Other") as Category,
    awarded_supplier_id: null,
    awarded_listing_id: null,
    request_id: r.id,
    based_on_id: base?.id ?? null,
  };
  return { draft, basedOn: base };
}

/** The agency's contracts that are ending, with what already covers the same thing. */
export const renewals = () => renewalsFor(getDb(), getDb().session.buyer);

/** The email and the memo for one of them: move to a contract already in place, or start a solicitation (no `optionId`). */
export async function renewalMemo(args: { contractId: string; optionId?: string | null; audience: Audience }) {
  const db = getDb();
  const buyer = db.session.buyer ?? fail("Select an agency first.");
  const renewal = renewalsFor(db, buyer).find((r) => r.id === args.contractId) ?? fail("That contract isn't one of the agency's that end within a year.");
  const option = args.optionId ? (renewal.options.find((o) => o.id === args.optionId) ?? fail("That contract isn't one of the replacements on file.")) : null;
  const [detail, check] = option ? [contractDetail(db, option.id), await contractCheck(db, option.id)] : [null, null];
  if (option && (!detail || !check)) fail("That contract isn't in Agora.");
  return {
    renewal,
    brief: renewalBrief(renewal, option && detail && check ? { option, detail, check } : null, {
      audience: args.audience,
      agency: buyer.name,
      from: currentScope()?.user?.name ?? null,
      now: now(),
      ceiling: db.contracts.find((c) => c.id === renewal.id)?.ceiling ?? null,
      prices: contractDetail(db, renewal.id)?.pricing.priced ?? 0,
    }),
  };
}

/** Proactive buying: an expiring contract becomes a request that goes straight
 * to an early solicitation draft, before anyone has to notice the lapse. */
export function startRenewal(contractId: string) {
  const db = getDb();
  // Another agency's register isn't this one's to read or renew.
  const c = db.contracts.find((c) => c.id === contractId && (!c.register_of || c.register_of === db.session.buyer?.name)) ?? fail("Contract not found");
  const category = (db.listings.find((l) => l.contract_id === c.id)?.category ?? "Other") as Category;
  const request: Request = {
    id: nextId(db, "request", "req"),
    raw_text: `Renew ${c.title.toLowerCase()} contract ${c.contract_number} before it expires`,
    parsed: { item: c.title.toLowerCase(), quantity: 1, deadline: `by ${c.end}`, department: "City Hall Administration", category, est_total: 0 },
    parse_mode: "offline",
    preference_answer: db.session.preference_answer,
    created_at: now(),
    outcome: null,
  };
  db.requests.unshift(request);
  return request;
}

export function publishSolicitation(draft: Solicitation) {
  const db = getDb();
  if (!draft.title?.trim()) fail("Give the solicitation a title.");
  mustBeStaff();
  // Free intake covers FREE_RFP_LIMIT published RFPs a year; search is never limited.
  const settings = saveSettings(db, db.session.buyer?.name ?? db.agency.name);
  if (settings.plan === "free" && settings.rfp_used >= FREE_RFP_LIMIT)
    fail(`PLAN_LIMIT: ${settings.agency} has used all ${FREE_RFP_LIMIT} free RFPs for ${settings.rfp_year}. Upgrade, or send this one to your own RFP tool.`);
  if (settings.plan === "free") settings.rfp_used += 1;
  const sol: Solicitation = { ...draft, id: nextId(db, "solicitation", "sol"), status: "open", published_at: now() };
  db.solicitations.unshift(sol);
  const r = db.requests.find((r) => r.id === draft.request_id);
  if (r) r.outcome = "solicitation";
  onSolicitationPublished(db, sol.title, sol.id);
  return sol;
}

/** An awarded solicitation becomes a contract and a listing in the city's marketplace. */
export function listAward(solicitationId: string) {
  const db = getDb();
  const sol = db.solicitations.find((s) => s.id === solicitationId) ?? fail("Solicitation not found");
  if (sol.status !== "awarded" || !sol.awarded_supplier_id) fail("Only awarded solicitations can be listed.");
  if (sol.awarded_listing_id) fail("Already listed.");
  const contract: Contract = {
    id: nextId(db, "contract", "ctr_new"),
    supplier_id: sol.awarded_supplier_id,
    source: "own_contract",
    owner: db.agency.name,
    title: sol.title,
    contract_number: `RB-2026-${sol.id.slice(-3)}A`,
    start: now().slice(0, 10),
    end: `${new Date().getFullYear() + 3}-${now().slice(5, 10)}`,
    piggybackable: sol.piggybackable,
    piggyback_clause_text: sol.piggybackable ? "Other public agencies may purchase under the terms of this award with the Contractor's consent." : "",
    payment_terms: "Net 30",
    delivery_terms: "FOB destination, installed",
    marketplace_ids: ["mkt_riverbend"],
    source_document_id: null,
    onboarding_billed: true,
  };
  db.contracts.push(contract);
  const listing: Listing = {
    id: nextId(db, "listing", "lst"),
    contract_id: contract.id,
    supplier_id: sol.awarded_supplier_id,
    source: "own_contract",
    sku: `AWD-${sol.id.toUpperCase()}`,
    title: sol.title,
    category: sol.category,
    unit_price: sol.awarded_price ?? 0,
    unit: sol.awarded_unit ?? "ea",
    lead_time_days: 30,
    extracted_item_id: null,
    marketplace_ids: ["mkt_riverbend"],
    detail: "Awarded through Riverbend solicitation; available to other agencies",
  };
  db.listings.push(listing);
  sol.awarded_listing_id = listing.id;
  onContractOnboarded(db, contract.id, `Award listed: ${sol.title}`);
  return { contract, listing };
}

// ---------------------------------------------------------------- contract upload

/** Read uploaded contract files. A hint (from the co-op catalog, for a queued price list) fills
 * header fields the reader couldn't find, such as the supplier a GSA catalog page belongs to. */
/** Contract reads that were never published. Nothing shows them again, so they are dropped: all of one
 * person's when their account is deleted, and anyone's once they are a day old. */
export function dropUnpublishedReads(db: Db, who: { user?: string; olderThanMs?: number }) {
  const listed = new Set(db.listings.map((l) => l.extracted_item_id).filter(Boolean));
  const cutoff = who.olderThanMs ? Date.now() - who.olderThanMs : null;
  const dead = new Set(
    db.documents
      .filter((d) => d.uploaded_by && (who.user ? d.uploaded_by === who.user : cutoff !== null && new Date(d.uploaded_at).getTime() < cutoff))
      .filter((d) => !db.extracted.some((e) => e.document_id === d.id && (e.status === "accepted" || e.listing_id || listed.has(e.id))))
      .map((d) => d.id),
  );
  if (!dead.size) return 0;
  db.documents = db.documents.filter((d) => !dead.has(d.id));
  db.extracted = db.extracted.filter((e) => !dead.has(e.document_id));
  return dead.size;
}

/** What an account leaves behind when it is deleted: searches nothing else refers to, and unpublished contract reads. Orders, carts and published contracts are the agency's records and stay. */
export function forgetAccount(userId: string) {
  const db = getDb();
  const used = new Set<string>();
  const note = (rows: { request_id?: string | null }[] | undefined) => rows?.forEach((r) => r.request_id && used.add(r.request_id));
  for (const rows of Object.values(db) as unknown[]) if (Array.isArray(rows)) note(rows as { request_id?: string | null }[]);
  const before = db.requests.length;
  db.requests = db.requests.filter((r) => r.owner !== userId || used.has(r.id));
  return { requests: before - db.requests.length, reads: dropUnpublishedReads(db, { user: userId }) };
}

export async function parseUpload(files: InputFile[], role: Role, hint?: Partial<ContractHeader>) {
  const db = getDb();
  dropUnpublishedReads(db, { olderThanMs: 24 * 60 * 60 * 1000 });
  const started = Date.now();
  const extracted = await Promise.all(files.map(extractFile));
  const parsed = await parseContract(extracted);
  const header = { ...parsed.header };
  for (const [k, v] of Object.entries(hint ?? {}) as [keyof ContractHeader, never][])
    if (v && (!header[k] || (k === "title" && header.title === "Untitled contract"))) header[k] = v;
  const out = { ...parsed, header };

  const docs: ContractDocument[] = extracted.map((f) => ({
    id: nextId(db, "doc", "doc"),
    filename: f.filename,
    mime_type: f.mime,
    file_hash: f.hash,
    uploaded_by_role: role,
    ...(currentScope()?.user ? { uploaded_by: currentScope()!.user!.id } : {}),
    uploaded_at: now(),
    page_count: f.page_count,
    parse_status: "parsed",
    parse_summary: { items_found: 0, items_accepted: 0, items_unresolved: 0 },
  }));
  const docFor = (file: string) => docs.find((d) => d.filename === file) ?? docs[0];

  const items: ExtractedItem[] = out.items.map((d, i) => ({
    ...d,
    flags: [...d.flags],
    id: nextId(db, "item", "xi", 4),
    document_id: docFor(d.source_file).id,
    row_index: i,
    listing_id: null,
  }));
  dedupe(db, items, out.header.supplier_name);

  for (const doc of docs) {
    const mine = items.filter((i) => i.document_id === doc.id);
    doc.parse_summary = {
      items_found: mine.length,
      items_accepted: 0,
      items_unresolved: mine.filter((i) => i.status === "unresolved").length,
    };
  }
  db.documents.push(...docs);
  db.extracted.push(...items);

  const supplier = findSupplier(db, out.header.supplier_name);
  return {
    documents: docs,
    files: extracted.map((f) => ({ filename: f.filename, kind: f.kind, page_count: f.page_count, pages: f.pages })),
    header: out.header,
    items,
    mode: out.mode,
    supplier: supplier ?? null,
    duration_ms: Date.now() - started,
  };
}

export function publishContract(args: {
  documentIds: string[];
  header: ContractHeader;
  items: ExtractedItem[];
  marketplaceIds: string[];
  role: Role;
}) {
  const db = getDb();
  const h = args.header;
  if (!h.supplier_name.trim()) fail("The contract needs a supplier name.");
  const marketplaceIds = args.marketplaceIds.length ? args.marketplaceIds : ["mkt_riverbend"];

  let supplier = findSupplier(db, h.supplier_name);
  if (!supplier) {
    supplier = {
      id: nextId(db, "supplier", "sup_new"),
      name: h.supplier_name.trim(),
      city: "",
      state: "",
      is_local: false,
      certifications: [],
      verified: { insurance: false, bond: false },
      edge_tier: "discover",
      rating: 0,
      review_count: 0,
      sponsored: false,
      categories: [],
    };
    db.suppliers.push(supplier);
  }

  let contract = db.contracts.find((c) => c.contract_number && c.contract_number === h.contract_number);
  if (!contract) {
    contract = {
      id: nextId(db, "contract", "ctr_new"),
      supplier_id: supplier.id,
      source: h.source,
      owner: h.owner,
      title: h.title,
      contract_number: h.contract_number,
      start: h.start,
      end: h.end,
      piggybackable: h.piggyback_clause_present,
      piggyback_clause_text: h.piggyback_clause_text,
      payment_terms: h.payment_terms,
      delivery_terms: h.delivery_terms,
      marketplace_ids: marketplaceIds,
      source_document_id: args.documentIds[0] ?? null,
      onboarding_billed: true,
    };
    db.contracts.push(contract);
  } else {
    contract.marketplace_ids = [...new Set([...contract.marketplace_ids, ...marketplaceIds])];
  }

  let listed = 0;
  let replaced = 0;
  const attention: string[] = [];
  for (const incoming of args.items) {
    const item = db.extracted.find((e) => e.id === incoming.id);
    if (!item) continue;
    Object.assign(item, {
      sku: incoming.sku,
      description: incoming.description,
      unit: incoming.unit,
      unit_price: incoming.unit_price,
      category: incoming.category,
      status: incoming.status,
      replace_existing: incoming.replace_existing,
    });

    if (item.status === "accepted" && item.unit_price != null) {
      const existing = item.replace_existing && item.duplicate_of_listing_id ? db.listings.find((l) => l.id === item.duplicate_of_listing_id) : undefined;
      if (existing) {
        Object.assign(existing, {
          unit_price: item.unit_price,
          contract_id: contract.id,
          source: contract.source,
          extracted_item_id: item.id,
          marketplace_ids: [...new Set([...existing.marketplace_ids, ...marketplaceIds])],
        });
        item.listing_id = existing.id;
        replaced++;
      } else {
        const listing: Listing = {
          id: nextId(db, "listing", "lst"),
          contract_id: contract.id,
          supplier_id: supplier.id,
          source: contract.source,
          sku: item.sku ?? `${contract.contract_number}-${item.row_index + 1}`,
          title: item.description,
          category: item.category,
          unit_price: item.unit_price,
          unit: item.unit,
          lead_time_days: item.category === "Furniture" ? 14 : 3,
          extracted_item_id: item.id,
          marketplace_ids: marketplaceIds,
        };
        db.listings.push(listing);
        item.listing_id = listing.id;
      }
      listed++;
    } else if (item.status === "pending" || item.status === "unresolved") {
      attention.push(item.id);
      db.attention.push({
        id: nextId(db, "attention", "att"),
        supplier_id: supplier.id,
        contract_id: contract.id,
        document_id: item.document_id,
        extracted_item_id: item.id,
        description: item.description,
        reason: item.flags.find((f) => f.startsWith("Unresolved"))?.replace(/^Unresolved:\s*/, "") ?? "Not reviewed before publishing",
        source_excerpt: item.source_excerpt,
        created_at: now(),
        resolved: false,
      });
    }
  }

  for (const doc of db.documents.filter((d) => args.documentIds.includes(d.id))) {
    const mine = db.extracted.filter((e) => e.document_id === doc.id);
    doc.parse_summary.items_accepted = mine.filter((e) => e.status === "accepted").length;
  }

  if (listed > 0) {
    onContractOnboarded(db, contract.id, `${supplier.name} published ${contract.contract_number} to ${db.marketplaces.find((s) => s.id === marketplaceIds[0])?.agency_name}`);
    for (const sf of marketplaceIds.slice(1)) {
      onMarketplaceAdded(db, supplier.name, db.marketplaces.find((s) => s.id === sf)?.agency_name ?? sf, contract.id);
    }
  }

  return {
    contract,
    listed,
    replaced,
    attention: attention.length,
    marketplaces: marketplaceIds.map((id) => db.marketplaces.find((s) => s.id === id)?.agency_name ?? id),
  };
}

export function resolveAttention(id: string, price: number) {
  const db = getDb();
  const att = db.attention.find((a) => a.id === id) ?? fail("Item not found");
  if (!(price > 0)) fail("Enter a price from the contract.");
  const item = db.extracted.find((e) => e.id === att.extracted_item_id);
  const contract = db.contracts.find((c) => c.id === att.contract_id)!;
  const listing: Listing = {
    id: nextId(db, "listing", "lst"),
    contract_id: contract.id,
    supplier_id: att.supplier_id,
    source: contract.source,
    sku: item?.sku ?? `${contract.contract_number}-x`,
    title: att.description,
    category: item?.category ?? "Other",
    unit_price: price,
    unit: item?.unit ?? "ea",
    lead_time_days: 5,
    extracted_item_id: item?.id ?? null,
    marketplace_ids: contract.marketplace_ids,
  };
  db.listings.push(listing);
  if (item) Object.assign(item, { status: "accepted", unit_price: price, listing_id: listing.id });
  att.resolved = true;
  return listing;
}

// ---------------------------------------------------------------- supplier

function actingSupplier(db: Db) {
  return db.suppliers.find((s) => s.id === db.session.acting_supplier_id)!;
}

export function setTier(tier: EdgeTier) {
  const db = getDb();
  const s = actingSupplier(db);
  s.edge_tier = tier;
  if (tier === "discover") s.sponsored = false;
  return s;
}

export function setSponsored(on: boolean) {
  const db = getDb();
  const s = actingSupplier(db);
  if (on && s.edge_tier === "discover") fail("Sponsored placement needs Edge Win or Position.");
  s.sponsored = on;
  return s;
}

export function addMarketplace(marketplaceId: string) {
  const db = getDb();
  const s = actingSupplier(db);
  const sf = db.marketplaces.find((x) => x.id === marketplaceId) ?? fail("Marketplace not found");
  const eligible = db.contracts.filter((c) => c.supplier_id === s.id && c.piggybackable);
  if (!eligible.length) fail("None of your contracts allow piggybacking.");
  for (const c of eligible) if (!c.marketplace_ids.includes(sf.id)) c.marketplace_ids.push(sf.id);
  for (const l of db.listings.filter((l) => eligible.some((c) => c.id === l.contract_id)))
    if (!l.marketplace_ids.includes(sf.id)) l.marketplace_ids.push(sf.id);
  return onMarketplaceAdded(db, s.name, sf.agency_name, sf.id);
}

export function startApp(appId: string) {
  const db = getDb();
  const app = db.apps.find((a) => a.id === appId) ?? fail("App not found");
  app.started = true;
  return onAppStarted(db, app.name, app.partner, app.id);
}

export function respondToReview(reviewId: string, text: string) {
  const db = getDb();
  const r = db.reviews.find((r) => r.id === reviewId) ?? fail("Review not found");
  if (!text.trim()) fail("Write a response first.");
  r.response = text.trim();
  return onReviewResponse(db, actingSupplier(db).name, r.id);
}

// ---------------------------------------------------------------- contract register

/** Import an agency's contract register: valid rows become contracts only that agency sees;
 * rows that can't be mapped come back in the report. Re-importing updates rows by contract number. */
export function importRegister(table: unknown[][], filename: string) {
  const db = getDb();
  const buyer = db.session.buyer ?? fail("Set your agency first, so Agora knows whose contracts these are.");
  mustBeStaff();
  const parsed = parseRegister(table);
  let added = 0;
  let updated = 0;
  for (const r of parsed.rows) {
    let supplier = findSupplier(db, r.vendor);
    if (!supplier) {
      supplier = {
        id: nextId(db, "supplier", "sup_reg"),
        name: r.vendor,
        city: "",
        state: buyer.state,
        is_local: false,
        certifications: [],
        verified: { insurance: false, bond: false },
        edge_tier: "discover",
        rating: 0,
        review_count: 0,
        sponsored: false,
        categories: [],
      };
      db.suppliers.push(supplier);
    }
    const category = CATEGORIES.find((c) => c.toLowerCase() === r.category.toLowerCase());
    const fields = {
      supplier_id: supplier.id,
      title: r.title,
      start: r.start,
      end: r.end,
      ceiling: r.ceiling ?? undefined,
      source_url: r.url || undefined,
      scope: [r.category, category].filter(Boolean).join(" "),
    };
    const existing = db.contracts.find(
      (c) => c.register_of === buyer.name && (r.number ? c.contract_number === r.number : c.title === r.title && c.supplier_id === supplier!.id),
    );
    if (existing) {
      Object.assign(existing, fields);
      updated++;
      continue;
    }
    db.contracts.push({
      ...fields,
      id: nextId(db, "contract", "ctr_reg"),
      source: "own_contract",
      owner: buyer.name,
      contract_number: r.number || `Row ${r.row}`,
      piggybackable: false,
      piggyback_clause_text: "",
      payment_terms: "Per contract",
      delivery_terms: "Per contract",
      marketplace_ids: [],
      source_document_id: null,
      onboarding_billed: true,
      vehicle: buyer.name,
      verification: "agency_register",
      pricing_basis: "quote",
      register_of: buyer.name,
      eligibility: { states: [buyer.state], agencies: [buyer.name], note: `${buyer.name} only` },
    });
    added++;
  }
  return { filename, agency: buyer.name, header_row: parsed.header_row, columns: parsed.columns, added, updated, rows: parsed.rows, issues: parsed.issues };
}

// ---------------------------------------------------------------- agency setup

/** The agency's stored settings, created from defaults on first write. */
function saveSettings(db: Db, agency: string) {
  const current = settingsFor(db, agency);
  const i = db.agency_settings.findIndex((s) => s.agency === agency);
  if (i >= 0) db.agency_settings[i] = current;
  else db.agency_settings.push(current);
  return current;
}

const currentAgency = (db: Db) => db.session.buyer?.name ?? fail("Set your agency first.");

/** Demo billing: move the agency between the free and paid plans. */
export function setPlan(plan: "free" | "paid") {
  const db = getDb();
  if (plan !== "free" && plan !== "paid") fail("Pick the free or paid plan.");
  mustBeStaff();
  const s = saveSettings(db, currentAgency(db));
  s.plan = plan;
  if (plan === "free") s.ad_free = false;
  return s;
}

/** Only the agency's own staff set its rules, and never over those of a same-named agency in another state. */
function mustSetRulesFor(db: Db, agency: string) {
  mustBeStaff();
  const held = db.agency_settings.find((s) => s.agency === agency)?.rules_state;
  if (held && held !== db.session.buyer?.state) fail(`The rules on file under that name belong to ${agency} in another state (${held}).`);
}

/** The agency's own buying rules, which decide the route of every request its staff make. */
export function setBuyingRules(args: { rules: Partial<BuyingRules> | null }) {
  const db = getDb();
  const agency = currentAgency(db);
  mustSetRulesFor(db, agency);
  if (args.rules === null) {
    const s = saveSettings(db, agency);
    delete s.rules;
    delete s.policy;
    delete s.rules_state;
    return s;
  }
  const r = (args.rules ?? {}) as Partial<BuyingRules>;
  const base = rulesFor(db, db.session.buyer);
  const amount = (v: unknown) => (v === "" || v === null || v === undefined ? NaN : Number(v));
  const who = (v: unknown, or: string) => (typeof v === "string" && v.trim() ? v.trim().slice(0, 80) : or);
  const rules: BuyingRules = {
    quick_buy_limit: amount(r.quick_buy_limit),
    quote_threshold: amount(r.quote_threshold),
    quotes_required: amount(r.quotes_required),
    bid_threshold: amount(r.bid_threshold),
    approvers: {
      quick_buy: who(r.approvers?.quick_buy, base.approvers.quick_buy),
      quotes: who(r.approvers?.quotes, base.approvers.quotes),
      formal: who(r.approvers?.formal, base.approvers.formal),
    },
    coop_signoff: Boolean(r.coop_signoff),
    federal_micro_purchase: Number.isNaN(amount(r.federal_micro_purchase)) ? null : amount(r.federal_micro_purchase),
  };
  const problem = rulesProblem(rules);
  if (problem) fail(problem);
  const s = saveSettings(db, agency);
  s.rules = rules;
  s.rules_state = db.session.buyer?.state;
  // Figures typed by hand no longer rest on the passages Agora read.
  delete s.policy;
  return s;
}

/** Take the rules Agora read from the agency's own policy. The reading is kept on the server (lib/policy-read.ts), so the
 * passages saved are the ones it found; `keep` names the lines the person left ticked. */
export function savePolicy(args: { reading: string; keep: string[] }) {
  const db = getDb();
  const agency = currentAgency(db);
  const read = readingById(args.reading);
  if (!read) fail("That reading is no longer on file. Read the policy again.");
  if (read.agency !== agency || read.state !== db.session.buyer?.state) fail(`These are ${read.agency}'s rules. Select it as your agency first.`);
  mustSetRulesFor(db, agency);
  const policy = { ...read, rules: read.rules.filter((r) => args.keep.includes(r.id)) };
  if (!policy.rules.some((r) => r.kind === "quotes" || r.kind === "formal")) fail("Keep at least one line that says when quotes or formal bids start.");
  const { rules } = rulesFromPolicy(policy);
  const problem = rulesProblem(rules);
  if (problem) fail(problem);
  const s = saveSettings(db, agency);
  s.rules = rules;
  s.rules_state = read.state;
  s.policy = policy;
  return s;
}

/** Paid plans may hide sponsored placements from their staff. */
export function setAdFree(on: boolean) {
  const db = getDb();
  mustBeStaff();
  const s = saveSettings(db, currentAgency(db));
  if (on && s.plan !== "paid") fail("Ad-free search comes with the paid plan.");
  s.ad_free = on;
  return s;
}

/** A requester routes setup questions to purchasing instead of being blocked by them. */
export function inviteAdmin(args: { email: string; requestId?: string | null }) {
  const db = getDb();
  const agency = currentAgency(db);
  const email = args.email?.trim() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Enter your purchasing admin's email address.");
  const invite = { id: nextId(db, "invite", "inv", 3), agency, email, request_id: args.requestId ?? null, user_id: currentScope()?.user?.id, created_at: now() };
  db.invites.unshift(invite);
  return invite;
}

const HANDOFF_TOOLS = ["sovra_rfp", "euna", "opengov", "bonfire"] as const;

/** Send a solicitation to Sovra's full RFP tool or the agency's own, instead of RFP Lite. Doesn't count against the free limit. */
export function handoffRfp(args: { requestId: string; tool: (typeof HANDOFF_TOOLS)[number] }) {
  const db = getDb();
  const request = db.requests.find((r) => r.id === args.requestId) ?? fail("Request not found");
  if (!HANDOFF_TOOLS.includes(args.tool)) fail("Pick where to send the solicitation.");
  const agency = db.session.buyer?.name ?? db.agency.name;
  const handoff = { id: nextId(db, "handoff", "rfp", 3), agency, request_id: request.id, tool: args.tool, title: request.parsed.item, user_id: currentScope()?.user?.id, created_at: now() };
  db.handoffs.unshift(handoff);
  request.outcome = "solicitation";
  return handoff;
}

// ---------------------------------------------------------------- supplier revenue

function supplierById(db: Db, id: string) {
  return db.suppliers.find((s) => s.id === id) ?? fail("Supplier not found");
}

/** Claim a storefront. A work email on the company's own domain verifies at once; anything else waits for Sovra review. */
/** Bring a co-op catalog supplier into Agora, so its storefront can be claimed and managed. */
export function adoptCatalogSupplier(id: string) {
  const db = getDb();
  return materializeSupplier(db, id) ?? fail("That supplier isn't in the co-op catalog.");
}

export function claimStorefront(args: { supplierId: string; name: string; email: string }) {
  const db = getDb();
  if (args.supplierId.startsWith("cat_")) materializeSupplier(db, args.supplierId);
  const s = supplierById(db, args.supplierId);
  if (isClaimed(s)) fail(`${s.name}'s storefront is already claimed.`);
  const name = args.name?.trim() || fail("Add your name.");
  const email = args.email?.trim() ?? "";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail("Enter your work email.");
  const user_id = currentScope()?.user?.id;
  s.claim = { name, email, ...(user_id ? { user_id } : {}), at: now(), status: claimMatchesWebsite(email, s.website) ? "verified" : "pending" };
  if (s.claim.status === "verified") db.session.acting_supplier_id = s.id;
  return s.claim;
}

/** Sovra ops approves a claim that couldn't be verified by email domain. */
export function approveClaim(supplierId: string) {
  const db = getDb();
  const s = supplierById(db, supplierId);
  if (s.claim?.status !== "pending") fail("There's no claim waiting for review.");
  s.claim.status = "verified";
  db.session.acting_supplier_id = s.id;
  return s.claim;
}

/** Sovra ops turns down a claim it couldn't confirm: the storefront goes back to unclaimed, and anyone may claim it again. */
export function rejectClaim(supplierId: string) {
  const db = getDb();
  const s = supplierById(db, supplierId);
  if (s.claim?.status !== "pending") fail("There's no claim waiting for review.");
  const claim = s.claim;
  delete s.claim;
  return claim;
}

/** Switch which supplier the supplier views act as. Only claimed storefronts: a demo storefront, or one this account claimed (an admin may act as any). */
export function actAsSupplier(supplierId: string) {
  const db = getDb();
  const s = supplierById(db, supplierId);
  if (!isClaimed(s)) fail(`Claim ${s.name}'s storefront first.`);
  if (!mayActAs(s, currentScope()?.user, isAdmin(currentScope()?.user))) fail(`${s.name}'s storefront was claimed by another account.`);
  db.session.acting_supplier_id = s.id;
  return s;
}

/** Choose a storefront plan. Paid plans bill option 6 for the year. */
export function setSupplierPlan(args: { supplierId: string; plan: SupplierPlan }) {
  const db = getDb();
  const s = supplierById(db, args.supplierId);
  if (!isClaimed(s)) fail("Claim the storefront before choosing a plan.");
  if (!PLANS[args.plan]) fail("Pick a plan.");
  const was = s.plan ?? "basic";
  s.plan = args.plan;
  // Upgrades bill the difference for the year; downgrades take effect at renewal (no refund in the demo).
  const due = Math.max(0, PLANS[args.plan].price - PLANS[was].price);
  const events = due > 0 ? [fire(db, 6, due, `${PLANS[args.plan].name} plan, one year · ${s.name}`, s.id)] : [];
  if (s.plan === "basic") db.placements = db.placements.filter((p) => p.supplier_id !== s.id || s.edge_tier !== "discover");
  return { supplier: s, events };
}

/** Edit the storefront's own copy (Profile plans and up). */
export function updateStorefront(args: { supplierId: string; tagline: string; about: string }) {
  const db = getDb();
  const s = supplierById(db, args.supplierId);
  if (!isClaimed(s) || (s.plan ?? "basic") === "basic") fail("Your own description comes with the Profile plan.");
  s.profile = { ...(s.profile ?? { tagline: "", about: "" }), tagline: args.tagline.trim(), about: args.about.trim() };
  return s.profile;
}

// ---------------------------------------------------------------- service listings

/** A storefront this account may run: claimed, and claimed by it (or a demo storefront, or an admin). */
function runnableSupplier(db: Db, supplierId: string) {
  const s = supplierById(db, supplierId);
  if (!isClaimed(s)) fail(`Claim ${s.name}'s storefront first.`);
  const user = currentScope()?.user;
  if (!mayActAs(s, user, isAdmin(user))) fail(`${s.name}'s storefront was claimed by another account.`);
  return s;
}
const clip = (v: unknown, n: number) => (typeof v === "string" ? v.trim().slice(0, n) : "");

/** Set the services a supplier offers and where it works. Free for every claimed storefront for now. */
export function updateServiceListing(args: { supplierId: string; services: Partial<SupplierService>[]; service_area: { state: string; counties: string[] } | null }) {
  const db = getDb();
  const s = runnableSupplier(db, args.supplierId);
  const services = (args.services ?? []).slice(0, 20).flatMap((x, i): SupplierService[] => {
    const name = clip(x.name, 80);
    if (!name) return [];
    const amount = Number(x.price?.amount);
    const unit = clip(x.price?.unit, 30);
    return [
      {
        id: clip(x.id, 40) || `svc_${Date.now().toString(36)}_${i}`,
        name,
        ...(clip(x.detail, 300) ? { detail: clip(x.detail, 300) } : {}),
        ...(Array.isArray(x.aliases) && x.aliases.length ? { aliases: x.aliases.map((a) => clip(a, 40)).filter(Boolean).slice(0, 6) } : {}),
        price: Number.isFinite(amount) && amount > 0 && unit ? { amount: Math.round(amount * 100) / 100, unit } : null,
      },
    ];
  });
  let area: { state: string; counties: string[] } | undefined;
  if (args.service_area?.counties?.length) {
    const state = STATES.find(([c]) => c === args.service_area!.state)?.[0] ?? fail("Pick the state the supplier works in.");
    const known = new Map(stateCounties(state).map((c) => [c.toLowerCase(), c]));
    const counties = [...new Set(args.service_area.counties.map((c) => known.get(String(c).toLowerCase().replace(/\s+county$/, "")) ?? fail(`${c} isn't a county Agora knows in ${state}.`)))];
    area = { state, counties };
  }
  s.services = services;
  if (area) s.service_area = area;
  else delete s.service_area;
  return { services: s.services, service_area: s.service_area ?? null };
}

/** Add a piece of public work. The government is matched against the directory: the record the supplier picked, or an exact name
 * within the state; when neither, it's kept as named and shown as not found in the directory. */
export function addPastWork(args: { supplierId: string; agency: string; directoryId?: string; state: string; what: string; year?: number | null; url?: string | null }) {
  const db = getDb();
  const s = runnableSupplier(db, args.supplierId);
  if ((s.past_work?.length ?? 0) >= 40) fail("A storefront lists up to 40 pieces of past work.");
  const state = STATES.find(([c]) => c === args.state)?.[0] ?? fail("Pick the government's state.");
  const what = clip(args.what, 200) || fail("Say what the work was.");
  const picked = args.directoryId ? getGovernment(args.directoryId) : null;
  if (picked && picked.state !== state) fail(`${picked.name} is in ${picked.state}, not ${state}.`);
  const agency = clip(args.agency, 120) || picked?.name || fail("Name the government.");
  const gov = picked ?? matchGovernment(agency, state);
  const year = args.year == null || args.year === ("" as unknown) ? null : Number(args.year);
  if (year !== null && (!Number.isInteger(year) || year < 1980 || year > new Date().getFullYear())) fail("Give the year the work was done.");
  let url = clip(args.url, 400) || null;
  if (url && !/^https?:\/\//i.test(url)) url = `https://${url}`;
  if (url) {
    try {
      new URL(url);
    } catch {
      fail("That link isn't a web address.");
    }
  }
  const row: PastWork = {
    id: nextId(db, "past_work", "pw", 4),
    agency: picked?.name ?? agency,
    state,
    what,
    year,
    url,
    match: gov ? { directory_id: gov.id, name: gov.name, ...(gov.county ? { county: gov.county } : {}), entity_type: gov.entity_type, how: picked ? "picked" : "name" } : null,
    added_at: now(),
  };
  s.past_work = [row, ...(s.past_work ?? [])];
  return row;
}

export function removePastWork(args: { supplierId: string; id: string }) {
  const db = getDb();
  const s = runnableSupplier(db, args.supplierId);
  s.past_work = (s.past_work ?? []).filter((w) => w.id !== args.id);
  return { ok: true };
}

/** Record a certification the supplier claims. Kinds Agora can check are checked at once; the rest stay self-reported. */
export async function addCertification(args: { supplierId: string; kind: CertificationKind; label?: string; issuer?: string }) {
  const db = getDb();
  const s = runnableSupplier(db, args.supplierId);
  const k = CERTIFICATION_KINDS[args.kind] ?? fail("Pick a certification.");
  const label = args.kind === "other" ? clip(args.label, 80) || fail("Name the certification.") : k.label;
  const issuer = args.kind === "other" ? clip(args.issuer, 80) || fail("Say who issues it.") : k.issuer;
  if ((s.certification_claims ?? []).some((c) => c.kind === args.kind && c.label.toLowerCase() === label.toLowerCase())) fail(`${label} is already listed.`);
  const claim = { id: nextId(db, "cert", "cert", 4), kind: args.kind, label, issuer, claimed_at: now() };
  s.certification_claims = [...(s.certification_claims ?? []), claim];
  // The older list of certification names feeds badges ("…-certified") and ranking, so a claim joins it only once its registry
  // confirms it (checkCertification); a self-reported one shows on the storefront as self-reported.
  if (k.checkable) return checkCertification({ supplierId: s.id, id: claim.id });
  return claim;
}

export function removeCertification(args: { supplierId: string; id: string }) {
  const db = getDb();
  const s = runnableSupplier(db, args.supplierId);
  const gone = (s.certification_claims ?? []).find((c) => c.id === args.id);
  s.certification_claims = (s.certification_claims ?? []).filter((c) => c.id !== args.id);
  if (gone) s.certifications = s.certifications.filter((c) => c !== gone.label);
  return { ok: true };
}

/** Check a claim against its registry now. Texas's CMBL and VetHUB are checked live; one lookup per request. */
export async function checkCertification(args: { supplierId: string; id: string }) {
  const db = getDb();
  const s = runnableSupplier(db, args.supplierId);
  const claim = (s.certification_claims ?? []).find((c) => c.id === args.id) ?? fail("That certification isn't listed.");
  if (claim.kind === "other") fail("Agora has no live check for this registry, so it stays self-reported.");
  const last = claim.check ? Date.parse(claim.check.checked_at) : 0;
  if (Date.now() - last < 60_000) return claim;
  claim.check = await checkTexasCertification(claim.kind, s.name);
  // A confirmed claim earns the badge; one the registry doesn't bear out loses it. An unreachable registry changes nothing.
  if (claim.check.status === "confirmed" && !s.certifications.includes(claim.label)) s.certifications = [...s.certifications, claim.label];
  if (claim.check.status === "not_listed" || claim.check.status === "not_found") s.certifications = s.certifications.filter((c) => c !== claim.label);
  return claim;
}

/** Add a targeted placement: Sponsored on searches in this category, in one state or anywhere. Billed per impression (option 5). */
export function addPlacement(args: { supplierId: string; category: Category; state: string }) {
  const db = getDb();
  const s = supplierById(db, args.supplierId);
  if (!canSponsor(s)) fail("Placements come with a paid plan (or Edge Win and up) on a claimed storefront.");
  if (!CATEGORIES.includes(args.category)) fail("Pick a category.");
  const state = args.state === "any" ? "any" : (STATES.find(([c]) => c === args.state)?.[0] ?? fail("Pick a state, or anywhere."));
  if (db.placements.some((p) => p.supplier_id === s.id && p.category === args.category && p.state === state)) fail("You already have that placement.");
  const placement = { id: nextId(db, "placement", "plc", 3), supplier_id: s.id, category: args.category, state, created_at: now() };
  db.placements.push(placement);
  return placement;
}

export function removePlacement(placementId: string) {
  const db = getDb();
  db.placements = db.placements.filter((p) => p.id !== placementId);
  return { ok: true };
}

/** An off-contract supplier pays its yearly listing fee (option 2) so its listings appear. */
export function payListingFee(supplierId: string) {
  const db = getDb();
  const s = supplierById(db, supplierId);
  if (!isOffContract(db, s)) fail(`${s.name} sells on contract, so no listing fee applies.`);
  const from = listingFeeCurrent(s) ? new Date(`${s.listing_fee_through}T12:00:00Z`) : new Date();
  s.listing_fee_through = new Date(from.getTime() + 365 * 86_400_000).toISOString().slice(0, 10);
  const evt = fire(db, 2, RATES.listingFeeAnnual, `Listing fee, one year, off contract · ${s.name}`, s.id);
  return { supplier: s, events: [evt] };
}

// ---------------------------------------------------------------- co-ops

/** Sovra ops: whether a co-op's members may buy inside Agora (only once the co-op agrees). */
export function setCoopBuyInAgora(coopId: string, on: boolean) {
  const db = getDb();
  const coop = db.coops.find((c) => c.id === coopId) ?? fail("Co-op not found");
  coop.buy_in_agora = on;
  return coop;
}

/** The purchasing admin confirms, adds or removes one of the agency's co-op memberships. */
export function setMembership(args: { coopId: string; op: "confirm" | "add" | "remove" }) {
  const db = getDb();
  const agency = db.session.buyer?.name ?? fail("Set your agency first.");
  db.coops.find((c) => c.id === args.coopId) ?? fail("Co-op not found");
  if (!["confirm", "add", "remove"].includes(args.op)) fail("Say whether to confirm, add or remove the co-op.");
  mustBeStaff();
  const existing = db.memberships.find((m) => m.agency === agency && m.coop_id === args.coopId);
  if (args.op === "remove") db.memberships = db.memberships.filter((m) => m !== existing);
  else if (existing) existing.confirmed = true;
  else db.memberships.push({ agency, coop_id: args.coopId, source: "manual", confirmed: true });
  return db.memberships.filter((m) => m.agency === agency);
}

/** "Ask purchasing to get us on this contract": a note to the admin, logged as a referral for the co-op. */
export function askToJoin(args: { contractId: string; requestId?: string | null; fit?: number }) {
  const db = getDb();
  const agency = db.session.buyer?.name ?? fail("Set your agency first, so purchasing knows who's asking.");
  const seeded = db.contracts.find((c) => c.id === args.contractId);
  const cat = seeded ? null : catalogContract(args.contractId);
  const contract = seeded ?? (cat ? { id: cat.id, title: cat.title, contract_number: cat.number } : fail("Contract not found"));
  const coop = (seeded ? coopOf(db, seeded) : db.coops.find((c) => c.id === cat?.coop_id)) ?? fail("That isn't a co-op contract.");
  const request = db.requests.find((r) => r.id === args.requestId);
  const dupe = db.referrals.find((r) => r.agency === agency && r.contract_id === contract.id && r.request_id === (request?.id ?? null));
  if (dupe) return dupe;
  const referral = {
    id: nextId(db, "referral", "ref", 3),
    request_id: request?.id ?? null,
    contract_id: contract.id,
    coop_id: coop.id,
    agency,
    need: request?.raw_text ?? contract.title,
    fit: Math.round(args.fit ?? 0),
    user_id: currentScope()?.user?.id,
    created_at: now(),
    ...(cat ? { contract_number: cat.number, supplier: catalogSupplierById(cat.supplier)?.name, has_link: Boolean(cat.url) } : {}),
  };
  db.referrals.unshift(referral);
  tellPurchasing(agency, currentScope()?.user, {
    subject: `A request to use ${coop.name} ${contract.contract_number ?? ""}`.trim(),
    lines: [`${currentScope()?.user?.name ?? "A requester"} at ${agency} asked whether the agency can get onto ${coop.name} for this purchase: "${referral.need}".`, `The contract is ${coop.name} ${contract.contract_number ?? ""}: ${contract.title}.`],
    path: "/procurement",
    label: "See the request",
  });
  return referral;
}

/** Sovra ops uploads a co-op's member list. "replace" swaps the list; "merge" adds to it.
 * Memberships are then re-detected for every agency Agora knows. */
export function importMembers(args: { coopId: string; table: unknown[][]; mode: "replace" | "merge"; filename: string }) {
  const db = getDb();
  const coop = db.coops.find((c) => c.id === args.coopId) ?? fail("Co-op not found");
  const parsed = parseMemberList(args.table);
  const key = (m: CoopMember) => m.domain || `${m.name.toLowerCase()}|${m.state ?? ""}`;
  const before = coop.members ?? [];
  if (args.mode === "replace") coop.members = parsed.members;
  else {
    const have = new Set(before.map(key));
    coop.members = [...before, ...parsed.members.filter((m) => !have.has(key(m)))];
  }
  coop.member_list_status = args.mode === "replace" ? "full" : coop.member_list_status === "full" ? "full" : "partial";
  coop.member_list_source = "co-op";
  coop.member_list_updated_at = now();

  // Re-detect: agencies newly on the list get a detected membership; detected (never
  // confirmed) memberships for agencies no longer on it are dropped.
  const agencies = new Map<string, Buyer>();
  for (const p of BUYER_PRESETS) agencies.set(p.buyer.name, p.buyer);
  if (db.session.buyer) agencies.set(db.session.buyer.name, db.session.buyer);
  const matched: string[] = [];
  for (const buyer of agencies.values()) {
    const onList = (coop.members ?? []).some((m) => memberMatches(m, buyer));
    const existing = db.memberships.find((m) => m.agency === buyer.name && m.coop_id === coop.id);
    if (onList) {
      matched.push(buyer.name);
      if (!existing) db.memberships.push({ agency: buyer.name, coop_id: coop.id, source: "detected", evidence: "list", confirmed: false });
    } else if (existing && existing.source === "detected" && !existing.confirmed && (existing.evidence ?? "list") === "list") {
      // Only a membership that rested on a member list goes when the list drops it; roster, agency and purchase evidence stand.
      db.memberships = db.memberships.filter((m) => m !== existing);
    }
  }
  return {
    coop: coop.name,
    filename: args.filename,
    mode: args.mode,
    header_row: parsed.header_row,
    columns: parsed.columns,
    imported: parsed.members.length,
    total: coop.members.length,
    name_only: parsed.name_only,
    issues: parsed.issues,
    matched,
  };
}

/** Sovra ops adds a co-op Agora doesn't track yet, so its member list can be uploaded. */
export function addCoop(args: { name: string; website?: string; access?: "membership" | "state_addendum" }) {
  const db = getDb();
  const name = args.name?.trim() ?? "";
  if (!name) fail("Name the co-op.");
  if (db.coops.some((c) => c.name.toLowerCase() === name.toLowerCase())) fail(`${name} is already in Agora.`);
  const coop: Coop = {
    id: `coop_${name.toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "")}`,
    name,
    website: args.website?.trim() ?? "",
    member_list_status: "none",
    access: args.access ?? "membership",
    buy_in_agora: false,
    note: "Added by Sovra ops; contracts not ingested yet.",
    members: [],
  };
  db.coops.push(coop);
  return coop;
}

/** Log an outbound click and return where to send the buyer, or null if the contract has no link. */
export function logClick(args: { contractId: string; listingId?: string | null; requestId?: string | null; offeringId?: string | null }) {
  const db = getDb();
  const contract = db.contracts.find((c) => c.id === args.contractId);
  if (!contract) {
    // A co-op catalog contract (or one of its products): logged the same way, sent to the co-op's page.
    const cat = catalogContract(args.contractId);
    const offering = catalogOffering(args.offeringId);
    const url = offering && offering.contract === cat?.id ? offering.url : cat?.url;
    if (!cat || !url) return null;
    db.clicks.unshift({
      id: nextId(db, "click", "clk", 4),
      contract_id: cat.id,
      coop_id: cat.coop_id || null,
      listing_id: args.offeringId ?? null,
      request_id: args.requestId ?? null,
      buyer_name: db.session.buyer?.name ?? null,
      url,
      created_at: now(),
    });
    return { url, contract_level: true };
  }
  if (!contract.source_url) return null;
  db.clicks.unshift({
    id: nextId(db, "click", "clk", 4),
    contract_id: contract.id,
    coop_id: coopOf(db, contract)?.id ?? null,
    listing_id: args.listingId ?? null,
    request_id: args.requestId ?? null,
    buyer_name: db.session.buyer?.name ?? null,
    url: contract.source_url,
    created_at: now(),
  });
  return { url: contract.source_url, contract_level: isContractLevelUrl(contract.source_url) };
}

export function reset() {
  impressionsBilled.clear();
  return resetDb();
}
