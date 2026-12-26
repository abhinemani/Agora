// Which purchasing co-ops a government can use, and how Agora knows. Five facts are kept apart, each with its own proof,
// link and date: whether it may join, whether a list names it, whether there is a signed agreement or a vote, whether it
// has bought through the co-op, and whether an order was placed correctly. None of them proves another.
//
// Four sources, in this order: seed/coops/memberships.json (documents read by hand, and member lists for a region), the
// co-ops' own lists in the directory (lib/directory.ts), the 50-state lists (seed/coops/all-states.json.gz), and state law
// for who may join. None of them says whether a purchase through a co-op is allowed: canBuy() does. Server only.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync } from "node:zlib";
import memberLists from "@/seed/coops/member-lists.json";
import data from "@/seed/coops/memberships.json";
import { PUBLISHED_COOPS, SEED_COOPS } from "./coops";
import { findGovernment, getGovernment } from "./directory";
import { agenciesIn, metroOf, METROS } from "./metros";
import type { DirectoryGovernment, EntityType } from "./types";

/** "not_found" means a list was searched and the government isn't named on it, which is not proof that it isn't a member.
 * "not_checked" means nobody has looked, or there is nothing open to look at. "lead" means a search result, an agenda whose
 * vote wasn't checked or an agency's word for it: worth following up, and never counted as a yes. */
export type FactStatus = "yes" | "no" | "not_found" | "not_checked" | "lead";
export const FACTS = ["eligible", "listed", "agreed", "bought", "ordered"] as const;
export type FactName = (typeof FACTS)[number];
export interface Fact {
  status: FactStatus;
  proof: string;
  url: string | null;
  as_of: string | null;
  /** Where the proof comes from: the co-op's own list, the agency's own page, an approval on record, a law. */
  how: string | null;
}
export interface MembershipRow extends Record<FactName, Fact> {
  coop: { id: string; name: string; url: string | null };
  /** An agreement with one other government, not a shared group. It is shown, and never counted as belonging to a co-op. */
  pair?: true;
  /** What a buyer should know about this co-op before relying on it. */
  note: string | null;
}

interface Program {
  id: string;
  name: string;
  url: string | null;
  /** Who it is shown to. `known_only` shows it only where there is a fact to show. */
  scope: { states?: string[]; not_states?: string[]; types?: string[]; metro?: string; known_only?: boolean };
  /** The member list Agora holds. `partial` says what part of it. */
  list: { name: string; url: string; as_of: string; states: string[] | null; partial?: string } | null;
  no_list: string | null;
  /** The directory record of the government that runs it. */
  run_by?: string;
  eligible: { types: string[]; url: string }[];
  note: string | null;
}
interface FactRecord {
  agency: string;
  coop: string;
  fact: string;
  status: string;
  proof: string;
  url: string;
  as_of: string | null;
  how: string;
  check: string;
}
export interface KnownAgency {
  id: string;
  name: string;
  state: string;
  type: string;
  metro: string;
  /** Its records in the co-op directory. Some governments are listed there under more than one name. */
  directory: string[];
}
/** A co-op's whole member list, name by name as it prints them, each with its directory record where one was found. */
export interface MemberList {
  read: string;
  /** The state its names are in, unless a name ends in one. Texas where this is left out. */
  state?: string;
  /** Matches a person made, and null where a person checked and there is none. */
  by_hand: Record<string, string | null>;
  /** Names that more than one government goes by, with the record of each. The list doesn't say which it means. */
  shared_names: Record<string, string[]>;
  /** `kind` is the section of the list a bare name stands under, where the list has them: "Denton" under counties. */
  members: { name: string; kind?: "municipality" | "county"; id: string | null }[];
}
export const MEMBER_LISTS = memberLists as Record<string, MemberList>;

/** The co-ops whose whole member lists name this directory record. */
export const onMemberLists = (govId: string): string[] => Object.keys(MEMBER_LISTS).filter((coop) => MEMBER_LISTS[coop].members.some((m) => m.id === govId));

interface Data {
  read: string;
  programs: Program[];
  law: { state: string; for: string; types: string[]; cite: string; quote: string; url: string; says: string }[];
  agencies: KnownAgency[];
  facts: FactRecord[];
}
export const MEMBERSHIP_DATA = data as Data;
const { programs, law, agencies, facts } = MEMBERSHIP_DATA;

