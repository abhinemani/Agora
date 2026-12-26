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
import { acceptedIn, foundFiles } from "../lib/found-rules";
import { LOCAL_POLICIES } from "../lib/local-rules";
import { openPage } from "../lib/open-page";
import { look, type Seen, type Watched } from "../lib/rule-watch";

const args = process.argv.slice(2);
const one = (name: string) => (args.includes(`--${name}`) ? (args[args.indexOf(`--${name}`) + 1] ?? "") : "");
const state = one("state").toUpperCase();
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

async function site(docs: Watched[]): Promise<[Watched, Seen][]> {
  const out: [Watched, Seen][] = [];
  for (const d of docs) {
    const got = await openPage(d.url);
    out.push([d, got.state === "open" ? look(got.text, d) : got]);
    if (got.state === "open") await pause(1_500);
  }
  return out;
}

(async () => {
  const hosts = new Map<string, Watched[]>();
  for (const w of list.values()) hosts.set(new URL(w.url).hostname, [...(hosts.get(new URL(w.url).hostname) ?? []), w]);
  const seen = (await Promise.all([...hosts].map(([, d]) => site(d)))).flat();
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
