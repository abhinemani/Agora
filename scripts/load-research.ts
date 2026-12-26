// Loads a metro research file, whoever made it, into seed/rules/found/ for a person to check (lib/research-load.ts). It adds
// and never removes: a rule already there keeps its answer. Nothing it loads changes an answer.
//
//   npm run load:research -- --state TX --file "Dallas-Fort Worth - Buying Rules by Agency.json"
//   … --dry     say what it would load, and stop
//
// A quote is compared with the document wherever seed/rules/source/ keeps a copy under the same address (its README says which).

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { directoryRows, matchGovernment } from "../lib/directory";
import { foundPath, heldLines, mergeFound, samePassage, type FoundFile } from "../lib/found-rules";
import { heldPolicy } from "../lib/local-rules";
import { fromResearch, readResearch } from "../lib/research-load";
import type { EntityType } from "../lib/types";

const args = process.argv.slice(2);
const one = (name: string) => (args.includes(`--${name}`) ? (args[args.indexOf(`--${name}`) + 1] ?? "") : "");
const state = one("state").toUpperCase();
if (!/^[A-Z]{2}$/.test(state) || !existsSync(one("file"))) {
  console.error("Pass --state and --file.");
  process.exit(1);
}
const data = readResearch(JSON.parse(readFileSync(one("file"), "utf8")));

const SOURCE = "seed/rules/source";
const kept = new Map([...readFileSync(join(SOURCE, "README.md"), "utf8").matchAll(/^\|\s*`([^`]+\.pdf)`.*?(https?:\/\/[^\s|)]+)/gm)].map((m) => [m[2], m[1]]));
const copies = new Map<string, { file: string; text: string }>();
const linked = new Set(data.agencies.flatMap((a) => [a.source_link, ...a.exact_quotes.map((q) => q.link)]));
for (const [url, file] of kept) if (linked.has(url) && existsSync(join(SOURCE, file))) copies.set(url, { file, text: execFileSync("pdftotext", ["-layout", join(SOURCE, file), "-"], { encoding: "utf8", maxBuffer: 1 << 27, stdio: ["ignore", "pipe", "ignore"] }) });

const rows = directoryRows(state);
const plain = (s: string) => s.toLowerCase().replace(/\bisd\b/, "independent school district").replace(/&/g, "and").replace(/[^a-z ]/g, " ").replace(/\b(the|of|city|town|texas|district|system)\b/g, " ").replace(/\s+/g, " ").trim();
/** Names the research gives to a government the directory holds more than once, and the record its rules are kept under. */
const AS: Record<string, string> = { "Parkland Health (Dallas County Hospital District)": "gov_tx_parkland-health-and-hospital-system", "JPS Health Network (Tarrant County Hospital District)": "gov_tx_tarrant-county-hospital-district-dba-jps-health-network",
  "School District 27J": "gov_co_brighton-school-district-27j", "Mile High Flood District (Urban Drainage)": "gov_co_urban-drainage-and-flood-control-district", "Arapahoe Libraries": "gov_co_arapahoe-library-district",
  "South Suburban Parks and Recreation": "gov_co_south-suburban-park-and-recreation-district",
  "Valleywise Health (Maricopa County Special Health Care District)": "gov_az_maricopa-county-special-health-care-district-dba-valleywise-",
  "Valley Metro (Regional Public Transportation Authority and Valley Metro Rail)": "gov_az_valley-metro-regional-public-transportation-authority" };
/** A government with rules on file that the directory doesn't list. */
const UNLISTED: Record<string, { id: string; name: string; entity_type: EntityType }> = {
  "Denver Regional Council of Governments (DRCOG)": { id: "gov_co_denver-regional-council-of-governments", name: "Denver Regional Council of Governments", entity_type: "special_district" },
};
/** The directory's record for a name as the research writes it: as it stands, or either name of "One (Other)". */
function govFor(name: string): { id: string; name: string; entity_type: EntityType } | null {
  if (UNLISTED[name]) return UNLISTED[name];
  if (AS[name]) return rows.find((r) => r.id === AS[name]) ?? null;
  const both = name.match(/^(.*?)\s*\((.*)\)\s*$/);
  for (const n of [name, ...(both ? [both[1], both[2]] : [])]) {
    const held = heldPolicy({ name: n, state });
    const g = rows.find((r) => r.name === (held?.agency ?? n)) ?? rows.find((r) => plain(r.name) === plain(n)) ?? matchGovernment(n, state);
    if (g) return g;
  }
  return null;
}

let rules = 0, checked = 0, known = 0;
const lost: string[] = [];
for (const row of data.agencies) {
  const g = govFor(row.agency);
  if (!g) {
    lost.push(row.agency);
    continue;
  }
  const now = fromResearch(data, row, { id: g.id, name: heldPolicy({ name: g.name, state })?.agency ?? g.name, state, entity: g.entity_type }, copies);
  const path = foundPath(g.id);
  const out = mergeFound(existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as FoundFile) : null, now);
  const held = heldLines({ name: g.name, state });
  const same = now.rules.filter((r) => held.some((h) => h.quote && samePassage(h.quote, r.quote))).length;
  [rules, checked, known] = [rules + now.rules.length, checked + now.rules.filter((r) => !r.doubts.length).length, known + same];
  console.log(`${row.agency} -> ${g.name} (${g.id}): ${now.rules.length} passages, ${now.rules.filter((r) => !r.doubts.length).length} found in Agora's copy, ${same} already a rule. ${out.wanted.filter((w) => w.status !== "read").length} documents to find.`);
  if (args.includes("--dry")) continue;
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(out, null, 1)}\n`);
}
console.log(`\n${rules} passages from ${data.agencies.length - lost.length} agencies. ${checked} checked against a kept copy, ${known} already a rule.${lost.length ? ` Not in the directory, so not loaded: ${lost.join("; ")}.` : ""}`);