/** The 50-state research: who each co-op's lists name. Written by scripts/load-state-lists.ts. */
export interface StateLists {
  read: string;
  programs: { id: string; name: string; url: string | null; run_by: string; states: string; who: string | null; signs: string | null; note: string | null }[];
  /** `doubt` says why a name isn't tied to one government. `directory` is empty where no one record matched. */
  agencies: { id: string; name: string; state: string; type: string; directory: string[]; doubt?: string }[];
  /** `kind` is the kind of list that names it. Only the first three show belonging. */
  facts: { agency: string; coop: string; kind: "member" | "signed" | "two_way" | "buyer" | "service" | "contact" | "may_use" | "system" | "runs_bids" | "clause" | "region"; status: "yes" | "lead"; url: string; as_of: string | null; old?: true; printed?: string }[];
}
type Listing = StateLists["facts"][number];
interface StateIndex {
  data: StateLists;
  programs: Map<string, StateLists["programs"][number]>;
  doubts: Map<string, string>;
  byRecord: Map<string, Listing[]>;
  byName: Map<string, Listing[]>;
}
const cache = globalThis as unknown as { __agoraStateLists?: StateIndex };
export function stateLists(): StateIndex {
  if (cache.__agoraStateLists) return cache.__agoraStateLists;
  const lists = JSON.parse(gunzipSync(readFileSync(join(process.cwd(), "seed/coops/all-states.json.gz"))).toString("utf8")) as StateLists;
  const of = new Map<string, Listing[]>();
  for (const f of lists.facts) of.set(f.agency, [...(of.get(f.agency) ?? []), f]);
  const byRecord: StateIndex["byRecord"] = new Map();
  const byName: StateIndex["byName"] = new Map();
  for (const a of lists.agencies) {
    const mine = of.get(a.id) ?? [];
    for (const id of a.directory) byRecord.set(id, [...(byRecord.get(id) ?? []), ...mine]);
    if (!a.directory.length && !a.doubt) byName.set(`${a.state}|${a.name.toLowerCase()}`, mine);
  }
  return (cache.__agoraStateLists = { data: lists, programs: new Map(lists.programs.map((p) => [p.id, p])), doubts: new Map(lists.agencies.flatMap((a) => (a.doubt ? [[a.id, a.doubt] as const] : []))), byRecord, byName });
}
const SAID: Record<Listing["kind"], { fact: "listed" | "agreed" | "bought"; proof: (coop: string) => string }> = {
  member: { fact: "listed", proof: (c) => `Named on the member list ${c} publishes` },
  signed: { fact: "agreed", proof: (c) => `Named on the list of signed agreements for ${c}` },
  two_way: { fact: "agreed", proof: (c) => `Named on a published list of two-way agreements: ${c}` },
  buyer: { fact: "bought", proof: (c) => `Named as a buyer or participant in a bid of ${c}. That isn't membership, and no order was checked` },
  service: { fact: "listed", proof: (c) => `Belongs to ${c}. The list doesn't show that it uses the contracts` },
  contact: { fact: "listed", proof: (c) => `On a list of contacts or possible members of ${c}` },
  may_use: { fact: "listed", proof: (c) => `Belongs to a group whose members may use ${c}` },
  system: { fact: "listed", proof: (c) => `Listed as a user of the ordering system for ${c}` },
  runs_bids: { fact: "listed", proof: (c) => `Runs bids for ${c}, which doesn't make it a buying member` },
  clause: { fact: "listed", proof: (c) => `Named in a shared-use clause of ${c}. Use isn't shown` },
  region: { fact: "listed", proof: (c) => `Placed in the region of ${c} by law. Membership isn't shown` },
};
/** What one line of the 50-state research shows, in the shape every other proof has. */
function fromList(f: Listing, coop: string, doubt?: string): Fact {
  const { proof } = SAID[f.kind];
  return fact(f.status, `${proof(coop)}${f.printed ? `, as "${f.printed}"` : ""}${f.old ? `. The list is from ${f.as_of!.slice(0, 4)}, so check that it still holds` : f.as_of ? "" : ". The list has no date"}${doubt ? `. Not confirmed, because ${doubt}` : ""}`, f.url, f.as_of, f.kind === "buyer" ? "a bid or contract" : f.kind === "signed" || f.kind === "two_way" ? "a published list of agreements" : "the co-op's own list");
}

