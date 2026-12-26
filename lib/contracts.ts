// Contracts as records in their own right. Most of what Agora can surface for a
// request is a contract a buyer may use, not a priced item, so every contract
// gets a page (contractDetail) and all of them can be searched (exploreContracts):
// the co-op catalog's contracts plus the ones Agora holds itself (state contracts,
// agency registers, demo contracts). Server only: it reads the co-op catalog.
//
// Nothing here invents a term. What a contract covers, who may use it and how it
// is priced come from the catalog record, the listings and the price rows; what
// the documents say comes from lib/docs.ts, quoted.

import { brandsOn, type BrandAward, type BrandHit } from "./brands";
import { COMPUTED_NOTE, isComputed } from "./discounts";
import { fitScoreSets, requestTokens, SAME_AS, titleNames, tokens } from "./assistant";
import { agreesWith, BRAND_FIT, brandContracts, catalogAccess, catalogIndex, subjectOf, isTrxContract, type CatalogContract, type CatalogOffering } from "./catalog";
import type { DocumentHit } from "./doc-store";
import { addendaOf, awardByKey, awardOf, groupDocuments, masterOf, type DocGroup } from "./contract-family";
import { coopOf, goHref, isContractLevelUrl, onCoopContract } from "./coops";
import { readableCatalogDocument, readableDocuments } from "./docs";
import { stateRuleFor, type BuyerStateRule } from "./state-rules";
import { asNigp, nigpClassLabel, nigpCodeLabel } from "./nigp";
import { isTrx, NY_PREFERRED_STEPS, TRX_PROGRAM, TRX_PROGRAM_BY_NAME } from "./trx";
import type { Buyer, Contract, Db } from "./types";
import { checkEligibility } from "./vehicles";

export type ContractKind = "coop" | "federal" | "state" | "agency" | "reseller";
/** open: usable today. check: a state addendum decides. join: on a co-op the agency isn't on. closed: not open to it. unknown: no agency set. */
export type AccessStatus = "open" | "check" | "join" | "closed" | "unknown";

export const KIND_LABEL: Record<ContractKind, string> = {
  coop: "Co-op contract",
  federal: "Federal schedule",
  state: "State contract",
  agency: "Agency contract",
  reseller: "Reseller agreement",
};

export interface ContractRow {
  id: string;
  kind: ContractKind;
  program: string;
  number: string;
  title: string;
  supplier: string;
  supplier_id: string;
  category: string | null;
  end: string | null;
  access: AccessStatus;
  reason: string;
  /** Items listed under the contract, and how many carry a price the buyer would pay. */
  items: number;
  priced: number;
  /** Documents on file, and whether Agora can read at least one. */
  documents: number;
  readable: boolean;
  /** Prices are loaded and buyable in Agora, rather than on the co-op's site. */
  in_agora: boolean;
  fit: number | null;
  /** A state contract in a TRX state (lib/trx.ts), the route Agora prefers for that state's buyers. */
  trx: boolean;
  /** NIGP commodity classes, and whether the source printed them or the review chose them. */
  nigp: string[];
  nigp_source: "published" | "reviewed" | null;
  /** Its documents mention the query: where, with a few words around it (lib/doc-store.ts). */
  found_in?: { label: string; page: number; snippet: string };
  /** It was awarded a brand the query names, at a discount off that brand's price list (lib/brands.ts). */
  brand?: BrandHit;
  /** The award it shares with other suppliers (lib/contract-family.ts). */
  award?: { key: string; label: string; size: number };
}

/** Contracts on one award that match, shown as one entry with its suppliers nested under it. */
export interface AwardGroup {
  group: true;
  key: string;
  label: string;
  title: string;
  program: string;
  kind: ContractKind;
  trx: boolean;
  lead: string | null;
  /** Current contracts on the award, and how many of them match the search and filters. */
  size: number;
  matched: number;
  /** The best of what the matching members offer the buyer. */
  access: AccessStatus;
  priced: number;
  readable: boolean;
  end: string | null;
  /** The first matching members, best first. */
  rows: ContractRow[];
}
export type ExploreEntry = ContractRow | AwardGroup;

const today = () => new Date().toISOString().slice(0, 10);
const ACCESS_RANK: Record<AccessStatus, number> = { open: 0, check: 1, unknown: 2, join: 3, closed: 4 };

function catalogStatus(buyer: Buyer | null, c: CatalogContract, a: { member: boolean; eligible: boolean }): AccessStatus {
  if (!a.eligible) return "closed";
  // A state contract needs no membership: open to the buyers the state allows, once an agency is set.
  if (c.state_contract) return !buyer ? "unknown" : a.member ? "open" : "closed";
  if (c.coop_id === "gsa_mas") return "open";
  if (!buyer) return "unknown";
  if (a.member) return "open";
  return c.coop_id === "coop_naspo" ? "check" : "join";
}

const catalogKind = (c: CatalogContract): ContractKind => (c.state_contract ? "state" : c.coop_id === "gsa_mas" ? "federal" : "coop");

function agoraKind(c: Contract): ContractKind {
  return c.source === "state_contract" ? "state" : c.source === "gsa" ? "federal" : c.source === "reseller" ? "reseller" : c.source === "own_contract" ? "agency" : "coop";
}

function agoraStatus(db: Db, buyer: Buyer | null, c: Contract): { access: AccessStatus; reason: string } {
  const e = checkEligibility(c, buyer);
  if (!e.eligible) return { access: "closed", reason: e.reason };
  if (!buyer) return { access: "unknown", reason: e.reason || (c.eligibility ? `Open to ${c.eligibility.note}` : "") };
  const coop = coopOf(db, c);
  if (coop && !onCoopContract(db, buyer, c)) return { access: coop.access === "state_addendum" ? "check" : "join", reason: e.reason };
  return { access: "open", reason: e.reason };
}

