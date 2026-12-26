// Everything Agora has compiled, counted for /data. Every number is worked out from the files themselves when the site is
// built, so a metro, a law or a contract list that lands is on the page with the next deploy and nothing here is typed by
// hand. It counts and never decides: which rules reach an agency comes from rulesReaching(). Server only.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { heldDocuments } from "@/scripts/document-index-build";
import { readTable } from "@/scripts/research-tables";
import { govSlug } from "./buy-routes";
import { catalogIndex } from "./catalog";
import { SEED_COOPS } from "./coops";
import { directoryRows, directorySize, getGovernment, matchGovernment } from "./directory";
import { foundFiles, foundFor, type FoundFile } from "./found-rules";
import { heldPolicy, LOCAL_GAPS, LOCAL_POLICIES, type LocalPolicy } from "./local-rules";
import { MEMBER_LISTS, MEMBERSHIP_DATA, membershipsOf, shownToBelong, stateListCounts, type StateListCounts } from "./memberships";
import { agenciesIn, areasOf, inStates, METROS, readIn, type Metro } from "./metros";
import { lineUp } from "./region";
import { askerOf } from "./rule-lanes";
import { rulebook, rulesReaching, SAME, type Rule } from "./rulebook";
import { allStateRules } from "./state-rules";
import type { EntityType } from "./types";

/** How far along one agency's own rules are, furthest first. */
export type Stage = "checked" | "once" | "waiting" | "nothing" | "received";
export interface AgencyMark {
  name: string;
  kind: string;
  stage: Stage;
  /** Rules that reach it, by who wrote them. The agency's own count is only what an answer can use. */
  federal: number;
  state: number;
  local: number;
  /** Passages quoted from its documents that nobody has checked yet. */
  waiting: number;
  documents: number;
  /** Co-ops that a list or an agreement shows it belongs to. */
  coops: number;
  /** What /what-can-i-buy/rules answers for, or null where it can't yet. */
  key: string | null;
}
export interface MetroMark {
  id: string;
  name: string;
  states: string[];
  /** Cities, counties and school districts in the area. Null where the area isn't loaded. */
  total: number | null;
  loaded: boolean;
  agencies: AgencyMark[];
}
export interface StateMark {
  code: string;
  name: string;
  rules: number;
  agencies: number;
  documents: number;
  governments: number;
  listed: number;
  metros: string[];
}
export interface BidStep {
  label: string;
  agencies: { name: string; from: number; above: boolean }[];
}
export interface Compiled {
  rules: { total: number; federal: number; state: number; local: number; checked: number; once: number; excerpt: number; waiting: number };
  agencies: { read: number; checked: number; waiting: number; nothing: number; received: number };
  metros: MetroMark[];
  /** Agencies with rules on file outside every metro area here. */
  elsewhere: AgencyMark[];
  states: StateMark[];
  bids: { steps: BidStep[]; unnamed: number };
  documents: { used: number; held: number; saved: number; open: number; person: number };
  programs: { name: string; contracts: number; governments: number }[];
  contracts: { total: number; suppliers: number; programs: number };
  governments: { total: number; listed: number };
  /** The 50-state co-op research, by kind of proof. It overlaps the lists above, so it is never added to them. */
  stateLists: StateListCounts;
}

const KIND: Partial<Record<EntityType, string>> = { municipality: "City or town", county: "County", school_district: "School district", higher_education: "College", state_agency: "State agency" };
const plain = (s: string) => s.toLowerCase().replace(/[–—]/g, "-").replace(/[^a-z0-9]+/g, " ").trim();
const names = () => new Map([...allStateRules().map((s) => [s.code, s.state] as const), ["DC", "District of Columbia"], ["PR", "Puerto Rico"]]);

/** Rules somebody can rely on: a past purchase and a research note aren't, and a rule read twice counts once. */
const counts = (r: Pick<Rule, "fit" | "how">) => r.fit !== "example" && r.how !== "research";

