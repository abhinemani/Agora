// Writes research/document-links.csv: every document link the stored research names, once each, with where it is kept or why
// it isn't. A link counts as saved only when a README lists a file under that address and the file is there.
// Whoever downloads documents leaves a CSV in research/download-results/ with the columns link, kept_at and reason, and
// its reason replaces the one the research gave.
// Run: npm run index:links

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { sortLink, SORT_NAMES, type LinkSort } from "../lib/link-sort";
import { heldDocuments } from "./document-index-build";
import { csv, readTable, type Cells } from "./research-tables";

const UNTRIED = "Not downloaded yet";
const RESULTS = "research/download-results";
const OUT = "research/document-links.csv";
const COLUMNS = ["saved", "state", "metro", "agency", "document", "date", "link", "kept_at", "reason", "sort", "rule", "named_in"];

/** One address, however it was written. */
const keyOf = (link: string) => {
  let s = link.trim().replace(/#.*$/, "");
  try { s = decodeURIComponent(s); } catch { /* A stray percent sign: compare it as it is. */ }
  return s.replace(/^https?:\/\/(www\.)?/i, "").replace(/[?/]+$/, "").replace(/\s+/g, " ").toLowerCase();
};
const kept = new Map<string, string>();
for (const d of heldDocuments()) for (const m of d.link.matchAll(/https?:\/\/[^\s)<>]+/g)) if (existsSync(d.path)) kept.set(keyOf(m[0]), d.path);
const why = new Map<string, string>();
for (const f of existsSync(RESULTS) ? readdirSync(RESULTS).filter((x) => x.endsWith(".csv")).sort() : []) {
  for (const r of readTable(join(RESULTS, f))) {
    if (r.kept_at && existsSync(r.kept_at)) kept.set(keyOf(r.link), r.kept_at);
    else if (r.reason) why.set(keyOf(r.link), r.reason);
  }
}
const log = JSON.parse(readFileSync("research/agora-notes/download-results.json", "utf8")) as Record<string, { ok: boolean; why?: string }>;
for (const [link, r] of Object.entries(log)) if (!r.ok && !why.has(keyOf(link))) why.set(keyOf(link), `A download was tried and failed: ${r.why?.trim() ?? "no reason logged"}`);

