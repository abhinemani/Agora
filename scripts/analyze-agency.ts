// Finds and reads one agency's buying rules, and writes what it found to seed/rules/found/<directory id>.json for a person
// to check. Nothing it writes changes an answer: scripts/review-rules.ts records what a person accepts.
//
//   npm run analyze -- --agency gov_tx_plano --find                      start from its gap list, look for those documents online and read them
//   npm run analyze -- --agency gov_tx_dallas --doc "manual|Label|https://…|dallas-….pdf"   read a kept copy (repeatable)
//   npm run analyze -- --agency gov_tx_dallas --left                     read what the last search found and the limit left out
//   npm run analyze -- --agency gov_tx_dallas --recheck                  no reading, no cost: mark drafts, out-of-date figures and gaps again
//   … --dry                                                              say what it would read and cost, and stop
//   … --max 3                                                            stop before spending more than $3 (2 by default)
//
// A --doc is kind|label|address|file, with the file in seed/rules/source/ or a path of its own. Reading is billed to the
// API key, so it prints the estimate first. A page it opens online is saved under seed/rules/found/pages/ (not committed):
// check it for private people's details before keeping it in seed/rules/source/.

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { gatherDocs, kindOf, openAll, sitesOf, toSeek, wantedNow, type Gathered } from "../lib/agency-docs";
import { aiRecords } from "../lib/ai-log";
import { getGovernment, governmentDomains } from "../lib/directory";
import { readBuffer } from "../lib/doc-fetch";
import { namedIn, namedWanted, standingOf, withDoubts } from "../lib/found-checks";
import { compare, foundPath, heldLines, mergeFound, type FoundDoc, type FoundFile, type FoundRule } from "../lib/found-rules";
import { heldPolicy } from "../lib/local-rules";
import { flat } from "../lib/quote-text";
import { readAllRules, unturnedIn } from "../lib/rule-reader";

const args = process.argv.slice(2);
const all = (name: string) => args.flatMap((a, i) => (a === `--${name}` ? [args[i + 1] ?? ""] : []));
const has = (name: string) => args.includes(`--${name}`);
/** Dollars for a million tokens on the model the reader uses (checked December 26, 2026). A cached read is a twentieth. */
const PRICE = { input: 2, cache_write: 2.5, cache_read: 0.1, output: 10 };
const shaOf = (text: string) => createHash("sha256").update(flat(text)).digest("hex").slice(0, 16);
/** Measured on the Dallas County manual: about this much for each thousand characters, both looks included. */
const PER_THOUSAND = 0.0047;
/** The manual and the code first: they hold the amounts. */
const ORDER = ["manual", "code", "signers", "coop", "grants", "card", "other"];
const order = (kind: string) => ORDER.indexOf(kind);
const today = () => new Date().toISOString().slice(0, 10);
/** A search is billed at a cent, on top of the words. */
let searched = 0;
const spent = () => searched * 0.01 + aiRecords().reduce((n, r) => n + (r.tokens ? (Object.keys(PRICE) as (keyof typeof PRICE)[]).reduce((m, k) => m + (r.tokens![k] * PRICE[k]) / 1e6, 0) : 0), 0);

interface Source {
  kind: string;
  label: string;
  url: string | null;
  file: string | null;
  text: string;
}
const PAGE_LINE = /^\f?\s*((Page )?\d+|.*\bPage \d+ of \d+)\s*$/gm;
const tidy = (s: string, page = "\n") => s.replace(PAGE_LINE, (l) => (l.startsWith("\f") ? "\f" : "")).replace(/\f/g, page).replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n");
async function textOf(path: string, page = "\n"): Promise<string> {
  if (path.endsWith(".pdf")) return tidy(execFileSync("pdftotext", ["-layout", path, "-"], { encoding: "utf8", maxBuffer: 1 << 27, stdio: ["ignore", "pipe", "ignore"] }), page);
  if (/\.(txt|md)$/.test(path)) return tidy(readFileSync(path, "utf8"));
  return tidy((await readBuffer(readFileSync(path), basename(path))).map((p) => p.text).join("\n"));
}

