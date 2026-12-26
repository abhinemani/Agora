// Guard cases for the answer a person sees first: the price they typed decides it, a state's condition on a co-op's
// contract is in the headline, and what is suggested is the everyday thing they asked for. The governments are real and
// the purchases are made up.

import * as A from "../lib/actions";
import { inScope } from "../lib/db";
import { legwork } from "../lib/legwork";
import { memoOf, memoText } from "../lib/memo";
import type { Packet } from "../lib/packet";
import { plainFlags, ruleOf } from "../lib/route-words";
import { allStateRules } from "../lib/state-rules";
import { statedAmount } from "../lib/stated-amount";
import type { Buyer } from "../lib/types";
import { rulesFor } from "../lib/buying-rules";
import { decide } from "../lib/verdict";
import type { Case, Check } from "./cases";

const is = <T>(what: string, test: (v: T) => boolean): Check => (r) => (test(r.result as T) ? null : `expected ${what}`);
const city = (name: string, state: string): Buyer => ({ name, state, entity_type: "municipality", population: null });
const AURORA = city("City of Aurora", "CO");
const MOBILE = city("City of Mobile", "AL");
/** As one visitor from that government, so the next case finds the demo as it was. */
const as = <T>(buyer: Buyer, run: () => Promise<T>) => inScope({ buyer: null, user: null, visitor: "e".repeat(24) }, async () => (A.setBuyer(buyer), run()));
const packet = (buyer: Buyer, words: string, price: number | null = null): Promise<Packet> =>
  as(buyer, async () => {
    const { request } = await A.createRequest(words);
    if (price !== null) A.setPrice({ requestId: request.id, amount: price });
    return A.purchasePacket({ requestId: request.id });
  });
const FOUND = { supplier: null, computed: false, order: null, agency: true };
type P = Record<string, Packet>;

