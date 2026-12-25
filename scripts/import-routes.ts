// Builds seed/rules/routes.json, the ways each government can buy without its own bid, from the research files a reader
// wrote (one JSON per region) and the documents they read. Every quotation is looked up in its document, character for
// character, and the import stops if one isn't there.
//
// A run adds to what is on file and never clears it (lib/route-merge.ts). A record takes the place of the one with the
// same id, and every other record and "not read" note stays as it was. To take something out, list it in the research
// folder's remove.json with the reason: { "routes": { "<id>": "<why>" }, "missing": [{ "state", "text", "why" }] }.
// Run: npx tsx scripts/import-routes.ts <research folder> <documents folder>… [--dry]

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { LOCAL_POLICIES } from "../lib/local-rules";
import { mergeRoutes, type Note, type Removals } from "../lib/route-merge";
import { allStateRules } from "../lib/state-rules";

interface Line {
  text: string;
  quote: string;
  cite: string;
  /** The document this line was read from, where it isn't the record's own. */
  file?: string;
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
  /** What the record is good for, where the reader says so; otherwise useOf() works it out. */
  use?: string;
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
const line = ({ text, quote, cite }: Line) => ({ text, quote, cite });
const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const dry = process.argv.includes("--dry");
const [folder, ...docs] = process.argv.slice(2).filter((a) => a !== "--dry");
if (!folder || !docs.length) throw new Error("Give the research folder and at least one documents folder.");

/** The laws a person saved are PDFs (seed/rules/source/). A page's header or footer falls in the middle of a sentence, so
 * it goes. Texas's PDFs print a wide space as "AA", which goes too. */
const PAGE_LINES = /^\f?(.*Page \d+ of \d+|\s*(Page )?\d+|\s*(TITLE II - REVISED MUNICIPAL CODE|Chapter 20 - FINANCE|ARTICLE IV\. - CONTRACTS, PURCHASES AND CONVEYANCES|DIVISION 2\. PURCHASES)|Denver, Colorado, Code of Ordinances.*|\(Supp\. No\. .*\))\s*$/gm;
const pdfText = (file: string) => {
  const text = execFileSync("pdftotext", ["-layout", file, "-"], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }).replace(PAGE_LINES, "");
  // Georgia prints a number beside every line of a bill.
  if (/^\s*\d+ +LC \d+ \d+/m.test(text)) return text.replace(/^ *\d{1,3} +/gm, "");
  // So does Mississippi, with a footer on every page.
  if (/^\s*H\. B\. No\. \d+ +\*HR/m.test(text)) return text.replace(/^\f?\s*(H\. B\. No\. \d+ .*|\d\d\/HR\S+.*|PAGE \d+ .*)$/gm, "").replace(/^\f?\s*\d{4,5}(?= {2,}|$)/gm, "");
  return /^\s*Sec\.A\d/m.test(text) ? text.replace(/(?<=[.);:])A{1,2}(?=\S)/g, " ").replace(/ (?=’)/g, "") : text;
};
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
const routes: { id: string; state: string; gov: string | null; use: string; [k: string]: unknown }[] = [];
const missing: Note[] = [];
let quotes = 0;
for (const f of readdirSync(folder).filter((x) => x.endsWith(".json") && x !== "remove.json").sort()) {
  const region = f.split(".")[0];
  if (f.endsWith(".missing.json")) {
    for (const text of JSON.parse(readFileSync(join(folder, f), "utf8")) as string[]) {
      const gov = LOCAL_POLICIES.filter(() => METROS[region]).find((p) => text.includes(p.agency) || (/^City/.test(p.agency) && new RegExp(`\\b${p.agency.replace(/^.* of /, "")}\\b(?! County)`).test(text)));
      missing.push({ state: gov?.state ?? METROS[region] ?? region.toUpperCase(), gov: gov?.agency ?? null, text });
    }
    continue;
  }
  for (const raw of JSON.parse(readFileSync(join(folder, f), "utf8")) as Raw[]) {
    if (REVIEW.drop[raw.id]) {
      console.log(`${raw.id}: left out, as review.json says. ${REVIEW.drop[raw.id]}`);
      continue;
    }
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
      for (const l of [r, ...r.conditions, ...r.limits, ...r.papers, ...(r.approver ? [r.approver] : [])]) {
        const file = ("file" in l && l.file) || r.source.file;
        quotes++;
        if (!file || !textOf(file)?.includes(flat(l.quote))) bad.push(`${r.id}: not in ${file}: ${l.quote.slice(0, 90)}`);
      }
    }
    // "Goods", "small purchase" and the like say what kind of rule it is, not what thing it covers.
    const things = (r.things ?? []).filter((t) => !GENERIC.test(t));
    const wideOpen = (r.things ?? []).length > things.length && !["exempt", "professional", "preference"].includes(r.path) && !edit.things;
    const { file: _file, ...source } = r.source;
    routes.push({
      id: r.id, state: (wide ? STATES[wide[1]] : local?.state) ?? "", gov: wide ? null : agency, entity: wide?.[2] === "cities" ? "municipality" : wide?.[2] === "counties" ? "county" : null,
      use: use ?? raw.use ?? useOf(r), path: r.path, name: r.name, covers: r.covers, things: wideOpen ? [] : things, min: r.min, max: r.max, only: r.only ?? null, conditions: r.conditions.map(line), limits: r.limits.map(line), approver: r.approver && line(r.approver), papers: r.papers.map(line), quote: r.quote, cite: r.cite, source, how: r.how, asks: r.asks,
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

const FILE = "seed/rules/routes.json";
const had = JSON.parse(readFileSync(FILE, "utf8")) as { routes: typeof routes; missing: Note[] };
const gone = existsSync(join(folder, "remove.json")) ? (JSON.parse(readFileSync(join(folder, "remove.json"), "utf8")) as Removals) : {};
const merged = mergeRoutes(had, { routes, missing }, gone);
bad.push(...merged.problems);
if (bad.length) {
  console.error(bad.join("\n"));
  throw new Error(`${bad.length} problems. Nothing was written.`);
}
if (!dry) writeFileSync(FILE, `${JSON.stringify({ read_on: "2026-12-25", routes: merged.routes, missing: merged.missing }, null, 1)}\n`);
console.log(`${quotes} quotations found in their documents.${dry ? " Nothing was written (--dry)." : ""}`);
console.log(`Added ${merged.added.length}: ${merged.added.join(", ") || "none"}`);
console.log(`Replaced ${merged.replaced.length}: ${merged.replaced.join(", ") || "none"}`);
console.log(`Removed ${merged.removed.length}: ${merged.removed.map((id) => `${id} (${gone.routes![id]})`).join("; ") || "none"}`);
console.log(`Notes on what wasn't read: ${merged.notes.added} added, ${merged.notes.removed} removed.`);
console.log(`${merged.routes.length} records on file; ${had.routes.length - merged.replaced.length - merged.removed.length} left as they were.`);
