// Loads the 50-state co-op research (who is on which co-op's list) into seed/coops/all-states.json.gz, which
// lib/memberships.ts reads beside the rows checked by hand.
//
//   npm run load:states -- "<folder with the CSV files>" [--dry] [--report <file>]
//
// It only adds: a pair already in the file stays as it is, and where the new row differs the report says so. Each kind of
// list proves its own thing and no more. A published member list is a listing, a list of signed agreements is an agreement,
// and a name on a bid (road salt, school food) is a lead on a purchase, never a membership. A list from before 2023, or one
// the research marked "lead only", is a lead. Nothing here says whether an agency may use a contract: state law does that.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gunzipSync, gzipSync } from "node:zlib";
import { entityKey } from "../lib/coops";
import { directoryRows } from "../lib/directory";
import { MEMBERSHIP_DATA, type StateLists } from "../lib/memberships";
import { STATES } from "../lib/vehicles";
import type { DirectoryGovernment, EntityType } from "../lib/types";
import { readTable, type Row } from "./csv";

const args = process.argv.slice(2);
const dir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--report");
if (!dir) throw new Error('Usage: npm run load:states -- "<folder>" [--dry] [--report <file>]');
const reportTo = args.includes("--report") ? args[args.indexOf("--report") + 1] : null;
const FILE = join(process.cwd(), "seed/coops/all-states.json.gz");
const store: StateLists = existsSync(FILE) ? JSON.parse(gunzipSync(readFileSync(FILE)).toString("utf8")) : { read: "2026-12-26", programs: [], agencies: [], facts: [] };
const report = { by_kind: {} as Record<string, number>, already: 0, differ: [] as string[], unmatched: {} as Record<string, number>, ambiguous: [] as string[], no_record: [] as string[], against_hand: [] as string[] };
const tally = (o: Record<string, number>, k: string) => (o[k] = (o[k] ?? 0) + 1);

// ---- Which record in the directory each name means ----

