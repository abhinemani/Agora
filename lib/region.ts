// One metro area's buying rules, side by side: which layers are read for each agency, how the same purchase comes out in
// each, where neighbors part ways, what the region itself adds, and the exact documents still to find. It works out no
// rule: every answer comes from stackOf() (lib/rule-lanes.ts), so the region and an agency's own page can't disagree.
// Server only.

import data from "@/seed/rules/regions.json";
import { wantedFor } from "./agency-docs";
import { govSlug } from "./buy-routes";
import { getGovernment } from "./directory";
import { foundFor, type Wanted } from "./found-rules";
import { heldPolicy, localGap, stateLaw } from "./local-rules";
import { membershipsOf, shownToBelong } from "./memberships";
import { agenciesIn, inStates, METROS, readIn, type Metro } from "./metros";
import { askerOf, stackOf, type LaneId } from "./rule-lanes";
import { rulesReaching, type StackedRule } from "./rulebook";
import type { EntityType, PolicyRule } from "./types";

/** Kinds of agency whose state buying law has been read. */
const STATE_READ: EntityType[] = ["municipality", "county", "school_district"];
/** Agencies shown one by one. The rest are counted. */
const TOP = 12;

export type Local = "read" | "check" | "unread";
export interface RegionAgency {
  /** The key /what-can-i-buy answers for, or null where it can't yet. */
  key: string | null;
  name: string;
  /** Its state: a metro area can cross a line. */
  in: string;
  entity: EntityType;
  kind: string;
  size: number;
  state: boolean;
  /** The region's own shared contracts a list shows it can use. */
  regional: string[];
  /** Its own rules: in use, found and waiting for a person, or not read. */
  local: Local;
  waiting: number;
  /** What to find next, by name, with a link where one is known. */
  gaps: { name: string; holds: string | null; url: string | null; why: string | null }[];
}
export interface RegionGroup {
  name: string;
  run_by: string;
  says: string;
  source: { label: string; url: string; how: string } | null;
  /** Agencies its list names, of those it is open to. Null where the list isn't loaded. */
  members: { of: number; listed: number; partial: boolean } | null;
}
export interface Outcome {
  key: string;
  name: string;
  takes: string;
  /** Yes, Yes if, No or Can't tell yet. */
  word: string;
  who: string | null;
  vote: boolean;
  why: string;
  decides: LaneId[];
}
export interface LineUp {
  key: string;
  name: string;
  quotes: number | null;
  bid: number | null;
  vote: number | null;
  /** Whether each starts above its amount, not at it. */
  above: { quotes: boolean; bid: boolean; vote: boolean };
  coop: string | null;
}
export interface Region {
  metro: Metro;
  total: number;
  read: number;
  agencies: RegionAgency[];
  bodies: RegionAgency[];
  groups: RegionGroup[];
  wide: { name: string; listed: number; of: number }[];
}

const KIND: Partial<Record<EntityType, string>> = { municipality: "City", county: "County", school_district: "School district" };
const groupsIn = (id: string) => (data.regions as Record<string, { groups: { id: string | null; name: string; run_by: string; says: string; source: RegionGroup["source"] }[]; bodies: { directory: string | null; name: string; kind: string }[] }>)[id];

/** The documents still to find for one agency: what the last search left open, or the whole list when nobody has looked. */
export function gapsOf(state: string, name: string, entity: EntityType): RegionAgency["gaps"] {
  const held = heldPolicy({ name, state });
  const found = foundFor(state, held?.agency ?? name);
  const kinds = wantedFor(entity);
  // For an agency read by hand, a person has already written down what is missing.
  const lead = (w: Wanted) => ({ name: w.name, holds: kinds.find((k) => k.kind === w.kind)?.holds ?? null, url: w.url, why: w.why });
  if (held) return [...held.missing.map((m) => ({ name: m, holds: null, url: null, why: null })), ...(found?.wanted.filter((w) => w.status === "found").map(lead) ?? [])];
  // Somebody looked for its rules and couldn't open them: that page comes first, with what happened.
  const shut = localGap(state, name);
  const first = shut ? [{ name: `${name}'s purchasing page`, holds: null, url: shut.url, why: shut.found }] : [];
  if (found) return [...first, ...found.wanted.filter((w) => w.status !== "read" && w.url !== shut?.url).map(lead)];
  return [...first, ...kinds.map((k) => ({ name: k.name, holds: k.holds, url: null, why: null }))];
}

