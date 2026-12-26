// Loads a research package's tables of co-op memberships and existing contracts into Agora's own stores
// (seed/coops/memberships.json and seed/agencies/contracts.json).
//
//   npm run load:lists -- "<folder with the CSV files>" [--dry] [--report <file>]
//
// It only adds. A row already on file is left as it is, and where the two disagree the report says so instead of
// choosing. Running it twice adds nothing the second time.
//
// What a row may prove is decided here, by its own words. An agency saying it belongs to a co-op, an agenda whose vote
// wasn't seen, and a list years old are leads and never a yes. "Not checked" is not loaded at all, and a row the research
// took from Agora itself proves nothing new.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { ContractList, HeldContract } from "../lib/agency-contracts";
import { findGovernment } from "../lib/directory";
import type { KnownAgency } from "../lib/memberships";
import type { EntityType } from "../lib/types";

type Row = Record<string, string>;
const args = process.argv.slice(2);
const dir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--report");
if (!dir) throw new Error('Usage: npm run load:lists -- "<folder>" [--dry] [--report <file>]');
const dry = args.includes("--dry");
const reportTo = args.includes("--report") ? args[args.indexOf("--report") + 1] : null;

function parseCsv(text: string): Row[] {
  const rows: string[][] = [[""]];
  let quoted = false;
  const s = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const row = rows[rows.length - 1];
    const ch = s[i];
    if (quoted && ch === '"' && s[i + 1] === '"') (row[row.length - 1] += '"'), i++;
    else if (ch === '"') quoted = !quoted;
    else if (!quoted && ch === ",") row.push("");
    else if (!quoted && ch === "\n") rows.push([""]);
    else if (quoted || ch !== "\r") row[row.length - 1] += ch;
  }
  const [head, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}
const table = (name: string) => parseCsv(readFileSync(join(dir, name), "utf8"));

const MEMBERSHIPS = join(process.cwd(), "seed/coops/memberships.json");
const CONTRACTS = join(process.cwd(), "seed/agencies/contracts.json");
const store = JSON.parse(readFileSync(MEMBERSHIPS, "utf8")) as { programs: { id: string }[]; agencies: KnownAgency[]; facts: FactRow[] };
const held = JSON.parse(readFileSync(CONTRACTS, "utf8")) as { contracts: HeldContract[]; lists: ContractList[] };
interface FactRow {
  agency: string;
  coop: string;
  fact: string;
  status: string;
  proof: string;
  url: string;
  as_of: string | null;
  how: string;
  check: string;
  note?: string;
}

const report = { agencies: [] as string[], no_directory_record: [] as string[], facts: {} as Record<string, number>, upgraded: [] as string[], disagree: [] as string[], no_link: [] as string[], usable: [] as string[], contracts: {} as Record<string, number>, contracts_on_file: 0, contracts_differ: [] as string[], individuals: 0, bad_dates: [] as string[], lists: [] as string[] };
const tally = (o: Record<string, number>, k: string) => (o[k] = (o[k] ?? 0) + 1);
const plain = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");
const iso = (s: string) => {
  const m = s.match(/^\d{4}(-\d\d){0,2}$/) ?? s.match(/\b(20\d\d-\d\d(-\d\d)?)\b/) ?? s.match(/\b20\d\d\b/);
  return m ? m[0] : null;
};

// ---- Agencies ----

