// Builds seed/rules/routes.json, the ways each government can buy without its own bid, from the research files a reader
// wrote (one JSON per region) and the documents they read. Every quotation is looked up in its document, character for
// character, and the import stops if one isn't there. A run replaces the states its research covers and keeps the rest.
// Run: npx tsx scripts/import-routes.ts <research folder> <documents folder>…

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LOCAL_POLICIES } from "../lib/local-rules";
import { allStateRules } from "../lib/state-rules";

interface Line {
  text: string;
  quote: string;
  cite: string;
}
interface Raw {
  gov: string;
  id: string;
  path: string;
  name: string;
  covers: string;
  things: string[];
  min: number | null;
  max: number | null;
  only?: string | null;
  conditions: Line[];
  limits: Line[];
  approver: Line | null;
  papers: Line[];
  quote: string;
  cite: string;
  source: { label: string; url: string; dated: string | null; file?: string };
  how: "official" | "excerpt";
  asks: string | null;
}
const STATES: Record<string, string> = Object.fromEntries(allStateRules().map((s) => [s.state, s.code]));
/** Research files for one metro area; the others are named for their state's code. */
const METROS: Record<string, string> = { dallas: "TX", denver: "CO", phoenix: "AZ" };
const NAMES: Record<string, string> = { Phoenix: "City of Phoenix", Denver: "City and County of Denver", Dallas: "City of Dallas", Aurora: "City of Aurora" };
const REVIEW = JSON.parse(readFileSync("seed/rules/review.json", "utf8")) as { drop: Record<string, string>; edit: Record<string, Partial<Raw> & { use?: string }> };
const GENERIC = /^(small purchase|goods|supplies|materials|equipment|(general |city |county )?services|commodities|request for quote|price quotations|cooperative (purchasing|agreement)|interlocal (agreement|contract)|intergovernmental agreements?|memorandums of understanding|state (contract|law exemption)|(purchasing|credit) card|sole source|single supplier|emergency|disaster|piggyback|BuyBoard|GSA schedule|federal supply schedule|TXMAS|multiple award schedule|volume purchase|joint purchase|change order|contract (renewal|amendment)|no bids received|blanket purchase order|out-of-state contract|professional services|personal services|personal property)$/i;
const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const [folder, ...docs] = process.argv.slice(2);
if (!folder || !docs.length) throw new Error("Give the research folder and at least one documents folder.");

/** The laws a person saved are PDFs (seed/rules/source/). A page's footer falls in the middle of a sentence, so it goes. */
const pdfText = (file: string) => execFileSync("pdftotext", ["-layout", file, "-"], { encoding: "utf8", maxBuffer: 1 << 26 }).replace(/^.*Page \d+ of \d+\s*$/gm, "");
const texts = new Map<string, string | null>();
const textOf = (file: string) => {
  if (!texts.has(file)) {
    const at = docs.map((d) => join(d, file)).find((p) => existsSync(p));
    texts.set(file, at ? flat(at.endsWith(".pdf") ? pdfText(at) : readFileSync(at, "utf8")) : null);
  }
  return texts.get(file);
};