/** A payable price: an awarded bid, a net price or a published price. A list price doesn't count. */
const payable = (o: CatalogOffering) => o.price != null;

// ------------------------------------------------------------------ the explorer

export interface ExploreOptions {
  q?: string;
  coop?: string;
  category?: string;
  kind?: ContractKind | "";
  /** Only contracts the agency can use today. */
  usable?: boolean;
  /** Only contracts with item prices loaded. */
  priced?: boolean;
  /** Only contracts with a document Agora can read. */
  readable?: boolean;
  offset?: number;
  limit?: number;
  /** Contracts whose stored documents contain the query (lib/doc-store.ts), found by the caller. */
  docHits?: Map<string, DocumentHit>;
  /** Only the contracts on this award (lib/contract-family.ts), listed one by one. */
  award?: string;
}
export interface ExploreResult {
  /** Entries: a contract, or an award with its matching contracts nested. */
  total: number;
  /** Contracts behind those entries. */
  contracts: number;
  entries: ExploreEntry[];
  /** The award being listed, when the explorer is opened on one. */
  award: { key: string; label: string; title: string; program: string; lead: string | null; size: number } | null;
  programs: { id: string; name: string; count: number }[];
  categories: { name: string; count: number }[];
  kinds: { id: ContractKind; count: number }[];
  /** Every contract that can be searched, before any filter. */
  universe: number;
  retrieved: string;
  buyer: string | null;
}

interface Scan {
  rows: (ContractRow & { program_id: string })[];
  universe: number;
}

/** How many contracts this buyer can search: the same ones scan() goes through. Current ones only; a contract Agora holds
 * itself is counted once, not again in the catalog; and an agency's own register counts only for that agency. The home page,
 * the footer and the explorer all show this number. */
export function searchableContracts(db: Db, buyer: Buyer | null): number {
  const now = today();
  const seeded = new Set(db.contracts.map((c) => c.catalog_id).filter(Boolean));
  const catalog = catalogIndex().contracts.filter((c) => !seeded.has(c.id) && !(c.end && c.end < now)).length;
  return catalog + db.contracts.filter((c) => !(c.register_of && c.register_of !== buyer?.name) && !(c.end && c.end < now)).length;
}

