// An agency's buying rules: how large a purchase staff can make on their own, when quotes are needed, when it goes
// to a formal bid, and who approves at each step. The agency's own rules decide the route. The state's rule is
// compared with them and shown as a warning where the agency's looks looser (stateCheck). Where nobody has read or set the
// agency's rules, the state's limits come before any typical figure (withLimits), and the answer says what is unread.
//
// An agency that sets its own in /procurement/setup, or takes them from its policy on /rules, uses those. The fictional
// agencies carry a demo set. The real governments in lib/local-rules.ts have rules read from their own documents, with
// any figure not found there filled by a typical one and named in `assumed`. Everyone else gets a typical set, labelled
// as one. Client-safe.

import { heldPolicy } from "./local-rules";
import { kindOfThing } from "./things";
import type { AgencySettings, Buyer, BuyingRules, Db, EntityType, Policy, PolicyRule } from "./types";

export type RulesBasis = "agency" | "demo" | "read" | "typical";
export type Threshold = "quotes" | "bid" | "count";

export interface RuleSet extends BuyingRules {
  /** Whose rules these are: set by the agency, a demo set for a fictional agency, read from the agency's documents, or a typical stand-in. */
  basis: RulesBasis;
  /** The agency they belong to, or null for a visitor with no agency. */
  agency: string | null;
  /** True when the federal micro-purchase threshold is the federal government's own figure, not one the agency entered. */
  federal_assumed: boolean;
  /** The written rules the figures came from, when there are any. */
  policy?: Policy;
  /** The figures the policy doesn't give, where a typical one stands in. */
  assumed?: Threshold[];
  /** Whose bid figure stands in for one the policy doesn't give: a law's, by name. */
  bid_by?: string;
  /** What the rules on file say about this very purchase (limitsFor in lib/buy-routes.ts), already worked into the figures. */
  limits?: ItemLimits;
  /** What the law asks for, beside a government's own rules, where Agora has read both. */
  law?: ItemLimits;
  /** Steps, bans and conditions that hold whoever's limits decide. */
  also?: ExtraLine[];
}

/** One size of purchase, up to `max`, and how many quotes it takes: 0 for none, "some" where the rule gives no number. */
export interface LimitStep {
  from: number | null;
  max: number;
  quotes: number | "some";
  text: string;
  cite: string;
  quote: string | null;
  label: string;
  url: string;
}
export interface LimitLine {
  why: string;
  text: string;
  cite: string;
  quote: string | null;
  label: string;
  url: string;
  /** Whose rule it is, where the government's and the state's stand side by side. Otherwise the limits say (`whose`). */
  by?: ItemLimits["whose"];
}
/** A rule that isn't a way to buy but changes what a purchase needs (seed/rules/extra.json): a step to add, a route it bars,
 * or how it fits the others. The nulls narrow nothing. */
export interface ExtraLine {
  id: string;
  layer: "federal" | "state" | "local";
  does: "requires" | "adds" | "forbids" | "replaces" | "exempts" | "conflict";
  label: string;
  text: string;
  amount: { from: number | null; above: boolean; to: number | null; through: boolean } | null;
  /** The kind of route, and the legal routes (seed/rules/shared-routes.json), it goes with. */
  route: string[] | null;
  legal: string[] | null;
  money: "federal" | "transit" | "named" | null;
  /** What shows it was done. */
  proof: string | null;
  /** Written for a program that is paid a fee, so without one somebody checks whether it applies. */
  fee: boolean;
  check: string | null;
  /** Nobody has read it, so it is only something to ask about. */
  lead: boolean;
  vehicles?: boolean;
  assigned?: boolean;
  /** Reaches only a contract that a body outside the state bid. */
  outside?: boolean;
  /** A ban that turns on a fact nobody has given, and the fact. */
  ask?: string;
  cite: string;
  quote: string | null;
  source: string;
  url: string;
}
/** What the rules say about buying one thing, by its size: a government's own where they treat the thing apart, or its
 * state's where Agora hasn't read its own. Past the last step the law wants a formal bid. */