const RANK: Record<FactStatus, number> = { yes: 4, no: 3, lead: 2, not_found: 1, not_checked: 0 };
const best = (a: Fact, b: Fact | null | undefined) => (b && RANK[b.status] > RANK[a.status] ? b : a);
const fact = (status: FactStatus, proof: string, url: string | null = null, as_of: string | null = null, how: string | null = null): Fact => ({ status, proof, url, as_of, how });

export interface Who {
  name: string;
  state: string;
  entity: EntityType;
}

/** The hand-checked record for a government: by its directory record first, then by name. */
export function knownAgency(who: Pick<Who, "name" | "state">, gov = findGovernment(who)): KnownAgency | null {
  return agencies.find((a) => a.state === who.state && ((gov && a.directory.includes(gov.id)) || a.name === who.name)) ?? null;
}

const DIR_SALES = "https://data.texas.gov/resource/a743-wj72.json";
const DIR_PERIOD = "September 2025 to September 2026";
/** A program that isn't a co-op: a state's or the federal government's own contracts. */
const isRoute = (id: string) => id.startsWith("route_");

function eligible(p: Program, who: Who): Fact {
  const own = p.eligible.find((e) => e.types.includes(who.entity));
  if (own) return fact("yes", "The program admits this type of agency", own.url, MEMBERSHIP_DATA.read, "the program's own terms");
  const l = law.find((x) => x.state === who.state && x.types.includes(who.entity) && x.for === (isRoute(p.id) ? p.id : "coop"));
  if (l) return fact("yes", `${l.says} (${l.cite})`, l.url, MEMBERSHIP_DATA.read, "state law");
  return fact("not_checked", "Nobody has checked who may join");
}

function listed(p: Program, who: Who, govs: DirectoryGovernment[]): Fact {
  const all = govs.flatMap((g) => g.coops).filter((c) => c.coop_id === p.id);
  const on = all.find((c) => c.listed);
  if (on && p.list) return fact("yes", `Named on the ${p.list.name}${on.member_id ? `, member ${on.member_id}` : ""}`, p.list.url, p.list.as_of, "the co-op's own list");
  const whole = MEMBER_LISTS[p.id]?.members.find((m) => m.id && govs.some((g) => g.id === m.id));
  if (whole && p.list) return fact("yes", `Named on the ${p.list.name} as "${whole.name}"`, p.list.url, p.list.as_of, "the co-op's own list");
  const shared = Object.entries(MEMBER_LISTS[p.id]?.shared_names ?? {}).find(([, ids]) => govs.some((g) => ids.includes(g.id)))?.[0];
  if (shared && p.list) return fact("lead", `The ${p.list.name} names "${shared}", a name more than one government goes by`, p.list.url, p.list.as_of, "the co-op's own list");
  if (p.run_by && govs.some((g) => g.id === p.run_by)) return fact("not_checked", "It runs this program, so the member list doesn't name it", p.url);
  const said = all.find((c) => c.evidence === "agency" && !boughtRecord(c.source_url, govs));
  if (said?.source_url) return fact("yes", "The agency's own page names this co-op", said.source_url, "2026-11-13", "the agency's own page");
  if (p.list && !p.list.partial && (!p.list.states || p.list.states.includes(who.state)))
    return govs.length ? fact("not_found", `Not named on the ${p.list.name}. It may be there under another name, so this doesn't show that it isn't a member.`, p.list.url, p.list.as_of, "the co-op's own list") : fact("not_checked", "This government has no record to match against the list");
  return fact("not_checked", p.list?.partial ?? p.no_list ?? "No member list is held.", p.list?.url ?? null);
}

const boughtRecord = (url: string | undefined, govs: DirectoryGovernment[]) => (url ? govs.flatMap((g) => g.purchases ?? []).find((b) => b.url === url) : undefined);