/** Every current contract as a row, for one buyer and one query. */
function scan(db: Db, buyer: Buyer | null, q: string, docHits: Map<string, DocumentHit> = new Map()): Scan {
  const idx = catalogIndex();
  const now = today();
  const query = q.trim().toLowerCase();
  const words = requestTokens(query);
  // A NIGP code or class ("490", "490-90") finds the contracts tagged with it.
  const nigpQ = asNigp(query);
  const hasNigp = (c: CatalogContract) => Boolean(nigpQ && c.nigp && (nigpQ.length === 3 ? c.nigp.classes.includes(nigpQ) : c.nigp.codes.includes(nigpQ)));
  const numberLike = /\d/.test(query) && !nigpQ ? query.replace(/\s+/g, "") : "";
  const seeded = new Set(db.contracts.map((c) => c.catalog_id).filter(Boolean));
  const rows: Scan["rows"] = [];

  const brands = query ? brandContracts(query) : new Map<string, BrandHit>();

  // Which catalog contracts to look at: all of them, or the ones sharing a word (or number) with the query.
  let wanted: Iterable<number>;
  if (!query) wanted = idx.contracts.keys();
  else {
    const set = new Set<number>();
    for (const w of words) for (const x of [w, ...(SAME_AS[w] ?? [])]) for (const i of idx.cIndex.get(x) ?? []) set.add(i);
    if (numberLike.length >= 3) idx.contracts.forEach((c, i) => c.number.toLowerCase().replace(/\s+/g, "").includes(numberLike) && set.add(i));
    if (nigpQ) idx.contracts.forEach((c, i) => (hasNigp(c) || c.number.includes(nigpQ)) && set.add(i));
    for (const id of [...docHits.keys(), ...brands.keys()]) {
      const i = idx.contractIndex.get(id);
      if (i != null) set.add(i);
    }
    wanted = set;
  }
  const accessCache = new Map<string, ReturnType<typeof catalogAccess>>();
  const subject = docHits.size ? subjectOf(query) : null;
  for (const i of wanted) {
    const c = idx.contracts[i];
    if (seeded.has(c.id) || (c.end && c.end < now)) continue;
    let fit: number | null = null;
    if (query) {
      const byNumber = (numberLike.length >= 3 && c.number.toLowerCase().replace(/\s+/g, "").includes(numberLike)) || hasNigp(c) || Boolean(nigpQ && c.number.includes(nigpQ));
      fit = byNumber ? 100 : words.length ? fitScoreSets(words, idx.cTitle[i], idx.cScope[i], idx.cWeights) : 0;
      // A contract found only through its documents sits below the title matches, and one about something else entirely
      // sits below those: the explorer still lists it, with where the words are.
      if (fit < 50 && docHits.has(c.id)) fit = subject && agreesWith(subject, c, query, docHits.get(c.id)) ? 50 : 30;
      if (brands.has(c.id)) fit = Math.max(fit, BRAND_FIT);
      if (fit < 30 || (fit < 50 && !docHits.has(c.id))) continue;
    }
    const k = `${c.coop_id}|${c.states === "any" ? "*" : c.states.join(",")}|${(c.coop_sins ?? []).map((x) => x.code).join(",")}|${c.state_contract ? JSON.stringify([c.state_contract.locals, c.state_contract.participants, c.state_contract.use, c.state_contract.preferred, c.state_contract.owner]) : ""}`;
    let a = accessCache.get(k);
    if (!a) accessCache.set(k, (a = catalogAccess(db, buyer, c)));
    const offers = idx.offeringsByContract.get(c.id) ?? [];
    const docs = idx.documentsByContract.get(c.id) ?? [];
    rows.push({
      id: c.id,
      kind: catalogKind(c),
      trx: isTrxContract(c),
      nigp: c.nigp?.classes ?? [],
      nigp_source: c.nigp?.source ?? null,
      program: db.coops.find((x) => x.id === c.coop_id)?.name ?? c.coop,
      // A state program is keyed by its name, so the catalog's NJSTART and Agora's own NJSTART contracts are one program.
      program_id: c.state_contract ? c.coop : c.coop_id || c.coop,
      number: c.number,
      title: c.title,
      supplier: idx.supplierById.get(c.supplier)?.name ?? "",
      supplier_id: c.supplier,
      category: c.category ?? null,
      end: c.end,
      access: catalogStatus(buyer, c, a),
      reason: a.reason,
      items: offers.length,
      priced: offers.filter(payable).length,
      documents: docs.length,
      readable: docs.some(readableCatalogDocument),
      in_agora: false,
      fit,
      ...(brands.has(c.id) ? { brand: brands.get(c.id)! } : {}),
      ...(docHits.has(c.id) ? { found_in: { label: docHits.get(c.id)!.label, page: docHits.get(c.id)!.page, snippet: docHits.get(c.id)!.snippet } } : {}),
      ...awardTag(c.id),
    });
  }

  // Contracts Agora holds itself. A register contract is visible only to its own agency.
  const texts = db.contracts.map((c) => `${c.title} ${c.scope ?? ""} ${c.vehicle ?? ""} ${c.owner} ${db.suppliers.find((s) => s.id === c.supplier_id)?.name ?? ""}`);
  db.contracts.forEach((c, i) => {
    if ((c.register_of && c.register_of !== buyer?.name) || (c.end && c.end < now)) return;
    let fit: number | null = null;
    if (query) {
      const have = new Set(tokens(texts[i]));
      const hit = words.filter((w) => have.has(w) || (SAME_AS[w] ?? []).some((x) => have.has(x))).length;
      const byNumber = numberLike.length >= 3 && c.contract_number.toLowerCase().replace(/\s+/g, "").includes(numberLike);
      fit = byNumber ? 100 : words.length ? Math.round((100 * hit) / words.length) : 0;
      if (fit < 50) return;
    }
    const listings = db.listings.filter((l) => l.contract_id === c.id);
    const coop = coopOf(db, c);
    const s = agoraStatus(db, buyer, c);
    const docs = c.documents ?? [];
    rows.push({
      id: c.id,
      kind: agoraKind(c),
      trx: isTrx(c),
      nigp: [],
      nigp_source: null,
      program: coop?.name ?? c.vehicle ?? c.owner,
      program_id: coop?.id ?? c.vehicle ?? c.owner,
      number: c.contract_number,
      title: c.title,
      supplier: db.suppliers.find((x) => x.id === c.supplier_id)?.name ?? "",
      supplier_id: c.supplier_id,
      category: listings[0]?.category ?? null,
      end: c.end || null,
      ...s,
      items: listings.length,
      priced: listings.length,
      documents: docs.length,
      readable: readableDocuments(db, c.id).length > 0,
      in_agora: listings.length > 0 && !(coop && !coop.buy_in_agora),
      fit,
    });
  });
  return { rows, universe: searchableContracts(db, buyer) };
}

const awardTag = (id: string): { award?: ContractRow["award"] } => {
  const a = awardOf(id);
  return a ? { award: { key: a.key, label: a.label, size: a.members.length } } : {};
};

const KIND_RANK: Record<ContractKind, number> = { agency: 0, state: 1, coop: 2, reseller: 3, federal: 4 };

/** A title that is a list of categories names a little of everything, so it says less about any one thing. */
const isList = (title: string) => title.split(";").length > 3;
const about = (db: Db, buyer: Buyer, item: string) => scan(db, buyer, item.slice(0, 120)).rows.filter((r) => (r.fit ?? 0) >= 70 && titleNames(item, r.title));

/** Published state and county contracts for this item that aren't open to the agency (lib/similar.ts). */
export const closedContracts = (db: Db, buyer: Buyer, item: string): ContractRow[] => about(db, buyer, item).filter((r) => r.kind === "state" && r.access === "closed");

/** Contracts for this item the agency can use, or could by joining a co-op, best first. Federal schedules are left out:
 * only some of their categories are open to local governments. */
export const matchingContracts = (db: Db, buyer: Buyer, item: string): ContractRow[] =>
  about(db, buyer, item)
    .filter((r) => r.kind !== "federal" && (r.access === "open" || r.access === "join"))
    .sort((a, b) => ACCESS_RANK[a.access] - ACCESS_RANK[b.access] || Number(isList(a.title)) - Number(isList(b.title)) || KIND_RANK[a.kind] - KIND_RANK[b.kind] || (b.fit ?? 0) - (a.fit ?? 0));

/** Every contract the agency can use today, federal schedules aside. */
export const usableContracts = (db: Db, buyer: Buyer): ContractRow[] => scan(db, buyer, "").rows.filter((r) => r.kind !== "federal" && r.access === "open").sort((a, b) => KIND_RANK[a.kind] - KIND_RANK[b.kind]);

