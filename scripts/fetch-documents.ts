// Downloads the documents and web pages in research/document-links.csv that aren't kept yet, and logs what became of each one
// in research/download-results/. No model and no cost. It asks each site's robots.txt first, takes one page at a time from a
// site with a pause between, and leaves alone every site that bars programs or turns one away: those are for a person.
// Run: npm run fetch:documents -- [--pages] [--no-metro | --metro <name>] [--hosts <file>] [--max <n>] [--mb <total>] [--log <name>]
//   --pages takes web pages too; --hosts keeps to the sites listed in a file, one a line; --retry tries once more the sites that
//   didn't answer or were busy, and --again every link that failed; --list only says what it would take.

import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { isBarred } from "../lib/link-sort";
import { allowedBy } from "../lib/rule-watch";
import { csv, readTable, type Cells } from "./research-tables";

const args = process.argv.slice(2);
const one = (name: string) => (args.includes(`--${name}`) ? (args[args.indexOf(`--${name}`) + 1] ?? "") : "");
const AGENT = "Mozilla/5.0 (compatible; AgoraRulesWatch/1.0)";
const OUT = "research/documents";
const LOG = `research/download-results/${one("log") || `${new Date().toISOString().slice(0, 10)}-fetched`}.csv`;
/** GitHub refuses a file over 100 MB. */
const MAX_BYTES = 95 * 1024 * 1024;
const AT_ONCE = 12;
let room = Number(one("mb") || 1_500) * 1024 * 1024;

const only = one("hosts") ? new Set(readFileSync(one("hosts"), "utf8").split("\n").map((h) => h.trim()).filter(Boolean)) : null;
const RESULTS = "research/download-results";
/** A site that was slow, busy or broken that day is worth one more try. */
const BUSY = /didn't answer|\((429|500|502|503)\)/;
const tried = new Set(readdirSync(RESULTS).filter((f) => f.endsWith(".csv")).flatMap((f) => readTable(join(RESULTS, f))).filter((r) => !r.kept_at && !(args.includes("--retry") && BUSY.test(r.reason))).map((r) => r.link));
const wanted = readTable("research/document-links.csv")
  .filter((r) => r.saved === "no" && (r.sort === "file" || (args.includes("--pages") && r.sort === "page")))
  // A link that was tried and failed is left for a person to look up, unless a second try is asked for.
  .filter((r) => args.includes("--again") || !tried.has(r.link))
  .filter((r) => (args.includes("--no-metro") ? !r.metro : !one("metro") || r.metro === one("metro")))
  .filter((r) => !only || only.has(new URL(r.link).hostname))
  // What a rule in the app rests on comes first, then files before pages.
  .sort((a, b) => Number(b.rule === "yes") - Number(a.rule === "yes") || a.sort.localeCompare(b.sort))
  .slice(0, Number(one("max")) || undefined);

const sites = new Map<string, Cells[]>();
for (const r of wanted) sites.set(new URL(r.link).hostname, [...(sites.get(new URL(r.link).hostname) ?? []), r]);
console.log(`${wanted.length} links on ${sites.size} sites`);
if (args.includes("--list")) process.exit(0);

const hashOf = (b: Buffer) => createHash("sha256").update(b).digest("hex");
const filesIn = (d: string): string[] => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesIn(join(d, e.name)) : [join(d, e.name)])) : []);
/** Everything already kept, so the same file under another address is stored once. */
const held = new Map(["seed/rules/source", "seed/agencies/source", OUT].flatMap(filesIn).map((f) => [hashOf(readFileSync(f)), f]));

const results: Cells[] = existsSync(LOG) ? readTable(LOG) : [];
const write = () => { mkdirSync(dirname(LOG), { recursive: true }); writeFileSync(LOG, csv(["link", "kept_at", "reason", "bytes", "note"], results)); };
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));
const slug = (s: string, n: number) => s.normalize("NFKD").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, n).replace(/-+$/, "");

const NO_ANSWER = "Tried: the site didn't answer";
const BLOCKED = "Not tried: the machine that ran this isn't allowed to reach the site";
/** A cloud session's own network turned the request away, so it says nothing about the site. */
const blocked = (e: unknown) => /proxy response \(40\d\)|tunnel.*40\d/i.test(`${(e as Error).message} ${String((e as Error).cause ?? "")}`);

