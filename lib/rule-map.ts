// How the rules on one purchase stack up: the agency's own, the state's, the contract's, the money's, and who has to
// sign. It answers in one line, then gives each layer with the words it rests on, where two layers disagree, and what
// nobody has read yet. By rules only; the memo to purchasing (lib/packet.ts) and the rules page (/rules) both use it.
// Research, not legal advice. Client-safe: the state research arrives as `state`, never imported here.

import { FEDERAL_NOTE, bandFor, countUnread, countWord, federalMicro, fromPhrase, reaches, ruleAt, rulesAt, rulesOwner, stepAt, type ExtraLine, type RuleSet } from "./buying-rules";
import { rollingStock } from "./rolling-stock";
import { plainFlags } from "./route-words";
import { stateLaw } from "./local-rules";
import type { CheckSource, ContractCheck, EntityType, FundingAnswer, PolicyRule, RuleSource } from "./types";

/** How a purchase is being made: with no contract, or on the agency's own, the state's or a co-op's. */
export type RuleRoute = "open_market" | "own" | "state" | "coop";
export type LayerId = "agency" | "state" | "contract" | "money" | "approval" | "paperwork";
/** Met by the facts at hand, needed before ordering, still to be confirmed by a person, only worth knowing, or a rule that bars this way of buying. */
export type LineStatus = "met" | "needed" | "confirm" | "info" | "blocked";

export interface RuleLine {
  id: string;
  layer: LayerId;
  label: string;
  status: LineStatus;
  text: string;
  source: CheckSource | null;
  /** The fact a ban turns on, where nobody has given it. */
  turns_on?: { fact: string; who: string };
  /** What goes in the file to show it was done. */
  proof?: string | null;
  /** What a buyer does about it, in one line. */
  step?: string | null;
}

/** What is known about a contract somebody else bid (lib/shared-routes.ts). */
export interface SharedFacts {
  programs: string[];
  /** The legal routes it can rest on, by id. Empty when nobody has said which. */
  legal: string[];
  /** The state of the body that ran the bid, or null when that isn't known. */
  lead: string | null;
  /** Whether a member or a vendor pays the program a fee. */
  fee: boolean | null;
  /** False when nobody has said whose contract it is. */
  named: boolean;
  /** Another local government's own contract, not a program's. */
  public_bid: boolean;
}

/** A state's row in the 50-state research, cut to what a line needs. */
export interface StateRow {
  state: string;
  authority: string;
  quotes: string;
  formal_bid: string;
  source: string;
}

export interface RuleFacts {
  rules: RuleSet;
  state: string | null;
  entity: EntityType;
  row: StateRow | null;
  total: number | null;
  /** What is being bought. Building work and services have lower federal thresholds. */
  item?: string;
  route: RuleRoute;
  /** The co-op or state program, by name. */
  program?: string | null;
  funding: FundingAnswer | null;
  /** The contract check, when there is a contract to check. */
  check?: Pick<ContractCheck, "lines"> | null;
  /** Who bid the contract and by what law it is shared, where that is known. */
  shared?: SharedFacts | null;
  /** The money is a federal transit grant, which has a rule of its own on shared contracts. */
  transit?: boolean;
  /** The day of the purchase, when it isn't today. */
  on?: string;
}

export interface RuleMap {
  /** The answer in a few words: "Three quotes", "A formal bid", "The contract covers the bidding". */
  method: string;
  /** One sentence on why. */
  why: string;
  approver: string;
  /** False when nobody has read who approves at this amount. */
  approver_known: boolean;
  /** Takes a vote of an elected body. */
  vote: boolean;
  lines: RuleLine[];
  /** Where two layers disagree, and which one governs. */
  overlaps: string[];
  missing: string[];
}

export const LAYER_LABEL: Record<LayerId, string> = { agency: "The agency's own rules", state: "State law", contract: "The contract", money: "The money", approval: "Who approves", paperwork: "Papers to attach" };

