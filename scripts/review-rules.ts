// A person's answers on the rules the reader found (seed/rules/found/). Nothing found counts until it is accepted here.
//
//   npm run review:rules -- --agency gov_tx_plano                          list what waits, with its words
//   npm run review:rules -- --agency gov_tx_plano --about amount           only one subject (amount, approve, contract, exempt, special, paper, fit)
//   … --ok 1a2b3c4d5e,…                                                    accept rules: they join the rulebook
//   … --ok 1a2b3c4d5e --as quotes                                          accept one as a line that decides purchases
//                                                                          (discretion, quotes, formal, approval, coop, federal, paperwork)
//   … --no 1a2b3c4d5e --why "It is about selling surplus"                  turn one down
//
// It rewrites seed/rules/accepted.json, which lib/local-rules.ts reads, for agencies nobody has read by hand.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { answer, KINDS, policyOf } from "../lib/found-review";
import { foundFiles, foundPath, heldLines, samePassage, type FoundFile } from "../lib/found-rules";
import type { LocalPolicy } from "../lib/local-rules";
import type { RuleKind } from "../lib/types";

const args = process.argv.slice(2);
const one = (name: string) => (args.includes(`--${name}`) ? (args[args.indexOf(`--${name}`) + 1] ?? "") : "");
const ACCEPTED = "seed/rules/accepted.json";
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

try {
  const id = one("agency");
  if (!id || !existsSync(foundPath(id))) throw new Error(`Pass --agency with one of: ${foundFiles().map((f) => f.id).join(", ")}`);
  let f = JSON.parse(readFileSync(foundPath(id), "utf8")) as FoundFile;
  const held = heldLines({ name: f.agency, state: f.state });
  const ok = one("ok").split(",").filter(Boolean), no = one("no").split(",").filter(Boolean), as = (one("as") || undefined) as RuleKind | undefined;
  if (as && !KINDS.includes(as)) throw new Error(`--as is one of ${KINDS.join(", ")}.`);
  if (ok.length || no.length) {
    const on = new Date().toISOString().slice(0, 10);
    for (const r of ok) f = answer(f, r, { ok: true, as, why: one("why") || undefined, on });
    for (const r of no) f = answer(f, r, { ok: false, why: one("why"), on });
    writeFileSync(foundPath(id), `${JSON.stringify(f, null, 1)}\n`);
    // An agency read by hand keeps that reading: its accepted rules are listed beside it.
    const files = (JSON.parse(readFileSync(ACCEPTED, "utf8")) as LocalPolicy[]);
    const byHand = held.length > 0 && !files.some((p) => p.agency === f.agency && p.state === f.state);
    const mine = byHand ? null : policyOf(f);
    writeFileSync(ACCEPTED, `${JSON.stringify([...files.filter((p) => !(p.agency === f.agency && p.state === f.state)), ...(mine ? [mine] : [])], null, 1)}\n`);
    console.log(`${ok.length} accepted, ${no.length} turned down. ${f.rules.filter((r) => !r.review).length} still wait.${mine ? ` ${f.agency} now has a policy of ${mine.rules.length} lines.` : ""}`);
  } else {
    const wait = f.rules.filter((r) => !r.review && (!one("about") || r.about === one("about")));
    for (const r of wait) {
      const twin = held.find((h) => samePassage(h.quote, r.quote));
      const a = r.amount ? [r.amount.from === null ? "" : `${r.amount.above ? "over" : "from"} ${usd(r.amount.from)}`, r.amount.to === null ? "" : `${r.amount.through ? "up to" : "under"} ${usd(r.amount.to)}`].filter(Boolean).join(", ") : "";
      console.log(`${r.id}  ${r.about} / ${r.does}  ${r.name}${a ? `  [${a}]` : ""}${r.quotes ? `  [${r.quotes} quotes]` : ""}${r.approver ? `  [${r.approver}]` : ""}${twin ? `  (already on file: ${twin.id})` : ""}`);
      if (r.lead) console.log(`    lead: ${r.lead}`);
      console.log(`    “${r.quote}” ${r.cite ?? ""}`);
      for (const d of r.doubts) console.log(`    DOUBT: ${d}`);
    }
    console.log(`\n${wait.length} waiting${one("about") ? ` on ${one("about")}` : ""} of ${f.rules.length}. ${wait.filter((r) => r.doubts.length).length} have a doubt and can't be accepted as they are.`);
  }
} catch (e) {
  console.error((e as Error).message);
  process.exit(1);
}