const METRO: Record<string, string> = { "Dallas-Fort Worth": "dallas-fort-worth", Denver: "denver", Phoenix: "phoenix" };
const TYPE: Record<string, EntityType> = { "city or town": "municipality", county: "county", "school district": "school_district", "special district or other": "special_district" };
/** The name the directory uses, where the research shortens it or gives two. */
const DIRECTORY_NAME: Record<string, string[]> = {
  "co-other-drcog": ["Denver Regional Council of Governments"],
  "co-other-regional-transportation-district-rtd": ["Regional Transportation District"],
  "az-other-valley-metro-regional-public-transportation-authority-and-valley-metro-rail": ["Valley Metro", "Valley Metro Regional Public Transportation Authority"],
  "az-isd-mesa-unified-school-district": ["Mesa Unified School District 4", "Mesa Public Schools"],
  "az-isd-deer-valley-unified-school-district": ["Deer Valley Unified School District 97"],
  "az-isd-chandler-unified-school-district": ["Chandler Unified School District 80"],
};
const known = new Set(store.agencies.map((a) => a.id));
for (const r of table("Agencies.csv")) {
  // A purchasing group is a program, not a buyer.
  if (known.has(r.agency_id) || r.agency_type === "purchasing group") continue;
  const state = r.agency_id.slice(0, 2).toUpperCase();
  const names = [...(DIRECTORY_NAME[r.agency_id] ?? []), r.agency];
  const gov = names.map((name) => findGovernment({ name, state })).find((g) => g) ?? null;
  if (!gov) report.no_directory_record.push(`${r.agency_id}: ${r.agency}`);
  const type = /community college/i.test(r.agency) ? "higher_education" : TYPE[r.agency_type];
  const name = r.agency_id === "co-other-drcog" ? DIRECTORY_NAME[r.agency_id][0] : r.agency.replace(/\s*\([^)]*\)\s*$/, "");
  store.agencies.push({ id: r.agency_id, name, state, type, metro: METRO[r.metro], directory: gov ? [gov.id] : [] });
  known.add(r.agency_id);
  report.agencies.push(`${r.agency_id}: ${name}${gov ? ` (${gov.id}, ${gov.name})` : ""}`);
}

// ---- Co-op programs ----

const COOP: Record<string, string> = {
  "tarrant-co-op": "coop_tarrant", "r10-consortium": "coop_r10_consortium", "r10-food": "coop_r10_food", "791coop": "coop_791", "tasb-energy": "coop_tasb_energy",
  "az-state": "route_az_state", "co-state": "route_co_state", dir: "route_dir", smartbuy: "route_smartbuy", gsa: "route_gsa", txmas: "route_txmas", "public-promise": "coop_public_promise",
};
/** Names and scope of the programs this package adds. The rest of a new one stays empty until somebody reads its terms. */
const SHOWN_IN: Record<string, { states: string[] }> = { route_az_state: { states: ["AZ"] }, coop_mohave: { states: ["AZ"] }, coop_save: { states: ["AZ"] }, route_co_state: { states: ["CO"] }, coop_mapo: { states: ["CO"] } };
const programs = new Set(store.programs.map((p) => p.id));
const members = table("Co-op memberships.csv");
const coopOf = (r: Row) => {
  const id = COOP[r.group_id] ?? `coop_${r.group_id.replace(/-/g, "_")}`;
  // BuyBoard runs a program of its own outside Texas.
  return id === "coop_buyboard" && !r.agency_id.startsWith("tx-") ? "coop_buyboard_national" : id;
};
for (const r of members) {
  const id = coopOf(r);
  if (programs.has(id)) continue;
  programs.add(id);
  store.programs.push({ id, name: r.group, url: null, scope: SHOWN_IN[id] ?? { known_only: true }, list: null, no_list: "Agora holds only the lines for the agencies the research looked up, not the whole list.", eligible: [], note: null } as { id: string });
}

// ---- Memberships ----