function bought(p: Program, who: Who, govs: DirectoryGovernment[]): Fact {
  if (p.id === "route_dir" && who.state === "TX") {
    const sale = govs.map((g) => g.dir).sort((a, b) => (b?.sales ?? 0) - (a?.sales ?? 0))[0];
    if (sale) return fact("yes", `Suppliers reported $${Math.round(sale.sales).toLocaleString("en-US")} of sales to it, ${DIR_PERIOD}`, DIR_SALES, sale.last, "the state's sales reports");
    return govs.length ? fact("not_found", `Not named in suppliers' sales reports, ${DIR_PERIOD}. It may be there under another name.`, DIR_SALES, "2026-09", "the state's sales reports") : fact("not_checked", "This government has no record to match against the sales reports");
  }
  for (const c of govs.flatMap((g) => g.coops).filter((x) => x.coop_id === p.id)) {
    const b = boughtRecord(c.source_url, govs);
    if (b) return fact(c.evidence === "purchase" ? "yes" : "lead", `${b.status}: ${b.supplier}${b.amount ? `, $${Math.round(b.amount).toLocaleString("en-US")}` : ""}`, b.url, b.date || null, "an approval on record");
  }
  return fact("not_checked", "Nobody has looked for a purchase");
}

/** Every co-op and state program this government might use, with what is known about each. The ones with proof come first. */
export function membershipsOf(who: Who): MembershipRow[] {
  const found = findGovernment(who);
  const known = knownAgency(who, found);
  // Two districts can share a name (Wylie ISD), so the hand-checked record decides which one this is.
  const govs = (known?.directory.length ? known.directory : found ? [found.id] : []).map((id) => getGovernment(id)).filter((g): g is DirectoryGovernment => g !== null);
  const metro = known?.metro ?? metroOf(who.state, found?.name ?? who.name)?.id ?? null;
  const mine = known ? facts.filter((f) => f.agency === known.id) : [];
  const lists = stateLists();
  const listings = govs.length ? govs.flatMap((g) => lists.byRecord.get(g.id) ?? []) : (lists.byName.get(`${who.state}|${who.name.toLowerCase()}`) ?? []);
  // A row a person checked wins over the 50-state research on the same co-op and the same fact.
  const kept = (coop: string, name: FactName) => {
    const hand = mine.filter((f) => f.coop === coop && f.fact === name).map((f) => fact(f.status as FactStatus, f.proof, f.url, f.as_of, f.how));
    const all = hand.length ? hand : listings.filter((f) => f.coop === coop && SAID[f.kind].fact === name).map((f) => fromList(f, lists.programs.get(coop)?.name ?? coop, lists.doubts.get(f.agency)));
    return all.reduce<Fact | null>((a, b) => (a ? best(a, b) : b), null);
  };

  // Co-ops the directory names for this government that have no entry of their own here.
  const others: Program[] = [...new Set([...govs.flatMap((g) => g.coops.map((c) => c.coop_id)), ...listings.map((f) => f.coop)])]
    .filter((id) => !programs.some((p) => p.id === id))
    .flatMap((id): Program[] => {
      const c = [...PUBLISHED_COOPS, ...SEED_COOPS].find((x) => x.id === id);
      const s = lists.programs.get(id);
      if (!c && s) return [{ id, name: s.name, url: s.url, scope: { known_only: true }, list: null, no_list: "Agora has no whole member list for this one.", eligible: [], note: [s.note, s.who && `Who may join, as the group puts it: ${s.who.replace(/\.$/, "")}.`, s.signs && `What a member signs: ${s.signs.replace(/\.$/, "")}.`].filter(Boolean).join(" ") || null }];
      return c ? [{ id, name: c.name, url: c.website || null, scope: { known_only: true }, list: { name: `${c.name} member list`, url: c.website, as_of: "2026-11-13", states: null }, no_list: null, eligible: [], note: null }] : [];
    });

  const shown = (p: Program) =>
    !p.scope.known_only && (!p.scope.states || p.scope.states.includes(who.state)) && !p.scope.not_states?.includes(who.state) && (!p.scope.types || p.scope.types.includes(who.entity)) && (!p.scope.metro || p.scope.metro === metro);

  const rows = [...programs, ...others].flatMap((p): MembershipRow[] => {
    const row: MembershipRow = {
      coop: { id: p.id, name: p.name, url: p.url },
      eligible: eligible(p, who),
      listed: best(listed(p, who, govs), kept(p.id, "listed")),
      agreed: best(fact("not_checked", "Nobody has looked for a signed agreement or a vote"), kept(p.id, "agreed")),
      bought: best(bought(p, who, govs), kept(p.id, "bought")),
      ordered: best(fact("not_checked", "Nobody has checked an order against the co-op's own steps"), kept(p.id, "ordered")),
      note: p.note,
      ...(listings.some((f) => f.coop === p.id && f.kind === "two_way") ? { pair: true as const } : {}),
    };
    const something = [row.listed, row.agreed, row.bought, row.ordered].some((f) => f.status === "yes" || f.status === "no" || f.status === "lead");
    return shown(p) || something ? [row] : [];
  });
  return rows.sort((a, b) => strength(b) - strength(a));
}