/** Search and filter every contract. The agency's own contracts come first, then state, then co-op, as a buyer would check them. */
export function exploreContracts(db: Db, opts: ExploreOptions = {}): ExploreResult {
  const buyer = db.session.buyer;
  const { rows, universe } = scan(db, buyer, (opts.q ?? "").slice(0, 120), opts.docHits);
  const toggled = rows.filter((r) => (!opts.usable || r.access === "open") && (!opts.priced || r.priced > 0) && (!opts.readable || r.readable));
  const byKind = toggled.filter((r) => !opts.kind || r.kind === opts.kind);
  const count = <T,>(list: T[], key: (r: T) => string) => list.reduce<Map<string, number>>((m, r) => m.set(key(r), (m.get(key(r)) ?? 0) + 1), new Map());

  const names = new Map(byKind.map((r) => [r.program_id, r.program]));
  const programs = [...count(byKind.filter((r) => !opts.category || r.category === opts.category), (r) => r.program_id)].map(([id, n]) => ({ id, name: names.get(id) ?? id, count: n })).sort((a, b) => b.count - a.count);
  const categories = [...count(byKind.filter((r) => (!opts.coop || r.program_id === opts.coop) && r.category), (r) => r.category!)].map(([name, n]) => ({ name, count: n })).sort((a, b) => b.count - a.count);
  const kinds = [...count(toggled, (r) => r.kind)].map(([id, n]) => ({ id: id as ContractKind, count: n })).sort((a, b) => KIND_RANK[a.id] - KIND_RANK[b.id]);

  const award = opts.award ? awardByKey(opts.award) : null;
  const matched = byKind.filter((r) => (!opts.coop || r.program_id === opts.coop) && (!opts.category || r.category === opts.category) && (!opts.award || r.award?.key === opts.award));
  // With a query, the closest scope first; either way, what the agency can use, then what has prices and documents.
  // Without an agency nothing is known to be usable, so only contracts closed to local governments drop down.
  const rank = (r: ContractRow) => (buyer ? ACCESS_RANK[r.access] : r.access === "closed" ? 1 : 0);
  matched.sort(
    (a, b) =>
      Math.round((b.fit ?? 0) / 10) - Math.round((a.fit ?? 0) / 10) ||
      rank(a) - rank(b) ||
      KIND_RANK[a.kind] - KIND_RANK[b.kind] ||
      Number(b.priced > 0) - Number(a.priced > 0) ||
      Number(b.readable) - Number(a.readable) ||
      (b.fit ?? 0) - (a.fit ?? 0) ||
      (b.brand?.percent ?? 0) - (a.brand?.percent ?? 0) ||
      a.program.localeCompare(b.program) ||
      a.supplier.localeCompare(b.supplier),
  );
  const offset = Math.max(0, opts.offset ?? 0);
  const plain: ContractRow[] = matched.map(({ program_id: _p, ...r }) => r);
  // An award's contracts are listed one by one; otherwise contracts on one award become one entry.
  const entries: ExploreEntry[] = opts.award ? plain : groupByAward(plain);
  return {
    total: entries.length,
    contracts: matched.length,
    entries: entries.slice(offset, offset + Math.min(opts.award ? 200 : 50, opts.limit ?? 25)),
    award: award ? { key: award.key, label: award.label, title: award.title, program: award.program, lead: award.lead, size: award.members.length } : null,
    programs,
    categories,
    kinds,
    universe,
    retrieved: catalogIndex().retrieved,
    buyer: buyer?.name ?? null,
  };
}

/** Contracts on one award become one entry, where the best of them ranks; an award with one match stays a row. */
function groupByAward(rows: ContractRow[]): ExploreEntry[] {
  const members = new Map<string, ContractRow[]>();
  for (const r of rows) if (r.award) (members.get(r.award.key) ?? members.set(r.award.key, []).get(r.award.key)!).push(r);
  const out: ExploreEntry[] = [];
  const done = new Set<string>();
  for (const r of rows) {
    const k = r.award?.key;
    const list = k ? members.get(k)! : null;
    if (!k || !list || list.length < 2) {
      out.push(r);
      continue;
    }
    if (done.has(k)) continue;
    done.add(k);
    const a = awardByKey(k)!;
    const ends = list.map((x) => x.end).filter((x): x is string => Boolean(x)).sort();
    out.push({
      group: true,
      key: k,
      label: a.label,
      title: a.title,
      program: r.program,
      kind: r.kind,
      trx: r.trx,
      lead: a.lead,
      size: a.members.length,
      matched: list.length,
      access: list.reduce((best, x) => (ACCESS_RANK[x.access] < ACCESS_RANK[best] ? x.access : best), list[0].access),
      priced: list.reduce((n, x) => n + x.priced, 0),
      readable: list.some((x) => x.readable),
      end: ends.length ? ends[ends.length - 1] : null,
      rows: list.slice(0, 6),
    });
  }
  return out;
}

// ------------------------------------------------------------------ one contract

export interface ContractItem {
  id: string;
  name: string;
  maker: string | null;
  sku: string | null;
  /** A price the buyer would pay. */
  price: number | null;
  /** A list price before the contract discount; never shown as the contract price. */
  list: number | null;
  note: string;
  unit: string | null;
  /** Where the item can be opened: a product page in Agora, or the co-op's page through the tracked link. */
  href: string;
  external: boolean;
}