export interface ItemLimits {
  whose: "own" | "law";
  /** "Alabama law", or the government. */
  name: string;
  steps: LimitStep[];
  /** Nothing is left to check about whether these are the figures for this government. */
  sure: boolean;
  doubt: string | null;
  /** The rule that keeps this thing out of small purchases, at any price. */
  closed: LimitLine | null;
  /** The rule that lets this thing be bought without a bid, by name. */
  exempt: (LimitLine & { grant?: string | null }) | null;
  /** What has to be true before a co-op's contract can be used here, or null when nothing on file limits it. `head` is the
   * answer when the condition narrows which contracts count, and Agora can't see whether this one does. */
  coop?: (LimitLine & { head: string | null }) | null;
  /** The other rules this thing can set off. */
  also?: ExtraLine[];
  /** What state law says, where the government's own records name exceptions and give no dollar limit. */
  law?: ItemLimits;
}

/** The federal micro-purchase threshold Agora uses where an agency hasn't entered its own. Read at the source on December
 * 24, 2026: FAR 2.101 sets $15,000 (90 FR 41872 and following, FAR Case 2024-001, effective October 1, 2025), and 2 CFR
 * 200.1 applies the FAR's figure to purchases under a grant, "at or below" which 200.320(a)(1) lets one go ahead without
 * quotes. An agency documents its own threshold (200.320(a)(1)(iii)), which may be lower, or higher up to $50,000 by
 * self-certifying each year, so the note goes wherever the federal figure stands in for it. */
export const FEDERAL_MICRO_PURCHASE = 15_000;
export const FEDERAL_NOTE =
  "$15,000 is the federal micro-purchase threshold (FAR 2.101, applied to grants by 2 CFR 200.1). An agency's own documented threshold applies where it is lower, and it can be entered in setup. Construction under federal wage rules ($2,000) and services under federal labor standards ($2,500) have lower limits.";

/** The federal threshold for one thing. The definition the $15,000 comes from sets lower ones for construction under federal
 * wage rules and services under federal labor standards, and those stand even where an agency's own figure is higher. */
export function federalMicro(rules: BuyingRules, item: string): number | null {
  const micro = rules.federal_micro_purchase;
  if (micro === null) return null;
  const kind = kindOfThing(item);
  return kind === "building" ? Math.min(micro, 2_000) : kind === "service" ? Math.min(micro, 2_500) : micro;
}

const TYPICAL: BuyingRules = {
  quick_buy_limit: 10_000,
  quote_threshold: 10_000,
  quotes_required: 3,
  bid_threshold: 50_000,
  approvers: { quick_buy: "Any staff member with a P-card", quotes: "Department head", formal: "Purchasing" },
  coop_signoff: false,
  federal_micro_purchase: FEDERAL_MICRO_PURCHASE as number | null,
};

/** Made-up rules for the made-up agencies. */
export const DEMO_RULES: Record<string, BuyingRules> = {
  "City of Riverbend": { ...TYPICAL, approvers: { quick_buy: "Any staff member with a P-card", quotes: "Department head", formal: "Purchasing, then city council" } },
  "Harmon Lake Township": { ...TYPICAL, quick_buy_limit: 5_000, quote_threshold: 5_000, quotes_required: 2, bid_threshold: 53_000, approvers: { quick_buy: "Department head", quotes: "Purchasing agent", formal: "Purchasing agent, then township committee" } },
  "City of Cedar Bend": { ...TYPICAL, quick_buy_limit: 7_500, quote_threshold: 7_500, bid_threshold: 75_000, coop_signoff: true, approvers: { quick_buy: "Any staff member with a P-card", quotes: "Department head and purchasing", formal: "Purchasing, then city council" } },
};

