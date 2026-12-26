// Loads the 50-state research on buying rules into seed/rules/research-rows.json, which lib/rulebook.ts shows beside the
// rules read here. It decides nothing about a purchase: a row that should is written up as a record of its own, from the law.
//
//   npm run load:state-research -- research/received/<folder>
//
// Every row stays. One that says what a record on file says (same state, amount and section) is joined to that record as a
// second reading. Each quotation is looked up in the documents held for its state, and the row says whether it was found.
// Texas and federal rows are copies of an earlier file that is already loaded, so they are listed by id.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { allRoutes } from "../lib/buy-routes";
import type { ResearchRow } from "../lib/research-rows";
import { allStateRules } from "../lib/state-rules";
import type { EntityType } from "../lib/types";
import { readTable } from "./research-tables";

const folder = process.argv[2];
if (!folder) throw new Error("Give the folder the research came in.");
const OUT = "seed/rules/research-rows.json";
const CODE = new Map(allStateRules().map((s) => [s.state, s.code]));
const KIND: Record<string, EntityType> = { city: "municipality", county: "county", "school district": "school_district", "special district": "special_district", "state agency": "state_agency" };
const ELSEWHERE = new Set(["Texas", "Federal"]);

const SOURCE = "seed/rules/source";
const SAVED = "research/documents";
const plain = (s: string) => s.toLowerCase().replace(/&#?\w+;/g, " ").replace(/,/g, "").replace(/[^a-z0-9$.]+/g, " ").trim();
const read = new Map<string, string>();
function textOf(file: string): string {
  if (!read.has(file)) {
    const raw = file.endsWith(".pdf") ? execFileSync("pdftotext", [file, "-"], { encoding: "utf8", maxBuffer: 1 << 27, stdio: ["ignore", "pipe", "ignore"] }) : /\.(html?|txt|xml|md)$/.test(file) ? readFileSync(file, "utf8").replace(/<(style|script)[\s\S]*?<\/\1>|<[^>]*>/g, " ") : "";
    read.set(file, plain(raw));
  }
  return read.get(file)!;
}
/** The documents held for a state: the laws read for the rules first, then the others saved. */
function heldFor(state: string, code: string): string[] {
  const saved = join(SAVED, state.toLowerCase().replace(/\W+/g, "-"));
  return [...readdirSync(SOURCE).filter((f) => f.startsWith(`${code.toLowerCase()}-`)).map((f) => join(SOURCE, f)), ...(existsSync(saved) ? readdirSync(saved).map((f) => join(saved, f)) : [])];
}

/** A figure as the table gives it, with whether the end is itself included. */
function amountOf(op: string, min: string, max: string): ResearchRow["amount"] {
  const from = min && op !== "up to max" && op !== "under max" ? Number(min) : null;
  const to = max ? Number(max) : null;
  return from === null && to === null ? null : { from, above: /^over/.test(op), to, through: /up to max/.test(op) };
}
const near = (a: number | null, b: number | null | undefined) => a !== null && b !== null && b !== undefined && Math.abs(a - b) < 1.01;
/** Sections named in a citation, long enough to be one: "41-16-51", "163A.622". */
const sections = (s: string) => [...s.matchAll(/\d+[A-Z]?[-.:][\d\-.:A-Za-z]*\d/g)].map((m) => m[0]);
const day = (s: string) => /^\d{4}-\d\d-\d\d/.exec(s)?.[0] ?? null;

const second = new Map(readTable(join(folder, "Second check of rules.csv")).map((r) => [r.rule_id, r]));
const rows: ResearchRow[] = [];
const already: string[] = [];
const unknown: string[] = [];
for (const r of readTable(join(folder, "State buying rules.csv"))) {
  if (ELSEWHERE.has(r.state)) {
    already.push(r.rule_id);
    continue;
  }
  const state = CODE.get(r.state);
  if (!state) {
    unknown.push(`${r.rule_id}: ${r.state}`);
    continue;
  }
  const entity = [...new Set(r.agency_group.split(";").flatMap((g) => KIND[g.trim()] ?? []))];
  const amount = amountOf(r.operator, r.amount_min_usd, r.amount_max_usd);
  const quote = plain(r.quote);
  const kept = quote.length > 12 ? (heldFor(r.state, state).find((f) => textOf(f).includes(quote)) ?? null) : null;
  const cites = sections(r.cite);
  const twins = amount && cites.length
    ? allRoutes().filter((x) => x.state === state && !x.gov && (!x.entity || !entity.length || entity.includes(x.entity)) && [amount.from, amount.to].some((n) => near(n, x.min) || near(n, x.max)) && cites.some((c) => x.cite.includes(c))).map((x) => x.id)
    : [];
  const note = second.get(r.rule_id)?.problem_noted.trim() || null;
  rows.push({
    id: r.rule_id, state, entity: entity.length ? entity : null, for: r.applies_to, topic: r.topic, effect: r.effect, text: r.rule, amount, counts: r.amount_basis || null, quote: r.quote || null, cite: r.cite || null,
    since: day(r.effective), effective: r.effective && r.effective !== "not shown" ? r.effective : null, source: { label: r.source || r.cite || "50-state research", url: r.link || null },
    read: r.status.startsWith("read in the law") ? "law" : r.status.startsWith("read in a summary") ? "summary" : /search/.test(r.status) ? "search" : "not_found",
    twice: r.checked_twice.startsWith("yes"), note, kept, twins,
  });
}
if (unknown.length) throw new Error(`No such state:\n${unknown.join("\n")}`);

// Loading adds: a row from an earlier load that this file doesn't have stays.
const had = existsSync(OUT) ? (JSON.parse(readFileSync(OUT, "utf8")) as { rows: ResearchRow[]; already: string[] }) : { rows: [], already: [] };
const mine = new Set(rows.map((r) => r.id));
const all = [...had.rows.filter((r) => !mine.has(r.id)), ...rows].sort((a, b) => a.state.localeCompare(b.state) || a.id.localeCompare(b.id));
const about = "The 50-state research on buying rules, a row each, as it was received (research/received/). Written by scripts/load-state-research.ts; shown beside the rules by lib/research-rows.ts, and never used to decide a purchase. `kept` is the saved document its quotation was found in, `twins` the records that already say the same, `note` what a second reader warned about, and `already` the rows that an earlier load holds.";
writeFileSync(OUT, `${JSON.stringify({ about, already: [...new Set([...had.already, ...already])], rows: all }, null, 1)}\n`);
const n = (f: (r: ResearchRow) => unknown) => all.filter(f).length;
console.log(`${all.length} rows, ${already.length} more already on file. ${n((r) => r.kept)} quotations found in a saved document, ${n((r) => r.quote && !r.kept)} not. ${n((r) => r.twins.length)} say what a record says. ${n((r) => r.read === "not_found")} say nothing was found.`);
