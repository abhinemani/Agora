// Writes what Agora holds about every government in the metro areas to seed/agencies/records/ (npm run build:agencies):
//
//   <metro>.json    a full record for each agency somebody has looked at, read or not (lib/agency-record.ts)
//   elsewhere.json  the same for those read outside the metro areas
//   kinds.json      what federal and state law alone say, for each state and kind of government
//   rules.json      those federal and state rules, once each, with their quotes
//   agencies.csv    one line for every government in every metro area, looked at or not
//
// Nothing is typed in here or decided here. Run it after changing the rules, the co-ops or the contracts.

import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { agencyRecord, sharedRule, type AgencyAt, type AgencyRecord } from "../lib/agency-record";
import { govSlug } from "../lib/buy-routes";
import { matchGovernment } from "../lib/directory";
import regions from "../seed/rules/regions.json";
import { foundFiles } from "../lib/found-rules";
import { heldPolicy, LOCAL_GAPS, LOCAL_POLICIES } from "../lib/local-rules";
import { membershipsOf, shownToBelong } from "../lib/memberships";
import { agenciesIn, metroOf, METROS } from "../lib/metros";
import { rulesReaching, type StackedRule } from "../lib/rulebook";
import type { EntityType } from "../lib/types";
import { csv, readTable } from "./research-tables";