/** An approval written for co-op purchases, by the words Agora gives one. */
const coopOnly = (r: PolicyRule) => r.route === "coop" || /^A co-op purchase/.test(r.text);
const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 2 })}`;
const cite = (s: RuleSource, quote: string | null): CheckSource => ({ label: s.dated ? `${s.label}, ${s.dated}` : s.label, url: s.url, quote });
const unread = (r: PolicyRule) => r.source.how === "excerpt";
/** Said beside a rule Agora's research read and nobody has opened a second time. */
export const READ_ONCE = "Agora read this once and hasn't checked it a second time.";
const flagged = (r: PolicyRule) => (unread(r) ? `${r.text} Agora saw this only in a search result, so check it before relying on it.` : r.source.how === "once" ? `${r.text} ${r.quote ? READ_ONCE : "Agora read this once and didn't keep the exact words, so check it before relying on it."}` : r.text);

export function ruleMap(f: RuleFacts): RuleMap {
  const { total } = f;
  const rules = rulesAt(f.rules, total);
  const { policy, assumed = [] } = rules;
  const who = rulesOwner(rules);
  const onContract = f.route !== "open_market";
  const shared = f.route === "coop" || f.route === "state";
  const band = bandFor(total, rules, onContract);
  const lines: RuleLine[] = [];
  const add = (layer: LayerId, id: string, label: string, status: LineStatus, text: string, source: CheckSource | null = null, step: string | null = null) => lines.push({ layer, id, label, status, text, source, ...(step && { step }) });
  const laws = stateLaw(f.state, f.entity, f.on);
  const federal = f.funding === "yes";

  // 1. The agency's own threshold. Federal money can start quotes sooner.
  const fed = federal ? policy?.rules.find((r) => r.kind === "federal" && r.from !== null) : undefined;
  const sooner = Boolean(fed && total !== null && band.band === "quick_buy" && reaches(total, fed.from!, fed.above));
  const need = sooner ? "quotes" : band.band;
  // A thing the government's own rules treat apart follows those lines, not the general ones.
  const limits = rules.limits ?? null;
  const steps = limits?.steps.length && !onContract ? limits : null;
  const closed = limits?.closed ?? null;
  const own = total === null || (steps && policy) || (closed && need !== "formal") ? null : ruleAt(policy, need === "formal" ? "formal" : need === "quotes" || need === "contract_po" ? "quotes" : "discretion", total);
  const n = rules.quotes_required;
  const counted = !countUnread(rules, total);
  const quotes = counted ? `${countWord(n).replace(/^./, (c) => c.toUpperCase())} quote${n === 1 ? "" : "s"}` : "Quotes";
  const freed = onContract && (need === "formal" || need === "quotes" || need === "contract_po");
  const plainly = sooner && total !== null ? ruleAt(policy, "discretion", total) : null;
  if (closed) add((closed.by ?? limits!.whose) === "own" ? "agency" : "state", "thing-closed", closed.why, "needed", closed.text, { label: closed.label, url: closed.url, quote: closed.quote });
  if (limits?.exempt) add((limits.exempt.by ?? limits.whose) === "own" ? "agency" : "state", "thing-exempt", "Named as exempt from bids", "confirm", limits.exempt.text, { label: limits.exempt.label, url: limits.exempt.url, quote: limits.exempt.quote });
  if (closed && !own && total !== null) {
    // The line above is the whole answer: the general limits don't reach this thing.
  } else if (plainly) add("agency", plainly.id, "Without federal money", "info", flagged(plainly), cite(plainly.source, plainly.quote));
  else if (own && !freed) add("agency", own.id, need === "formal" ? "Formal bid" : need === "quotes" ? "Quotes" : "No quotes", unread(own) ? "confirm" : need === "quick_buy" ? "met" : "needed", flagged(own), cite(own.source, own.quote));
  else if (own) add("agency", own.id, "What it would need off contract", "info", flagged(own), cite(own.source, own.quote));
  else if (total === null) add("agency", "agency-unpriced", "The amount decides", "confirm", band.text);
  else add("agency", "agency-band", need === "formal" ? "Formal bid" : need === "quotes" ? "Quotes" : need === "contract_po" ? "What it would need off contract" : "No quotes needed", policy || rules.basis === "typical" ? "confirm" : freed || need === "quick_buy" || need === "po" || need === "contract_po" ? "met" : "needed", rules.basis === "typical" && !steps ? `${band.text} This is a typical figure, not the agency's.` : band.text);
  // Every line it has on co-ops, less one written for a larger purchase.
  const coops = policy?.rules.filter((r) => r.kind === "coop") ?? [];
  const coop = coops[0];
  if (f.route === "coop") for (const r of coops) if (r.from === null || total === null || reaches(total, r.from, r.above)) add("agency", r.id, "Using a co-op", r.step || /approv|authoriz|determination|show/i.test(r.text) ? "needed" : "met", flagged(r), cite(r.source, r.quote), r.step ?? null);
  if (f.route === "coop" && policy && !coop) add("agency", "coop-unread", "Using a co-op", "confirm", `Agora hasn't read what ${who}'s own rules say about co-ops.`);
  if (f.route === "coop" && !policy && rules.coop_signoff) add("agency", "coop-signoff", "Using a co-op", "needed", `${who} wants purchasing's sign-off first.`);

  // What the record says has to be true of a co-op's contract. The verdict leads with it, so the map never calls it met.
  const cond = f.route === "coop" && !coop ? limits?.coop : null;
  if (cond) add(limits!.whose === "own" ? "agency" : "state", "coop-condition", "Condition on co-op contracts", "confirm", cond.text, { label: `${cond.label}, ${cond.cite}`, url: cond.url, quote: cond.quote });

  // 2. The state's.
  const stateFormal = laws.find((r) => r.kind === "formal");
  if (stateFormal && total !== null) {
    const hit = reaches(total, stateFormal.from!, stateFormal.above);
    add("state", stateFormal.id, "Competitive bids", !hit ? "met" : onContract ? "info" : "needed", `${stateFormal.text}${hit ? "" : " This purchase is under it."}`, cite(stateFormal.source, stateFormal.quote));
  }
  // A district's or an authority's own law, beside the rules it wrote itself.
  if (rules.law && !stateFormal && total !== null) {
    const top = rules.law.steps.reduce((a, b) => (b.max > a.max ? b : a));
    const hit = total > top.max;
    add("state", "state-limit", "Competitive bids", !hit ? "met" : onContract ? "info" : "needed", `${top.text} This purchase is ${hit ? "over that" : "under it"}.`, { label: `${top.label}, ${top.cite}`, url: top.url, quote: top.quote });
  }
  if (f.route === "coop") for (const r of laws.filter((x) => x.route === "coop")) add("state", r.id, "Buying through a co-op", "met", r.text, cite(r.source, r.quote));
  const step = steps?.whose === "law" ? (stepAt(rules, total) ?? steps.steps.reduce((a, b) => (b.max > a.max ? b : a))) : null;
  if (step && !stateFormal) {
    const over = need === "formal";
    add("state", "state-limit", over ? "Competitive bids" : step.quotes === 0 ? "No state bid at this size" : "Quotes", steps!.sure && over ? "needed" : "confirm", `${step.text}${over ? " This purchase is over that." : ""}${steps!.doubt ? ` ${steps!.doubt}` : ""}`, { label: `${step.label}, ${step.cite}`, url: step.url, quote: step.quote });
    if (f.route === "coop" && f.row && !laws.length && !cond) add("state", "state-coop", "Buying through a co-op", "confirm", plainFlags(`${f.row.authority}.`), { label: `${plainFlags(f.row.source)}, from Agora's 50-state research`, url: "/data/coops#states", quote: null });
  } else if (!laws.length && f.row) {
    const src = { label: `${plainFlags(f.row.source)}, from Agora's 50-state research`, url: "/data/coops#states", quote: null };
    add("state", "state-row", "Bids and quotes", "confirm", plainFlags(`${f.row.state}. Quotes: ${f.row.quotes}. Formal bids: ${f.row.formal_bid}.`), src);
    if (f.route === "coop" && !cond) add("state", "state-coop", "Buying through a co-op", "confirm", plainFlags(`${f.row.authority}.`), src);
  } else if (laws.length && !stateFormal) add("state", "state-local", "Competitive bids", "info", `Agora found no ${f.row?.state ?? "state"} bid figure for this kind of government, so its own rules set the amount.`);

  // The rules that aren't an amount: a step, a ban, or how a grant's rules fit (seed/rules/extra.json).
  for (const x of rules.also ?? []) {
    const status = extraStatus(x, f, total);
    if (status) lines.push({ layer: x.layer === "federal" ? "money" : x.layer === "local" ? "agency" : "state", id: `also-${x.id}`, label: x.label, status, text: x.check && status !== "info" ? `${x.text} ${x.check}` : x.text, source: { label: `${x.source}, ${x.cite}`, url: x.url, quote: x.quote }, proof: x.proof, ...(status !== "confirm" ? {} : x.outside ? { turns_on: { fact: `Which state's government ran the bid. ${x.text.replace(/\.$/, "")}`, who: "the program" } } : x.ask ? { turns_on: { fact: `${x.ask} ${x.text.replace(/\.$/, "")}`, who: "purchasing" } } : {}) });
  }

  // 3. The contract's own answers, or what a person must check.
  if (f.check) for (const l of f.check.lines) add("contract", `check-${l.id}`, l.label, l.answer === "yes" ? "met" : l.answer === "no" ? "needed" : "confirm", l.text, l.source);
  else if (shared) add("contract", "contract-ask", "The contract itself", "confirm", "It has to be in force, competitively awarded, and open to this agency. Agora checks these on the request itself.");
  else if (!onContract) add("contract", "contract-none", "No contract", "info", "Nothing already bid covers this, so the agency does its own competition.");

  // 4. The money's.
  const micro = federalMicro(rules, f.item ?? "");
  if (f.funding === null || f.funding === "not_sure") add("money", "money-ask", "Grant or federal money", "confirm", "Nobody has said whether a grant or federal money pays for this. It changes the rules, so answer it first.");
  else if (f.funding === "no") add("money", "money-no", "Grant or federal money", "met", "None. The federal rules don't apply.");
  else {
    if (fed) add("money", fed.id, "Quotes start sooner", total !== null && reaches(total, fed.from!, fed.above) ? "needed" : "met", fed.text, cite(fed.source, fed.quote));
    if (micro !== null && total !== null) add("money", "money-micro", "Federal micro-purchase", total <= micro ? "met" : "needed", total <= micro ? `${usd(total)} is within the ${usd(micro)} federal micro-purchase threshold.` : `${usd(total)} is over the ${usd(micro)} federal micro-purchase threshold, so the federal procurement standard applies.`, { label: rules.federal_assumed ? "FAR 2.101 and 2 CFR 200.1" : `${who}'s own threshold`, url: rules.federal_assumed ? "https://www.ecfr.gov/current/title-2/part-200/section-200.1" : null, quote: rules.federal_assumed ? FEDERAL_NOTE : null });
    if (onContract) add("money", "money-clauses", "Federal contract terms", "confirm", "A contract counts for federal money only when its own text carries the federal terms.", { label: "2 CFR Part 200, Appendix II", url: "https://www.ecfr.gov/current/title-2/part-200/appendix-Appendix%20II%20to%20Part%20200", quote: null });
  }

  // 5. Who signs. An approval written for co-op purchases only counts on one.
  const reached = total === null ? [] : (policy?.rules ?? []).filter((r) => r.kind === "approval" && reaches(total, r.from!, r.above) && (f.route === "coop" ? r.route !== "open" : !coopOnly(r))).sort((a, b) => b.from! - a.from! || Number(b.above) - Number(a.above));
  const top = reached[0] ?? null;
  const vote = Boolean(top?.elected);
  const approver = policy ? (top?.who ?? "Purchasing") : band.approver;
  if (total === null && !top) add("approval", "approval-unpriced", "Approval", "confirm", "The total decides who approves.");
  else if (top) add("approval", top.id, top.who ?? "Approval", unread(top) ? "confirm" : "needed", flagged(top), cite(top.source, top.quote));
  else if (policy) add("approval", "approval-unread", "Approval", "confirm", `Agora hasn't found who approves ${total === null ? "this" : `a ${usd(total)} purchase`} at ${who}. Purchasing can say.`);
  else add("approval", "approval-band", band.approver, rules.basis === "typical" ? "confirm" : "needed", rules.basis === "typical" ? "A typical approver, not the agency's." : `${band.approver} approves at this amount.`);

  // 6. The papers.
  for (const r of [...(policy?.rules ?? []).filter((x) => x.kind === "paperwork"), ...laws.filter((x) => x.kind === "paperwork")]) {
    const voted = r.id === "tx-1295" && vote;
    if (!voted && (total === null || !reaches(total, r.from ?? 0, r.above))) continue;
    add("paperwork", r.id, PAPER[r.id] ?? "Attach", "needed", r.text, cite(r.source, r.quote));
  }

  // Where layers disagree.
  const overlaps: string[] = [];
  if (stateFormal && rules.basis !== "typical" && !assumed.includes("bid") && rules.bid_threshold !== stateFormal.from) {
    const mine = usd(rules.bid_threshold), theirs = usd(stateFormal.from!);
    if (rules.bid_threshold < stateFormal.from!) overlaps.push(`${who} starts formal bids at ${mine}, and the state at ${theirs}. The stricter figure governs, so ${mine} applies until ${who} changes it.`);
    else if (stateFormal.id === "az-formal-county") overlaps.push(`The state's figure for a county is ${theirs} unless its board adopts ${mine}. ${who}'s code uses ${mine}, so its board should have done that.`);
    else overlaps.push(`${who} starts formal bids at ${mine}, and the state at ${theirs}. The state's figure is lower, so ask purchasing which applies.`);
  }
  if (freed && f.route === "coop" && need === "formal") overlaps.push(`The co-op contract can stand in for ${who}'s own bid.${vote ? ` It doesn't replace the vote: ${named(approver)} still approves.` : ""}`);
  if (sooner) overlaps.push(`Without federal money this would need no quotes. The grant brings the figure down to ${usd(fed!.from!)}.`);
  overlaps.push(...(policy?.notes ?? []));

  const barred = lines.find((l) => l.status === "blocked");
  const method = barred ? (barred.layer === "money" ? "Not with this grant" : "Not through a co-op") : closed && need !== "formal" ? "Purchasing decides" : total === null ? "It depends on the price" : freed && need !== "contract_po" ? "The contract covers the bidding" : freed ? "Order from the contract" : need === "formal" ? "A formal bid" : need === "quotes" ? quotes : "No quotes needed";
  const why = barred ? barred.text : closed && need !== "formal" ? closed.text : total === null ? band.text : freed ? `${usd(total)} on a contract already bid, so ${who}'s own competition isn't repeated.` : sooner ? fed!.text : (own?.text ?? band.text);
  const missing = [...(policy?.missing ?? []), ...(policy || rules.basis !== "typical" ? [] : [rules.limits?.steps.length ? `The agency's own purchasing policy. The amounts here are ${rules.limits.name}'s, with typical ones where it is silent.` : "The agency's own purchasing policy. The amounts here are typical ones."])];
  return { method, why, approver, approver_known: total === null ? false : policy ? Boolean(top) : rules.basis !== "typical", vote, lines, overlaps, missing };
}