function agency(m: Metro, a: { id: string | null; name: string; state: string; entity: EntityType; size: number; kind?: string }, local: string[]): RegionAgency {
  const held = heldPolicy({ name: a.name, state: a.state });
  const found = foundFor(a.state, held?.agency ?? a.name);
  const waiting = found?.rules.filter((r) => !r.review).length ?? 0;
  const mine = membershipsOf({ name: a.name, state: a.state, entity: a.entity });
  const state = STATE_READ.includes(a.entity) && a.kind === undefined;
  const key = held ? `${a.state.toLowerCase()}.${govSlug(held.agency)}` : state ? a.id : null;
  return {
    key: key && askerOf(key) ? key : null,
    name: a.name, in: a.state, entity: a.entity, kind: a.kind ?? KIND[a.entity] ?? "District", size: a.size, state,
    regional: mine.filter((r) => local.includes(r.coop.id) && shownToBelong(r)).map((r) => r.coop.name),
    local: held ? "read" : waiting ? "check" : "unread", waiting,
    gaps: gapsOf(a.state, a.name, a.entity),
  };
}

const kept = new Map<string, Region>();
export function regionOf(id: string): Region | null {
  const m = METROS.find((x) => x.id === id);
  if (!m) return null;
  const had = kept.get(id);
  if (had) return had;
  const { groups, bodies } = groupsIn(id);
  const all = agenciesIn(m);
  const own = groups.flatMap((g) => (g.id ? [g.id] : []));
  // Every membership once: which lists name which agencies.
  const rows = all.map((a) => membershipsOf({ name: a.name, state: a.state, entity: a.entity }));
  const count = new Map<string, { name: string; listed: number; of: number; list: boolean; unseen: number }>();
  for (const r of rows.flat()) {
    const c = count.get(r.coop.id) ?? { name: r.coop.name, listed: 0, of: 0, list: false, unseen: 0 };
    c.of++;
    if (shownToBelong(r)) c.listed++;
    // A list was read when it says yes or not found of anybody.
    if (r.listed.status === "yes" || r.listed.status === "not_found") c.list = true;
    else c.unseen++;
    count.set(r.coop.id, c);
  }
  // The read ones first, then the largest: a district with 100,000 students isn't smaller than a city of 150,000.
  const top = [...all.filter((a) => a.read && KIND[a.entity]), ...all.filter((a) => !a.read && a.entity !== "school_district").slice(0, TOP - 4), ...all.filter((a) => !a.read && a.entity === "school_district").slice(0, 4)];
  const region: Region = {
    metro: m,
    total: all.length,
    read: all.filter((a) => a.read).length,
    agencies: top.map((a) => agency(m, a, own)),
    bodies: bodies.map((b) => {
      const g = getGovernment(b.directory);
      return { ...agency(m, { id: b.directory, name: g?.name ?? b.name, state: g?.state ?? m.state, entity: g?.entity_type ?? "special_district", size: 0, kind: b.kind }, own), name: b.name };
    }),
    groups: groups.map((g) => {
      const c = g.id ? count.get(g.id) : undefined;
      return { name: g.name, run_by: g.run_by, says: g.says, source: g.source, members: c?.list ? { of: c.of, listed: c.listed, partial: c.unseen > c.of / 2 } : null };
    }),
    wide: [...count.entries()].filter(([k, c]) => !own.includes(k) && c.list && c.listed > 0 && c.of > all.length / 2).map(([, c]) => ({ name: c.name, listed: c.listed, of: c.of })).sort((a, b) => b.listed - a.listed).slice(0, 5),
  };
  kept.set(id, region);
  return region;
}