export interface ContractDetail {
  id: string;
  kind: ContractKind;
  /** A state contract in a TRX state (lib/trx.ts). */
  trx: boolean;
  /** The state solicitation it was awarded under, e.g. T2187, shared by every supplier on the award. */
  solicitation: string | null;
  /** NIGP commodity codes with their descriptions: printed by the source, or classes the review chose. */
  nigp: { source: "published" | "reviewed"; classes: { code: string; label: string | null }[]; codes: { code: string; label: string | null }[] } | null;
  kind_label: string;
  program: string;
  /** The program's page in Agora (/programs/…), when the catalog holds the program. */
  program_href: string | null;
  number: string;
  title: string;
  supplier: string;
  supplier_id: string;
  category: string | null;
  expired: boolean;
  /** Scope lines beyond the title: the co-op's categories, GSA's SIN descriptions, Agora's scope note. */
  covers: string[];
  sins: { code: string; title: string; open: boolean }[];
  term: { start: string | null; end: string | null; renewal: string | null };
  lead: string | null;
  states: string[] | "any";
  access: AccessStatus;
  reason: string;
  requires: string | null;
  state_rule: BuyerStateRule | null;
  pricing: { headline: string; detail: string; vintages: string[]; items: number; priced: number; list: number };
  /** The price lists this contract was awarded and the discount off each, from the co-op's award report. Terms, not prices. */
  discounts: { awards: BrandAward[]; matched: number; total: number; from: string; to: string; url: string; read: string } | null;
  items: ContractItem[];
  items_total: number;
  documents: { label: string; url: string; host: string; readable: boolean }[];
  /** The same documents by role, in reading order (lib/contract-family.ts). */
  document_groups: DocGroup[];
  /** Where it sits: the award it shares, the master it adopts, the addenda that adopt it. */
  family: ContractFamily;
  /** Documents Agora can read for the brief and for questions. */
  readable: { label: string; held: boolean }[];
  /** The contract on its owner's site (tracked), or the directory to look it up in. */
  link: { href: string; label: string; tracked: boolean } | null;
  steps: string[];
  provenance: string;
  /** Other current contracts the same supplier holds. */
  related: { id: string; program: string; number: string; title: string }[];
  /** The same contract with prices loaded in Agora, when this is the catalog's copy. */
  agora_copy: string | null;
  buyer: string | null;
}

export interface ContractFamily {
  award: { key: string; label: string; title: string; lead: string | null; size: number; others: { id: string; supplier: string; number: string }[] } | null;
  master: { program: string; number: string | null; id: string | null; title: string | null; supplier: string | null; basis: "named" | "matched" | "program_only" | "text" } | null;
  addenda: { id: string; program: string; number: string; title: string }[];
  /** NASPO ValuePoint: the states that have signed a participating addendum. */
  states: string[] | null;
}

/** A catalog contract's family, for its page and for Agora's own copy of it. */
function familyOf(catId: string | null | undefined): ContractFamily {
  const empty: ContractFamily = { award: null, master: null, addenda: [], states: null };
  const idx = catalogIndex();
  const c = catId ? idx.contractById.get(catId) : undefined;
  if (!c) return empty;
  const name = (supplierId: string) => idx.supplierById.get(supplierId)?.name ?? "";
  const a = awardOf(c.id);
  const m = masterOf(c.id);
  const mc = m?.id ? idx.contractById.get(m.id) : undefined;
  return {
    award: a
      ? {
          key: a.key,
          label: a.label,
          title: a.title,
          lead: a.lead,
          size: a.members.length,
          others: a.members
            .filter((id) => id !== c.id)
            .slice(0, 8)
            .map((id) => idx.contractById.get(id)!)
            .map((x) => ({ id: x.id, supplier: name(x.supplier), number: x.number })),
        }
      : null,
    master: m ? { program: m.program, number: mc?.number ?? m.number, id: m.id, title: mc?.title ?? null, supplier: mc ? name(mc.supplier) : null, basis: m.basis } : null,
    addenda: addendaOf(c.id)
      .map((id) => idx.contractById.get(id)!)
      .map((x) => ({ id: x.id, program: x.coop, number: x.number, title: x.title })),
    states: c.coop_id === "coop_naspo" && Array.isArray(c.states) && c.states.length ? c.states : null,
  };
}

const host = (url: string) => {
  try {
    return new URL(url).host.replace(/^www\./, "");
  } catch {
    return "";
  }
};
const possessive = (name: string) => (/s$/i.test(name) ? `${name}'` : `${name}'s`);
const longDate = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

/** What an offering's number is, in plain words, by the vintage the importer gave it. */
export function offeringNote(o: CatalogOffering): string {
  if (o.price != null && isComputed(o.vintage)) return COMPUTED_NOTE;
  if (o.price != null && /^NY Preferred Source: Corcraft/.test(o.vintage ?? "")) return "Corcraft price guide price, dock delivered";
  if (o.price != null && /^(NJSTART|Hawaii SPO|Arkansas OSP|NYS OGS|Empire Procure Connect|OregonBuys)/.test(o.vintage ?? "")) return "Awarded state contract price";
  if (o.price != null) return /award/i.test(o.vintage ?? "") ? "Awarded bid, base model" : /net price/i.test(o.vintage ?? "") ? "Contract net price" : /base vehicle|cost sheet/i.test(o.vintage ?? "") ? "Base price, before options and delivery" : "Published price";
  if (o.list != null) return "List price, before the contract discount";
  if (o.status === "member_login") return "Price behind the co-op's member login";
  if (o.status === "published_discount") return "Discount off list; no item price published";
  return "Price by quote";
}