/** Every address a rule, a membership or a contract in the app names, so what the app rests on can be fetched first. */
const RESTS_ON = ["seed/rules", "seed/rules/found", "seed/coops", "seed/agencies"].flatMap((d) => readdirSync(d).filter((f) => f.endsWith(".json")).map((f) => join(d, f)));
RESTS_ON.push(...readdirSync("lib").filter((f) => /^(local-rules|region|agency-contracts|memberships).*\.ts$/.test(f)).map((f) => join("lib", f)));
const inApp = new Set(RESTS_ON.flatMap((f) => [...readFileSync(f, "utf8").matchAll(/https?:\/\/[^\s"'`<>\\]+/g)].map((m) => keyOf(m[0]))));

const files = readTable("research/received/files.csv");
// Links found later, mostly the same document on another official site that lets programs read it.
if (existsSync("research/found-links.csv")) files.push({ package: "found-later", file: "source-list.csv", kept_at: "research/found-links.csv" });
const seen = new Set<string>();
const rows = new Map<string, Cells & { from: string }>();
const counts: Record<string, { links: number; saved: number }> = {};
for (const f of files) {
  const name = basename(f.file);
  const list = /^Source documents - all links.*\.json$/.test(name) ? "json" : /^(source|downloads)-list\.csv$|_documents\.csv$|^Sources\.csv$/.test(name) ? "csv" : /Documents to download\.tsv$/.test(name) ? "tsv" : null;
  if (!list || seen.has(f.kept_at)) continue;
  seen.add(f.kept_at);
  const entries: Cells[] =
    list === "json" ? (JSON.parse(readFileSync(f.kept_at, "utf8")) as Cells[])
    : list === "csv" ? readTable(f.kept_at).map((e) => (e["direct link"] ? { ...e, link: e["direct link"], document: e["document title"], how_to_get_it: "" } : e))
    : readFileSync(f.kept_at, "utf8").split("\n").filter(Boolean).map((l) => l.split("\t")).map(([metro, document, link]) => ({ metro, document, link }));
  const from = `${f.package}/${name}`;
  counts[from] = { links: 0, saved: 0 };
  for (const e of entries) {
    if (!/^https?:/.test(e.link?.trim() ?? "")) continue;
    counts[from].links++;
    const key = keyOf(e.link), at = kept.get(key), had = rows.get(key);
    if (at) counts[from].saved++;
    if (had) {
      if (!had.from.split("; ").includes(from)) had.from += `; ${from}`;
      for (const c of ["state", "metro", "agency", "date"]) had[c] ||= e[c] ?? "";
      if (!at && !why.has(key) && had.reason === UNTRIED) had.reason = reasonOf(e);
      continue;
    }
    rows.set(key, { saved: at ? "yes" : "no", state: e.state ?? "", metro: e.metro ?? "", agency: e.agency ?? "", document: e.document ?? e.title ?? "", date: e.date ?? "", link: e.link.trim(), kept_at: at ?? "", reason: at ? "" : why.get(key) ?? reasonOf(e), from });
  }
}
/** What the research itself said about getting it, in one plain line. */
function reasonOf(e: Cells): string {
  const how = e.how_to_get_it ?? "";
  if (/^save by hand/i.test(how)) return `A person has to save it. ${how.replace(/^save by hand[.;:]?\s*/i, "")}`.trim();
  if (e.reason_not_saved) return e.reason_not_saved === "web page only" ? "A web page, with no file to download" : `Not saved: ${e.reason_not_saved}`;
  if (e.kind === "Web page" || e.looks_like_pdf === "no") return "A web page. Not saved yet";
  return UNTRIED;
}

const all = [...rows.values()].sort((a, b) => `${a.state}|${a.metro}|${a.agency}|${a.document}`.localeCompare(`${b.state}|${b.metro}|${b.agency}|${b.document}`));
writeFileSync(OUT, csv(COLUMNS, all.map((r) => ({ ...r, sort: r.saved === "yes" ? "" : sortLink(r.link, r.reason), rule: inApp.has(keyOf(r.link)) ? "yes" : "", named_in: r.from }))));
for (const [from, c] of Object.entries(counts)) console.log(`${from}: ${c.links} links, ${c.saved} saved`);
const saved = all.filter((r) => r.saved === "yes").length;
console.log(`${all.length} different links: ${saved} saved, ${all.length - saved} not, each with its reason.`);
for (const s of Object.keys(SORT_NAMES) as LinkSort[]) {
  const mine = all.filter((r) => r.saved === "no" && sortLink(r.link, r.reason) === s);
  console.log(`  ${mine.length} ${s}: ${SORT_NAMES[s]}. The app rests on ${mine.filter((r) => inApp.has(keyOf(r.link))).length} of them.`);
}

// The part only a person can do, most useful first: what the app already names, then policies, manuals and codes, then the rest.
const POLICY = /purchas|procure|bidd?ing|contract|code|ordinance|policy|manual|charter|co-?op/i;
const score = (r: Cells) => (inApp.has(keyOf(r.link)) ? 4 : 0) + (/polic|manual|code|ordinance|regulation|handbook/i.test(`${r.document} ${r.reason}`) ? 2 : 0) + (POLICY.test(`${r.document} ${r.link}`) ? 1 : 0);
const byHand = all.filter((r) => r.saved === "no" && sortLink(r.link, r.reason) === "person" && URL.canParse(r.link));
const txshare = byHand.filter((r) => new URL(r.link).hostname.endsWith("txshare.org"));
const listed = byHand.filter((r) => !txshare.includes(r)).sort((a, b) => score(b) - score(a));
const first = listed.filter((r) => score(r) >= 6);
const row = (r: Cells) => `- [ ] [${[r.agency, /^to save by hand$/i.test(r.document) ? new URL(r.link).hostname.replace(/^www\./, "") : r.document].filter(Boolean).join(": ").replace(/[[\]]/g, "") || r.link}](${r.link.replaceAll("(", "%28").replaceAll(")", "%29").replaceAll(" ", "%20")})${r.metro || r.state ? `, ${r.metro || r.state}` : ""}. ${r.reason.replace(/^A person has to save it\.\s*/, "")}`;
/** The few a person picked as the most useful, in order. One that has since been saved drops off by itself. */
const picks = readTable("research/save-first.csv").flatMap((p) => all.filter((r) => r.link === p.link && r.saved === "no").slice(0, 1).map((r) => ({ ...r, reason: p.why })));
writeFileSync("research/save-by-hand.md", [
  "# Documents a person has to save",
  "",
  "These sites bar automated reading, ask for a sign-in or show a person check, so Agora never downloads them. Open each one, save the page or file, and attach it in the project. Written by `npm run index:links`.",
  "",
  `## The short list: ${picks.length} documents that would help most`, "", "If there is time for only a few, save these, from the top.", "", ...picks.map(row), "",
  `## Next: ${first.length} that a rule or an agency's page in Agora already names`, "", ...first.map(row), "",
  `## The other ${listed.length - first.length}, most useful first`, "", ...listed.slice(first.length).map(row), "",
  "## TXShare", "", `${txshare.length} files on [TXShare's site](https://txshare.org), which shows programs a check. Its contracts are already in Agora with their numbers, suppliers and dates; these are the papers behind them.`, "",
].join("\n"));
console.log(`${byHand.length} for a person: ${first.length} to start with, ${listed.length - first.length} more, ${txshare.length} on TXShare. See research/save-by-hand.md`);
