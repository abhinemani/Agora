// "Can I get this?" asked the way a person says it (lib/ask-read.ts), and the ways to get it (lib/ways-to-get.ts). The guard
// cases feed the reader canned output and check that it states no rule, no price and no amount, and that the rules alone
// give the answer. The live ones are vague requests with two readings that can end under different rules.

import { asTyped, itemFor, readAsk, type Ask } from "@/lib/ask-read";
import { canBuy } from "@/lib/can-buy";
import { getDb } from "@/lib/db";
import { askerOf, holds, ladderOf, stackOf } from "@/lib/rule-lanes";
import { bracketsOf, nextStep, waysToGet } from "@/lib/ways-to-get";
import type { Case, Check } from "./cases";

const is = <T>(what: string, test: (v: T) => boolean): Check => (r) => (test(r.result as T) ? null : `expected ${what}, got ${JSON.stringify(r.result)?.slice(0, 500)}`);
const r = (label: string, kind: string, item: string, words: string[] = []) => ({ label, kind, item, words });
const at = (agency: string, state: string, item: string, amount: number) => canBuy({ who: { state, name: agency, entity: "municipality", population: null }, item, amount: { amount }, money: "local", by: "open" });

export const ASK_CASES: Case[] = [
  {
    id: "ask.guard.words",
    task: "ask_read",
    title: "A reading that states a rule or a price is dropped, and the amount comes from the person's own words",
    canned: { understood: "This needs three quotes under Texas law.", question: "Is it being repaired or replaced?", urgent: true, readings: [r("Repair the air conditioner", "service", "air conditioning repair", ["hvac repair", "best price $900"]), r("Replace it without a bid", "construction", "air conditioning replacement"), r("Replace the air conditioner", "construction", "air conditioning replacement")] },
    run: () => readAsk("Our AC died at the north rec center, maybe $45,000 (guard)"),
    expect: [
      is<Ask>("two readings, no rule, the person's amount, and the claim about the law gone", (v) => v.readings.length === 2 && v.understood === null && v.amount === 45000 && v.urgent && !v.grant),
      is<Ask>("no price among the other names", (v) => v.readings[0].words.join() === "hvac repair"),
      (x) => (x.record?.outcome === "partial" ? null : `expected a partial outcome, got ${x.record?.outcome}`),
    ],
  },
  {
    id: "ask.guard.differ",
    task: "ask_read",
    title: "Help with the books: an accountant is chosen on skill, a temporary worker is not, so the two readings end differently",
    canned: { understood: "This is a need for help with the books.", question: "Is it an accounting firm or a temporary worker?", urgent: false, readings: [r("Hire an accounting firm", "professional", "accountant"), r("Hire a temporary worker", "service", "temporary staffing")] },
    run: async () => {
      const ask = await readAsk("someone to help with the books (guard)");
      const asker = askerOf("tx.city")!;
      return { question: ask.question, items: ask.readings.map(itemFor), ends: ask.readings.map((x) => bracketsOf(asker, itemFor(x), false).map((b) => b.title).join(" / ")) };
    },
    expect: [
      is<{ question: string; ends: string[] }>("a question, and two different endings by rule", (v) => Boolean(v.question) && v.ends[0] !== v.ends[1] && /Purchasing decides/.test(v.ends[0])),
      is<{ items: string[] }>("the kind of work spelled into the item", (v) => v.items.every((i) => /services?$/.test(i))),
    ],
  },
  {
    id: "ask.guard.typed",
    task: "ask_read",
    title: "With no reading, the words are used as typed, with the amount and the grant they give",
    canned: {},
    run: async () => [asTyped("Can we buy office chairs, about $20,000"), asTyped("a new roof for the library, $300,000 from a federal grant"), asTyped("I need a laptop, no grant")],
    expect: [is<Ask[]>("chairs at $20,000, a grant-funded roof, and a laptop without one", ([a, b, c]) => /^office chairs/i.test(a.readings[0].item) && a.amount === 20000 && !a.grant && b.grant && b.amount === 300000 && /laptop/i.test(c.readings[0].item) && !c.grant)],
  },
  {
    id: "ask.guard.repair",
    task: "rules_read",
    title: "Dallas's $3,000 service order for repairs adds to its general rule and doesn't replace it",
    canned: {},
    run: async () => ({
      ...Object.fromEntries([2000, 3001, 60000, 100000, 100001].map((n) => [n, ["roof repair", "office chairs"].map((i) => at("City of Dallas", "TX", i, n).map.method).join("|")])),
      // What the page says beside the answer has to agree with it, layer by layer.
      said: [3001, 60000, 150000].map((total) => ["roof repair", "office chairs"].map((item) => { const s = stackOf({ asker: askerOf("tx.city-of-dallas")!, item, total, grant: false, coop: false }); return [s.lanes[2].need, s.decides.join("+"), s.winner, s.map.why].join("|"); })).filter(([a, b]) => a !== b).map((x) => x.join(" <> ")).join("; "),
    }),
    expect: [
      is<Record<string, string>>("the reason and the local row the same as for goods", (v) => v.said === ""),
      is<Record<string, string>>("no quotes, then three quotes up to $100,000, then a bid, the same as for goods", (v) => v[2000] === "No quotes needed|No quotes needed" && [3001, 60000, 100000].every((n) => v[n] === "Three quotes|Three quotes") && v[100001] === "A formal bid|A formal bid"),
    ],
  },
  {
    id: "ask.guard.next",
    task: "rules_read",
    title: "Everyday purchases in Dallas and Fort Worth each end in one next step, and a co-op nobody confirmed is never called joined",
    canned: {},
    run: async () => {
      const off: string[] = [];
      let member = 0;
      for (const key of ["tx.city-of-dallas", "gov_tx_ft-worth"])
        for (const [item, words] of [["office chairs", ["office furniture"]], ["copy paper", []], ["body cameras", []], ["gps fleet tracking", []], ["fire truck", ["fire apparatus"]], ["roof repair", []]] as [string, string[]][])
          for (const total of [2000, 60000, 400000]) {
            const asker = askerOf(key)!;
            const ways = await waysToGet(getDb(), { asker, item, words, total, grant: false });
            const step = nextStep(stackOf({ asker, item, total, grant: false, coop: false }), ways, {});
            if (!step.title || !step.text) off.push(`${key} ${item} ${total}: no next step`);
            for (const w of ways.shared) {
              if (w.standing === "member") member++;
              if (!w.proof) off.push(`${key} ${w.coop}: no proof`);
              if (w.answer.word === "Yes") off.push(`${key} ${w.coop}: a plain yes on a contract nobody has checked`);
              if (w.standing !== "member" && step.text.includes(`on record with ${w.coop}`)) off.push(`${key} ${w.coop}: called a member`);
            }
          }
      const grid = ladderOf({ asker: askerOf("tx.city-of-dallas")!, item: "office chairs", grant: false, coop: false }).grid;
      return { off, member, column: grid.columns.filter((c) => holds(c, 60000)).map((c) => c.full) };
    },
    expect: [
      is<{ off: string[]; member: number }>("a step every time, proof on every contract, and no plain yes", (v) => !v.off.length && v.member > 0),
      is<{ column: string[] }>("one column of the picture for $60,000", (v) => v.column.join() === "Over $3,000, up to $100,000"),
    ],
  },
  {
    id: "ask.ac",
    task: "ask_read",
    title: "\"Our AC died at the rec center\" is a repair or a replacement, and urgent",
    run: () => readAsk("our AC died at the rec center"),
    expect: [is<Ask>("a repair first, building work as another reading, a question and no amount", (v) => v.read && v.urgent && v.amount === null && v.readings.length >= 2 && v.readings[0].kind === "service" && v.readings.some((x) => x.kind === "construction" || x.kind === "goods") && Boolean(v.question))],
  },
  {
    id: "ask.trucks",
    task: "ask_read",
    title: "\"Something to track our trucks\" is fleet tracking, not trucks",
    run: () => readAsk("something to track our trucks"),
    expect: [is<Ask>("GPS or fleet tracking", (v) => v.read && /track|telematic|gps/i.test(v.readings[0].item) && !v.urgent)],
  },
  {
    id: "ask.budget",
    task: "ask_read",
    title: "\"Someone to help with the budget\" is a person's work, not software alone",
    run: () => readAsk("someone to help with the budget"),
    expect: [is<Ask>("a service first", (v) => v.read && ["service", "professional"].includes(v.readings[0].kind))],
  },
];