type Read = { status: "yes" | "lead" | "not_found"; how: string } | null;
const OLD = /Only an old list|Old list\./;
/** What the words of one cell prove. Null means it says nothing Agora should keep. */
const READ: Record<"listed" | "agreed" | "bought", (said: string, r: Row) => Read> = {
  listed: (said, r) => {
    if (!said || /^not checked|^not found$|recorded in Agora/.test(said)) return null;
    if (/^not found/.test(said)) return { status: "not_found", how: "the co-op's own list" };
    if (/search result/.test(said)) return { status: "lead", how: "a search result" };
    const year = Number(iso(r.listed_date)?.slice(0, 4) ?? said.match(/20\d\d/)?.[0] ?? 2026);
    if (OLD.test(r.note) || year < 2023 || /agency table of MAPO|updated 12\/10\/2015/.test(said)) return { status: "lead", how: "an old list" };
    return { status: "yes", how: "the co-op's own list" };
  },
  agreed: (said) => {
    if (!said || said === "not found") return null;
    if (/^yes, (the city|the county) says/.test(said) || /cites board Resolution/.test(said) === false && !/^yes,|^Signed interlocal/.test(said)) return { status: "lead", how: /agenda|Council item|Resolution/.test(said) ? "an agenda or staff memo" : "the agency's own page" };
    return { status: "yes", how: /list of agreements|table of agreements/.test(said) ? "the agency's own list" : "an approval on record" };
  },
  bought: (said, r) => {
    if (!said || said === "not found" || /^not found|^lead only: recorded in Agora/.test(said)) return null;
    if (/^approved:|council approved|^court (order|minutes)/i.test(said) || /Vote seen: approved/.test(r.note)) return { status: "yes", how: "an approval on record" };
    if (/contract list|awarded-bid list|city's 2023 list|agency's list name|^City contracts? \d/.test(said) || /contract list, page/.test(r.note)) return { status: "yes", how: "the agency's own list" };
    return { status: "lead", how: "an agenda or staff memo" };
  },
};
const RANK: Record<string, number> = { yes: 3, no: 3, lead: 2, not_found: 1 };
for (const r of members) {
  const coop = coopOf(r);
  const add = (fact: string, read: NonNullable<Read>, said: string, url: string, date: string) => {
    if (!known.has(r.agency_id)) return void report.disagree.push(`${r.agency_id} isn't a known agency`);
    const line = `${r.agency_id} / ${coop} / ${fact}`;
    if (!/^https:\/\//.test(url)) return void report.no_link.push(`${line}: ${said}`);
    const had = store.facts.filter((f) => f.agency === r.agency_id && f.coop === coop && f.fact === fact);
    if (had.some((f) => f.url === url && f.status === read.status)) return;
    const top = [...had].sort((a, b) => RANK[b.status] - RANK[a.status])[0];
    if (top) {
      if ((top.status === "yes" && read.status === "not_found") || top.status === "no") report.disagree.push(`${line}: on file as ${top.status} (${top.proof}); the new row says ${said}`);
      if (RANK[top.status] >= RANK[read.status]) return void tally(report.facts, "already on file");
      report.upgraded.push(`${line}: ${top.status} to ${read.status}. ${said}`);
    }
    const proof = said.replace(/^yes, (on )?/, (_, on) => (on ? "On " : "")).replace(/^(not found on [^(]*?)\s*\(not proof[^)]*\):?\s*/, (_, a) => `${a}. `).replace(/\s*\(P\d+\)$/, "").replace(/\.\s*$/, "").trim();
    store.facts.push({ agency: r.agency_id, coop, fact, status: read.status, proof: proof.charAt(0).toUpperCase() + proof.slice(1), url, as_of: iso(date), how: read.how, check: read.status === "lead" ? "lead" : r.status === "confirmed" ? "confirmed" : "partly_checked", ...(r.note ? { note: r.note } : {}) });
    tally(report.facts, `${fact}: ${read.status}`);
  };
  for (const fact of ["listed", "agreed", "bought"] as const) {
    const read = READ[fact](r[fact], r);
    if (read) add(fact, read, r[fact], r[`${fact}_link`], r[`${fact}_date`]);
  }
  // A manual that names a program as usable shows neither membership nor a purchase.
  if (/^named as usable/.test(r.eligible)) {
    report.usable.push(`${r.agency_id} / ${coop}: ${r.eligible}`);
    add("agreed", { status: "lead", how: "the agency's own page" }, r.eligible.replace(/^named as usable: /, "Its rules name it as usable, which isn't proof of membership. "), r.eligible_link, "");
  }
}

// ---- Contracts ----

const COOP_NAME: Record<string, string> = { "Omnia Partners": "OMNIA Partners", HGAC: "HGACBuy", "Texas Department of Information Resources": "Texas DIR", DIR: "Texas DIR", "U.S. General Services Administration schedule": "GSA schedules", GSA: "GSA schedules" };
/** Suppliers who are one person trading under their own name. The contract is kept and the name isn't. */
const INDIVIDUAL = /^(Henry Lewczyk|Julita Untung|Michael J Valente|Terry Rutland|Eddie Todd Prather|Dr\. Jenny Elkins, DVM)$/;
const date = (s: string, what: string) => {
  if (/^\d{4}-\d\d-\d\d$/.test(s)) return s;
  if (s && s !== "not stated") report.bad_dates.push(`${what}: ${s}`);
  return null;
};
const key = (c: { agency: string; supplier: string | null; covers: string }) => [c.agency, plain(c.supplier ?? ""), plain(c.covers)].join("|");
const numbered = (c: { agency: string; supplier: string | null; number: string | null }) => (c.number ? [c.agency, plain(c.supplier ?? ""), plain(c.number)].join("|") : "");
// Only what was on file before this run counts as a repeat: two rows of one new list can share a supplier and a title and
// still be two contracts.
const before = [...held.contracts];
const byKey = new Map(before.map((c) => [key(c), c]));
const byNumber = new Map(before.filter((c) => c.number).map((c) => [numbered(c), c]));
const added: HeldContract[] = [];
for (const r of table("Existing contracts.csv")) {
  if (r.supplier === "not stated") r.supplier = "";
  const person = INDIVIDUAL.test(r.supplier);
  const unknown = /^not (stated|shown)/i.test(r.covers);
  const shared = r.own_bid_or_shared.match(/^shared: (.*)$/)?.[1] ?? null;
  const agenda = r.row_type.startsWith("single purchase");
  const what = `${r.agency_id} ${r.contract_number || r.covers}`;
  const c: HeldContract = {
    agency: r.agency_id,
    supplier: person ? null : r.supplier || null,
    covers: r.covers,
    ...(unknown ? { covers_unknown: true } : {}),
    number: r.contract_number && r.contract_number !== "not stated" ? r.contract_number : null,
    start: date(r.start_date, what),
    end: date(r.end_date, what),
    approved_on: null,
    value: /^[\d.]+$/.test(r.value_usd) ? Number(r.value_usd) : null,
    value_note: r.value_note && !/^(not stated|list shows no value|no value on list|report shows no value)/.test(r.value_note) ? r.value_note : null,
    award: r.own_bid_or_shared === "own bid" ? "own" : r.own_bid_or_shared || "not stated",
    coop: shared && !/not named|unnamed/.test(shared) ? (COOP_NAME[shared] ?? shared) : null,
    others_may_use: r.others_may_use === "yes" ? "yes" : "not_stated",
    status: agenda ? "proposed" : "listed",
    vote: agenda ? r.vote : "On the agency's own contract list",
    source: agenda ? "an agenda or minutes" : "the agency's own contract list",
    url: r.link,
    check: "partly_checked",
    listed_on: iso(r.list_date),
  };
  // The same list, copied again with a name or a title worded another way: its number and its amount settle it.
  const sameLine = (h: HeldContract) => h.agency === c.agency && h.value !== null && h.value === c.value && (h.url === c.url || (h.number !== null && h.number === c.number));
  const had = byKey.get(key({ ...c, supplier: r.supplier })) ?? byNumber.get(numbered({ ...c, supplier: r.supplier })) ?? byKey.get(key(c)) ?? before.find(sameLine) ?? null;
  if (had) {
    report.contracts_on_file++;
    const off = [c.end && had.end && c.end !== had.end ? `end ${had.end} on file, ${c.end} in the new row` : "", c.end && !had.end ? `no end date on file, ${c.end} in the new row` : "", c.value !== null && had.value !== null && Math.abs(c.value - had.value) >= 1 ? `value ${had.value} on file, ${c.value} in the new row` : "", c.others_may_use === "yes" && had.others_may_use !== "yes" ? `others may use it: ${had.others_may_use} on file, yes in the new row` : ""].filter(Boolean);
    if (off.length) report.contracts_differ.push(`${what} (${r.supplier}): ${off.join("; ")}`);
    continue;
  }
  if (person) report.individuals++;
  if (!/^https:\/\//.test(c.url)) {
    report.no_link.push(what);
    continue;
  }
  added.push(c);
  tally(report.contracts, r.agency_id);
}
held.contracts.push(...added);

/** What each list covers and leaves out, from the research's notes on it. */
const LISTS: Record<string, [name: string, covers: string, leaves: string]> = {
  "co-county-douglas": ["Contract log, third quarter of 2025", "Contracts the county signed in one quarter, with the supplier, the department and the amount", "What each contract is for, its dates, every other quarter, and 28 rows for private landowners, churches and named individuals"],
  "co-other-regional-transportation-district-rtd": ["Monthly purchasing activity report, June 2026", "New contracts signed in one month", "Purchase orders, and every other month"],
  "co-county-jefferson": ["County contracts archive, July and August 2019", "New contracts from two months of 2019, the last the archive holds", "Everything since August 2019, and 15 older lists"],
  "tx-county-tarrant": ["Cooperative Purchasing Available Agreements, July 2024", "Agreements open to the county co-op's members in July 2024. Every end date on it has passed", "The suppliers' names, contracts that aren't open to members, and anything newer. The county's current list has to be opened by hand"],
  "tx-city-grand-prairie": ["Annual contract listing, August 2023", "The contracts bought through a co-op, a state program or another agency, 128 of about 494", "The city's own bids, sole-source contracts and services, and anything since August 2023"],
  "az-city-chandler": ["List of city contracts, April 2025", "The city's contracts in April 2025, often with the outside contract each one uses", "Anything signed or renewed since April 2025"],
  "az-county-maricopa": ["Contract expiration report", "Contracts ending before about August 2028", "Contracts ending later, contracts held by named individuals, some design contracts, and every dollar amount"],
  "az-city-glendale": ["Contract spend report", "Nearly all running contracts over $1 million, and a small sample of the rest", "Most smaller contracts, technology contracts, and agreements with other governments and individuals"],
  "az-isd-mesa-unified-school-district": ["Purchasing contracts and awarded vendors", "The district's own bids", "Purchases through co-ops, and the full supplier list where it is long"],
  "az-other-mohave-educational-services-cooperative": ["Product and vendor finder", "Suppliers and contract numbers, from A to partway through N", "The suppliers after that, what each contract covers, and its dates"],
};
const AS_OF: Record<string, string> = { "co-county-douglas": "2025-09-30", "co-county-jefferson": "2019-08", "co-other-regional-transportation-district-rtd": "2026-06" };
for (const l of table("Contract lists found.csv")) {
  if (l.complete === "none found" || !/^https:\/\//.test(l.link) || held.lists.some((x) => x.agency === l.agency_id)) continue;
  const text = LISTS[l.agency_id];
  if (!text && Number(l.rows_captured) > 0) throw new Error(`Say what ${l.agency_id}'s list covers and leaves out`);
  if (!text && /^Not established/.test(l.what_is_published)) continue;
  held.lists.push({
    agency: l.agency_id,
    name: text?.[0] ?? "A contract list Agora couldn't read",
    url: l.link.replace(/^http:/, "https:"),
    as_of: AS_OF[l.agency_id] ?? iso(l.list_date),
    loaded: Boolean(text),
    complete: text ? "partial" : "not_loaded",
    covers: text?.[1] ?? l.what_is_published.replace(/\.$/, ""),
    leaves_out: text?.[2] ?? "Everything, until a person opens it. None of its contracts are here",
  });
  report.lists.push(`${l.agency_id}: ${text ? "loaded" : "not loaded"}`);
}

/** One record to a line, as both files are kept, so a change reads as the lines it touches. */
function laidOut(o: object): string {
  const line = (v: unknown): string =>
    v === null || typeof v !== "object" ? JSON.stringify(v) : Array.isArray(v) ? `[${v.map(line).join(", ")}]` : `{${Object.entries(v).filter(([, x]) => x !== undefined).map(([k, x]) => `${JSON.stringify(k)}: ${line(x)}`).join(", ")}}`;
  return `{\n${Object.entries(o).map(([k, v]) => ` ${JSON.stringify(k)}: ${Array.isArray(v) ? `[\n${v.map((x) => `  ${line(x)}`).join(",\n")}\n ]` : line(v)}`).join(",\n")}\n}\n`;
}

if (!dry) {
  writeFileSync(MEMBERSHIPS, laidOut(store));
  writeFileSync(CONTRACTS, laidOut(held));
}
if (reportTo) writeFileSync(reportTo, JSON.stringify(report, null, 1));
console.log(`${dry ? "Dry run. " : ""}${report.agencies.length} agencies, ${store.facts.length} facts on file, ${added.length} contracts added, ${report.contracts_on_file} already on file, ${report.lists.length} lists.`);
console.log(report.facts);
