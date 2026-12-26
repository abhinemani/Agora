// Guard cases for /data (lib/compiled.ts): the counts agree with each other, nobody is counted twice, and research that
// isn't loaded is never counted as read.

import { compiled, type Compiled } from "../lib/compiled";
import { foundFiles } from "../lib/found-rules";
import { LOCAL_POLICIES } from "../lib/local-rules";
import { METROS } from "../lib/metros";
import type { Case, Check } from "./cases";

const is = (what: string, test: (v: Compiled) => boolean): Check => (r) => (test(r.result as Compiled) ? null : `expected ${what}`);
const all = (c: Compiled) => [...c.metros.flatMap((m) => m.agencies), ...c.elsewhere];

export const COMPILED_CASES: Case[] = [
  {
    id: "compiled.guard.counts",
    task: "rules_read",
    title: "The data page's counts agree, and unloaded research isn't counted as read",
    canned: {},
    run: async () => compiled(),
    expect: [
      is("the layers to add up to the total", (c) => c.rules.federal + c.rules.state + c.rules.local === c.rules.total),
      is("the checks to add up to the total", (c) => c.rules.checked + c.rules.once + c.rules.excerpt === c.rules.total),
      is("every loaded metro area once", (c) => METROS.every((m) => c.metros.filter((x) => x.id === m.id && x.loaded).length === 1) && c.metros.filter((x) => x.loaded).length === METROS.length),
      is("no area both loaded and waiting", (c) => new Set(c.metros.map((m) => m.name.toLowerCase().replace(/[^a-z]/g, ""))).size === c.metros.length),
      is("every agency whose rules are held exactly once", (c) => all(c).filter((a) => a.key).length === new Set(all(c).flatMap((a) => a.key ?? [])).size && all(c).filter((a) => a.stage !== "received" && a.local > 0).length >= LOCAL_POLICIES.filter((p) => p.rules.length).length),
      is("every researched agency placed somewhere", (c) => all(c).filter((a) => a.stage !== "received").reduce((n, a) => n + a.waiting, 0) === foundFiles().reduce((n, f) => n + f.rules.filter((r) => !r.review).length, 0)),
      is("research that isn't loaded to carry no rules", (c) => all(c).filter((a) => a.stage === "received").every((a) => a.local === 0 && a.key === null)),
      is("the 50-state co-op pairs split by kind of proof, with bid participants and leads apart from members", ({ stateLists: s }) => s.member + s.signed + s.two_way + s.bidders + s.leads === s.pairs && s.bidders > 0 && s.leads > 0 && s.tied < s.agencies),
      is("every state, D.C. and Puerto Rico", (c) => c.states.length === 52),
    ],
  },
];