function steps(c: { program: string; number: string; supplier: string; kind: ContractKind; access: AccessStatus; priced: number; computed?: number; in_agora: boolean; hasLink: boolean; state?: { code: string; name: string; coop_program: string; solicitation: string | null; locals: boolean; preferred?: "approved" | "agency" | "not_approved" } }): string[] {
  const out: string[] = [];
  if (c.access === "closed") return ["This contract isn't open to your agency. Look for the same supplier on another contract below, or ask purchasing whether an addendum or membership would open it."];
  if (c.state?.preferred) return NY_PREFERRED_STEPS({ supplier: c.supplier, approval: c.state.preferred });
  if (c.state && !c.in_agora) {
    // A TRX state contract, bought by a local the way that state's program sets out (lib/trx.ts).
    const program = TRX_PROGRAM_BY_NAME[c.state.name] ?? TRX_PROGRAM[c.state.code];
    if (program) out.push(...program.steps({ supplier: c.supplier, number: c.number, solicitation: c.state.solicitation }));
    else out.push(`Buy from ${c.supplier || "the supplier"} under ${c.state.name} ${c.number}.`);
    out.push(c.computed && c.computed === c.priced ? "Ask the supplier to confirm the price. Those below are computed by Agora from the brand's price list and the discount this contract states." : c.priced > 0 ? "Check the supplier's quote against the awarded prices below. They're the state's line items; anything not listed is priced from the contract's own price list." : "Ask the supplier for a quote at the contract's prices; its price list is among the documents below.");
    out.push(`Keep the contract number on the purchase order, and follow the ordering instructions in the contract's documents.`);
    return out;
  }
  if (c.access === "join") out.push(`Get on ${c.program} first. Ask purchasing: most co-ops take a short membership form, and some states want a board resolution or an interlocal agreement before the first order.`);
  if (c.access === "check") out.push(`Confirm your state has a participating addendum to ${c.number}. Without one, your state's purchasing office decides whether you may use it.`);
  if (c.kind === "federal") out.push("Order only under the SINs marked open to state and local governments. The rest of the schedule is for federal buyers.");
  if (c.in_agora) out.push("Prices are loaded in Agora: add the items below to a cart and check out under this contract.");
  else out.push(`Ask ${c.supplier || "the supplier"} for a quote that cites ${c.program} ${c.number}, so the contract's pricing and terms apply.`);
  if (!c.in_agora) out.push(c.priced > 0 ? "Check the quote against the prices on file with Agora's quote check before you order." : "No item prices are on file for this contract, so compare the quote with the contract's own price list or discount schedule.");
  if (!c.in_agora) out.push(c.hasLink ? `Place the order the way ${c.program} sets out on the contract's page, and keep the contract number on the purchase order.` : `Place the order the way ${c.program} sets out, and keep the contract number on the purchase order.`);
  return out;
}