function mark(m: { state: string }, name: string, entity: EntityType, held: LocalPolicy | null, found: FoundFile | null): AgencyMark {
  const reach = rulesReaching({ state: m.state, name, entity, population: null }).rules.filter(counts);
  const layer = (l: Rule["layer"]) => reach.filter((r) => r.layer === l).length;
  const own = reach.filter((r) => r.layer === "local");
  const waiting = found?.rules.filter((r) => !r.review).length ?? 0;
  const key = held ? `${m.state.toLowerCase()}.${govSlug(held.agency)}` : null;
  const links = new Set([...(held?.rules.map((r) => r.source.url) ?? []), ...own.map((r) => r.source.url), ...(found?.docs.map((d) => d.url ?? d.id) ?? [])].filter(Boolean));
  return {
    name, kind: KIND[entity] ?? "District or authority",
    stage: own.length ? (own.every((r) => r.how === "official") ? "checked" : "once") : waiting ? "waiting" : "nothing",
    federal: layer("federal"), state: layer("state"), local: own.length, waiting, documents: links.size,
    coops: membershipsOf({ name, state: m.state, entity }).filter(shownToBelong).length,
    key: key && askerOf(key) ? key : null,
  };
}

interface Received {
  name: string;
  states: string[];
  agencies: { name: string; type: string; quotes: number; documents: number }[];
}
/** Metro research that is stored in research/received/, whether or not it is loaded yet. The fullest copy of each area. */
function receivedMetros(): Received[] {
  const top = join(process.cwd(), "research/received");
  if (!existsSync(top)) return [];
  const byName = new Map(allStateRules().map((s) => [s.state, s.code]));
  byName.set("District of Columbia", "DC");
  const out = new Map<string, Received>();
  for (const f of readdirSync(top, { recursive: true, encoding: "utf8" }).filter((x) => /Buying Rules by Agency\.json$/.test(x)).sort()) {
    const j = JSON.parse(readFileSync(join(top, f), "utf8")) as { metro?: string; federal_and_state?: { layer?: string }[]; agencies?: { agency: string; type?: string; exact_quotes?: unknown[] }[]; documents?: { agency?: string }[] };
    if (!j.metro || !j.agencies) continue;
    const states = [...new Set((j.federal_and_state ?? []).flatMap((x) => byName.get(x.layer ?? "") ?? (/\bDistrict of Columbia\b|^DC\b/.test(x.layer ?? "") ? "DC" : [])))];
    const had = out.get(plain(j.metro));
    if (had && had.agencies.length >= j.agencies.length) continue;
    out.set(plain(j.metro), {
      name: j.metro, states,
      agencies: j.agencies.map((a) => ({ name: a.agency, type: a.type ?? "", quotes: a.exact_quotes?.length ?? 0, documents: j.documents?.filter((d) => d.agency === a.agency).length ?? 0 })),
    });
  }
  return [...out.values()];
}

const ORDER: Stage[] = ["checked", "once", "waiting", "nothing", "received"];
const sorted = (xs: AgencyMark[]) => xs.sort((a, b) => ORDER.indexOf(a.stage) - ORDER.indexOf(b.stage) || b.local + b.waiting - (a.local + a.waiting) || a.name.localeCompare(b.name));

/** An agency somebody looked into whose own rules aren't in use: its passages wait for a person, or nothing could be read. */
interface Looked {
  id: string | null;
  agency: string;
  state: string;
  entity: EntityType;
  found: FoundFile | null;
}
function lookedFor(): Looked[] {
  const files = foundFiles().map((f): Looked => ({ id: f.id, agency: f.agency, state: f.state, entity: f.entity, found: f }));
  const had = new Set(files.map((f) => `${f.state}|${plain(f.agency)}`));
  const ids = new Set(files.map((f) => f.id));
  const gaps = LOCAL_GAPS.flatMap((g): Looked[] => {
    const gov = matchGovernment(g.agency, g.state);
    if (had.has(`${g.state}|${plain(g.agency)}`) || (gov && ids.has(gov.id))) return [];
    had.add(`${g.state}|${plain(g.agency)}`);
    return [{ id: gov?.id ?? null, agency: g.agency, state: g.state, entity: gov?.entity_type ?? "special_district", found: null }];
  });
  return [...files, ...gaps].filter((f) => !heldPolicy({ name: f.agency, state: f.state }));
}

/** Whether a metro research file is for this area. The two can write its name differently. */
const isMetro = (m: Metro, r: Received) => [m.name, m.policy ?? ""].some((x) => plain(x) === plain(r.name));

