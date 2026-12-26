// How the federal, state and local rules on one purchase add on to each other, for the picture at /rules/how: a lane for
// each on the same dollar scale, and which one decides. It works nothing out about what a purchase needs: that is ruleMap()
// and decide(), and this only lays their inputs side by side. Server only, for the state's limits. Not legal advice.

import { govSlug, limitsFor } from "./buy-routes";
import { bandFor, federalMicro, reaches, ruleAt, rulesAt, rulesFor, rulesOwner, stepAt, type ItemLimits, type RuleSet } from "./buying-rules";
import { peopleIn } from "./directory";
import { homeRuleIn, homeRuleOf } from "./home-rule";
import { LOCAL_POLICIES, stateLaw } from "./local-rules";
import { AS, aGov, theGov, type AsKind } from "./route-words";
import { ruleMap, ruleSteps, type RuleLine, type RuleMap } from "./rule-map";
import { stateRule } from "./state-rules";
import type { Buyer, CheckSource, EntityType } from "./types";
import { decide, type Verdict } from "./verdict";

export type LaneId = "federal" | "state" | "local";
export type Need = "none" | "quotes" | "formal";
/** A stretch of the dollar scale, from an amount up to the next stretch. */
export interface Span {
  from: number;
  above: boolean;
  need: Need;
  label: string;
}
export interface Lane {
  id: LaneId;
  /** "Texas law", "The City of Dallas". */
  name: string;
  /** Whether it has a say: it does, it doesn't reach this purchase, it sets no amount, or nobody has read it. */
  status: "applies" | "off" | "silent" | "unread";
  spans: Span[];
  /** What it asks for at this price. Null where it has no say or none is known. */
  need: Need | null;
  /** In a few words, at this price. */
  asks: string;
  why: string;
  /** Something to check about it. */
  doubt: string | null;
  source: CheckSource | null;
}

export interface Asker {
  /** The page's own key: "tx.city-of-dallas", "oh.county". */
  key: string;
  state: string;
  name: string;
  /** In a sentence: "the City of Dallas", "an Ohio county". */
  said: string;
  entity: EntityType;
  read: boolean;
}

const KIND: Record<string, string> = { municipality: "city", county: "county", school_district: "school district" };

/** Everyone the page can answer for: the governments whose rules are read, and any city, county or school district of a state. */
export function askersIn(code: string): Asker[] {
  const st = stateRule(code);
  if (!st) return [];
  const read = LOCAL_POLICIES.filter((p) => p.state === code).map((p) => ({ key: `${code.toLowerCase()}.${govSlug(p.agency)}`, state: code, name: p.agency, said: theGov(p.agency), entity: p.entity, read: true }));
  const any = (Object.keys(AS) as AsKind[]).map((k) => ({ key: `${code.toLowerCase()}.${k}`, state: code, name: aGov(st.state, KIND[AS[k].entity]), said: aGov(st.state, KIND[AS[k].entity]), entity: AS[k].entity as EntityType, read: false }));
  return [...read, ...any];
}
export const askerOf = (key: string): Asker | null => askersIn(key.slice(0, 2).toUpperCase()).find((x) => x.key === key.toLowerCase()) ?? null;

const RANK: Record<Need, number> = { none: 0, quotes: 1, formal: 2 };
const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
const quotesWord = (n: number | "some" | null | undefined) => (typeof n === "number" ? `${n} quote${n === 1 ? "" : "s"}` : "Quotes");
const at = (spans: Span[], total: number) => spans.filter((s) => reaches(total, s.from, s.above) || s.from === 0).at(-1)!;

/** A law's steps as stretches of the scale. Where two cover an amount, stepAt() picks the one that asks for less. */
function spansOf(limits: ItemLimits, none = "No quotes"): Span[] {
  const rules = { limits } as RuleSet;
  const out: Span[] = [];
  let from = 0, above = false;
  for (const max of [...new Set(limits.steps.map((s) => s.max))].sort((x, y) => x - y)) {
    const step = stepAt(rules, max);
    const need: Need = step?.quotes === 0 ? "none" : "quotes";
    const label = need === "none" ? none : quotesWord(step?.quotes);
    if (out.at(-1)?.label !== label) out.push({ from, above, need, label });
    from = max % 1 ? Math.ceil(max) : max;
    above = max % 1 === 0;
  }
  return [...out, { from, above, need: "formal", label: "Formal bid" }];
}