const TYPES: Record<string, EntityType[]> = {
  "city or town": ["municipality"], county: ["county"], "school district": ["school_district"], "special district or other": ["special_district"],
  "college or university": ["higher_education"], "state agency": ["state_agency"], tribe: ["tribal"], unknown: ["school_district", "special_district", "higher_education", "municipality", "county", "state_agency", "tribal"],
};
const kind = (n: string) => (/^(city|town|village|borough|township|county|parish) of /i.exec(n) ?? /\b(city|town|village|borough|township|county|parish)$/i.exec(n.replace(/\s*[(,].*$/, "")))?.[1].toLowerCase() ?? "";
const plainCounty = (s: string) => s.toLowerCase().replace(/\b(county|co|parish)\b\.?/g, "").replace(/[^a-z]/g, "");
/** The county, where the directory knows it. Some records say "Out of State" by mistake. */
const where = (g: DirectoryGovernment) => (g.county && g.county !== "Out of State" ? plainCounty(g.county) : "");
const index = new Map<string, Map<string, DirectoryGovernment[]>>();
function inState(state: string) {
  if (!index.has(state)) {
    const m = new Map<string, DirectoryGovernment[]>();
    for (const g of directoryRows(state)) for (const k of new Set([g.name, ...g.aliases].flatMap((n) => [entityKey(n), ...(g.entity_type === "municipality" ? [`~${placeKey(n)}`] : g.entity_type === "special_district" ? [`~${specialKey(n)}`] : [])]))) if (k.length > 1) m.set(k, [...(m.get(k) ?? []), g]);
    index.set(state, m);
  }
  return index.get(state)!;
}
/** Names as lists shorten them, written out the way the directory has them. */
const long = (n: string) =>
  n.replace(/\bDist\b\.?/gi, "District").replace(/\bAuth\b\.?/gi, "Authority").replace(/\bTwp\b\.?/gi, "Township").replace(/\bBoro\b\.?/gi, "Borough").replace(/\bDept\b\.?/gi, "Department").replace(/\bComm\.? College/gi, "Community College").replace(/\bCo\.(?=\s)/g, "County").replace(/\s*#\s*/g, " No. ").replace(/\bNo\. No\. /g, "No. ").trim();
/** A school district's name without the words each state uses for "district", so "Allamuchy Township BOE" finds "Allamuchy
 * Township School District". It only counts where one district in the state has it. A number goes last: it tells districts apart. */
const schoolKey = (n: string) => {
  const words = entityKey(n.replace(/[()]/g, " ")).replace(/\b(board of education|bd of ed(ucation)?|boe|b o e|public schools?|school corporation|school corp|school district|school system|schools?|school board|independent|consolidated|community|joint|unified|usd|isd|csd|cisd|cusd|district|sd|no)\b/g, " ").replace(/\b0+(?=\d)/g, "").split(/[^a-z0-9]+/).filter(Boolean);
  return [...words.filter((w) => !/^\d/.test(w)), ...words.filter((w) => /^\d/.test(w))].join(" ");
};
/** The same without the district's number and the words a list often leaves out: "Maryville R-II", "Triad Local", "Manistee Area". */
const unnumbered = (k: string) => k.replace(/( \d+[a-z]*)+$/, "").replace(/ (re|r|c)( ?[ivx]+)?$/, "").replace(/ (local|area|exempted village)$/, "");
const specialKey = (n: string) =>
  entityKey(n).replace(/\bmua\b/g, "municipal utilities authority").replace(/\brfpd\b/g, "rural fpd").replace(/\bpud\b/g, "public utility district").replace(/\bswcd\b/g, "soil and water conservation district").replace(/\brural fire district\b/g, "rural fpd").replace(/\b(no|number)\b/g, " ").replace(/\b0+(?=\d)/g, "").replace(/[^a-z0-9]+/g, " ").trim();
/** "Paulsboro Borough" and "Borough of Paulsboro". The kind of place is compared on its own. */
const placeKey = (n: string) => entityKey(n).replace(/ (city|town|village|borough|township)$/, "");
const schools = new Map<string, Map<string, DirectoryGovernment[]>>();
function schoolsIn(state: string) {
  if (!schools.has(state)) {
    const m = new Map<string, DirectoryGovernment[]>();
    for (const g of directoryRows(state)) if (g.entity_type === "school_district") for (const k of new Set([g.name, ...g.aliases].map(schoolKey).flatMap((k) => [k, `~${unnumbered(k)}`]))) if (k.length > 1) m.set(k, [...(m.get(k) ?? []), g]);
    schools.set(state, m);
  }
  return schools.get(state)!;
}
/** The one government a name means, or none. Two that could both be meant is none. */
function match(name: string, state: string, type: string): DirectoryGovernment[] | "ambiguous" | null {
  const types = TYPES[type];
  if (!types) return null;
  // "Denver Borough, Lancaster County" and "Union Township (Butler County)" say which one they mean.
  const county = name.match(/\(([A-Za-z. ]+?)\s+(?:County|Co\.?|Parish)\)/)?.[1] ?? name.match(/,\s*([A-Za-z. ]+?)\s+(?:County|Co\.?)$/)?.[1] ?? null;
  const bare = long(name.replace(/\s*\([^)]*\)?\s*/g, " ").replace(/,\s*[A-Za-z. ]+?\s+(?:County|Co\.?)$/, "").trim());
  const school = type === "school district";
  const place = type === "city or town";
  const look = (keys: string[]) => [...new Map(keys.flatMap((k) => (school ? schoolsIn(state) : inState(state)).get(k) ?? []).map((g) => [g.id, g])).values()];
  const full = school ? [schoolKey(name), schoolKey(bare)] : [entityKey(bare), entityKey(name)];
  // First the name as it stands. Then, only where that finds nothing, without the number or the kind of place.
  const fits = (g: DirectoryGovernment) => types.includes(g.entity_type) && (school || !kind(bare) || !kind(g.name) || kind(bare) === kind(g.name)) && (!county || !where(g) || where(g) === plainCounty(county));
  let c = look(full).filter(fits);
  if (!c.length && school) {
    const number = (k: string) => k.match(/( \d+[a-z]*)+$/)?.[0] ?? "";
    c = look(full.map((k) => `~${unnumbered(k)}`)).filter(fits).filter((g) => !number(full[1]) || [g.name, ...g.aliases].every((n) => !number(schoolKey(n))));
  }
  if (!c.length && type === "special district or other") c = look([`~${specialKey(bare)}`]).filter(fits);
  // A township has to say it is one: a borough and a township often share a name.
  if (!c.length && place) c = look([`~${placeKey(bare)}`]).filter(fits).filter((g) => kind(bare) === kind(g.name) || (kind(bare) !== "township" && kind(g.name) !== "township"));
  if (county && c.some((g) => where(g) === plainCounty(county))) c = c.filter((g) => where(g) === plainCounty(county));
  if (c.length < 2) return c.length ? c : null;
  // The directory lists some governments twice. Two records of one name and kind in one county are the same place, but two
  // school districts can share both.
  const same = new Set(c.map((g) => `${g.entity_type}|${where(g)}|${kind(g.name)}|${entityKey(g.name)}`));
  return !school && same.size === 1 && where(c[0]) ? c : "ambiguous";
}

const code = (r: Row) => STATES.find(([, n]) => n === r.state)?.[0] ?? (r.agency_id.startsWith("xx-") ? "" : r.agency_id.slice(0, 2).toUpperCase());
/** "Bordentown" in a state with a City and a Township of Bordentown. The city is the likely one, and it is still a guess. */
const eitherKind = (name: string, state: string) => !kind(name) && new Set((inState(state).get(`~${placeKey(name)}`) ?? []).filter((g) => g.entity_type === "municipality").map((g) => (kind(g.name) === "township" ? "township" : "town"))).size > 1;
const links: string[] = [];
const doubt = new Map(readTable(dir, "Agencies to check by hand.csv").map((r) => [r.agency_id, r.why]));
const known = new Map(store.agencies.map((a) => [a.id, a]));
for (const r of readTable(dir, "Agencies - all states.csv")) {
  if (known.has(r.agency_id)) continue;
  const why = doubt.get(r.agency_id) ?? null;
  const state = code(r);
  const byHand = MEMBERSHIP_DATA.agencies.find((a) => a.id === r.agency_id);
  // A name the research couldn't tie to one place isn't tied to one here.
  const shared = why !== null && !/^type not shown/.test(why);
  const found = byHand ? null : shared || !state ? "ambiguous" : match(r.agency, state, r.agency_type);
  if (found === "ambiguous") report.ambiguous.push(`${r.agency_id}: ${r.agency}${why ? ` (${why})` : ""}`);
  else if (!byHand && !found) (tally(report.unmatched, r.agency_type), report.no_record.push(`${r.agency_id}: ${r.agency}`));
  const a = { id: r.agency_id, name: r.agency, state, type: r.agency_type, directory: byHand?.directory ?? (Array.isArray(found) ? found.map((g) => g.id) : []), ...(shared ? { doubt: why } : r.agency_type === "city or town" && !byHand && Array.isArray(found) && eitherKind(r.agency, state) ? { doubt: "the list doesn't say whether it means the city or the township of this name" } : {}) };
  store.agencies.push(a);
  if (Array.isArray(found)) links.push(`${r.agency} -> ${found.map((g) => `${g.name} [${g.county ?? ""}]`).join(" + ")} (${state})`);
  known.set(a.id, a);
}

// ---- Co-ops ----

/** Groups Agora already has under another id, and second lists of one group. */
const SAME: Record<string, string> = {
  "az-state": "route_az_state", "us-txdir-icc": "route_dir", "fl-sefl-coop": "coop_sefl", "fl-miamidade-uap": "coop_uap", "mn-cpv": "coop_cpv",
  "ca-supercoop-2017": "coop_ca_supercoop", "al-paca-web": "coop_al_paca", "in-road-salt-2019": "coop_in_road_salt",
};
const coopId = (g: string) => SAME[g] ?? `coop_${g.replace(/-/g, "_")}`;
const NOTE: Record<string, string> = {
  buyers: "Agora has a list of who took part in one bid here, not a list of members.",
  "two-way": "This is an agreement with one government, and not a shared group.",
  service: "The list names who belongs to the service agency. It doesn't show that each one may use its contracts.",
};
const groups = new Map(readTable(dir, "Co-ops.csv").map((r) => [r.coop_id, r]));
const rows = readTable(dir, "Co-op memberships - all states.csv");
const said = (s: string) => s.replace(/\S+@\S+/g, "").replace(/\s+/g, " ").trim();
for (const g of new Set(rows.map((r) => r.group_id))) {
  const c = groups.get(g)!;
  const id = coopId(g);
  if (store.programs.some((p) => p.id === id)) continue;
  store.programs.push({ id, name: c.coop, url: c.main_link.startsWith("https://") ? c.main_link : null, run_by: c.run_by, states: c.states_served, who: said(c.who_may_join) || null, signs: said(c.what_member_signs) || null, note: NOTE[c.list_kind] ?? null });
}

// ---- Who is on which list ----

type Kind = StateLists["facts"][number]["kind"];
const KINDS: [RegExp, Kind][] = [
  [/^yes, on the published member list/, "member"], [/^yes, on the published list of signed agreements/, "signed"], [/^yes, on a published list of two-way/, "two_way"],
  [/named as a buyer or participant/, "buyer"], [/^yes, listed as a member of the service agency/, "service"], [/^on a list of contacts/, "contact"], [/belongs to a group whose members may use/, "may_use"],
  [/^listed as a user of the state ordering system/, "system"], [/^lead or partner agency/, "runs_bids"], [/^named in the shared-use clause/, "clause"], [/^assigned to the region by law/, "region"],
];
const FIRM = new Set<Kind>(["member", "signed", "two_way"]);
const had = new Map(store.facts.map((f) => [`${f.agency}|${f.coop}|${f.kind}|${f.url}`, f]));
for (const r of rows) {
  const k = KINDS.find(([re]) => re.test(r.listed))?.[1];
  if (!k) throw new Error(`Unknown kind of list: ${r.listed}`);
  if (!known.has(r.agency_id)) throw new Error(`${r.agency_id} isn't in the agencies table`);
  if (!/^https:\/\//.test(r.listed_link)) throw new Error(`No link for ${r.agency_id} on ${r.group_id}`);
  // "undated (read from a stored copy of 2026-10-12)" says when it was read, not how old the list is.
  const dated = /^undated/i.test(r.listed_date) ? null : (r.listed_date.match(/\b(20\d\d-\d\d(?:-\d\d)?|20\d\d)\b/)?.[1] ?? null);
  const old = dated !== null && Number(dated.slice(0, 4)) < 2023;
  const status = FIRM.has(k) && r.status !== "lead only" && !old && !known.get(r.agency_id)!.doubt ? "yes" : "lead";
  const printed = r.note.match(/Printed as "([^"]+)"/)?.[1] ?? null;
  const f = { agency: r.agency_id, coop: coopId(r.group_id), kind: k, status: status as "yes" | "lead", url: r.listed_link, as_of: dated, ...(old ? { old: true as const } : {}), ...(printed && printed !== known.get(r.agency_id)!.name ? { printed } : {}) };
  const key = `${f.agency}|${f.coop}|${f.kind}|${f.url}`;
  const before = had.get(key);
  if (before) {
    report.already++;
    if (before.status !== f.status || before.as_of !== f.as_of) report.differ.push(`${key}: ${before.status} ${before.as_of} on file, ${f.status} ${f.as_of} in the new row`);
    continue;
  }
  store.facts.push(f);
  had.set(key, f);
  tally(report.by_kind, `${k}: ${status}`);
  const fact = k === "signed" || k === "two_way" ? "agreed" : k === "buyer" ? "bought" : "listed";
  const hand = MEMBERSHIP_DATA.facts.filter((x) => x.agency === f.agency && x.coop === f.coop && x.fact === fact);
  if (hand.length) report.against_hand.push(`${f.agency} / ${f.coop} / ${fact}: ${hand.map((x) => x.status).join(", ")} by hand, ${status} in the new row. The hand-checked row is used.`);
}

const linked = store.agencies.filter((a) => a.directory.length).length;
console.log(`${store.programs.length} co-ops, ${store.agencies.length} agencies (${linked} tied to a directory record), ${store.facts.length} listings`);
console.log(report.by_kind, `already on file ${report.already}, ambiguous ${report.ambiguous.length}, no record`, report.unmatched, `also checked by hand ${report.against_hand.length}`);
if (reportTo) writeFileSync(reportTo, JSON.stringify({ ...report, links }, null, 1));
// A fixed time in the header, so the same data makes the same file.
if (!args.includes("--dry")) writeFileSync(FILE, gzipSync(JSON.stringify(store), { level: 9 }));