/** The figures a written policy gives, with a typical one wherever it is silent. */
export function rulesFromPolicy(policy: Policy): { rules: BuyingRules; assumed: Threshold[] } {
  const first = (kind: PolicyRule["kind"]) => policy.rules.filter((r) => r.kind === kind && r.from !== null).sort((a, b) => a.from! - b.from!)[0];
  const quotes = first("quotes");
  const formal = first("formal");
  const assumed: Threshold[] = [...(quotes ? [] : ["quotes" as const]), ...(formal ? [] : ["bid" as const]), ...(quotes?.quotes ? [] : ["count" as const])];
  const start = quotes?.from ?? Math.min(TYPICAL.quote_threshold, formal?.from ?? TYPICAL.quote_threshold);
  // Quote steps that go on past the typical bid line move it up: the document asks for quotes there, not a bid.
  const bid = formal?.from ?? Math.max(TYPICAL.bid_threshold, ...policy.rules.filter((r) => r.kind === "quotes" && r.from !== null).map((r) => r.from!));
  const federal = first("federal");
  return {
    rules: {
      quick_buy_limit: start,
      quote_threshold: start,
      quotes_required: quotes?.quotes ?? TYPICAL.quotes_required,
      bid_threshold: bid,
      above: { quotes: quotes?.above ?? false, bid: formal?.above ?? false },
      approvers: { quick_buy: NO_APPROVER, quotes: NO_APPROVER, formal: NO_APPROVER },
      coop_signoff: policy.rules.some((r) => r.kind === "coop" && /\b(approv|authoriz|determination|waiver|show the prices)/i.test(r.text)),
      federal_micro_purchase: federal?.from ?? null,
    },
    assumed,
  };
}

const NO_APPROVER = "Purchasing";

/** A policy as a full set of rules, before or after it is saved. */
export function ruleSetOf(policy: Policy, basis: RulesBasis): RuleSet {
  const { rules, assumed } = rulesFromPolicy(policy);
  return { ...rules, federal_micro_purchase: rules.federal_micro_purchase ?? FEDERAL_MICRO_PURCHASE, federal_assumed: rules.federal_micro_purchase == null, basis, agency: policy.agency, policy, assumed };
}

/** The agency's rules, and with `limits` what they or its state's law say about the thing being bought. */
export function rulesFor(db: Pick<Db, "agency_settings">, buyer: (Pick<Buyer, "name"> & Partial<Pick<Buyer, "state">>) | null | undefined, limits?: ItemLimits | null): RuleSet {
  const rules = withLimits(baseRules(db, buyer), limits ?? null);
  const state = limits?.whose === "law" ? limits : limits?.law;
  const law = rules.basis === "read" && state?.sure ? state : null;
  return { ...rules, ...(limits?.also?.length && rules.basis !== "demo" ? { also: limits.also } : {}), ...(law ? { law } : {}) };
}

/** Where a purchase stops being free of quotes, by the steps, and whether that figure itself is still free. */
function freeUpTo(steps: LimitStep[]): number {
  let at = 0;
  for (const s of steps.filter((x) => x.quotes === 0).sort((a, b) => (a.from ?? 0) - (b.from ?? 0))) if ((s.from ?? 0) <= at + 1) at = Math.max(at, s.max);
  return at;
}
/** A limit written as 29,999.99 starts the next rule at $30,000; one written as 30,000 starts it above that. */
const edge = (max: number) => ({ from: max % 1 ? Math.ceil(max) : max, above: max % 1 === 0 });
export const ceilingOf = (l: ItemLimits) => edge(Math.max(...l.steps.map((s) => s.max)));

/** The limits on file ahead of the typical figures. Rules an agency set itself, and the demo's, stay as they are: the
 * state's only warn there. A state that asks for no quotes doesn't mean the government doesn't, so the typical line for
 * quotes stays wherever the state's is higher. */