export interface Stack {
  asker: Asker;
  verdict: Verdict;
  map: RuleMap;
  lanes: Lane[];
  /** The lanes that set the answer. More than one when they ask for the same thing. Empty when none asks for anything. */
  decides: LaneId[];
  /** Why the answer is what it is, in a sentence: whose rule wins, and against what. */
  winner: string;
  /** The buying step itself, in a few words. */
  takes: { title: string; text: string };
  /** Lines under whose heading they belong. */
  lines: Record<LaneId | "contract", RuleLine[]>;
}

export function stackOf(q: { asker: Asker; item: string; total: number; grant: boolean; coop: boolean }): Stack {
  const { asker, item, total, grant, coop } = q;
  const st = stateRule(asker.state)!;
  const who = { state: asker.state, name: asker.name, entity: asker.entity, population: asker.read ? peopleIn({ name: asker.name, state: asker.state }) : null };
  const limits = limitsFor(who, item);
  const rules = rulesFor({ agency_settings: [] }, asker, limits);
  const buyer = { name: asker.name, state: asker.state, entity_type: asker.entity, population: who.population } as Buyer;
  const funding = grant ? ("yes" as const) : ("no" as const);
  const row = { state: st.state, authority: asker.entity === "school_district" ? st.schools : st.local, quotes: st.quotes, formal_bid: st.formal_bid, source: st.threshold_source };
  const map = ruleMap({ rules, state: asker.state, entity: asker.entity, row, total, item, route: coop ? "coop" : "open_market", funding });
  const verdict = decide({ rules, buyer, item, total, cover: coop ? "open" : "off_contract", contract: coop ? "a co-op contract" : null, supplier: null, coop: coop ? "a co-op" : null, funding, state: { state: st.state, quotes: st.quotes, formal_bid: st.formal_bid, source: st.threshold_source } });

  const lanes = [federalLane(rules, item, total, grant), stateLane(asker, item, total, st.state, limits), localLane(asker, rules, total)];
  const band = bandFor(total, rulesAt(rules, total), false).band;
  const settled: Need = band === "formal" ? "formal" : band === "quotes" ? "quotes" : "none";
  // A lane that asks for more than the answer does is explained in map.overlaps. It didn't decide.
  const said = lanes.filter((l) => l.id !== "federal" && l.need !== null && l.need !== "none" && l.need === settled).map((l) => l.id);
  const fed = lanes[0].need === "quotes" && settled !== "formal";
  const closed = rules.limits?.closed ? ((rules.limits.whose === "own" ? "local" : "state") as LaneId) : null;
  const decides: LaneId[] = closed ? [closed] : [...(fed ? (["federal"] as const) : []), ...said];
  const lines = { federal: map.lines.filter((l) => l.layer === "money"), state: map.lines.filter((l) => l.layer === "state" || isStatePaper(l, asker)), local: map.lines.filter((l) => l.layer === "agency" || l.layer === "approval" || (l.layer === "paperwork" && !isStatePaper(l, asker))), contract: coop ? map.lines.filter((l) => l.layer === "contract") : [] };
  return { asker, verdict, map, lanes, decides, winner: winnerOf({ lanes, decides, asker, state: st.state, total, settled, closed: Boolean(closed), coop }), takes: takesOf(map, settled, decides, Boolean(closed), coop), lines };
}

const isStatePaper = (l: RuleLine, who: Asker) => l.layer === "paperwork" && stateLaw(who.state, who.entity).some((r) => r.id === l.id);

function takesOf(map: RuleMap, settled: Need, decides: LaneId[], closed: boolean, coop: boolean): Stack["takes"] {
  if (closed) return { title: "Purchasing decides how", text: map.why };
  if (coop) return { title: "Order from the contract", text: settled === "none" ? "It needs no quotes at this size anyway." : `The co-op's bid stands in for ${settled === "formal" ? "a new one" : "asking for quotes"}.` };
  if (settled === "formal") return { title: "A formal bid", text: "Unless a contract already in place covers it, or an exemption fits." };
  if (settled === "quotes") return { title: map.method, text: "Ask that many suppliers for a price in writing, and keep every answer." };
  if (decides.includes("federal")) return { title: "Quotes from several suppliers", text: "The federal rule gives no number. The local government decides how many is enough." };
  return { title: "One fair price", text: "No quotes needed. Staff can buy it, and keep a note of why the price is fair." };
}

