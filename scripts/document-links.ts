// Writes research/document-links.csv: every document link the stored research names, once each, with where it is kept or why
// it isn't. A link counts as saved only when a README lists a file under that address and the file is there.
// Whoever downloads documents leaves a CSV in research/download-results/ with the columns link, kept_at and reason, and
// its reason replaces the one the research gave.
// Run: npm run index:links

import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { heldDocuments } from "./document-index-build";
import { csv, readTable, type Cells } from "./research-tables";

const UNTRIED = "Not downloaded yet";
const RESULTS = "research/download-results";
const OUT = "research/document-links.csv";
const COLUMNS = ["saved", "state", "metro", "agency", "document", "date", "link", "kept_at", "reason", "named_in"];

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

const files = readTable("research/received/files.csv");
const seen = new Set<string>();
const rows = new Map<string, Cells & { from: string }>();
const counts: Record<string, { links: number; saved: number }> = {};
for (const f of files) {
  const name = basename(f.file);
  const list = /^Source documents - all links.*\.json$/.test(name) ? "json" : /^(source|downloads)-list\.csv$/.test(name) ? "csv" : /Documents to download\.tsv$/.test(name) ? "tsv" : null;
  if (!list || seen.has(f.kept_at)) continue;
  seen.add(f.kept_at);
  const entries: Cells[] =
    list === "json" ? (JSON.parse(readFileSync(f.kept_at, "utf8")) as Cells[])
    : list === "csv" ? readTable(f.kept_at)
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
writeFileSync(OUT, csv(COLUMNS, all.map((r) => ({ ...r, named_in: r.from }))));
for (const [from, c] of Object.entries(counts)) console.log(`${from}: ${c.links} links, ${c.saved} saved`);
const saved = all.filter((r) => r.saved === "yes").length;
console.log(`${all.length} different links: ${saved} saved, ${all.length - saved} not, each with its reason.`);
const reasons = all.filter((r) => r.saved === "no").reduce<Record<string, number>>((n, r) => ({ ...n, [r.reason.split(/[.:]/)[0]]: (n[r.reason.split(/[.:]/)[0]] ?? 0) + 1 }), {});
console.log(Object.entries(reasons).sort((a, b) => b[1] - a[1]).map(([r, n]) => `  ${n} ${r}`).join("\n"));