function catalogDetail(db: Db, c: CatalogContract, itemQuery: string): ContractDetail {
  const idx = catalogIndex();
  const buyer = db.session.buyer;
  const a = catalogAccess(db, buyer, c);
  const access = catalogStatus(buyer, c, a);
  const program = db.coops.find((x) => x.id === c.coop_id)?.name ?? c.coop;
  const supplier = idx.supplierById.get(c.supplier)?.name ?? "";
  const kind = catalogKind(c);
  const offers = idx.offeringsByContract.get(c.id) ?? [];
  const priced = offers.filter(payable);
  const computed = priced.filter((o) => isComputed(o.vintage));
  const listed = offers.filter((o) => o.price == null && o.list != null);
  const vintages = [...new Set(offers.map((o) => o.vintage).filter((v): v is string => Boolean(v)))];
  const notes = [...new Set(priced.map(offeringNote))];

  const n = (x: number, word: string) => `${x.toLocaleString("en-US")} ${word}${x === 1 ? "" : "s"}`;
  const awarded = brandsOn(c.id);
  let headline: string;
  let detail: string;
  if (priced.length && c.state_contract?.preferred) {
    headline = `${n(priced.length, "price")} from the provider's price guide`;
    detail = `${supplier || "The provider"}'s own published prices (for Corcraft, the Price & Specification Guide, dock delivered), not a bid award. Confirm the current price with ${supplier || "the provider"} before you order.`;
  } else if (computed.length && computed.length === priced.length) {
    headline = `${n(priced.length, "computed price")} on file`;
    detail = `Each is the manufacturer's list price less the discount this contract states for the brand, worked out by Agora; the contract doesn't print it. The list may have changed since it was read, so confirm the price with the supplier before you order.`;
  } else if (priced.length && c.state_contract) {
    headline = `${n(priced.length - computed.length, "awarded price")} on file${computed.length ? `, and ${computed.length.toLocaleString("en-US")} computed` : ""}`;
    detail = `The state's awarded line items for this contract, read from ${program}${c.start && c.end ? ` (contract term ${longDate(c.start)} to ${longDate(c.end)})` : ""}. Confirm the current price and any annual adjustment with the supplier.${c.state_contract.more_items ? ` ${program} lists more items than Agora has loaded; the rest are on the contract's page.` : ""}`;
  } else if (priced.length) {
    headline = `${n(priced.length, "item")} with a price on file`;
    detail = `${notes.join("; ")}. These are prices as published${vintages.length ? ` in ${vintages.join("; ")}` : ""}, not a quote: confirm the current price, options and freight with the supplier.`;
  } else if (listed.length) {
    headline = `${n(listed.length, "list price")} on file, before the contract discount`;
    detail = "The contract price is lower than list, but the discount isn't loaded, so these aren't what your agency would pay.";
  } else if (offers.some((o) => o.status === "published_discount")) {
    headline = "Priced as a discount off list";
    detail = `The co-op lists ${n(offers.length, "product")} under this contract without item prices. The supplier quotes the price.`;
  } else if (offers.some((o) => o.status === "member_login")) {
    headline = "Prices behind the co-op's member login";
    detail = `The co-op lists ${n(offers.length, "product")} under this contract, and shows prices to signed-in members only.`;
  } else if (awarded) {
    headline = "Priced as a discount off list";
    detail = `${program} awarded ${supplier || "this supplier"} a discount off ${awarded.awards.length === 1 ? "one price list" : `each of the price lists below`}. The report gives no list prices, so ask the supplier for the current list price and check that the quote takes the discount off it.`;
  } else if (c.state_contract) {
    headline = "No item prices on file";
    detail = `${program} doesn't list this contract's prices as line items. They're in its price sheet, among the documents below; the supplier quotes from it.`;
  } else {
    headline = "No item prices on file";
    detail = "The program's directory names the contract and what it covers, not what each item costs. The supplier quotes under the contract.";
  }

  const q = itemQuery.trim().toLowerCase();
  const withNames = offers.map((o) => ({ o, p: idx.productById.get(o.product) })).filter((x) => x.p);
  const matching = q ? withNames.filter(({ p }) => `${p!.name} ${p!.maker ?? ""} ${p!.mpn ?? ""}`.toLowerCase().includes(q)) : withNames;
  const lists = (awarded?.awards ?? []).filter((x) => !q || `${x.catalog} ${x.for}`.toLowerCase().includes(q));
  const items: ContractItem[] = [...matching]
    .sort((x, y) => Number(payable(y.o)) - Number(payable(x.o)) || x.p!.name.localeCompare(y.p!.name))
    .slice(0, 25)
    .map(({ o, p }) => ({
      id: o.id,
      name: p!.name,
      maker: p!.maker,
      sku: o.sku ?? p!.mpn,
      price: o.price,
      list: o.price == null ? o.list : null,
      note: offeringNote(o),
      unit: o.unit,
      href: goHref(c.id, { offering: o.id }),
      external: true,
    }));

  const open = new Set((c.coop_sins ?? []).map((x) => x.code));
  const sinTitles = new Map((c.coop_sins ?? []).map((x) => [x.code, x.title]));
  const docs = idx.documentsByContract.get(c.id) ?? [];
  const agoraCopy = db.contracts.find((x) => x.catalog_id === c.id)?.id ?? null;
  const hasLink = Boolean(c.url);
  return {
    id: c.id,
    kind,
    kind_label: KIND_LABEL[kind],
    trx: isTrxContract(c),
    solicitation: c.state_contract?.solicitation ?? null,
    nigp: c.nigp
      ? {
          source: c.nigp.source,
          classes: c.nigp.classes.map((code) => ({ code, label: nigpClassLabel(code) })),
          codes: c.nigp.codes.map((code) => ({ code, label: nigpCodeLabel(code) })),
        }
      : null,
    program,
    program_href: `/programs/${encodeURIComponent(c.coop_id)}`,
    number: c.number,
    title: c.title,
    supplier,
    supplier_id: c.supplier,
    category: c.category ?? null,
    expired: Boolean(c.end && c.end < today()),
    covers: c.categories.filter((x) => x && x !== c.title),
    sins: c.sins.map((code) => ({ code, title: sinTitles.get(code) ?? "", open: open.has(code) })),
    term: { start: c.start, end: c.end, renewal: c.renewal && c.renewal !== c.end ? c.renewal : null },
    lead: c.lead,
    states: c.states,
    access,
    reason: a.reason,
    requires: null,
    state_rule: kind === "coop" ? stateRuleFor(buyer, c.title) : null,
    pricing: { headline, detail, vintages, items: offers.length, priced: priced.length, list: listed.length },
    discounts: awarded ? { awards: lists.slice(0, 25), matched: lists.length, total: awarded.awards.length, from: awarded.report.from, to: awarded.report.to, url: awarded.report.url, read: awarded.read } : null,
    items,
    items_total: matching.length,
    documents: docs.map((d) => ({ label: d.label, url: d.url, host: host(d.url), readable: readableCatalogDocument(d) })),
    document_groups: groupDocuments(docs.map((d) => ({ label: d.label, url: d.url, host: host(d.url), readable: readableCatalogDocument(d) }))),
    family: familyOf(c.id),
    readable: readableDocuments(db, c.id),
    link: c.url ? { href: goHref(c.id), label: `Open on ${program}`, tracked: true } : c.directory ? { href: c.directory, label: `Find ${c.number} in ${possessive(program)} directory`, tracked: false } : null,
    steps: steps({ program, number: c.number, supplier, kind, access, priced: priced.length, computed: computed.length, in_agora: false, hasLink, state: c.state_contract ? { code: c.state_contract.state, name: program, coop_program: TRX_PROGRAM[c.state_contract.state]?.coop_program ?? "state's cooperative purchasing program", solicitation: c.state_contract.solicitation, locals: c.state_contract.locals, preferred: c.state_contract.preferred } : undefined }),
    provenance: c.state_contract
      ? `From ${possessive(program)} public list of active contracts, retrieved ${longDate(idx.state_retrieved?.[c.coop] ?? idx.retrieved)}. ${c.state_contract.participants ? "Who may use it is the contract's own list of participating jurisdictions, read from its price list." : `Whether a contract is open to local governments is the state's own "NJ Cooperative Purchasing" flag on the contract.`}`
      : `From ${possessive(program)} public contract directory, retrieved ${longDate(idx.state_retrieved?.[c.coop] ?? idx.retrieved)}. Terms and eligibility aren't independently verified.`,
    related: (idx.contractsBySupplier.get(c.supplier) ?? [])
      .filter((x) => x.id !== c.id && !(x.end && x.end < today()))
      .slice(0, 6)
      .map((x) => ({ id: x.id, program: db.coops.find((co) => co.id === x.coop_id)?.name ?? x.coop, number: x.number, title: x.title })),
    agora_copy: agoraCopy,
    buyer: buyer?.name ?? null,
  };
}