function withLimits(rules: RuleSet, limits: ItemLimits | null): RuleSet {
  if (!limits || rules.basis === "agency" || rules.basis === "demo") return rules;
  // A read government keeps its own amounts, but a law on how a profession is chosen still binds it.
  if (rules.basis === "read" && limits.whose === "law") {
    // Where its own bid line hasn't been found, the law's stands in before a typical one.
    const cap = rules.assumed?.includes("bid") && limits.steps.length ? ceilingOf(limits) : null;
    const own = cap ? { ...rules, bid_threshold: Math.max(cap.from, rules.quote_threshold), above: { quotes: rules.above?.quotes ?? false, bid: cap.above }, bid_by: limits.name } : rules;
    return limits.closed ? { ...own, limits: { ...limits, steps: [], sure: false, doubt: null, exempt: null, coop: null } } : own;
  }
  // Its own exceptions leave the state's figures standing, whether its policy has been read or not.
  if (limits.law) {
    const base = withLimits(rules, limits.law);
    const closed = limits.closed ? { ...limits.closed, by: "own" as const } : limits.law.closed ? { ...limits.law.closed, by: "law" as const } : null;
    const exempt = limits.exempt ? { ...limits.exempt, by: "own" as const } : null;
    if (rules.basis === "read") return { ...base, limits: { ...limits, closed, exempt } };
    return base.limits ? { ...base, limits: { ...base.limits, closed, exempt: exempt ?? base.limits.exempt } } : base;
  }
  if ((rules.basis === "read") !== (limits.whose === "own")) return rules;
  if (!limits.steps.length) return { ...rules, limits };
  const bid = ceilingOf(limits);
  // An agency's own limit that stops at or before its line for quotes only says what needs none. Above it the general rule
  // carries on, so Dallas's $3,000 service order for repairs doesn't send a $60,000 repair to a formal bid.
  if (limits.whose === "own" && bid.from <= rules.quote_threshold) return { ...rules, limits };
  const free = edge(freeUpTo(limits.steps));
  const quotes = limits.whose === "law" && free.from > TYPICAL.quote_threshold ? { from: Math.min(TYPICAL.quote_threshold, bid.from), above: false } : free.from >= bid.from ? bid : free;
  return { ...rules, limits, quick_buy_limit: quotes.from, quote_threshold: quotes.from, bid_threshold: bid.from, above: { quotes: quotes.above, bid: bid.above }, assumed: [] };
}

function baseRules(db: Pick<Db, "agency_settings">, buyer: (Pick<Buyer, "name"> & Partial<Pick<Buyer, "state">>) | null | undefined): RuleSet {
  const name = buyer?.name ?? null;
  const settings = name ? db.agency_settings.find((s: AgencySettings) => s.agency === name) : undefined;
  const own = settings?.rules_state && buyer?.state && settings.rules_state !== buyer.state ? undefined : settings?.rules;
  if (own) return { ...own, federal_micro_purchase: own.federal_micro_purchase ?? FEDERAL_MICRO_PURCHASE, federal_assumed: own.federal_micro_purchase == null, basis: "agency", agency: name, ...(settings?.policy ? { policy: settings.policy, assumed: rulesFromPolicy(settings.policy).assumed } : {}) };
  const held = heldPolicy(buyer);
  if (held) return ruleSetOf(held, "read");
  if (name && DEMO_RULES[name]) return { ...DEMO_RULES[name], federal_assumed: true, basis: "demo", agency: name };
  return { ...TYPICAL, federal_assumed: true, basis: "typical", agency: name };
}

const money = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
export const countWord = (n: number) => WORDS[n] ?? String(n);

/** "Riverbend" for "City of Riverbend"; "A typical agency" when the rules aren't this agency's. */
export const rulesOwner = (r: RuleSet) => (r.basis === "typical" || !r.agency ? "A typical agency" : r.agency.replace(/^(city and county|city|town|village|county|township|borough) of /i, ""));

/** An off-contract purchase is paid without quotes under this. */
export const offContractLimit = (r: BuyingRules) => Math.max(r.quick_buy_limit, r.quote_threshold);

/** Check a rule set entered in setup. Returns the problem, or null. */
export function rulesProblem(r: BuyingRules): string | null {
  const amounts = [r.quick_buy_limit, r.quote_threshold, r.bid_threshold];
  if (amounts.some((n) => !Number.isFinite(n) || n < 0 || n > 10_000_000)) return "Enter each threshold as a dollar amount.";
  if (r.quick_buy_limit > r.quote_threshold) return "The quick-buy limit can't be higher than the amount where quotes start.";
  if (r.quote_threshold > r.bid_threshold) return "Quotes have to start at or below the formal-bid threshold.";
  if (!Number.isInteger(r.quotes_required) || r.quotes_required < 1 || r.quotes_required > 9) return "Enter how many quotes are required, from 1 to 9.";
  if (r.federal_micro_purchase !== null && !(r.federal_micro_purchase >= 0 && r.federal_micro_purchase <= 10_000_000)) return "Enter the federal micro-purchase threshold as a dollar amount, or leave it blank.";
  return null;
}