const OUT = "seed/agencies/records";
// Papers are kept in two places: the ones the rules rest on, listed in their README, and the downloaded ones, listed in document-links.csv.
const papers = [...readFileSync("seed/rules/source/README.md", "utf8").matchAll(/^\| `([^`]+)` \|.*\| (https?:\S+) \|$/gm)].map((m): [string, string] => [m[2]!, `seed/rules/source/${m[1]!}`]);
const saved = new Map([...papers, ...readTable("research/document-links.csv").filter((r) => r.kept_at).map((r): [string, string] => [r.link!, r.kept_at!])]);
const shared = new Map<string, StackedRule>();

const kinds = new Map<string, { state_rules: string[]; federal_rules: string[] }>();
const kindOf = (a: Pick<AgencyAt, "state" | "entity">) => `${a.state} ${a.entity}`;
const layer = (rules: StackedRule[], l: string) => rules.filter((r) => r.layer === l).map((r) => r.key);
function kind(a: Pick<AgencyAt, "state" | "entity">) {
  const id = kindOf(a);
  if (!kinds.has(id)) {
    const { rules } = rulesReaching({ state: a.state, name: null, entity: a.entity, population: null });
    for (const r of rules) if (r.layer !== "local") shared.set(r.key, r);
    kinds.set(id, { state_rules: layer(rules, "state"), federal_rules: layer(rules, "federal") });
  }
  return kinds.get(id)!;
}
/** A list as its kind's, with only what differs written out. */
const against = (mine: string[], base: string[]) => ({ more: mine.filter((k) => !base.includes(k)), not: base.filter((k) => !mine.includes(k)) });

function write(r: AgencyRecord) {
  const at = { state: r.jurisdiction.state, entity: r.jurisdiction.kind };
  const base = kind(at);
  const { state_rules, federal_rules, ...rest } = r;
  return { ...rest, law: { as: kindOf(at), state: against(state_rules, base.state_rules), federal: against(federal_rules, base.federal_rules) } };
}
function record(a: AgencyAt) {
  const r = agencyRecord(a, saved, (x) => {
    const got = rulesReaching({ state: x.state, name: x.name, entity: x.entity, population: x.size || null });
    for (const y of got.rules) if (y.layer !== "local") shared.set(y.key, y);
    return got;
  });
  return write(r);
}

mkdirSync(OUT, { recursive: true });
for (const f of readdirSync(OUT)) if (/\.(json|csv)$/.test(f)) rmSync(join(OUT, f));
const save = (name: string, data: unknown) => writeFileSync(join(OUT, name), `${JSON.stringify(data, null, 1)}\n`);

/** The agencies somebody looked at that a metro's own list leaves out: water, transit, health and other districts. */
const guess = (name: string): EntityType =>
  /school|\bisd\b|independent school/i.test(name) && !/charter/i.test(name) ? "school_district" : /college|university/i.test(name) ? "higher_education" : /authority|district|transit|transport|port\b|airport|utilit|water|health|hospital|council of|commission|housing|library|board|planning|council/i.test(name) ? "special_district" : /\b(county|parish)\b/i.test(name) ? "county" : "municipality";
/** Agencies the directory doesn't list, or lists without a county, and the metro area each was researched in. */
const BY_HAND: Record<string, string[]> = {
  phoenix: ["Salt River Project", "Arizona Fire and Medical Authority"],
  houston: ["Houston Airport System", "Harris County Toll Road Authority"],
  atlanta: ["Grady Health System (Fulton-DeKalb Hospital Authority)"],
  miami: ["Palm Beach State College", "Miami-Dade Transit (Department of Transportation and Public Works)", "Miami International Airport (Miami-Dade Aviation Department)", "Fort Lauderdale-Hollywood International Airport", "Solid Waste Authority of Palm Beach County", "Treasure Coast Regional Planning Council"],
  "los-angeles": ["Long Beach Transit"],
  "washington-dc": ["Washington Metropolitan Area Transit Authority"],
  "st-louis": ["Saint Louis Public Schools"],
  richmond: ["Richmond Public Schools"],
};
const looked = new Map<string, AgencyAt[]>();
const placed = new Set<string>();
/** One key for a government however it is named: by its rules on file, or else by its name. "One (Other)" goes by either. */
const key = (state: string, name: string) => `${state} ${(heldPolicy({ name, state })?.agency ?? name).toLowerCase()}`;
const names = (name: string) => [name, ...(name.match(/^(.*?)\s*\((.*)\)\s*$/)?.slice(1) ?? [])];
const isPlaced = (state: string, name: string) => names(name).some((n) => placed.has(key(state, n)));
const put = (metro: string | null, a: AgencyAt) => looked.set(metro ?? "", [...(looked.get(metro ?? "") ?? []), { ...a, metro }]);

const rows: Record<string, string>[] = [];
const count = { read: 0, checking: 0, not_found: 0, not_looked: 0 };
const foundNames = new Set(foundFiles().map((f) => key(f.state, f.agency)));
const gapNames = new Set(LOCAL_GAPS.map((g) => key(g.state, g.agency)));
for (const m of METROS)
  for (const a of agenciesIn(m)) {
    const at: AgencyAt = { id: a.id, name: a.name, state: a.state, entity: a.entity, size: a.size, metro: m.name };
    kind(at);
    const full = a.read || foundNames.has(key(a.state, a.name)) || gapNames.has(key(a.state, a.name));
    if (full && !isPlaced(a.state, a.name)) put(m.name, at);
    placed.add(key(a.state, a.name));
    if (!full) line(at, "not_looked", 0);
  }
for (const x of [...LOCAL_POLICIES.map((p) => ({ state: p.state, name: p.agency, entity: p.entity, metro: METROS.find((m) => m.policy === p.metro)?.name ?? null })), ...LOCAL_GAPS.map((g) => ({ state: g.state, name: g.agency, entity: guess(g.agency), metro: METRO_OF(g.agency, g.state) })), ...foundFiles().map((f) => ({ state: f.state, name: f.agency, entity: f.entity, metro: METRO_OF(f.agency, f.state) }))]) {
  if (isPlaced(x.state, x.name)) continue;
  for (const n of names(x.name)) placed.add(key(x.state, n));
  const g = matchGovernment(x.name, x.state);
  if (g && key(x.state, g.name) !== key(x.state, x.name) && placed.has(key(x.state, g.name))) continue;
  put(x.metro, { id: g?.id ?? `${x.state.toLowerCase()}.${govSlug(x.name)}`, name: x.name, state: x.state, entity: g?.entity_type ?? x.entity, size: g?.population ?? g?.enrollment ?? 0 });
}
function METRO_OF(name: string, state: string) {
  const by = Object.entries(BY_HAND).find(([, list]) => list.includes(name));
  if (by) return METROS.find((m) => m.id === by[0])!.name;
  const g = matchGovernment(name, state);
  const held = metroOf(state, g?.name ?? name);
  if (held) return held.name;
  const said = new Set(names(name).flatMap((n) => [n, g?.name ?? n]).map((n) => n.toLowerCase()));
  const body = Object.entries(regions.regions as Record<string, { bodies: { name: string }[] }>).find(([, m]) => m.bodies.some((b) => names(b.name).some((n) => said.has(n.toLowerCase()))));
  if (body) return METROS.find((m) => m.id === body[0])?.name ?? null;
  const county = g?.county;
  return METROS.find((m) => (m.state === state ? m.counties : (m.more ?? []).filter((a) => a.state === state).flatMap((a) => a.counties)).some((c) => c === county))?.name ?? null;
}

function line(a: AgencyAt, status: keyof typeof count, rules: number) {
  count[status]++;
  rows.push({
    metro: a.metro ?? "", state: a.state, agency: a.name, kind: a.entity, people: a.size ? String(a.size) : "", local_rules: status, rules_on_file: String(rules),
    law: kindOf(a), coops: membershipsOf({ name: a.name, state: a.state, entity: a.entity }).filter(shownToBelong).map((c) => c.coop.name).join("; "), id: a.id,
  });
}
let limits = 0;
for (const [metro, list] of looked) {
  const m = METROS.find((x) => x.name === metro);
  const records = list.map((a) => ({ a, r: record(a) }));
  for (const { a, r } of records) line(a, r.local.status, r.local_rules.length);
  limits += records.filter(({ r }) => r.local_rules.some((x) => x.from !== null && x.topic === "amount")).length;
  save(m ? `${m.id}.json` : "elsewhere.json", { metro: metro || null, agencies: records.map(({ r }) => r) });
}
const by = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
save("kinds.json", Object.fromEntries([...kinds].sort(([a], [b]) => by(a, b))));
save("rules.json", Object.fromEntries([...shared].sort(([a], [b]) => by(a, b)).map(([k, r]) => [k, sharedRule(r)])));
rows.sort((a, b) => by(a.metro || "~", b.metro || "~") || by(a.state, b.state) || by(a.agency, b.agency));
writeFileSync(join(OUT, "agencies.csv"), csv(["metro", "state", "agency", "kind", "people", "local_rules", "rules_on_file", "law", "coops", "id"], rows));
console.log(`${rows.length} governments: ${count.read} with local rules read, ${count.checking} with passages to check, ${count.not_found} looked for and not found, ${count.not_looked} not looked for. ${limits} have an amount of their own. ${shared.size} state and federal rules.`);
