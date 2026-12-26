// Agora's co-op directory: every government the Census of Governments, NCES and
// IPEDS list, plus every one the public co-op rosters, agency procurement pages,
// documented purchases, Texas DIR and the .gov registry name, one record each.
// Records carry permanent federal IDs where one matched. Built by scripts/import-coop-data.ts into
// seed/coops/directory.json.gz. Server only: 121,000 records stay here and the
// browser asks /api/directory for the few it needs.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import { entityKey, normalizeDomain } from "./coops";
import type { Buyer, DirectoryGovernment, EntityType, MembershipEvidence } from "./types";

interface Row {
  i: string;
  n: string;
  a: string[];
  s: string;
  c?: string;
  k?: string;
  t: EntityType;
  st: "public" | "inferred";
  d?: string;
  /** The government's other domains. */
  ds?: string[];
  /** Where the primary domain came from. */
  w?: "gov" | "census" | "nces" | "ipeds";
  /** Federal IDs: Census, NCES, IPEDS. */
  g?: { c?: string; n?: string; u?: string };
  pop?: number;
  enr?: number;
  /** The county this office belongs to. */
  pt?: { i: string; n: string };
  p: { c: string; e: MembershipEvidence; m?: string; u?: string; l?: 1 }[];
  r?: Record<string, MembershipEvidence>;
  x?: { sales: number; lines: number; first: string; last: string };
  b?: DirectoryGovernment["purchases"];
  f: string[];
}

interface Index {
  retrieved: string;
  rows: Row[];
  byId: Map<string, Row>;
  byKey: Map<string, Row>;
  byDomain: Map<string, Row>;
  /** Lowercased names and aliases, for search. */
  text: string[];
}

const g = globalThis as unknown as { __agoraDirectory?: Index };

function load(): Index {
  if (g.__agoraDirectory) return g.__agoraDirectory;
  const raw = JSON.parse(gunzipSync(readFileSync(join(process.cwd(), "seed/coops/directory.json.gz"))).toString("utf8")) as { retrieved: string; rows: Row[] };
  const idx: Index = { retrieved: raw.retrieved, rows: raw.rows, byId: new Map(), byKey: new Map(), byDomain: new Map(), text: [] };
  for (const r of raw.rows) {
    idx.byId.set(r.i, r);
    // A federal ID finds the same record: "census:210967", "nces:4835100", "ipeds:100654".
    if (r.g?.c) idx.byId.set(`census:${r.g.c}`, r);
    if (r.g?.n) idx.byId.set(`nces:${r.g.n}`, r);
    if (r.g?.u) idx.byId.set(`ipeds:${r.g.u}`, r);
    for (const n of [r.n, ...r.a]) {
      const k = `${r.s}|${entityKey(n)}`;
      if (!idx.byKey.has(k)) idx.byKey.set(k, r);
    }
    for (const d of [r.d, ...(r.ds ?? [])]) if (d && !idx.byDomain.has(d)) idx.byDomain.set(d, r);
    idx.text.push([r.n, ...r.a].join(" | ").toLowerCase());
  }
  g.__agoraDirectory = idx;
  return idx;
}

const RANK: Record<MembershipEvidence, number> = { list: 0, roster: 1, agency: 2, purchase: 3 };

function toGovernment(r: Row): DirectoryGovernment {
  return {
    id: r.i,
    name: r.n,
    aliases: r.a,
    state: r.s,
    city: r.c,
    county: r.k,
    entity_type: r.t,
    status: r.st,
    domain: r.d,
    domain_source: r.w,
    ids: r.g ? { census: r.g.c, nces: r.g.n, ipeds: r.g.u } : undefined,
    parent: r.pt ? { id: r.pt.i, name: r.pt.n } : undefined,
    population: r.pop,
    enrollment: r.enr,
    coops: r.p.map((p) => ({ coop_id: p.c, evidence: p.e, member_id: p.m, source_url: p.u, listed: p.e === "roster" || Boolean(p.l) })).sort((a, b) => RANK[b.evidence] - RANK[a.evidence]),
    routes: r.r ?? {},
    dir: r.x,
    purchases: r.b,
    sources: r.f,
  };
}

export const directoryRetrieved = () => load().retrieved;
export const directorySize = () => load().rows.length;

export function getGovernment(id: string | undefined | null): DirectoryGovernment | null {
  const r = id ? load().byId.get(id) : undefined;
  return r ? toGovernment(r) : null;
}

/** Every government the directory lists in a state. */
export const directoryRows = (state: string): DirectoryGovernment[] => load().rows.filter((r) => r.s === state).map(toGovernment);

/** "city" for "City of Middleton", "" for a name that doesn't say. Wisconsin has a City of Middleton and a Town of Middleton. */
const kindOf = (n: string) => /^(city|town|village|borough|township|county) of |\b(county|township|borough)$/i.exec(n)?.[0].toLowerCase().replace(" of", "").trim() ?? "";