// ------------------------------------------------------------------ the rule that decides

export type Band = "quick_buy" | "contract_po" | "po" | "quotes" | "formal" | "quote_first";

export interface BandRule {
  band: Band;
  /** The rule in one sentence, by the agency's name. */
  text: string;
  /** Who approves at this band. */
  approver: string;
}

/** Whether an amount has reached a threshold that starts at it, or only above it. */
export const reaches = (total: number, from: number, above = false) => (above ? total > from : total >= from);
/** "over $100,000" or "$100,000 or more". */
export const fromPhrase = (from: number, above = false) => (above ? `over ${money(from)}` : `${money(from)} or more`);

/** The last written rule of a kind that an amount has reached. */
export const ruleAt = (policy: Policy | undefined, kind: PolicyRule["kind"], total: number): PolicyRule | null =>
  policy?.rules.filter((r) => r.kind === kind && r.from !== null && reaches(total, r.from, r.above)).sort((a, b) => b.from! - a.from! || Number(b.above) - Number(a.above))[0] ?? null;

/** The same rules, with the number of quotes a written policy asks for at this amount. */
export function rulesAt(rules: RuleSet, total: number | null): RuleSet {
  const step = stepAt(rules, total);
  if (step && typeof step.quotes === "number" && step.quotes > 0) return { ...rules, quotes_required: step.quotes };
  const rule = total === null ? null : ruleAt(rules.policy, "quotes", total);
  return rule ? { ...rules, quotes_required: rule.quotes ?? TYPICAL.quotes_required } : rules;
}

/** How many quotes to ask for: one price where the purchase needs none by the rules. */
export const quotesToAsk = (v: { small: unknown; amount: number | null }, rules: RuleSet) => (v.small ? 1 : rulesAt(rules, v.amount).quotes_required);

/** The step an amount falls in. Where two cover it, the one that asks for less: either may be used. */
export function stepAt(rules: RuleSet, total: number | null): LimitStep | null {
  if (total === null || !rules.limits) return null;
  const ask = (s: LimitStep) => (s.quotes === "some" ? 2.5 : s.quotes);
  return rules.limits.steps.filter((s) => total >= (s.from ?? 0) && total <= s.max).sort((a, b) => ask(a) - ask(b))[0] ?? null;
}
/** Whether nobody has read how many quotes this amount takes, so a typical number stands in. */
export const countUnread = (rules: RuleSet, total: number | null) => (rules.limits?.steps.length ? stepAt(rules, total)?.quotes === "some" : Boolean(rules.policy && (total === null || !ruleAt(rules.policy, "quotes", total) ? rules.assumed?.includes("count") : !ruleAt(rules.policy, "quotes", total)!.quotes)));

/** Past an agency's own small limit for this thing, where its general rule carries on (see withLimits). */
export const pastSmall = (rules: RuleSet, total: number | null) => Boolean(rules.limits?.whose === "own" && rules.limits.steps.length && ceilingOf(rules.limits).from < rules.bid_threshold && !stepAt(rules, total));

/** The band by the limits on file for this thing. */
function stepBand(total: number, rules: RuleSet): BandRule {
  const { above, approvers } = rules;
  const l = rules.limits!;
  const step = stepAt(rules, total);
  const said = (s: LimitStep) => `${s.text} (${s.cite})`;
  const approver = rules.policy ? (ruleAt(rules.policy, "approval", total)?.who ?? "Purchasing") : null;
  const last = l.steps.reduce((a, b) => (b.max > a.max ? b : a));
  if (reaches(total, rules.bid_threshold, above?.bid)) return { band: "formal", text: `${l.name} stops short of this amount without a formal bid. ${said(last)}`, approver: approver ?? approvers.formal };
  if (step && step.quotes !== 0) return { band: "quotes", text: said(step), approver: approver ?? approvers.quotes };
  const law = said(step ?? last);
  if (!reaches(total, rules.quote_threshold, above?.quotes)) return { band: "quick_buy", text: l.whose === "own" ? law : `${law} The government's own rules may ask for more.`, approver: approver ?? approvers.quick_buy };
  return { band: "quotes", text: `${law} A typical agency asks for ${countWord(rules.quotes_required)} quotes from ${money(rules.quote_threshold)}.`, approver: approver ?? approvers.quotes };
}