const VERIFICATION: Record<NonNullable<Contract["verification"]>, string> = {
  source_document: "Terms and prices read from the contract's own source documents.",
  research_lead: "Located in research. Its terms still need checking against the source.",
  demo: "Demo data, invented for the Riverbend walkthrough.",
  agency_register: "From the agency's own contract register.",
};

function agoraDetail(db: Db, c: Contract, itemQuery: string): ContractDetail {
  const buyer = db.session.buyer;
  const coop = coopOf(db, c);
  const kind = agoraKind(c);
  const program = coop?.name ?? c.vehicle ?? c.owner;
  const supplier = db.suppliers.find((s) => s.id === c.supplier_id)?.name ?? "";
  const s = agoraStatus(db, buyer, c);
  const listings = db.listings.filter((l) => l.contract_id === c.id);
  const inAgora = listings.length > 0 && !(coop && !coop.buy_in_agora);
  const basis = c.pricing_basis ?? (listings.length ? "published_price" : "quote");
  const q = itemQuery.trim().toLowerCase();
  const matching = q ? listings.filter((l) => `${l.title} ${l.sku ?? ""} ${l.keywords ?? ""}`.toLowerCase().includes(q)) : listings;
  const cat = c.catalog_id ? catalogIndex().contractById.get(c.catalog_id) : undefined;
  const hasLink = isContractLevelUrl(c.source_url);
  const n = listings.length.toLocaleString("en-US");
  return {
    id: c.id,
    kind,
    kind_label: KIND_LABEL[kind],
    trx: isTrx(c),
    solicitation: null,
    nigp: null,
    program,
    program_href: coop && catalogIndex().contracts.some((x) => x.coop_id === coop.id) ? `/programs/${encodeURIComponent(coop.id)}` : null,
    number: c.contract_number,
    title: c.title,
    supplier,
    supplier_id: c.supplier_id,
    category: listings[0]?.category ?? cat?.category ?? null,
    expired: Boolean(c.end && c.end < today()),
    covers: [c.scope, ...(cat?.categories ?? [])].filter((x): x is string => Boolean(x) && x !== c.title),
    sins: [],
    term: { start: c.start || null, end: c.end || null, renewal: null },
    lead: c.master_agreement ? `Adopted from ${c.master_agreement}` : c.owner !== program ? c.owner : null,
    states: c.eligibility?.states ?? "any",
    access: s.access,
    reason: s.reason || (c.eligibility ? `Open to ${c.eligibility.note}` : "Open to the agency that holds it"),
    requires: c.eligibility?.requires ?? null,
    state_rule: kind === "coop" ? stateRuleFor(buyer, c.title) : null,
    pricing: {
      headline: listings.length ? `${n} price${listings.length === 1 ? "" : "s"} loaded in Agora` : basis === "discount_from_list" ? "Priced as a discount off list" : "No item prices on file",
      detail: listings.length
        ? "Published contract prices, read from the contract's price file."
        : basis === "discount_from_list"
          ? "The supplier quotes a discount off its current list price. No item prices are loaded."
          : "The supplier quotes under the contract.",
      vintages: [],
      items: listings.length,
      priced: listings.length,
      list: 0,
    },
    discounts: null,
    items: matching.slice(0, 25).map((l) => ({ id: l.id, name: l.title, maker: null, sku: l.sku, price: l.unit_price, list: null, note: "Published contract price", unit: l.unit, href: `/product/${l.id}`, external: false })),
    items_total: matching.length,
    documents: (c.documents ?? []).map((d) => ({ label: d.label, url: d.url, host: host(d.url), readable: false })),
    document_groups: groupDocuments((c.documents ?? []).map((d) => ({ label: d.label, url: d.url, host: host(d.url), readable: false }))),
    family: ((f) => (c.master_agreement && !f.master ? { ...f, master: { program: c.vehicle ?? c.owner, number: null, id: null, title: c.master_agreement, supplier: null, basis: "text" as const } } : f))(familyOf(c.catalog_id)),
    readable: readableDocuments(db, c.id),
    link: c.source_url ? { href: goHref(c.id), label: hasLink ? `Open on ${program}` : `Open ${possessive(program)} site`, tracked: true } : null,
    steps: steps({ program, number: c.contract_number, supplier, kind, access: s.access, priced: listings.length, in_agora: inAgora, hasLink }),
    provenance: VERIFICATION[c.verification ?? "demo"],
    related: db.contracts
      .filter((x) => x.supplier_id === c.supplier_id && x.id !== c.id && !(x.register_of && x.register_of !== buyer?.name) && !(x.end && x.end < today()))
      .slice(0, 6)
      .map((x) => ({ id: x.id, program: coopOf(db, x)?.name ?? x.vehicle ?? x.owner, number: x.contract_number, title: x.title })),
    agora_copy: null,
    buyer: buyer?.name ?? null,
  };
}

/** Everything Agora knows about one contract, for its page. `items` narrows the item list by a word. */
export function contractDetail(db: Db, id: string, items = ""): ContractDetail | null {
  const own = db.contracts.find((c) => c.id === id);
  if (own) return own.register_of && own.register_of !== db.session.buyer?.name ? null : agoraDetail(db, own, items.slice(0, 80));
  const cat = catalogIndex().contractById.get(id);
  return cat ? catalogDetail(db, cat, items.slice(0, 80)) : null;
}