export const ANSWER_CASES: Case[] = [
  {
    id: "answers.guard.stated-amount",
    task: "rules_read",
    title: "A price in the request's own words is read as a total, a price each or a ceiling, and a number that isn't money never is",
    canned: {},
    run: async () => {
      const read = (text: string, n = 1) => {
        const a = statedAmount(text, n);
        return a ? `${a.ceiling ? "<" : ""}${a.total}${a.whole ? " whole" : ""}` : "none";
      };
      return [read("a fire truck, about $400,000"), read("40 chairs at $300 each", 40), read("5 $300 chairs", 5), read("$45,000 of office furniture"), read("2 trucks for $90k", 2), read("laptops under $1,000"), read("40 folding tables", 40), read("24 inch monitors")];
    },
    expect: [is<string[]>("each figure read for what it is", (v) => v.join("; ") === "400000; 12000; 1500; 45000 whole; 90000; <1000; none; none")],
  },
  {
    id: "answers.guard.typed-price",
    task: "rules_read",
    title: "The price a person types decides the answer, in the request or afterwards, and is never shown as a price on file",
    canned: {},
    run: async () => ({
      truck: await packet(AURORA, "a fire truck, about $400,000"),
      chair: await packet(AURORA, "a chair, about $300"),
      later: await packet(AURORA, "a chair", 300),
      large: await packet(AURORA, "chairs", 60_000),
      unsaid: await packet(AURORA, "a chair"),
    }),
    expect: [
      is<P>("a $400,000 fire truck goes to purchasing", (v) => v.truck.verdict.kind === "purchasing" && v.truck.verdict.amount === 400_000 && v.truck.verdict.amount_stated && v.truck.verdict.total === null),
      is<P>("a $300 chair can be bought from any store, however the price came in", (v) => [v.chair, v.later].every((p) => p.verdict.answer === "Yes, from any store" && p.verdict.amount === 300 && p.route.total === null)),
      is<P>("$60,000 of chairs can't", (v) => !/^Yes, from any/.test(v.large.verdict.answer) && v.large.verdict.small === null),
      is<P>("with no price, the step is to give one", (v) => v.unsaid.verdict.answer === "Yes, if it costs under $25,000" && legwork(v.unsaid.verdict, FOUND).step.to === "price"),
      is<P>("the memo names the figure as the requester's, and never a contract the purchase doesn't need", (v) => memoOf(v.truck).facts.some((f) => f.label === "Price basis" && f.value === "The requester's own figure") && /^The requester's own figure/.test(memoOf(v.chair).cost_note ?? "") && !memoOf(v.chair).facts.some((f) => f.label === "Contract")),
    ],
  },
  {
    id: "answers.guard.one-of-many",
    task: "rules_read",
    title: "One chair's price on file never stands in for $45,000 of furniture, and still decides when it is close or the figure is a ceiling",
    canned: {},
    run: async () => {
      const at = (total: number, stated: number, ceiling = false) => decide({ rules: rulesFor({ agency_settings: [] }, null), buyer: null, item: "chairs", state: null, total, cover: "open", contract: "a contract", supplier: "A supplier", coop: null, stated: { total: stated, ceiling, whole: false } }).amount;
      return [at(300, 45_000), at(11_200, 12_000), at(300, 45_000, true)];
    },
    expect: [is<number[]>("the request's figure, then the price on file twice", (v) => v.join() === "45000,11200,300")],
  },
  {
    id: "answers.guard.quotes-in-headline",
    task: "rules_read",
    title: "The headline asks for as many quotes as the step does: one under a contract, the rule's number without one",
    canned: {},
    run: async () => {
      const at = (cover: "open" | "none") => decide({ rules: rulesFor({ agency_settings: [] }, null), buyer: null, item: "furniture", state: null, total: null, cover, contract: cover === "open" ? "a contract" : null, supplier: null, coop: null, stated: { total: 45_000, ceiling: false, whole: true } }).answer;
      return [at("open"), at("none")];
    },
    expect: [is<string[]>("one quote, then three", (v) => v.join("; ") === "Yes, with a quote; Probably, with three quotes" || v.join("; ") === "Yes, with a quote; Yes, with three quotes")],
  },
  {
    id: "answers.guard.state-condition",
    task: "rules_read",
    title: "Where a state lets only some co-op contracts count, that condition is the answer, in the memo too",
    canned: {},
    run: async () => ({ mobile: await packet(MOBILE, "office furniture, about $45,000"), aurora: await packet(AURORA, "office furniture, about $45,000") }),
    expect: [
      is<P>("Mobile's answer names Alabama's examiners, and purchasing confirms it", (v) => v.mobile.verdict.answer === "Only if Alabama's examiners have approved this contract" && v.mobile.verdict.kind === "act_first" && /41-16-51/.test(v.mobile.verdict.rule)),
      is<P>("the memo asks for that first, and the rule map lists it as unconfirmed", (v) => /^Confirm this contract meets Alabama law's condition/.test(memoOf(v.mobile).ask) && v.mobile.map.lines.some((l) => l.id === "coop-condition" && l.status === "confirm")),
      is<P>("no other city is held to Alabama's condition", (v) => v.aurora.verdict.gate === null && !/Alabama/.test(v.aurora.verdict.reason)),
    ],
  },
  {
    id: "answers.guard.record",
    task: "rules_read",
    title: "A purchase staff can make from anyone gets a one-page record with its rule, and one that needs a decision keeps the whole memo",
    canned: {},
    run: async () => ({ small: await packet(AURORA, "a chair, about $300"), unread: await packet(MOBILE, "a chair, about $300"), large: await packet(MOBILE, "office furniture, about $45,000") }),
    expect: [
      is<P>("the record asks nobody for a decision, quotes its rule and names no quotes to collect", (v) => {
        const m = memoOf(v.small);
        return m.record && /^Buy a chair from any store/.test(m.ask) && Boolean(m.way?.quote) && !m.lines.length && !/quotes? on a chair|Decision/.test(memoText(m));
      }),
      is<P>("where the agency's rules are unread, the record says to check its limit", (v) => memoOf(v.unread).record && /^Probably/.test(v.unread.verdict.answer) && memoOf(v.unread).first.some((x) => /own limit/.test(x.label))),
      is<P>("the larger one keeps its proof, and rests on Alabama's law on co-ops", (v) => {
        const m = memoOf(v.large);
        return !m.record && m.lines.length > 3 && m.unknowns.length > 0 && /41-16-51\(a\)\(16\)/.test(m.way?.cite ?? "");
      }),
    ],
  },
  {
    id: "answers.guard.plain-words",
    task: "rules_read",
    title: "Every flag in the state research is put in words, and each way to buy says whose rule it is",
    canned: {},
    run: async () => {
      const texts = allStateRules().flatMap((s) => Object.values(s).filter((v): v is string => typeof v === "string"));
      return { left: texts.map(plainFlags).filter((t) => /\[(mirror|secondary|unverified|currency)/.test(t)).length, had: texts.filter((t) => /\[(mirror|secondary|unverified)/.test(t)).length, whose: [ruleOf(null), ruleOf("City of Aurora"), ruleOf("Maricopa County")].join() };
    },
    expect: [is<{ left: number; had: number; whose: string }>("no bracketed flag left, and the three tags", (v) => v.left === 0 && v.had > 20 && v.whose === "State law,City rule,County rule")],
  },
  {
    id: "answers.guard.everyday-thing",
    task: "dive_read",
    title: "A chair is a chair: no playground chair among the products, no evacuation chairs among the suppliers, one price asked for, and playground things still found when asked for",
    canned: {},
    run: () => as(AURORA, async () => {
      const names = async (need: string) => (await A.dive({ need, judge: false })).state.items.map((i) => i.name);
      const { request } = await A.createRequest("a chair");
      const round = await A.quoteRound({ requestId: request.id });
      return { chairs: await names("a chair"), play: await names("playground swings"), suppliers: round.suggestions.map((s) => s.name), required: round.required };
    }),
    expect: [
      is<{ chairs: string[] }>("no Burke playground chair for a chair", (v) => v.chairs.length > 0 && !v.chairs.some((n) => /burke/i.test(n))),
      is<{ play: string[] }>("playground swings still found", (v) => v.play.length > 0),
      is<{ suppliers: string[]; required: number }>("no evacuation chair maker, no supplier twice, and one price", (v) => v.suppliers.length > 0 && !v.suppliers.some((s) => /evac/i.test(s)) && new Set(v.suppliers).size === v.suppliers.length && v.required === 1),
    ],
  },
];