/** The band by a written policy's own words, with the approver it names at that amount. */
function writtenBand(total: number, rules: RuleSet, onContract: boolean): BandRule {
  const { policy, assumed = [], above } = rules;
  const who = rulesOwner(rules);
  const approver = ruleAt(policy, "approval", total)?.who ?? "Purchasing";
  const said = (kind: PolicyRule["kind"], gap: Threshold, or: string) => ruleAt(policy, kind, total)?.text ?? (assumed.includes(gap) ? `Agora hasn't found ${who}'s figure here, so ${gap === "bid" && rules.bid_by ? `${rules.bid_by}'s` : "a typical one"} is used. ${or}` : or);
  if (reaches(total, rules.bid_threshold, above?.bid)) return { band: "formal", text: said("formal", "bid", `${rules.bid_by ? "A formal bid starts" : "A formal bid is typical"} at ${fromPhrase(rules.bid_threshold, above?.bid)}.`), approver };
  if (!reaches(total, rules.quote_threshold, above?.quotes)) return { band: "quick_buy", text: said("discretion", "quotes", `Quotes start at ${fromPhrase(rules.quote_threshold, above?.quotes)}.`), approver };
  if (onContract) return { band: "contract_po", text: `${who}'s formal bids start at ${fromPhrase(rules.bid_threshold, above?.bid)}, and a contract already in place covers this order.`, approver };
  return { band: "quotes", text: said("quotes", "quotes", `Quotes are typical at ${fromPhrase(rules.quote_threshold, above?.quotes)}.`), approver };
}

/** Which of the agency's bands an order falls in, and the rule that says so. */
export function bandFor(total: number | null, given: RuleSet, onContract: boolean): BandRule {
  // A contract someone has bid already meets the state's bidding rule, so an order under one keeps the typical bands.
  const rules: RuleSet = onContract && given.basis === "typical" && given.limits ? { ...given, ...TYPICAL, above: undefined, limits: undefined } : given;
  if (rules.limits?.steps.length && total !== null && !onContract && !pastSmall(rules, total)) return stepBand(total, rules);
  if (rules.limits?.steps.length && total === null && rules.basis === "typical")
    return { band: "quote_first", text: `The total decides. ${rules.limits.name} takes a formal bid at ${fromPhrase(rules.bid_threshold, rules.above?.bid)}, and the government's own rules may ask for quotes or a bid sooner.`, approver: rules.approvers.quotes };
  if (rules.policy && total !== null) return writtenBand(total, rules, onContract);
  const who = rulesOwner(rules);
  const { quick_buy_limit: quick, quote_threshold: quote, bid_threshold: bid, quotes_required: n } = rules;
  // A figure nobody has read isn't put in the agency's mouth.
  const guess = rules.policy ? (rules.assumed ?? []) : [];
  if (total == null && (guess.includes("quotes") || guess.includes("bid"))) return { band: "quote_first", text: `The total decides which of ${who}'s limits applies, and Agora hasn't read all of them.`, approver: rules.approvers.quotes };
  if (total == null) {
    const quotes = guess.includes("count") ? "quotes" : n === 1 ? "one quote" : `${countWord(n)} quotes`;
    // The card is part of the typical rules only: a written policy's card limit is often lower than the line where quotes start.
    const text = rules.policy
      ? `${who} lets staff buy under ${money(quick)} without quotes, asks for ${quotes} from ${money(quote)}, and takes formal bids from ${money(bid)}. The total decides which.`
      : `${who} buys on a P-card under ${money(quick)}, with ${quotes} from ${money(quote)}, and by formal bid from ${money(bid)}. The total decides which.`;
    return { band: "quote_first", text, approver: rules.approvers.quotes };
  }
  if (total < quick) return { band: "quick_buy", text: `${who} lets staff buy under ${money(quick)} without quotes.`, approver: rules.approvers.quick_buy };
  if (total >= bid)
    return {
      band: "formal",
      text: onContract ? `${who} sends purchases of ${money(bid)} or more to purchasing, whether or not a contract covers them.` : `${who} requires a formal bid at ${money(bid)} or more.`,
      approver: rules.approvers.formal,
    };
  if (onContract) return { band: "contract_po", text: `${who} lets staff order from a contract already in place under ${money(bid)}, with a purchase order from ${money(quick)}.`, approver: rules.approvers.quotes };
  if (total < quote) return { band: "po", text: `${who} lets staff buy under ${money(quote)} without quotes, with a purchase order from ${money(quick)}.`, approver: rules.approvers.quotes };
  return { band: "quotes", text: `${who} requires ${n === 1 ? "one quote" : `${countWord(n)} quotes`} from ${money(quote)} to ${money(bid)}.`, approver: rules.approvers.quotes };
}

// ------------------------------------------------------------------ the state's rule, as a warning

export interface StateText {
  state: string;
  quotes: string;
  formal_bid: string;
  source: string;
}
export interface StateWarning {
  text: string;
  /** The state's own words, flags included. */
  state_text: string;
  source: string;
}

const SKIP = /construct|public works?|improvement|public project|professional|state code|opt-in|unverified|not confirmed|unconfirmed|unresolved|not found|%/i;
const KIND: Record<"municipality" | "county" | "school_district", RegExp> = {
  municipality: /\b(cit(y|ies)|municipal\w*|towns?|local units?|villages?)\b/i,
  county: /\bcount(y|ies)\b/i,
  school_district: /\bschools?\b/i,
};
const ANY_KIND = /\b(cit(y|ies)|municipal\w*|towns?|villages?|count(y|ies)|schools?)\b/i;

/** The amount a state rule starts at for one kind of government, or null where the research doesn't give one figure
 * that clearly applies (a construction rule, another kind of government, an unverified figure). */
export function stateFigure(text: string, entity: EntityType): number | null {
  const kind = entity === "county" || entity === "school_district" ? entity : "municipality";
  if (/^public improvements only/i.test(text)) return null;
  // "Over $50,000 (over $100,000 for school districts)" and "$17,500 local units and $39,000 schools" give each its own.
  const clauses = text.split(";").flatMap((c) => {
    const inner = /\(([^)]*\$[^)]*)\)/.exec(c)?.[1];
    if (kind === "school_district" && inner && KIND.school_district.test(inner)) return [inner];
    return ANY_KIND.test(c) ? c.split(/\band (?=\$)/) : [c];
  });
  for (const clause of clauses) {
    if (SKIP.test(clause)) continue;
    if (ANY_KIND.test(clause) && !KIND[kind].test(clause)) continue;
    const m = clause.match(/\$([\d,]+(?:\.\d+)?)/);
    if (!m || /\b(to|up to|capped at|until)\s*$/i.test(clause.slice(0, m.index))) continue;
    return Number(m[1].replace(/,/g, ""));
  }
  return null;
}

/** Where the agency's thresholds look looser than the state's. Never a finding that they break the law: the state
 * rules are research, and the clause that applies is purchasing's call. */
export function stateCheck(rules: RuleSet, state: StateText | null, entity: EntityType): StateWarning[] {
  if (!state) return [];
  const out: StateWarning[] = [];
  if (rules.basis === "read" || (rules.basis === "typical" && rules.limits?.steps.length)) return out; // The state's own text is compared line by line (lib/rule-map.ts).
  const whose = rules.basis === "typical" ? "The typical rules used here" : `${rulesOwner(rules)}'s rules`;
  const quotes = stateFigure(state.quotes, entity);
  const bid = stateFigure(state.formal_bid, entity);
  if (quotes !== null && offContractLimit(rules) > quotes)
    out.push({ text: `${whose} start quotes at ${money(offContractLimit(rules))}. ${state.state}'s look to start at ${money(quotes)}.`, state_text: state.quotes, source: state.source });
  if (bid !== null && rules.bid_threshold > bid)
    out.push({ text: `${whose} start formal bids at ${money(rules.bid_threshold)}. ${state.state}'s look to start at ${money(bid)}.`, state_text: state.formal_bid, source: state.source });
  return out;
}
