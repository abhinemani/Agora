// Opens every document a local rule rests on and says which ones changed. No model and no cost. It changes nothing on file:
// a changed document is read again with `npm run analyze`, and a person checks what it says.
//
//   npm run watch:rules                          every local document
//   npm run watch:rules -- --state TX            one state's
//   npm run watch:rules -- --all                 state laws too
//   npm run watch:rules -- --out report.md       keep the report as a file
//
// One page at a time for each site, after its robots.txt. It exits with 0 whatever it finds; the workflow reads the report.

import { writeFileSync } from "node:fs";
import { allRoutes } from "../lib/buy-routes";
import { readBuffer } from "../lib/doc-fetch";
import { acceptedIn, foundFiles } from "../lib/found-rules";
import { LOCAL_POLICIES } from "../lib/local-rules";
import { allowedBy, look, type Seen, type Watched } from "../lib/rule-watch";

const args = process.argv.slice(2);
const one = (name: string) => (args.includes(`--${name}`) ? (args[args.indexOf(`--${name}`) + 1] ?? "") : "");
const state = one("state").toUpperCase();
/** These bar every program (checked by hand; see CLAUDE.md), so not even their robots.txt is asked for. */
const BARRED = ["library.municode.com", "codelibrary.amlegal.com", "aurora.municipal.codes", "phoenix.municipal.codes", "www.oklegislature.gov", "www.pacodeandbulletin.gov"];
const AGENT = "Mozilla/5.0 (compatible; AgoraRulesWatch/1.0)";
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

const list = new Map<string, Watched>();
const add = (url: string | null, label: string, id: string, quote: string | null) => {
  if (!url || !quote) return;
  const at = url.split("#")[0];
  const w = list.get(at) ?? { url: at, label, quotes: [] };
  if (!w.quotes.some((q) => q.id === id)) w.quotes.push({ id, quote });
  list.set(at, w);
};
for (const p of LOCAL_POLICIES) if (!state || p.state === state) for (const r of p.rules) if (r.source.how === "official") add(r.source.url, r.source.label, r.id, r.quote);
for (const r of allRoutes()) if ((r.gov || args.includes("--all")) && (!state || r.state === state) && r.how === "official") add(r.source.url, r.source.label, r.id, r.quote);
for (const f of foundFiles()) if (!state || f.state === state) for (const r of acceptedIn(f)) { const d = f.docs.find((x) => x.id === r.doc); add(d?.url ?? null, d?.label ?? "", r.id, r.quote); }

const get = (url: string) => fetch(url, { headers: { "User-Agent": AGENT }, redirect: "follow", signal: AbortSignal.timeout(45_000) });
async function site(host: string, docs: Watched[]): Promise<[Watched, Seen][]> {
  const person = (why: string) => docs.map((d): [Watched, Seen] => [d, { state: "person", why }]);
  if (BARRED.includes(host)) return person("The site doesn't let a program read it.");
  let robots = "";
  try {
    const r = await get(`https://${host}/robots.txt`);
    // No robots.txt bars nothing. One that can't be read is taken as a no.
    if (r.ok && /text\/plain/.test(r.headers.get("content-type") ?? "")) robots = await r.text();
    else if (r.status !== 404 && r.status !== 410) return person(`Its robots.txt couldn't be read (${r.status}), so nothing was opened.`);
  } catch (e) {
    return docs.map((d) => [d, { state: "error", why: `The site didn't answer (${(e as Error).message}).` }]);
  }
  const out: [Watched, Seen][] = [];
  for (const d of docs) {
    const u = new URL(d.url);
    if (!allowedBy(robots, u.pathname + u.search)) {
      out.push([d, { state: "person", why: "Its robots.txt bars this page." }]);
      continue;
    }
    try {
      const r = await get(d.url);
      if (new URL(r.url).hostname !== host) out.push([d, { state: "person", why: "It now sends readers to another site." }]);
      else if (r.status === 404 || r.status === 410) out.push([d, { state: "person", why: "The page is gone. Look for its new address." }]);
      else if (!r.ok) out.push([d, { state: "person", why: `The site refused (${r.status}).` }]);
      else {
        const type = r.headers.get("content-type") ?? "";
        const body = Buffer.from(await r.arrayBuffer());
        const text = /html|text\/plain/.test(type) ? body.toString("utf8").replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<[^>]+>/g, " ").replace(/&nbsp;|&#160;/g, " ").replace(/&sect;|&#167;/g, "§").replace(/&amp;/g, "&").replace(/&[lr]dquo;|&quot;/g, '"').replace(/&[lr]squo;|&#39;/g, "'") : (await readBuffer(body, /pdf/.test(type) || /\.pdf$/i.test(u.pathname) ? "document.pdf" : "document.docx")).map((p) => p.text).join("\n");
        out.push([d, look(text, d)]);
      }
    } catch (e) {
      out.push([d, { state: "error", why: (e as Error).message }]);
    }
    await pause(1_500);
  }
  return out;
}

(async () => {
  const hosts = new Map<string, Watched[]>();
  for (const w of list.values()) hosts.set(new URL(w.url).hostname, [...(hosts.get(new URL(w.url).hostname) ?? []), w]);
  const seen = (await Promise.all([...hosts].map(([h, d]) => site(h, d)))).flat();
  const of = (s: Seen["state"]) => seen.filter(([, x]) => x.state === s);
  const line = ([w, s]: [Watched, Seen]) => `- [${w.label}](${w.url}): ${s.state === "changed" ? `${s.gone.length} of ${w.quotes.length} quotes aren't in it any more (${s.gone.join(", ")})` : "why" in s ? s.why : ""}`;
  const report = [
    `Agora opened ${of("same").length + of("changed").length} of the ${seen.length} documents its rules rest on.`,
    `\n## Changed: read again (${of("changed").length})\n`, ...of("changed").map(line),
    `\n## A person has to look (${of("person").length})\n`, ...of("person").map(line),
    `\n## Didn't open this time (${of("error").length})\n`, ...of("error").map(line),
    `\n## The same (${of("same").length})\n`, ...of("same").map(([w]) => `- [${w.label}](${w.url}): ${w.quotes.length} quote${w.quotes.length === 1 ? "" : "s"}`),
  ].join("\n");
  console.log(report);
  if (one("out")) writeFileSync(one("out"), `${report}\n`);
  if (process.env.GITHUB_OUTPUT) writeFileSync(process.env.GITHUB_OUTPUT, `changed=${of("changed").length}\n`, { flag: "a" });
})();