const strength = (r: MembershipRow) => (r.pair ? -20 : 0) + (r.agreed.status === "yes" ? 8 : 0) + (r.listed.status === "yes" ? 4 : 0) + (r.bought.status === "yes" ? 2 : 0) + ([r.agreed, r.listed, r.bought].some((f) => f.status === "lead") ? 1 : 0);

/** Whether anything shows that a government is in a co-op: a list that names it, or an agreement on record. Being allowed
 * to join is no proof, and neither is a purchase, which can go through another agency's contract. */
export const shownToBelong = (r: MembershipRow) => !r.pair && (r.listed.status === "yes" || r.agreed.status === "yes");

/** A metro's agencies: those in the directory, and those checked by hand. */
export function metroAgencies(metroId: string): Who[] {
  const m = METROS.find((x) => x.id === metroId);
  if (!m) return [];
  const byHand = agencies.filter((a) => a.metro === metroId);
  const covered = new Set(byHand.flatMap((a) => a.directory));
  return [...byHand.map((a) => ({ name: a.name, state: a.state, entity: a.type as EntityType })), ...agenciesIn(m).filter((a) => !covered.has(a.id)).map((a) => ({ name: a.name, state: a.state, entity: a.entity }))];
}

export type FactCounts = Record<FactName, Record<FactStatus, number>>;
/** How many agency and co-op pairs stand where on each fact. */
export function membershipCounts(whos: Who[]): { agencies: number; pairs: number; facts: FactCounts; byCoop: { id: string; name: string; listed: number; agreed: number; bought: number; leads: number }[] } {
  const zero = () => ({ yes: 0, no: 0, not_found: 0, not_checked: 0, lead: 0 });
  const out: FactCounts = { eligible: zero(), listed: zero(), agreed: zero(), bought: zero(), ordered: zero() };
  const by = new Map<string, { id: string; name: string; listed: number; agreed: number; bought: number; leads: number }>();
  let pairs = 0;
  for (const who of whos)
    for (const r of membershipsOf(who)) {
      pairs++;
      for (const f of FACTS) out[f][r[f].status]++;
      const c = by.get(r.coop.id) ?? { id: r.coop.id, name: r.coop.name, listed: 0, agreed: 0, bought: 0, leads: 0 };
      if (r.listed.status === "yes") c.listed++;
      if (r.agreed.status === "yes") c.agreed++;
      if (r.bought.status === "yes") c.bought++;
      if ([r.listed, r.agreed, r.bought].some((f) => f.status === "lead")) c.leads++;
      by.set(r.coop.id, c);
    }
  return { agencies: whos.length, pairs, facts: out, byCoop: [...by.values()].sort((a, b) => b.listed - a.listed || b.bought - a.bought) };
}

export interface StateListCounts {
  read: string;
  coops: number;
  agencies: number;
  /** Agencies tied to one record in the directory. The rest show nowhere yet, or only under the exact name on the list. */
  tied: number;
  pairs: number;
  /** Named on a published member list, on a list of signed agreements, in an agreement with one government, on a bid, or a weaker lead. */
  member: number;
  signed: number;
  two_way: number;
  bidders: number;
  leads: number;
}
/** What the 50-state research holds, by the kind of proof. Never add the kinds into one count of "members". */
export function stateListCounts(): StateListCounts {
  const { data } = stateLists();
  const n = (f: (x: Listing) => boolean) => data.facts.filter(f).length;
  const firm = (k: Listing["kind"]) => n((f) => f.kind === k && f.status === "yes");
  const [member, signed, two_way, bidders] = [firm("member"), firm("signed"), firm("two_way"), n((f) => f.kind === "buyer")];
  return { read: data.read, coops: data.programs.length, agencies: data.agencies.length, tied: data.agencies.filter((a) => a.directory.length).length, pairs: data.facts.length, member, signed, two_way, bidders, leads: data.facts.length - member - signed - two_way - bidders };
}