const bad: string[] = [];
const seen = new Set<string>();
const routes = [];
const missing = [];
let quotes = 0;
for (const f of readdirSync(folder).filter((x) => x.endsWith(".json")).sort()) {
  const region = f.split(".")[0];
  if (f.endsWith(".missing.json")) {
    for (const text of JSON.parse(readFileSync(join(folder, f), "utf8")) as string[]) {
      const gov = LOCAL_POLICIES.filter(() => METROS[region]).find((p) => text.includes(p.agency) || (/^City/.test(p.agency) && new RegExp(`\\b${p.agency.replace(/^.* of /, "")}\\b(?! County)`).test(text)));
      missing.push({ state: gov?.state ?? METROS[region] ?? region.toUpperCase(), gov: gov?.agency ?? null, text });
    }
    continue;
  }
  for (const raw of JSON.parse(readFileSync(join(folder, f), "utf8")) as Raw[]) {
    if (REVIEW.drop[raw.id]) continue;
    const { use, ...edit } = REVIEW.edit[raw.id] ?? {};
    const r = { ...raw, ...edit };
    if (seen.has(r.id)) bad.push(`${r.id}: used twice`);
    seen.add(r.id);
    const at = r.gov.match(/^(.+?)(?: (cities|counties))?$/)!;
    const wide = STATES[at[1]] ? at : null;
    const agency = NAMES[r.gov] ?? r.gov;
    const local = LOCAL_POLICIES.find((p) => p.agency === agency);
    if (!wide && !local) bad.push(`${r.id}: no such government, ${r.gov}`);
    if (r.how !== "excerpt") {
      const t = r.source.file ? textOf(r.source.file) : null;
      for (const q of [r.quote, ...[...r.conditions, ...r.limits, ...r.papers, ...(r.approver ? [r.approver] : [])].map((l) => l.quote)]) {
        quotes++;
        if (!t || !t.includes(flat(q))) bad.push(`${r.id}: not in ${r.source.file}: ${q.slice(0, 90)}`);
      }
    }
    // "Goods", "small purchase" and the like say what kind of rule it is, not what thing it covers.
    const things = (r.things ?? []).filter((t) => !GENERIC.test(t));
    const wideOpen = (r.things ?? []).length > things.length && !["exempt", "professional", "preference"].includes(r.path) && !edit.things;
    const { file: _file, ...source } = r.source;
    routes.push({
      id: r.id, state: wide ? STATES[wide[1]] : local?.state, gov: wide ? null : agency, entity: wide?.[2] === "cities" ? "municipality" : wide?.[2] === "counties" ? "county" : null,
      use: use ?? useOf(r), path: r.path, name: r.name, covers: r.covers, things: wideOpen ? [] : things, min: r.min, max: r.max, only: r.only ?? null, conditions: r.conditions, limits: r.limits, approver: r.approver, papers: r.papers, quote: r.quote, cite: r.cite, source, how: r.how, asks: r.asks,
    });
  }
}

/** What a record is good for: a rule anyone at that government may use, a past purchase, a term every contract carries, a
 * rule that applies only with one kind of money, or a part of the state's code that binds only where it was adopted. */
function useOf(r: Raw): string {
  if (/^Clause/i.test(r.name)) return "term";
  if (/^State (buying )?code/i.test(r.name)) return "adopted";
  if (/transit/i.test(r.name)) return "money";
  if (/^(phx_ag|phx_min)/.test(r.source.file ?? "") && /^(The city (bought|used|hired|chose|kept|buys|rents)|The council (let|added)|The (library|parks department))/.test(r.covers)) return "precedent";
  return "rule";
}

if (bad.length) {
  console.error(bad.join("\n"));
  throw new Error(`${bad.length} problems. Nothing was written.`);
}
const FILE = "seed/rules/routes.json";
const had = JSON.parse(readFileSync(FILE, "utf8")) as { routes: typeof routes; missing: typeof missing };
const now = new Set([...routes, ...missing].map((r) => r.state));
const kept = had.routes.filter((r) => !now.has(r.state));
for (const r of kept) if (seen.has(r.id)) throw new Error(`${r.id} is already used by another state.`);
const byState = <T extends { state?: string }>(xs: T[]) => xs.sort((a, b) => a.state!.localeCompare(b.state!));
writeFileSync(FILE, `${JSON.stringify({ read_on: "2026-12-25", routes: byState([...kept, ...routes]), missing: byState([...had.missing.filter((m) => !now.has(m.state)), ...missing]) }, null, 1)}\n`);
const by: Record<string, number> = {};
for (const r of routes) by[`${r.gov ?? r.state} ${r.use}`] = (by[`${r.gov ?? r.state} ${r.use}`] ?? 0) + 1;
console.log(`${routes.length} records, ${quotes} quotations found in their documents; ${kept.length} records from other states kept`, by);