/** The same purchase in each agency whose own rules are read. */
export function outcomesIn(m: Metro, total: number, grant: boolean, coop = false): Outcome[] {
  return readIn(m).flatMap((p) => {
    const asker = askerOf(`${p.state.toLowerCase()}.${govSlug(p.agency)}`);
    if (!asker) return [];
    const s = stackOf({ asker, item: "", total, grant, coop });
    return [{ key: asker.key, name: asker.name, takes: s.takes.title, word: s.answer.word, who: s.map.approver_known ? s.map.approver : null, vote: s.map.approver_known && s.map.vote, why: s.winner.replace(/, so see the note below\./, "."), decides: s.decides }];
  });
}

/** Where each of them starts asking for quotes, for a bid and for a vote. */
export function lineUp(m: Metro): LineUp[] {
  return readIn(m).map((p) => {
    // A step for one route only, such as a co-op purchase, isn't where everything starts.
    const first = (test: (r: PolicyRule) => boolean) => p.rules.filter((r) => test(r) && r.from !== null && r.route !== "coop").sort((a, b) => a.from! - b.from!)[0];
    const q = first((r) => r.kind === "quotes"), b = first((r) => r.kind === "formal"), v = first((r) => r.kind === "approval" && Boolean(r.elected));
    return { key: `${p.state.toLowerCase()}.${govSlug(p.agency)}`, name: p.agency, quotes: q?.from ?? null, bid: b?.from ?? null, vote: v?.from ?? null, above: { quotes: q?.above ?? false, bid: b?.above ?? false, vote: v?.above ?? false }, coop: p.rules.find((r) => r.kind === "coop")?.text ?? null };
  });
}
/** The state's own bid line for cities and for counties, where one is read. */
export const stateLines = (m: Metro) =>
  inStates(m).flatMap((state) =>
    (["municipality", "county"] as const).flatMap((e) => {
      const r = stateLaw(state, e).find((x) => x.kind === "formal");
      return r?.from ? [{ state, who: e === "county" ? "a county" : "a city", from: r.from, above: r.above }] : [];
    }),
  );

/** Every rule on file in a region: the federal ones, the state's for each kind of agency, and each read agency's own. A rule
 * that reaches cities and counties alike is there once. */
export function rulesIn(m: Metro): StackedRule[] {
  const out = new Map<string, StackedRule>();
  for (const state of inStates(m)) for (const entity of new Set<EntityType>(["municipality", "county", "school_district", ...readIn(m).filter((p) => p.state === state).map((p) => p.entity)])) for (const r of rulesReaching({ state, name: null, entity, population: null }).rules) if (!out.has(r.key)) out.set(r.key, r);
  for (const p of readIn(m)) for (const r of rulesReaching({ state: p.state, name: p.agency, entity: p.entity, population: null }).rules) if (r.layer === "local" && !out.has(r.key)) out.set(r.key, r);
  return [...out.values()];
}

/** What the comparison shows, in a sentence: the step first, then who says yes. */
export function spread(xs: Outcome[], amount: string): string {
  if (!xs.length) return "Agora hasn't read any agency's own rules here yet, so there is nothing to compare.";
  const by = new Map<string, string[]>();
  for (const x of xs) by.set(x.takes, [...(by.get(x.takes) ?? []), x.name]);
  if (by.size === 1) return xs.length === 1 ? `Only ${xs[0].name}'s own rules are read here.` : `At ${amount}, ${xs.length === 2 ? "both" : `all ${xs.length}`} agencies read so far ask for the same step.${new Set(xs.map((x) => x.vote)).size > 1 ? ` It goes to a vote only in ${xs.filter((x) => x.vote).map((x) => x.name).join(" and ")}.` : ""}`;
  return `At ${amount}, the same purchase comes out ${by.size === 2 ? "two" : by.size === 3 ? "three" : by.size} different ways across the ${xs.length} agencies read so far.`;
}