(async () => {
  const id = all("agency")[0];
  const gov = getGovernment(id);
  if (!gov) throw new Error(`No government in the directory with the id ${id}.`);
  const who = { name: gov.name, state: gov.state, domain: gov.domain, entity: gov.entity_type };
  const max = Number(all("max")[0] ?? 2);
  const sources: Source[] = [];
  for (const d of all("doc")) {
    const [kind, label, url, file] = d.split("|");
    const path = [join("seed/rules/source", file ?? ""), file ?? ""].find((p) => p && existsSync(p) && !p.endsWith("/"));
    if (!path) throw new Error(`No such file: ${file}`);
    sources.push({ kind, label, url: url || null, file: path.startsWith("seed/rules/source") ? basename(path) : null, text: await textOf(path) });
  }
  if (has("find") && has("dry")) console.log("A search costs about $0.65, and each document it opens about $0.05 for ten pages.");
  const path = foundPath(gov.id);
  const had = existsSync(path) ? (JSON.parse(readFileSync(path, "utf8")) as FoundFile) : null;
  const law = heldPolicy(who);
  const sites = sitesOf([...governmentDomains(who), gov.domain, ...all("site")], [...(law?.rules ?? []).map((r) => r.source.url), law?.main.url, ...(had?.docs ?? []).map((d) => d.url)]);
  // What the rules on file say wasn't found may name a policy too.
  const listed = { label: "the list of what Agora couldn't find", url: null, names: namedIn((law?.missing ?? []).map((m) => `${m} (purchasing)`).join(" ")) };
  if (has("recheck")) {
    if (!had) throw new Error(`Nothing has been found for ${gov.name} yet.`);
    const docs: FoundDoc[] = [];
    for (const d of had.docs) {
      const text = d.file && existsSync(join("seed/rules/source", d.file)) ? await textOf(join("seed/rules/source", d.file)) : "";
      // An ordinance that research gave as an agency's main document is its code, and not the manual.
      const kind = d.kind === "manual" && kindOf(gov.entity_type, d.label, null) === "code" ? "code" : d.kind;
      docs.push({ ...d, kind, standing: standingOf(d.label, text) ?? undefined, names: text ? namedIn(text) : (d.names ?? []) });
    }
    const rules = had.rules.map((r) => withDoubts(r, docs.find((d) => d.id === r.doc) ?? {}, law));
    // A document that turned out not to be the rule leaves its place on the list open again.
    const real = (kind: string) => docs.some((d) => d.kind === kind && !d.standing);
    const wanted = had.wanted.filter((w) => !w.kind.startsWith("named:")).map((w) => (w.status === "read" && !real(w.kind) ? { ...w, status: "unsearched" as const, url: null, why: "Agora holds a paper about it, and not the document." } : w));
    const out = { ...had, docs, rules, wanted: [...wanted, ...namedWanted([listed, ...docs], had.wanted.some((w) => w.kind.startsWith("named:") && w.status === "missing"))] };
    writeFileSync(path, `${JSON.stringify(out, null, 1)}\n`);
    console.log(`${rules.filter((r) => r.doubts.length).length} of ${rules.length} rules carry a doubt. Still to find: ${toSeek(gov.entity_type, out.wanted).map((k) => k.name).join("; ") || "nothing"}.`);
    return;
  }
  if (has("find")) console.log(`Looking on ${sites.join(", ")}.`);
  if (has("find")) console.log(`Still to find for ${gov.name}: ${toSeek(gov.entity_type, had?.wanted).map((k) => k.name).join("; ") || "nothing"}.`);
  let gathered: Gathered | null = null;
  if ((has("find") && !has("dry")) || has("left")) {
    gathered = has("left") ? { ...(await openAll(gov.entity_type, had?.left ?? [])), elsewhere: [], searches: 0 } : await gatherDocs(who, had?.wanted, had?.docs.flatMap((d) => (d.url && d.sha ? [d.url] : [])), sites);
    if (!gathered) throw new Error("The search didn't finish. Nothing was written.");
    // The search is paid for, so what turned up elsewhere is named rather than lost.
    for (const u of gathered.passed) console.log(`Opened, with no amounts for buying: ${u}`);
    for (const l of gathered.leads) console.log(`${l.why} ${l.url}`);
    for (const u of gathered.elsewhere) console.log(`Not opened, because the site isn't known to be the agency's: ${u}  (add --site <host> if it is)`);
    const pages = join("seed/rules/found/pages", gov.id);
    mkdirSync(pages, { recursive: true });
    for (const p of gathered.pages) {
      const name = createHash("sha256").update(p.url).digest("hex").slice(0, 10);
      const path = join(pages, `${name}.${p.pdf ? "pdf" : "txt"}`);
      writeFileSync(path, p.pdf ? Buffer.from(p.pdf, "base64") : (p.text ?? ""));
      const whole = await textOf(path, "\f").catch(() => "");
      // A packet of memos or minutes runs long, and only its pages on buying are worth paying to read.
      const about = (standingOf(p.title, whole) || p.kind === "other") && whole.length > 40_000 ? whole.split("\f").filter((x) => unturnedIn(x, []).length || namedIn(x).length) : null;
      const text = (about ?? whole.split("\f")).join("\n");
      if (about) console.log(`Reading ${about.length} of its ${whole.split("\f").length} pages, the ones on buying: ${p.title}`);
      if (text.trim().length < 400) gathered.leads.push({ url: p.url, title: p.title, kind: p.kind, why: "It opened with no text to read. It may be a scan." });
      else sources.push({ kind: p.kind, label: p.title.trim() || p.url, url: p.url, file: null, text });
    }
    searched = gathered.searches;
    console.log(`${gathered.searches} searches turned up ${gathered.pages.length} pages worth reading, ${gathered.passed.length} with no amounts for buying, and ${gathered.leads.length} that didn't open. The search cost $${spent().toFixed(2)}.`);
  }
  // A document read before, and the same since, isn't paid for twice. Name it with --doc to read it again.
  if (gathered) {
    const old = new Map((had?.docs ?? []).filter((d) => !d.by).map((d) => [d.sha, d.label]));
    for (const s of [...sources]) {
      if (!s.url || !gathered.pages.some((p) => p.url === s.url) || !old.has(shaOf(s.text))) continue;
      console.log(`Read before and unchanged: ${s.label} ${s.url}`);
      sources.splice(sources.indexOf(s), 1);
    }
  }
  const chars = sources.reduce((n, s) => n + s.text.length, 0);
  const guess = (chars / 1000) * PER_THOUSAND;
  for (const s of sources) console.log(`- ${s.kind}: ${s.label} (${Math.round(s.text.length / 1000)}k characters) ${s.url ?? ""}`);
  console.log(`Reading them should cost about $${guess.toFixed(2)}.`);
  if (has("dry")) return;
  // The most telling documents are read first. One that would go over the limit is left, with its address, for another run.
  const last = (s: Source) => order(s.kind) + (standingOf(s.label, s.text) ? ORDER.length : 0);
  sources.sort((a, b) => last(a) - last(b) || a.text.length - b.text.length);
  const left: NonNullable<FoundFile["left"]> = [];
  let room = max - spent();
  for (const s of [...sources]) {
    const costs = (s.text.length / 1000) * PER_THOUSAND;
    if (costs <= room) {
      room -= costs;
      continue;
    }
    if (!gathered || !s.url) throw new Error(`That is over the $${max} limit. Pass --max with a larger one, or fewer documents. Nothing was written.`);
    console.log(`Left for another run (--left), to stay under $${max}: ${s.label}, about $${costs.toFixed(2)}. ${s.url}`);
    sources.splice(sources.indexOf(s), 1);
    left.push({ url: s.url, title: s.label, kind: s.kind });
    if (!standingOf(s.label, s.text)) gathered.leads.push({ url: s.url, title: s.label, kind: s.kind, why: "It opened, and reading it would have gone over the spending limit." });
  }

  const docs: FoundDoc[] = [];
  const rules: FoundRule[] = [];
  for (const s of sources) {
    const r = await readAllRules(s.text, who, s.label);
    if (!r) {
      console.log(`${s.label}: no answer came back. It stays unread.`);
      continue;
    }
    if (!r.ours) {
      console.log(`${s.label}: not this agency's, or not about buying. Left out.`);
      continue;
    }
    const doc = createHash("sha256").update(s.url ?? s.file ?? s.label).digest("hex").slice(0, 8);
    const kind = s.kind === "other" ? (kindOf(who.entity, s.label, s.url) ?? "other") : s.kind;
    docs.push({ id: doc, label: s.label, url: s.url, file: s.file, sha: shaOf(s.text), chars: s.text.length, dated: r.dated, read_on: today(), kind, unturned: r.unturned, dropped: r.dropped.length, unread_parts: r.unread, standing: standingOf(s.label, s.text) ?? undefined, names: namedIn(s.text) });
    rules.push(...r.rules.filter((x) => !rules.some((y) => y.id === x.id)).map((x) => withDoubts({ ...x, doc, review: null, seen_on: today() }, docs[docs.length - 1], law)));
    console.log(`${s.label}${{ draft: " [a draft]", describes: " [describes the rules]", purchase: " [a vote on one purchase]", none: "" }[docs[docs.length - 1].standing ?? "none"]}: ${r.rules.length} rules (${rules.filter((x) => x.doc === doc && x.doubts.length).length} with a doubt), ${r.dropped.length} thrown out, ${r.unturned.length} sentences with an amount in no rule${r.unread ? `, ${r.unread} of ${r.parts} parts unread` : ""}.`);
    // What is on file from this same document says how well the reading went.
    const page = flat(s.text);
    const held = heldLines(who).filter((h) => page.includes(flat(h.quote)));
    if (held.length) {
      const c = compare(held, r.rules);
      console.log(`  On file from this document: ${held.length}. Found again: ${c.both.length}. Missed: ${c.missed.map((m) => m.id).join(", ") || "none"}.`);
    }
  }
  const read = [...(had?.docs ?? []), ...docs];
  const now: FoundFile = { id: gov.id, agency: gov.name, state: gov.state, entity: gov.entity_type, read_on: today(), docs, rules, ...(left.length ? { left } : {}), wanted: [...wantedNow(gov.entity_type, read, gathered?.leads ?? null), ...namedWanted([listed, ...read], Boolean(gathered), gathered?.leads)] };
  const out = mergeFound(had, now);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(out, null, 1)}\n`);
  console.log(`\n${out.rules.length} rules on file for a person to check (${path}).`);
  for (const w of out.wanted) console.log(`- ${w.name}: ${w.status}${w.url ? ` ${w.url}` : ""}${w.why ? ` (${w.why})` : ""}`);
  console.log(`Spent $${spent().toFixed(2)}.`);
})().catch((e) => {
  console.error((e as Error).message);
  process.exit(1);
});