/** The web domains of the government with this name in this state. It goes by the name alone, not by an id or a website a visitor
 * sent, and answers with none when the name could mean more than one government. */
export function governmentDomains(buyer: Pick<Buyer, "name" | "state">): string[] {
  const name = buyer.name.trim().toLowerCase();
  const key = entityKey(buyer.name);
  const kind = kindOf(buyer.name);
  const inState = load().rows.filter((r) => r.s === buyer.state);
  const exact = inState.filter((r) => r.n.toLowerCase() === name);
  const found = exact.length ? exact : key ? inState.filter((r) => [r.n, ...r.a].some((n) => entityKey(n) === key && (!kind || !kindOf(n) || kindOf(n) === kind))) : [];
  return found.length === 1 ? [found[0].d, ...(found[0].ds ?? [])].map(normalizeDomain).filter(Boolean) : [];
}

/** How many people a government serves: as the buyer gave it, or as the directory has it under the same kind of name. */
export function peopleIn(buyer: Pick<Buyer, "name" | "state" | "domain" | "directory_id"> & { population?: number | null }): number | null {
  if (buyer.population) return buyer.population;
  const g = findGovernment(buyer);
  // Only the one that was named counts.
  return g && (!kindOf(buyer.name) || !kindOf(g.name) || kindOf(buyer.name) === kindOf(g.name)) ? (g.population ?? null) : null;
}

/** The directory's record for this agency: by its directory id, then its website, then its name within its state. */
export function findGovernment(buyer: Pick<Buyer, "name" | "state" | "domain" | "directory_id">): DirectoryGovernment | null {
  const idx = load();
  const byId = buyer.directory_id ? idx.byId.get(buyer.directory_id) : undefined;
  if (byId) return toGovernment(byId);
  const domain = normalizeDomain(buyer.domain);
  const byDomain = domain ? idx.byDomain.get(domain) : undefined;
  if (byDomain && byDomain.s === buyer.state) return toGovernment(byDomain);
  const byKey = idx.byKey.get(`${buyer.state}|${entityKey(buyer.name)}`);
  return byKey ? toGovernment(byKey) : null;
}

/** Typeahead over names and aliases. Exact key matches first, then names that start
 * with the query, then names containing it; governments a source classifies as public,
 * and those on more co-ops, break ties. */
export function searchDirectory(q: string, opts: { state?: string; limit?: number } = {}): DirectoryGovernment[] {
  const idx = load();
  const query = q.trim().toLowerCase();
  if (query.length < 2) return [];
  const key = entityKey(q);
  const words = query.split(/\s+/).filter(Boolean);
  const scored: { r: Row; score: number }[] = [];
  for (let i = 0; i < idx.rows.length; i++) {
    const r = idx.rows[i];
    if (opts.state && r.s !== opts.state) continue;
    const text = idx.text[i];
    if (!words.every((w) => text.includes(w))) continue;
    const keys = [r.n, ...r.a].map(entityKey);
    let score = keys.includes(key) ? 100 : keys.some((k) => k.startsWith(key)) ? 60 : text.startsWith(query) ? 50 : 20;
    score += r.st === "public" ? 8 : 0;
    score += Math.min(r.p.length, 6) * 2 + (r.d ? 3 : 0) + (r.x ? 2 : 0) + (r.g ? 4 : 0);
    // Bigger places first among equals: "Springfield" should find the city of 170,000 before the township of 800.
    score += Math.min(4, Math.log10(1 + (r.pop ?? r.enr ?? 0)) / 1.5);
    scored.push({ r, score });
  }
  return scored
    .sort((a, b) => b.score - a.score || a.r.n.length - b.r.n.length)
    .slice(0, opts.limit ?? 8)
    .map((s) => toGovernment(s.r));
}

/** A state's counties, as the directory names them in its county field ("Tarrant", not "Tarrant County"), from its county governments. */
export function stateCounties(state: string): string[] {
  const g2 = globalThis as unknown as { __agoraCounties?: Map<string, string[]> };
  const cache = (g2.__agoraCounties ??= new Map());
  if (cache.has(state)) return cache.get(state)!;
  const out = new Set<string>();
  for (const r of load().rows) if (r.s === state && r.t === "county" && r.k && !r.k.includes("/")) out.add(r.k);
  const list = [...out].sort();
  cache.set(state, list);
  return list;
}

/** The directory record a supplier means by a government's name, within a state: an exact name or alias match only, so a
 * near miss is reported as unmatched rather than guessed. */
export function matchGovernment(name: string, state: string): DirectoryGovernment | null {
  const r = load().byKey.get(`${state}|${entityKey(name)}`);
  return r ? toGovernment(r) : null;
}