/** Whether one of the extra rules is set off by this purchase, and how it stands. Null when it isn't. */
function extraStatus(x: ExtraLine, f: RuleFacts, total: number | null): LineStatus | null {
  if (x.route && !x.route.includes(f.route)) return null;
  if (x.money === "named" || (x.money && f.funding !== "yes") || (x.money === "transit" && !f.transit)) return null;
  const a = x.amount;
  if (a && (total === null || (a.from !== null && !reaches(total, a.from, a.above)) || (a.to !== null && (a.through ? total > a.to : total >= a.to)))) return null;
  // Which law the contract is shared under is known, and this rule is written for another.
  const under = f.shared?.legal.length ? f.shared.legal : null;
  const other = Boolean(x.legal && under && !under.some((r) => x.legal!.includes(r)));
  if (other && x.does !== "forbids") return null;
  if (x.lead) return "confirm";
  if (x.vehicles && rollingStock(f.item ?? "") !== "yes") return null;
  // One agency's contract may be a schedule open to others or an order it no longer needs, and the papers say which.
  if (x.assigned) return f.shared?.public_bid && rollingStock(f.item ?? "") !== "yes" ? "confirm" : null;
  if (x.does === "conflict" || x.does === "replaces" || x.does === "exempts") return "info";
  if (x.money === "transit" && x.does === "forbids") {
    if (f.shared?.lead && f.shared.lead === f.state) return "info";
    const vehicle = rollingStock(f.item ?? "");
    if (vehicle === "yes") return "info";
    return f.shared?.lead && vehicle === "no" ? "blocked" : "confirm";
  }
  // A ban on contracts bid outside the state turns on who ran the bid, so ask where nobody has said.
  if (x.outside && (!f.shared?.lead || f.shared.lead === f.state)) return f.shared?.lead ? null : "confirm";
  if (x.does === "forbids" && x.ask) return "confirm";
  if (x.does === "forbids") return other || f.shared?.fee === false ? "confirm" : "blocked";
  return x.fee && f.shared?.fee === false ? "confirm" : "needed";
}