function metroMarks(received: Received[]): { metros: MetroMark[]; elsewhere: AgencyMark[] } {
  const placed = new Set<Looked>();
  const looked = lookedFor();
  const inMetro = METROS.map((m) => {
    const all = agenciesIn(m);
    const ids = new Set(all.flatMap((a) => [a.id, `${a.state}|${a.name}`]));
    const theirs = new Set(received.find((r) => isMetro(m, r))?.agencies.map((a) => plain(a.name)));
    // A transit, water or college district isn't among the area's cities, counties and schools, so its county places it.
    const here = (f: Looked) => {
      const area = areasOf(m).find((a) => a.state === f.state);
      if (!area) return false;
      if ((f.id && ids.has(f.id)) || ids.has(`${f.state}|${f.agency}`) || theirs.has(plain(f.agency))) return true;
      const county = f.id ? getGovernment(f.id)?.county : null;
      return Boolean(county && area.counties.some((c) => plain(c) === plain(county)));
    };
    const held = readIn(m);
    const files = looked.filter((f) => !placed.has(f) && here(f));
    files.forEach((f) => placed.add(f));
    const agencies = [...held.map((p) => mark(p, p.agency, p.entity, p, foundFor(p.state, p.agency))), ...files.map((f) => mark(f, f.agency, f.entity, null, f.found))];
    return { id: m.id, name: m.name, states: inStates(m), total: all.length, loaded: true, agencies };
  });
  // What is left goes to the only area in its state, where there is one.
  for (const f of looked) {
    if (placed.has(f)) continue;
    const one = inMetro.filter((m) => m.states.includes(f.state));
    if (one.length !== 1) continue;
    placed.add(f);
    one[0].agencies.push(mark(f, f.agency, f.entity, null, f.found));
  }
  inMetro.forEach((m) => sorted(m.agencies));
  const waiting = received
    .filter((r) => !METROS.some((m) => isMetro(m, r)))
    .map((r): MetroMark => ({
      id: plain(r.name).replaceAll(" ", "-"), name: r.name, states: r.states, total: null, loaded: false,
      agencies: r.agencies.map((a) => ({ name: a.name, kind: a.type.charAt(0).toUpperCase() + a.type.slice(1), stage: "received", federal: 0, state: 0, local: 0, waiting: a.quotes, documents: a.documents, coops: 0, key: null })),
    }));
  const metros = [...inMetro, ...waiting];
  const rest = [
    ...LOCAL_POLICIES.filter((p) => !METROS.some((m) => m.policy === p.metro)).map((p) => mark(p, p.agency, p.entity, p, foundFor(p.state, p.agency))),
    ...looked.filter((f) => !placed.has(f)).map((f) => mark(f, f.agency, f.entity, null, f.found)),
  ];
  return { metros: metros.sort((a, b) => Number(b.loaded) - Number(a.loaded) || b.agencies.length - a.agencies.length || a.name.localeCompare(b.name)), elsewhere: sorted(rest) };
}

/** Where each agency's formal bids start, as lineUp() reads it, in steps wide enough to compare. */
const STEPS: [string, number][] = [["Under $25,000", 25_000], ["$25,000 to $49,999", 50_000], ["$50,000 to $99,999", 100_000], ["$100,000 to $149,999", 150_000], ["$150,000 to $249,999", 250_000], ["$250,000 or more", Infinity]];
function bidSteps(): Compiled["bids"] {
  const areas = [...METROS.map((m) => m.policy), ...(LOCAL_POLICIES.some((p) => p.metro === null) ? [null] : [])];
  // lineUp() goes by the area's policy name alone; the state only shapes a link this doesn't use.
  const rows = areas.flatMap((policy) => lineUp({ ...METROS[0], policy }));
  const said = rows.filter((r) => r.bid !== null).sort((a, b) => a.bid! - b.bid! || a.name.localeCompare(b.name));
  const steps = STEPS.map(([label, to], i) => ({ label, agencies: said.filter((r) => r.bid! < to && r.bid! >= (STEPS[i - 1]?.[1] ?? 0)).map((r) => ({ name: r.name, from: r.bid!, above: r.above.bid })) }));
  return { steps, unnamed: rows.length - said.length };
}