function federalLane(rules: RuleSet, item: string, total: number, grant: boolean): Lane {
  const base = { id: "federal" as const, name: "Federal rules", doubt: null, source: null };
  if (!grant) return { ...base, status: "off", spans: [], need: null, asks: "Nothing here", why: "They come with federal money. No federal grant pays for this, so they stay out of it." };
  const own = rules.policy?.rules.find((r) => r.kind === "federal" && r.from !== null);
  const micro = federalMicro(rules, item) ?? 0;
  const over = total > micro;
  return {
    ...base,
    status: "applies",
    spans: [{ from: 0, above: false, need: "none", label: "No quotes" }, { from: micro, above: true, need: "quotes", label: "Quotes or a bid" }],
    need: over ? "quotes" : "none",
    asks: over ? "Quotes or a bid" : "No quotes",
    why: `A federal grant brings its own rules. Up to ${usd(micro)}, one fair price is enough. Above it, the usual way is quotes from several suppliers, and a bid for the largest purchases.`,
    source: own && item && micro === own.from ? { label: own.source.label, url: own.source.url, quote: own.quote } : { label: "2 CFR 200.320, with the threshold in 2 CFR 200.1", url: "https://www.ecfr.gov/current/title-2/part-200/section-200.320", quote: over ? "price or rate quotations must be obtained from an adequate number of qualified sources" : "Micro-purchases may be awarded without soliciting competitive price or rate quotations if the recipient or subrecipient considers the price reasonable" },
  };
}

function stateLane(asker: Asker, item: string, total: number, state: string, mine: ItemLimits | null): Lane {
  const base = { id: "state" as const, name: `${state} law` };
  // What the state's law says by itself, even where this government's own rules are read.
  const law = mine?.whose === "law" ? mine : limitsFor({ state: asker.state, name: aGov(state, "government"), entity: asker.entity }, item);
  const formal = stateLaw(asker.state, asker.entity).find((r) => r.kind === "formal");
  if (law?.closed) return { ...base, status: "applies", spans: [], need: null, asks: law.closed.why, why: law.closed.text, doubt: null, source: { label: `${law.closed.label}, ${law.closed.cite}`, url: law.closed.url, quote: law.closed.quote } };
  if (law?.steps.length) {
    const spans = spansOf(law, "No state bid");
    const now = at(spans, total);
    const step = stepAt({ limits: law } as RuleSet, total) ?? law.steps.reduce((x, y) => (y.max > x.max ? y : x));
    return { ...base, status: "applies", spans, need: now.need, asks: now.label, why: step.text, doubt: asker.read ? null : law.doubt, source: { label: `${step.label}, ${step.cite}`, url: step.url, quote: step.quote } };
  }
  if (formal) {
    const spans: Span[] = [{ from: 0, above: false, need: "none", label: "No state bid" }, { from: formal.from!, above: formal.above, need: "formal", label: "Formal bid" }];
    return { ...base, status: "applies", spans, need: at(spans, total).need, asks: at(spans, total).label, why: formal.text, doubt: null, source: { label: formal.source.label, url: formal.source.url, quote: formal.quote } };
  }
  return { ...base, status: "silent", spans: [], need: null, asks: "No amount found", why: `Agora found no ${state} dollar limit for this. That leaves it to the local rules.`, doubt: null, source: null };
}

function localLane(asker: Asker, rules: RuleSet, total: number): Lane {
  const kind = KIND[asker.entity];
  if (!rules.policy) return { id: "local", name: `The ${kind}'s own rules`, status: "unread", spans: [], need: null, asks: "Ask purchasing", why: `A ${kind} usually has limits of its own, often lower than the state's. Agora hasn't read them.`, doubt: null, source: null };
  const base = { id: "local" as const, name: rulesOwner(rules), status: "applies" as const };
  const own = rules.limits?.whose === "own" ? rules.limits : null;
  if (own?.closed) return { ...base, spans: [], need: null, asks: own.closed.why, why: own.closed.text, doubt: null, source: { label: `${own.closed.label}, ${own.closed.cite}`, url: own.closed.url, quote: own.closed.quote } };
  const { steps } = ruleSteps(rules);
  const spans: Span[] = own?.steps.length ? spansOf(own) : steps.map((s) => ({ from: s.from, above: s.above, need: s.kind, label: s.kind === "quotes" && s.assumed ? "Quotes, typical" : s.label }));
  const now = at(spans, total);
  const step = own?.steps.length ? (stepAt(rules, total) ?? own.steps.at(-1)!) : null;
  const rule = step ? null : ruleAt(rules.policy, now.need === "formal" ? "formal" : now.need === "quotes" ? "quotes" : "discretion", total);
  const guess = !step && ((rules.assumed?.includes("quotes") && now.need !== "formal") || (rules.assumed?.includes("bid") && now.need === "formal"));
  const text = step?.text ?? rule?.text ?? (now.need === "none" ? `Quotes start at ${usd(spans[1].from)}.` : bandFor(total, rules, false).text);
  return { ...base, spans, need: now.need, asks: now.label, why: text, doubt: guess ? "Agora hasn't found this figure, so the picture uses a typical one." : rule?.source.how === "excerpt" ? "Agora saw this only in a search result, so check it." : null, source: step ? { label: `${step.label}, ${step.cite}`, url: step.url, quote: step.quote } : rule ? { label: rule.source.label, url: rule.source.url, quote: rule.quote } : null };
}