const robots = new Map<string, Promise<string | { no: string }>>();
/** A site's robots.txt, or why the site can't be opened. No robots.txt bars nothing; one that can't be read is taken as a no. */
function rulesOf(host: string) {
  const had = robots.get(host);
  if (had) return had;
  const asked = (async () => {
    if (isBarred(host.replace(/^www\./, ""))) return { no: "The site bars automated reading" };
    try {
      const r = await fetch(`https://${host}/robots.txt`, { headers: { "User-Agent": AGENT }, signal: AbortSignal.timeout(30_000) });
      if (isBarred(new URL(r.url).hostname)) return { no: "The site's robots.txt is kept by a host that bars automated reading" };
      if (r.status === 404 || r.status === 410) return "";
      const text = await r.text();
      if (!r.ok) return { no: `The site's robots.txt couldn't be read (${r.status})` };
      // Some sites answer every unknown address with a web page: that is no robots.txt, unless it is a person check.
      if (/^\s*</.test(text)) return /captcha|just a moment|verify you|access denied/i.test(text) ? { no: "The site shows a person check" } : "";
      return text;
    } catch (e) {
      return { no: blocked(e) ? BLOCKED : NO_ANSWER };
    }
  })();
  robots.set(host, asked);
  return asked;
}

/** The kind of file it is, by its own first bytes, whatever the site calls it. */
function kindOf(body: Buffer, link: string): string | null {
  const head = body.subarray(0, 1024).toString("latin1");
  if (head.includes("%PDF-")) return "pdf";
  if (head.startsWith("PK")) {
    const names = body.toString("latin1");
    return names.includes("word/document.xml") ? "docx" : names.includes("xl/workbook.xml") ? "xlsx" : names.includes("ppt/presentation.xml") ? "pptx" : null;
  }
  if (head.startsWith("\xd0\xcf\x11\xe0")) return /\.xls\b/i.test(link) ? "xls" : /\.ppt\b/i.test(link) ? "ppt" : "doc";
  return /<(!doctype html|html|head|body)/i.test(head) || /<(html|body)/i.test(body.subarray(0, 20_000).toString("latin1")) ? "html" : null;
}
const wordsOf = (html: string) => html.replace(/<(script|style|noscript|svg)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/\s+/g, " ").trim();
/** What must never go into a public repository: a private person's number. An office's phone or address is part of the document. */
const PRIVATE = /\b(?:ssn|social security (?:number|no\.?|#))\D{0,20}\d{3}-\d{2}-\d{4}\b|\bdate of birth\W{0,5}\d{1,2}[/-]\d{1,2}[/-](?:19|20)\d{2}/i;
function textOf(body: Buffer, kind: string): string {
  if (kind === "html") return wordsOf(body.toString("utf8"));
  if (kind !== "pdf") return "";
  try { return execFileSync("pdftotext", ["-", "-"], { input: body, maxBuffer: 200 * 1024 * 1024, stdio: ["pipe", "pipe", "ignore"] }).toString("utf8"); } catch { return ""; }
}

async function take(r: Cells): Promise<Cells> {
  const no = (reason: string): Cells => ({ link: r.link, kept_at: "", reason });
  const byHand = (why: string) => no(`A person has to save it. ${why}`);
  let at = new URL(r.link);
  let res: Response;
  try {
    // Each redirect is followed by hand, so a site it leads to is asked for its own rules too.
    for (let hop = 0; ; hop++) {
      const rules = await rulesOf(at.hostname);
      if (typeof rules !== "string") return rules.no === NO_ANSWER || rules.no === BLOCKED ? no(rules.no) : byHand(rules.no);
      if (!allowedBy(rules, at.pathname + at.search)) return byHand("The site's robots.txt bars this page");
      res = await fetch(at, { headers: { "User-Agent": AGENT }, redirect: "manual", signal: AbortSignal.timeout(120_000) });
      const next = res.headers.get("location");
      if (next && /^(unblock|captcha|challenge|validate)\./.test(new URL(next, at).hostname)) return byHand("The site shows a person check");
      if (res.status < 300 || res.status > 399 || !next) break;
      if (hop === 6) return no("Tried: the link sends readers round in circles");
      at = new URL(next, at);
    }
    if (res.status === 404 || res.status === 410) return no(`Tried: the page is gone (${res.status}). Look for its new address`);
    if (!res.ok) return res.status === 401 || res.status === 403 || res.status === 429 ? byHand(`The site refused (${res.status})`) : no(`Tried: the site answered with an error (${res.status})`);
    if (Number(res.headers.get("content-length") ?? 0) > MAX_BYTES) return no("Over 95 MB, more than GitHub takes in one file");
    let body = Buffer.from(await res.arrayBuffer());
    if (body.length > MAX_BYTES) return no("Over 95 MB, more than GitHub takes in one file");
    const kind = kindOf(body, r.link);
    if (!kind) return no(`Tried: not a kind of file Agora keeps (${res.headers.get("content-type") ?? "unknown"})`);
    if (kind === "pdf" && !body.subarray(-8192).toString("latin1").includes("%%EOF")) return no("Tried: the PDF arrived cut short");
    const text = textOf(body, kind);
    if (kind === "html") {
      const title = body.toString("utf8").match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "";
      if (/just a moment|attention required|captcha|are you (a )?(human|robot)|verify/i.test(title)) return byHand("The site shows a person check");
      if (/access denied|not found|\b40[34]\b|forbidden|sign in|log ?in|page unavailable/i.test(title)) return no("Tried: the site sent an error or a sign-in page");
      if (r.sort === "file") return no("Tried: the site sent a web page instead of the file");
      if (text.length < 600) return byHand("The page has almost no text without a browser");
    }
    if (PRIVATE.test(text)) return no("Not kept yet: it may hold a private person's number. A person should look first");
    // A page's words are what is kept. Its scripts hold the site's own keys and counters, which don't belong in this repository.
    if (kind === "html") body = Buffer.from(body.toString("utf8").replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<(iframe|input|form)\b[^>]*>/gi, ""));
    const hash = hashOf(body), same = held.get(hash);
    if (same) return { link: r.link, kept_at: same, reason: "", bytes: String(body.length), note: "The same file as one already kept" };
    if (body.length > room) return no("Not tried again: this run reached its size limit");
    room -= body.length;
    const folder = join(OUT, slug(r.metro || r.state || "national", 40));
    mkdirSync(folder, { recursive: true });
    const name = [slug(r.agency, 50), slug(/^(to save by hand|second source|main document|source|link|$)/i.test(r.document) ? basename(at.pathname).replace(/\.\w+$/, "") : r.document, 70)].filter(Boolean).join("-") || hash.slice(0, 12);
    let file = join(folder, `${name}.${kind}`);
    if (existsSync(file)) file = join(folder, `${name}-${hash.slice(0, 6)}.${kind}`);
    writeFileSync(file, body);
    held.set(hash, file);
    return { link: r.link, kept_at: file, reason: "", bytes: String(body.length), note: kind === "pdf" && text.trim().length < 200 ? "A scan: it holds no readable text" : "" };
  } catch (e) {
    return no(blocked(e) ? BLOCKED : /abort|timeout/i.test(String(e)) ? "Tried: the site took too long" : NO_ANSWER);
  }
}

async function main() {
  const queue = [...sites.values()];
  let done = 0;
  await Promise.all(Array.from({ length: AT_ONCE }, async () => {
    for (let site = queue.shift(); site; site = queue.shift()) {
      for (const r of site) {
        const got = await take(r);
        results.push(got);
        if (++done % 25 === 0) { write(); console.log(`${done} of ${wanted.length}`); }
        await pause(2_000);
      }
    }
  }));
  write();
  const kept = results.filter((r) => r.kept_at);
  console.log(`${kept.length} kept (${Math.round(kept.reduce((n, r) => n + Number(r.bytes ?? 0), 0) / 1048576)} MB), ${results.length - kept.length} not. Log: ${LOG}`);
  const why: Record<string, number> = {};
  for (const r of results) if (!r.kept_at) why[r.reason] = (why[r.reason] ?? 0) + 1;
  for (const [w, n] of Object.entries(why).sort((a, b) => b[1] - a[1])) console.log(`  ${n} ${w}`);
}
void main();