/** "City council" as "the city council"; "Board of Supervisors" as "the Board of Supervisors". */
const named = (who: string) => `the ${/^(Board|Commissioners)\b/.test(who) ? who : who.replace(/^./, (c) => c.toLowerCase())}`;

const PAPER: Record<string, string> = { "dc-pricing": "Written pricing", "tx-1295": "Form 1295", "az-cancel": "Cancellation notice", "az-everify": "E-Verify warranty", "az-israel": "Boycott certification" };

export interface Step {
  from: number;
  above: boolean;
  kind: "none" | "quotes" | "formal";
  label: string;
  /** A typical figure stands in for the agency's. */
  assumed: boolean;
  /** Seen only in a search result, so still to be confirmed. */
  check: boolean;
}

/** The agency's amounts as steps, for a picture of them. */
export function ruleSteps(rules: RuleSet): { steps: Step[]; vote: { from: number; above: boolean; who: string; coop: boolean } | null } {
  const { policy, assumed = [], above } = rules;
  const typical = rules.basis === "typical";
  const tiers = policy?.rules.filter((r) => r.kind === "quotes" && r.from !== null).sort((a, b) => a.from! - b.from!) ?? [];
  const label = (n: number | null | undefined) => (n ? `${countWord(n).replace(/^./, (c) => c.toUpperCase())} quote${n === 1 ? "" : "s"}` : "Quotes");
  const quotes: Step[] = tiers.length
    ? tiers.map((r) => ({ from: r.from!, above: r.above, kind: "quotes", label: label(r.quotes), assumed: false, check: unread(r) }))
    : [{ from: rules.quote_threshold, above: above?.quotes ?? false, kind: "quotes", label: label(rules.quotes_required), assumed: typical || assumed.includes("quotes"), check: false }];
  const vote = policy?.rules.filter((r) => r.kind === "approval" && r.elected && r.from !== null).sort((a, b) => a.from! - b.from!)[0];
  return {
    steps: [
      { from: 0, above: false, kind: "none", label: "No quotes", assumed: typical || assumed.includes("quotes"), check: false },
      ...quotes,
      { from: rules.bid_threshold, above: above?.bid ?? false, kind: "formal", label: "Formal bid", assumed: (typical && !rules.limits?.steps.length) || assumed.includes("bid"), check: Boolean(policy?.rules.some((r) => r.kind === "formal" && unread(r))) },
    ],
    vote: vote ? { from: vote.from!, above: vote.above, who: vote.who ?? "An elected body", coop: coopOnly(vote) } : null,
  };
}

export { fromPhrase };