function winnerOf(q: { lanes: Lane[]; decides: LaneId[]; asker: Asker; state: string; total: number; settled: Need; closed: boolean; coop: boolean }): string {
  const { lanes, decides, asker, state, settled, closed } = q;
  const [fed, st, local] = lanes;
  const me = cap(asker.said);
  const kind = KIND[asker.entity];
  const price = usd(q.total);
  const terms = fed.need === "quotes" ? " The grant adds the federal rules on top." : "";
  if (closed) return `${decides[0] === "local" ? me : `${state} law`} treats this apart, whatever it costs.${terms}`;
  if (q.coop) return settled === "none" && !terms ? `At ${price}, nothing read so far asks for quotes, with a contract or without one.` : `Someone else already ran the bid, so the co-op's contract can stand in for ${settled === "formal" ? "a new one" : "the quotes"}. It doesn't replace the approvals below.${terms}`;
  if (decides.includes("federal")) {
    if (decides.length > 1) return `Two sets of rules meet here. ${decides.includes("local") ? me : `${state} law`} asks for quotes, and the grant adds the federal rules on top.`;
    if (settled === "quotes") return `The grant asks for competition at ${price}. The ${kind}'s own rules may ask for more.`;
    return `The grant decides. Without it, ${local.status === "unread" ? "nothing Agora has read" : `${asker.said}`} would ask for ${local.status === "unread" ? "" : "no "}quotes at ${price}.`;
  }
  if (local.status === "unread") {
    if (decides.includes("state")) return `${state} law decides, as far as Agora has read. The ${kind}'s own rules can still ask for more.${terms}`;
    return settled === "none" ? `Nothing read so far asks for quotes at ${price}. The ${kind}'s own rules might.` : `${st.need === "none" ? `${state} law asks for no bid at ${price}` : `Agora found no amount in ${state} law`}, so the ${kind}'s own rules decide. The answer above follows a typical ${kind}.${terms}`;
  }
  if (decides.length === 2) return `${state} law and ${asker.said} ask for the same thing at ${price}.${terms}`;
  if (decides[0] === "local" && RANK[st.need ?? "none"] > RANK[local.need!]) return `${me}'s own rule is used here. ${state}'s is stricter on paper, so see the note below.${terms}`;
  if (decides[0] === "local") return `${me} decides. ${st.need === null ? `Agora found no amount in ${state} law.` : `It asks for more than ${state} law does at ${price}, and the stricter rule wins.`}${terms}`;
  if (decides[0] === "state") return `${state} law decides. It asks for more than ${asker.said} does at ${price}.${terms}`;
  return `At ${price}, no rule asks for quotes.`;
}
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** What home rule does to this state's limit, for one kind of government. Null where it doesn't come up. */
export function homeRuleLine(asker: Asker, state: string): string | null {
  const r = homeRuleIn(asker.state, asker.entity);
  if (!r || (asker.read && homeRuleOf({ state: asker.state, name: asker.name, entity: asker.entity }) === "no")) return null;
  const many = asker.entity === "county" ? "counties" : "cities";
  if (r.effect === "replaces") return `${r.has === "all" ? "Every one of" : "Some of"} ${state}'s ${many} can replace the state's limit with their own, higher or lower.`;
  if (r.effect === "binds") return `${state} ${many} can't set the state's limit aside.${r.sources[0]?.how === "excerpt" ? " Agora saw that only in a search result." : ""}`;
  return `Whether ${state}'s ${many} can set the state's limit aside isn't settled by anything Agora has read.`;
}