let kept: Compiled | null = null;
export function compiled(): Compiled {
  if (kept) return kept;
  const again = new Set(Object.values(SAME).flat());
  const rules = rulebook().filter((r) => counts(r) && !(r.key.startsWith("route:") && again.has(r.id)));
  const { metros, elsewhere } = metroMarks(receivedMetros());
  const marks = [...metros.flatMap((m) => m.agencies), ...elsewhere];
  const stage = (s: Stage) => marks.filter((a) => a.stage === s).length;

  const held = heldDocuments();
  const table = join(process.cwd(), "research/document-links.csv");
  const links = existsSync(table) ? readTable(table) : [];
  const saved = new Set(links.map((l) => l.kept_at).filter((p) => p.startsWith("research/documents/")));

  const listed = new Map<string, Set<string>>();
  const put = (coop: string, gov: string) => (listed.get(coop) ?? listed.set(coop, new Set()).get(coop)!).add(gov);
  for (const [coop, l] of Object.entries(MEMBER_LISTS)) for (const m of l.members) if (m.id) put(coop, m.id);
  const states = [...names()].map(([code, name]): StateMark => {
    const rows = directoryRows(code);
    for (const r of rows) for (const c of r.coops) if (c.listed) put(c.coop_id, r.id);
    return {
      code, name,
      rules: rules.filter((r) => r.reach.state === code).length,
      agencies: new Set(rules.filter((r) => r.layer === "local" && r.reach.state === code).map((r) => heldPolicy({ name: r.reach.gov!, state: code })?.agency ?? r.reach.gov)).size,
      documents: held.filter((d) => d.state === code).length,
      governments: rows.length,
      listed: rows.filter((r) => r.coops.some((c) => c.listed)).length,
      metros: metros.filter((m) => m.states.includes(code)).map((m) => m.name),
    };
  });

  const today = new Date().toISOString().slice(0, 10);
  const contracts = catalogIndex().contracts.filter((c) => !c.end || c.end >= today);
  const byProgram = new Map<string, { name: string; contracts: number }>();
  for (const c of contracts) {
    const p = byProgram.get(c.coop_id) ?? { name: c.coop, contracts: 0 };
    p.contracts++;
    byProgram.set(c.coop_id, p);
  }
  const nameOf = (id: string) => byProgram.get(id)?.name ?? MEMBERSHIP_DATA.programs.find((p) => p.id === id)?.name ?? SEED_COOPS.find((c) => c.id === id)?.name ?? null;
  const programs = [...new Set([...byProgram.keys(), ...listed.keys()])]
    .flatMap((id) => (nameOf(id) ? [{ name: nameOf(id)!, contracts: byProgram.get(id)?.contracts ?? 0, governments: listed.get(id)?.size ?? 0 }] : []))
    .sort((a, b) => b.contracts - a.contracts || b.governments - a.governments);

  const how = (h: Rule["how"]) => rules.filter((r) => r.how === h).length;
  const layer = (l: Rule["layer"]) => rules.filter((r) => r.layer === l).length;
  const official = how("official");
  return (kept = {
    rules: { total: rules.length, federal: layer("federal"), state: layer("state"), local: layer("local"), checked: official, once: how("once"), excerpt: rules.length - official - how("once"), waiting: foundFiles().reduce((n, f) => n + f.rules.filter((r) => !r.review).length, 0) },
    agencies: { read: stage("checked") + stage("once"), checked: stage("checked"), waiting: stage("waiting"), nothing: stage("nothing"), received: stage("received") },
    metros, elsewhere, states,
    bids: bidSteps(),
    documents: { used: held.filter((d) => d.read).length, held: held.length, saved: saved.size, open: links.filter((l) => l.saved !== "yes" && (l.sort === "file" || l.sort === "page")).length, person: links.filter((l) => l.saved !== "yes" && l.sort === "person").length },
    programs,
    contracts: { total: contracts.length, suppliers: new Set(contracts.map((c) => c.supplier)).size, programs: byProgram.size },
    governments: { total: directorySize(), listed: states.reduce((n, s) => n + s.listed, 0) },
    stateLists: stateListCounts(),
  });
}
