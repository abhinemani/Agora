// Builds seed/rules/routes.json, the ways each government can buy without its own bid, from the research files a reader
// wrote (one JSON per region) and the documents they read. Every quotation is looked up in its document, character for
// character, and the import stops if one isn't there.
//
// A run adds to what is on file and never clears it (lib/route-merge.ts). A record takes the place of the one with the
// same id, and every other record and "not read" note stays as it was. To take something out, list it in the research
// folder's remove.json with the reason: { "routes": { "<id>": "<why>" }, "missing": [{ "state", "text", "why" }] }.
// A record for "<State> schools" is a rule written for school districts. <code>.schools.json lists the statewide laws that
// also bind them, by how their records' citations begin, each with the words that say so (seed/rules/schools.json).
// Run: npx tsx scripts/import-routes.ts <research folder> <documents folder>… [--dry]

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PATHS } from "../lib/buy-routes";
import { LOCAL_POLICIES } from "../lib/local-rules";
import { mergeRoutes, type Note, type Removals } from "../lib/route-merge";
import { allStateRules } from "../lib/state-rules";

interface Line {
  text: string;
  quote: string;
  cite: string;
  /** The document this line was read from, where it isn't the record's own. */
  file?: string;
  /** Where a person can read that document. */
  url?: string;
}
interface Raw {
  gov: string;
  /** Needed only where governments in two states share the name. */
  state?: string;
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
/** Words in a state's law that bring school districts under it, and the records they reach. */
interface Reach extends Line {
  cites: string[];
  source: Raw["source"];
  /** `only` texts of those records that say nothing against a school district. */
  drops: string[];
  /** Records under those citations that aren't for school districts. */
  nots: string[];
}
const STATES: Record<string, string> = Object.fromEntries(allStateRules().map((s) => [s.state, s.code]));
const ENTITY: Record<string, string> = { cities: "municipality", counties: "county", schools: "school_district", "water districts": "special_district", "special districts": "special_district", "state agencies": "state_agency", colleges: "higher_education" };
/** Research files for one metro area; the others are named for their state's code. */
const METROS: Record<string, string> = { dallas: "TX", denver: "CO", phoenix: "AZ" };
const NAMES: Record<string, string> = { Phoenix: "City of Phoenix", Denver: "City and County of Denver", Dallas: "City of Dallas", Aurora: "City of Aurora" };
const REVIEW = JSON.parse(readFileSync("seed/rules/review.json", "utf8")) as { drop: Record<string, string>; edit: Record<string, Partial<Raw> & { use?: string }> };
const GENERIC = /^(small purchase|goods|supplies|materials|equipment|(general |city |county )?services|commodities|request for quote|price quotations|cooperative (purchasing|agreement)|interlocal (agreement|contract)|intergovernmental agreements?|memorandums of understanding|state (contract|law exemption)|(purchasing|credit) card|sole source|single supplier|emergency|disaster|piggyback|BuyBoard|GSA schedule|federal supply schedule|TXMAS|multiple award schedule|volume purchase|joint purchase|change order|contract (renewal|amendment)|no bids received|blanket purchase order|out-of-state contract|professional services|personal services|personal property)$/i;
const line = ({ text, quote, cite, url }: Line) => ({ text, quote, cite, ...(url ? { url } : {}) });
const flat = (s: string) => s.replace(/\s+/g, " ").trim();
const dry = process.argv.includes("--dry");
const [folder, ...docs] = process.argv.slice(2).filter((a) => a !== "--dry");
if (!folder || !docs.length) throw new Error("Give the research folder and at least one documents folder.");

/** The laws a person saved are PDFs (seed/rules/source/). A page's header or footer falls in the middle of a sentence, so
 * it goes. Texas's PDFs print a wide space as "AA", which goes too. */
const PAGE_LINES = /^\f?(.*Page \d+ of \d+|\s*(Page )?\d+|\s*(TITLE II - REVISED MUNICIPAL CODE|Chapter 20 - FINANCE|ARTICLE IV\. - CONTRACTS, PURCHASES AND CONVEYANCES|DIVISION 2\. PURCHASES)|Denver, Colorado, Code of Ordinances.*|\(Supp\. No\. .*\))\s*$/gm;
/** Printed in columns, so its layout would run them together. */
const COLUMNS = /(^|\/)us-(2|23)-cfr-|us-fta-circulars-notice|us-fta-circular-delay|wi-(chapter|administrative-code)-/;
/** A scan whose hidden text was laid down twice: only the order it was written in keeps the two copies apart. */
const TWICE = /mchenry-county-mchenry-county-purchasing-ordinance/;
const pdfText = (file: string) => {
  const text = execFileSync("pdftotext", [...(COLUMNS.test(file) ? [] : [TWICE.test(file) ? "-raw" : "-layout"]), file, "-"], { encoding: "utf8", maxBuffer: 1 << 26, stdio: ["ignore", "pipe", "ignore"] }).replace(/\u200b/g, "").replace(PAGE_LINES, "");
  // Georgia prints a number beside every line of a bill.
  if (/^\s*\d+ +LC \d+ \d+/m.test(text)) return text.replace(/^ *\d{1,3} +/gm, "");
  // So does Mississippi, with a footer on every page.
  if (/^\s*H\. B\. No\. \d+ +\*HR/m.test(text)) return text.replace(/^\f?\s*(H\. B\. No\. \d+ .*|\d\d\/HR\S+.*|PAGE \d+ .*)$/gm, "").replace(/^\f?\s*\d{4,5}(?= {2,}|$)/gm, "");
  return /^\s*Sec\.A\d/m.test(text) ? text.replace(/(?<=[.);:])A{1,2}(?=\S)/g, " ").replace(/ (?=’)/g, "") : text;
};
const texts = new Map<string, string | null>();
/** The words of a marked-up page, without its tags. */
const unmarked = (text: string, gap: string) => text.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]*>/g, gap).replace(/&nbsp;|&#160;/g, " ").replace(/&(rsquo|#8217);/g, "’").replace(/&(ndash|#8211);/g, "–").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
/** A text copy can carry the hidden hyphens its PDF broke lines with, and a page of the federal code comes with its tags. */
const plainText = (file: string) => {
  if (file.endsWith(".docx")) return unmarked(execFileSync("unzip", ["-p", file, "word/document.xml"], { encoding: "utf8", maxBuffer: 1 << 26 }).replace(/<\/w:p>/g, " ").replace(/<w:instrText[\s\S]*?<\/w:instrText>/g, ""), "");
  const text = readFileSync(file, "utf8").replace(/\x02|\u00ad/g, "");
  if (/\.html?$/.test(file)) return unmarked(text, " ");
  return file.endsWith(".xml") ? text.replace(/<[^>]*>/g, " ") : text;
};
/** Bills and ordinances number their lines, and the numbers fall inside sentences. The words are kept both with and without them. */
const unnumbered = (text: string) => {
  const lines = text.split("\n").filter((l) => l.trim());
  const numbered = /^\s*\d{1,2}(?=\s|$)/;
  return lines.length > 40 && lines.filter((l) => numbered.test(l)).length > lines.length * 0.6 ? `${text}\n${lines.map((l) => l.replace(numbered, "")).join("\n")}` : text;
};
/** Idaho's code breaks words at the end of a line. The words are kept both as printed and joined up. */
const unbroken = (text: string) => ((text.match(/[a-z]-\n\s*[a-z]/g)?.length ?? 0) > 40 ? `${text}\n${text.replace(/([a-z])-\n\s*(?=[a-z])/g, "$1")}` : text);
const textOf = (file: string) => {
  if (!texts.has(file)) {
    const at = docs.map((d) => join(d, file)).find((p) => existsSync(p));
    texts.set(file, at ? flat(at.endsWith(".pdf") ? unbroken(unnumbered(pdfText(at))) : plainText(at)) : null);
  }
  return texts.get(file);
};

const bad: string[] = [];
const seen = new Set<string>();
const routes: { id: string; state: string; gov: string | null; use: string; [k: string]: unknown }[] = [];
const missing: Note[] = [];
const reach: ({ state: string } & Omit<Reach, "file">)[] = [];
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
  if (f.endsWith(".schools.json")) {
    for (const { cites, text, quote, cite, source, drops, nots } of JSON.parse(readFileSync(join(folder, f), "utf8")) as Reach[]) {
      quotes++;
      if (!source.file || !textOf(source.file)?.includes(flat(quote))) bad.push(`${cite} (schools): not in ${source.file}: ${quote.slice(0, 90)}`);
      const { label, url, dated } = source;
      reach.push({ state: region.toUpperCase(), cites, text, quote, cite, source: { label, url, dated }, drops, nots });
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
    if (!PATHS.some((p) => p.path === r.path)) bad.push(`${r.id}: no such path, ${r.path}`);
    seen.add(r.id);
    const at = r.gov.match(/^(.+?)(?: (cities|counties|schools|water districts|special districts|state agencies|colleges))?$/)!;
    const wide = STATES[at[1]] ? at : null;
    const agency = NAMES[r.gov] ?? r.gov;
    // Two states can each have an Orange County, so a shared name needs the record's own state.
    const named = LOCAL_POLICIES.filter((p) => p.agency === agency && (!raw.state || p.state === raw.state));
    const local = named[0];
    if (!wide && new Set(named.map((p) => p.state)).size > 1) bad.push(`${r.id}: ${r.gov} is in ${[...new Set(named.map((p) => p.state))].join(" and ")}; give the record a state`);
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
      id: r.id, state: (wide ? STATES[wide[1]] : local?.state) ?? "", gov: wide ? null : agency, entity: wide?.[2] ? ENTITY[wide[2]] : null,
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
// A law named again takes the place of the one on file; a law whose citations match no record is a mistake.
const ABOUT_SCHOOLS =
  "State laws whose own words reach school districts. Each entry covers the statewide records whose citation begins with one of cites; drops are `only` texts that say nothing against a school district, and nots are records left out. Written by scripts/import-routes.ts, read by lib/school-reach.ts.";
const SCHOOLS = "seed/rules/schools.json";
const heldReach = existsSync(SCHOOLS) ? (JSON.parse(readFileSync(SCHOOLS, "utf8")) as { about: string; laws: typeof reach }) : { about: "", laws: [] };
const lawKey = (l: { state: string; cites: string[] }) => `${l.state} ${l.cites.join("|")}`;
const renewed = new Set(reach.map(lawKey));
const laws = [...heldReach.laws.filter((l) => !renewed.has(lawKey(l))), ...reach].sort((a, b) => a.state.localeCompare(b.state) || lawKey(a).localeCompare(lawKey(b)));
for (const l of laws) for (const c of l.cites) if (!merged.routes.some((r) => r.state === l.state && String(r.cite).startsWith(c))) bad.push(`${l.state}: no record's citation begins with ${c}`);
// The rules and legal routes kept beside the records rest on the same documents, so their quotes are looked up here too.
interface Beside {
  id: string;
  quote: string | null;
  status: string;
  source: { file?: string | null } | null;
  /** On a legal route: the words that bring special districts in. */
  districts?: { quote: string; file: string };
}
const kept = (file: string) => JSON.parse(readFileSync(file, "utf8"));
const beside: Beside[] = [...kept("seed/rules/extra.json").rules, ...Object.values(kept("seed/rules/shared-routes.json").states as Record<string, { routes: Beside[] }>).flatMap((s) => s.routes)];
for (const r of beside) {
  if (r.districts) {
    quotes++;
    if (!textOf(r.districts.file)?.includes(flat(r.districts.quote))) bad.push(`${r.id} (districts): not in ${r.districts.file}: ${r.districts.quote.slice(0, 90)}`);
  }
  if (r.status === "lead") continue;
  quotes++;
  if (!r.quote || !r.source?.file || !textOf(r.source.file)?.includes(flat(r.quote))) bad.push(`${r.id}: not in ${r.source?.file}: ${r.quote?.slice(0, 90)}`);
}
if (bad.length) {
  console.error(bad.join("\n"));
  throw new Error(`${bad.length} problems. Nothing was written.`);
}
if (!dry && reach.length) writeFileSync(SCHOOLS, `${JSON.stringify({ about: ABOUT_SCHOOLS, laws }, null, 1)}\n`);
if (!dry) writeFileSync(FILE, `${JSON.stringify({ read_on: "2026-12-26", routes: merged.routes, missing: merged.missing }, null, 1)}\n`);
console.log(`${quotes} quotations found in their documents.${dry ? " Nothing was written (--dry)." : ""}`);
console.log(`Added ${merged.added.length}: ${merged.added.join(", ") || "none"}`);
console.log(`Replaced ${merged.replaced.length}: ${merged.replaced.join(", ") || "none"}`);
console.log(`Removed ${merged.removed.length}: ${merged.removed.map((id) => `${id} (${gone.routes![id]})`).join("; ") || "none"}`);
console.log(`Notes on what wasn't read: ${merged.notes.added} added, ${merged.notes.removed} removed.`);
console.log(`${reach.length} laws that reach school districts read; ${laws.length} on file.`);
console.log(`${merged.routes.length} records on file; ${had.routes.length - merged.replaced.length - merged.removed.length} left as they were.`);
