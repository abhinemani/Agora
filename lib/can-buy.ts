// "Can this government buy this, this way?" worked out for one purchase as it really happened: who is buying, whose money,
// how much counts, whose contract, and on what day. Every rule comes from the engine the pages use (limitsFor, rulesFor,
// ruleMap, answerOf); this only turns a purchase into its inputs. The test purchases go through here. Server only.

import { answerOf, type Answer, type Claim } from "./answers";
import { lawRead, limitsFor, ownRulesDecide, waysFor } from "./buy-routes";
import { rulesFor } from "./buying-rules";
import { today, type Who } from "./route-facts";
import { theGov } from "./route-words";
import { ruleMap, type RuleMap, type SharedFacts } from "./rule-map";
import { lawsFor, leadOf, programOf, sharedFacts, type FittedLaw } from "./shared-routes";
import type { FundingAnswer } from "./types";

export interface Amount {
  /** One payment, one year, or the whole thing. */
  amount: number;
  /** Years to begin with, when `amount` is for one. */
  years?: number;
  renewals?: number;
  /** Other orders that belong with this one. */
  parts?: number[];
}
/** The amount the rules look at: every year, every renewal and every split order added together. Taking the larger figure
 * can only ask for more, and the words of the rule say what it is a total of (`counts` in facts.json). */
export function countedAmount(a: Amount): number {
  const each = a.amount + (a.parts ?? []).reduce((x, y) => x + y, 0);
  return Math.round(each * ((a.years ?? 1) + (a.renewals ?? 0)) * 100) / 100;
}

export interface Purchase {
  who: Who;
  item: string;
  amount: Amount | null;
  /** The money: a federal grant, a federal transit grant, neither, or nobody has said. */
  money: "local" | "federal" | "transit" | null;
  /** With no contract, on the agency's own, or on one somebody else bid, by program (lib/shared-routes.ts). */
  by: "open" | "own_contract" | { programs: string[]; facts?: Partial<SharedFacts> };
  claim?: Claim;
  on?: string;
}
export interface Bought {
  answer: Answer;
  map: RuleMap;
  counted: number | null;
  /** The legal routes behind each program, with whether each reaches this purchase. */
  laws: FittedLaw[];
}

const CLAIM_PATH: Record<Claim, string | null> = { sole_source: "sole_source", emergency: "emergency", qualifications: "professional", own_bid: null };

export function canBuy(p: Purchase): Bought {
  const { who, item, on = today() } = p;
  const counted = p.amount && countedAmount(p.amount);
  const shared = typeof p.by === "object" ? p.by : null;
  const limits = limitsFor(who, item, on);
  const rules = rulesFor({ agency_settings: [] }, { name: who.name ?? "", state: who.state }, limits);
  const funding: FundingAnswer | null = p.money === null ? null : p.money === "local" ? "no" : "yes";
  const programs = (shared?.programs ?? []).flatMap((x) => programOf(who.state, x) ?? []);
  // Who ran the bid is a fact about the co-op, so it holds in a state whose sharing laws nobody has laid out.
  const lead = shared && !programs.length && shared.programs.length === 1 ? leadOf(shared.programs[0]) : null;
  const facts = {
    rules, state: who.state, entity: who.entity, row: null, total: counted, item, on, funding, transit: p.money === "transit",
    route: shared ? ("coop" as const) : p.by === "own_contract" ? ("own" as const) : ("open_market" as const),
    shared: shared && sharedFacts(who, item, programs, { ...(lead ? { lead } : {}), ...shared.facts }),
  };
  const map = ruleMap(facts);
  // An exemption somebody has to grant matters only where the law would ask for a bid.
  const path = p.claim ? CLAIM_PATH[p.claim] : null;
  const bid = map.lines.some((l) => l.layer === "state" && l.status === "needed" && l.label === "Competitive bids") || counted === null || p.claim === "emergency";
  const grant = path && bid ? (waysFor(who, "", null, on).fits.concat(waysFor(who, item, null, on).fits).find((f) => f.path === path && f.approver && /\bgrant/i.test(f.approver.text))?.approver?.text ?? null) : null;
  const answer = answerOf(facts, map, { said: theGov(who.name ?? "this agency"), claim: p.claim ?? null, grant, law_unread: !lawRead(who), own_rules_decide: ownRulesDecide(who) });
  return { answer, map, counted, laws: programs.flatMap((x) => lawsFor(who, item, x)) };
}
