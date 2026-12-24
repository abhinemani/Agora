// An agency's buying rules: how large a purchase staff can make on their own, when quotes are needed, when it goes
// to a formal bid, and who approves at each step. The agency's own rules decide the route. The state's rule is
// compared with them and shown as a warning where the agency's looks looser (stateCheck); it never changes the route.
//
// Agora doesn't hold any real agency's rules. The fictional agencies carry a demo set, an agency that sets its own in
// /procurement/setup uses those, and everyone else gets a typical set, labelled as one. Client-safe.

import type { AgencySettings, Buyer, BuyingRules, Db, EntityType } from "./types";

export type RulesBasis = "agency" | "demo" | "typical";

export interface RuleSet extends BuyingRules {
  /** Whose rules these are: set by the agency, a demo set for a fictional agency, or a typical stand-in. */
  basis: RulesBasis;
  /** The agency they belong to, or null for a visitor with no agency. */
  agency: string | null;
  /** True when the federal micro-purchase threshold is the federal government's own figure, not one the agency entered. */
  federal_assumed: boolean;
}

/** The federal micro-purchase threshold Agora uses where an agency hasn't entered its own. Read at the source on December
 * 24, 2026: FAR 2.101 sets $15,000 (90 FR 41872 and following, FAR Case 2024-001, effective October 1, 2025), and 2 CFR
 * 200.1 applies the FAR's figure to purchases under a grant, "at or below" which 200.320(a)(1) lets one go ahead without
 * quotes. An agency documents its own threshold (200.320(a)(1)(iii)), which may be lower, or higher up to $50,000 by
 * self-certifying each year, so the note goes wherever the federal figure stands in for it. */
export const FEDERAL_MICRO_PURCHASE = 15_000;
export const FEDERAL_NOTE =
  "$15,000 is the federal micro-purchase threshold (FAR 2.101, applied to grants by 2 CFR 200.1). An agency's own documented threshold applies where it is lower, and it can be entered in setup. Construction under federal wage rules ($2,000) and services under federal labor standards ($2,500) have lower limits.";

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

export function rulesFor(db: Pick<Db, "agency_settings">, buyer: Pick<Buyer, "name"> | null | undefined): RuleSet {
  const name = buyer?.name ?? null;
  const own = name ? db.agency_settings.find((s: AgencySettings) => s.agency === name)?.rules : undefined;
  if (own) return { ...own, federal_micro_purchase: own.federal_micro_purchase ?? FEDERAL_MICRO_PURCHASE, federal_assumed: own.federal_micro_purchase == null, basis: "agency", agency: name };
  if (name && DEMO_RULES[name]) return { ...DEMO_RULES[name], federal_assumed: true, basis: "demo", agency: name };
  return { ...TYPICAL, federal_assumed: true, basis: "typical", agency: name };
}

const money = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine"];
export const countWord = (n: number) => WORDS[n] ?? String(n);

/** "Riverbend" for "City of Riverbend"; "A typical agency" when the rules aren't this agency's. */
export const rulesOwner = (r: RuleSet) => (r.basis === "typical" || !r.agency ? "A typical agency" : r.agency.replace(/^(city|town|village|county|township|borough) of /i, ""));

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

/** Which of the agency's bands an order falls in, and the rule that says so. */
export function bandFor(total: number | null, rules: RuleSet, onContract: boolean): BandRule {
  const who = rulesOwner(rules);
  const { quick_buy_limit: quick, quote_threshold: quote, bid_threshold: bid, quotes_required: n } = rules;
  if (total == null) return { band: "quote_first", text: `${who} buys on a P-card under ${money(quick)}, with ${n === 1 ? "one quote" : `${countWord(n)} quotes`} from ${money(quote)}, and by formal bid from ${money(bid)}. The total decides which.`, approver: rules.approvers.quotes };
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
  for (const clause of text.split(";")) {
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
  const whose = rules.basis === "typical" ? "The typical rules used here" : `${rulesOwner(rules)}'s rules`;
  const quotes = stateFigure(state.quotes, entity);
  const bid = stateFigure(state.formal_bid, entity);
  if (quotes !== null && offContractLimit(rules) > quotes)
    out.push({ text: `${whose} start quotes at ${money(offContractLimit(rules))}. ${state.state}'s look to start at ${money(quotes)}.`, state_text: state.quotes, source: state.source });
  if (bid !== null && rules.bid_threshold > bid)
    out.push({ text: `${whose} start formal bids at ${money(rules.bid_threshold)}. ${state.state}'s look to start at ${money(bid)}.`, state_text: state.formal_bid, source: state.source });
  return out;
}
