// What a government can buy, for /what-can-i-buy: every amount with what it takes, who approves and whose rule says so
// (ladderOf), and one purchase with a lane each for federal, state and local rules (stackOf), and which one decides. It works nothing out about what a purchase needs: that is ruleMap()
// and decide(), and this only lays their inputs side by side. Server only, for the state's limits. Not legal advice.

import { agencyLawFor } from "./agency-reach";
import { allRoutes, govSlug, lawRead, ownRulesDecide, limitsFor } from "./buy-routes";
import { bandFor, federalMicro, reaches, ruleAt, rulesAt, rulesFor, rulesOwner, stepAt, type ItemLimits, type RuleSet, ceilingOf, pastSmall } from "./buying-rules";
import { answerOf, type Answer } from "./answers";
import { findGovernment, getGovernment, peopleIn } from "./directory";
import { homeRuleIn, homeRuleOf } from "./home-rule";
import { STATE_LAW, heldPolicy, LOCAL_POLICIES, localGap, stateLaw } from "./local-rules";
import { AS, aGov, plainFlags, theGov, type AsKind } from "./route-words";
import { READ_ONCE, ruleMap, ruleSteps, type RuleLine, type RuleMap } from "./rule-map";
import { runsTransit } from "./rolling-stock";
import { stateRule } from "./state-rules";
import { lawsFor, programsOf, sharedFacts, type FittedLaw, type Program } from "./shared-routes";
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
  /** The page's own key: "tx.city-of-dallas", "oh.county", or a directory id. */
  key: string;
  state: string;
  name: string;
  /** In a sentence: "the City of Dallas", "an Ohio county". */
  said: string;
  entity: EntityType;
  read: boolean;
  /** False for "an Ohio city", which is no government in particular. */
  named: boolean;
  population?: number | null;
}

const KIND: Record<string, string> = { municipality: "city", county: "county", school_district: "school district", special_district: "special district", higher_education: "college" };

/** The kinds the state laws on file speak to. A water, transit or college district is answered once its own rules are read. */
const BY_LAW = new Set<EntityType>(["municipality", "county", "school_district"]);
/** Kinds with a law of their own that has been read in one state, offered there and nowhere else. */
const ALSO: Record<string, { key: string; name: string; entity: EntityType }[]> = {
  TX: [{ key: "water", name: "a Texas water district under chapter 49", entity: "special_district" }],
};
/** The states whose own agencies can be answered: those with a dollar limit on file that reaches one. */
const AGENCY_STATES = new Set(allRoutes().filter((r) => !r.gov && r.path === "small" && r.use === "rule" && (r.entity === "state_agency" || (!r.entity && agencyLawFor(r)))).map((r) => r.state));
/** Places without every kind: the District of Columbia is one government, and Puerto Rico's schools and services belong to it or to a municipality. */
const KINDS_IN: Record<string, AsKind[]> = { DC: ["city", "school"], PR: ["city"] };
/** What those places call them. */
const CALLED: Record<string, string> = { "dc.city": "a District of Columbia agency", "dc.school": "a District of Columbia public school", "pr.city": "a Puerto Rico municipality", "pr.agency": "a Puerto Rico government agency" };
const KIND_WORD: Partial<Record<EntityType, string>> = { ...KIND, special_district: "district", state_agency: "agency" };

/** Everyone the page can answer for: the governments whose rules are read, and any city, county or school district of a state. */
export function askersIn(code: string): Asker[] {
  const st = stateRule(code);
  if (!st) return [];
  const read = LOCAL_POLICIES.filter((p) => p.state === code).map((p) => ({ key: `${code.toLowerCase()}.${govSlug(p.agency)}`, state: code, name: p.agency, said: theGov(p.agency), entity: p.entity, read: true, named: true }));
  const any = (KINDS_IN[code] ?? (Object.keys(AS) as AsKind[])).map((k) => {
    const key = `${code.toLowerCase()}.${k}`;
    const name = CALLED[key] ?? aGov(st.state, KIND[AS[k].entity]);
    return { key, state: code, name, said: name, entity: AS[k].entity as EntityType, read: false, named: false };
  });
  const also = (ALSO[code] ?? []).map((x) => ({ key: `${code.toLowerCase()}.${x.key}`, state: code, name: x.name, said: x.name, entity: x.entity, read: false, named: false }));
  const key = `${code.toLowerCase()}.agency`;
  const agency = AGENCY_STATES.has(code) ? [{ key, state: code, name: CALLED[key] ?? aGov(st.state, "state agency"), said: CALLED[key] ?? aGov(st.state, "state agency"), entity: "state_agency" as const, read: false, named: false }] : [];
  return [...read, ...any, ...also, ...agency];
}
/** One of those by its key, or any city, county or school district by its directory id. */
export function askerOf(key: string): Asker | null {
  if (!key.startsWith("gov_")) return askersIn(key.slice(0, 2).toUpperCase()).find((x) => x.key === key.toLowerCase()) ?? null;
  const g = getGovernment(key);
  if (!g || !stateRule(g.state)) return null;
  const held = heldPolicy({ name: g.name, state: g.state });
  if (held) return askerOf(`${g.state.toLowerCase()}.${govSlug(held.agency)}`);
  if (!BY_LAW.has(g.entity_type) && !lawRead({ state: g.state, name: g.name, entity: g.entity_type, population: null })) return null;
  return { key: g.id, state: g.state, name: g.name, said: theGov(g.name), entity: g.entity_type, read: false, named: true, population: g.entity_type === "school_district" ? null : (g.population ?? null) };
}

/** The agency a person already named, as one this can answer for. Null for a kind Agora has no rules on: a university, a
 * special district. A government the directory doesn't have gets its state's law. */
export function askerFor(b: Buyer): Asker | null {
  const g = findGovernment(b);
  const known = g ? askerOf(g.id) : null;
  if (known || !BY_LAW.has(b.entity_type) || !stateRule(b.state)) return known;
  return { key: "", state: b.state, name: b.name, said: theGov(b.name), entity: b.entity_type, read: false, named: true, population: b.population };
}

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
  /** The law closes contracts somebody else bid for this purchase, so they can't stand in for the agency's own bid. */
  shared_closed: boolean;
  asker: Asker;
  verdict: Verdict;
  map: RuleMap;
  lanes: Lane[];
  /** The lanes that set the answer. More than one when they ask for the same thing. Empty when none asks for anything. */
  decides: LaneId[];
  /** What the agency's and the state's rules come to at this price, before any grant. */
  settled: Need;
  /** Why the answer is what it is, in a sentence: whose rule wins, and against what. */
  winner: string;
  /** The buying step itself, in a few words. */
  takes: { title: string; text: string };
  /** Whether it is allowed, and what is left to do or to find out. */
  answer: Answer;
  /** The laws that can let it use somebody else's contract, and the programs to pick from. Empty where nobody has read them. */
  laws: FittedLaw[];
  programs: Program[];
  program: Program | null;
  /** Lines under whose heading they belong. */
  lines: Record<LaneId | "contract", RuleLine[]>;
}

export function stackOf(q: { asker: Asker; item: string; total: number; grant: boolean; coop: boolean; via?: string }): Stack {
  const { asker, item, total, grant, coop } = q;
  const programs = coop ? programsOf(asker.state) : [];
  const program = programs.find((p) => p.id === q.via) ?? null;
  const st = stateRule(asker.state)!;
  const who = { state: asker.state, name: asker.name, entity: asker.entity, population: asker.read ? peopleIn({ name: asker.name, state: asker.state }) : (asker.population ?? null) };
  const limits = limitsFor(who, item);
  const rules = rulesFor({ agency_settings: [] }, asker, limits);
  const buyer = { name: asker.name, state: asker.state, entity_type: asker.entity, population: who.population } as Buyer;
  const funding = grant ? ("yes" as const) : ("no" as const);
  const row = { state: st.state, authority: asker.entity === "school_district" ? st.schools : st.local, quotes: st.quotes, formal_bid: st.formal_bid, source: st.threshold_source };
  const facts = { rules, state: asker.state, entity: asker.entity, row, total, item, route: coop ? ("coop" as const) : ("open_market" as const), funding, transit: grant && runsTransit(asker), shared: program ? sharedFacts(who, item, [program]) : null };
  const map = ruleMap(facts);
  const answer = answerOf(facts, map, { said: asker.said, law_unread: asker.named && !lawRead(who), own_rules_decide: ownRulesDecide(who) });
  const verdict = decide({ rules, buyer, item, total, cover: coop ? "open" : "off_contract", contract: coop ? "a co-op contract" : null, supplier: null, coop: coop ? "a co-op" : null, funding, state: { state: st.state, quotes: st.quotes, formal_bid: st.formal_bid, source: st.threshold_source } });

  const lanes = [federalLane(rules, item, total, grant), stateLane(asker, item, total, st.state, limits), localLane(asker, rules, total)];
  const band = bandFor(total, rulesAt(rules, total), false).band;
  const settled: Need = band === "formal" ? "formal" : band === "quotes" ? "quotes" : "none";
  // A lane that asks for more than the answer does is explained in map.overlaps. It didn't decide.
  const said = lanes.filter((l) => l.id !== "federal" && l.need !== null && l.need !== "none" && l.need === settled).map((l) => l.id);
  const fed = lanes[0].need === "quotes" && settled !== "formal";
  const closed = rules.limits?.closed ? (((rules.limits.closed.by ?? rules.limits.whose) === "own" ? "local" : "state") as LaneId) : null;
  const decides: LaneId[] = closed ? [closed] : [...(fed ? (["federal"] as const) : []), ...said];
  const lines = { federal: map.lines.filter((l) => l.layer === "money"), state: map.lines.filter((l) => l.layer === "state" || isStatePaper(l, asker)), local: map.lines.filter((l) => l.layer === "agency" || l.layer === "approval" || (l.layer === "paperwork" && !isStatePaper(l, asker))), contract: coop ? map.lines.filter((l) => l.layer === "contract") : [] };
  const shared_closed = coop ? answer.word === "No" : map.method === "A formal bid" && stackOf({ ...q, coop: true, via: undefined }).answer.word === "No";
  return { asker, shared_closed, verdict, map, answer, laws: coop ? lawsFor(who, item, program) : [], programs, program, lanes, decides, settled, winner: winnerOf({ lanes, decides, asker, state: st.state, total, settled, closed: Boolean(closed), coop }), takes: takesOf(map, settled, decides, Boolean(closed), coop), lines };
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
  if (heldPolicy({ name: asker.name, state: asker.state })?.apart) return { ...base, status: "silent", spans: [], need: null, asks: "Doesn't set this authority's limits", why: "Several governments made this authority by compact, and the compact covers how it buys. No one state's limits are laid over its own.", doubt: null, source: null };
  // What the state's law says by itself, even where this government's own rules are read. For an unread one `mine` is
  // that already, and null means the law on file leaves it out.
  const law = mine?.whose === "law" ? mine : !asker.read ? null : limitsFor({ state: asker.state, name: aGov(state, "government"), entity: asker.entity }, item);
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
  return { ...base, status: "silent", spans: [], need: null, asks: "No amount found in the law", why: `Agora found no ${state} dollar limit for this. That leaves it to the local rules.`, doubt: null, source: null };
}

function localLane(asker: Asker, rules: RuleSet, total: number): Lane {
  const kind = KIND_WORD[asker.entity];
  if (!rules.policy) return { id: "local", name: asker.named ? `${cap(whose(asker.said))} own rules` : `The ${kind}'s own rules`, status: "unread", spans: [], need: null, asks: "Ask purchasing", why: `A ${kind} usually has limits of its own, which can be lower than the state's. Agora hasn't read them.`, doubt: null, source: null };
  const base = { id: "local" as const, name: rulesOwner(rules), status: "applies" as const };
  const own = rules.limits?.whose === "own" ? rules.limits : null;
  if (own?.closed && own.closed.by !== "law") return { ...base, spans: [], need: null, asks: own.closed.why, why: own.closed.text, doubt: null, source: { label: `${own.closed.label}, ${own.closed.cite}`, url: own.closed.url, quote: own.closed.quote } };
  const { steps } = ruleSteps(rules);
  // A small limit of its own for this thing adds to the general rule: the general one draws the row and speaks above it.
  const small = Boolean(own?.steps.length && ceilingOf(own).from < rules.bid_threshold);
  const spans: Span[] = own?.steps.length && !small ? spansOf(own) : steps.map((s) => ({ from: s.from, above: s.above, need: s.kind, label: s.kind === "quotes" && s.assumed ? "Quotes, typical" : s.label }));
  const now = at(spans, total);
  const step = own?.steps.length && !pastSmall(rules, total) ? (stepAt(rules, total) ?? own.steps.at(-1)!) : null;
  const rule = step ? null : ruleAt(rules.policy, now.need === "formal" ? "formal" : now.need === "quotes" ? "quotes" : "discretion", total) ?? (now.need === "none" ? (rules.policy.rules.find((r) => r.kind === "quotes" && r.from === spans[1].from) ?? null) : null);
  const guess = !step && ((rules.assumed?.includes("quotes") && now.need !== "formal") || (rules.assumed?.includes("bid") && now.need === "formal"));
  const text = step?.text ?? (now.need === "none" && rule?.kind === "quotes" ? undefined : rule?.text) ?? (now.need === "none" ? `Quotes start ${spans[1].above ? "above" : "at"} ${usd(spans[1].from)}.` : bandFor(total, rules, false).text);
  return { ...base, spans, need: now.need, asks: now.label, why: text, doubt: guess ? "Agora hasn't found this figure, so the picture uses a typical one." : rule?.source.how === "excerpt" ? "Agora saw this only in a search result, so check it." : rule?.source.how === "once" ? READ_ONCE : null, source: step ? { label: `${step.label}, ${step.cite}`, url: step.url, quote: step.quote } : rule ? { label: rule.source.label, url: rule.source.url, quote: rule.quote } : null };
}

function winnerOf(q: { lanes: Lane[]; decides: LaneId[]; asker: Asker; state: string; total: number; settled: Need; closed: boolean; coop: boolean }): string {
  const { lanes, decides, asker, state, settled, closed } = q;
  const [fed, st, local] = lanes;
  const me = cap(asker.said);
  const kind = KIND_WORD[asker.entity];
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
    if (decides.includes("state")) return `${state} law asks for ${need(st.need ?? settled)} at ${price}. Agora hasn't read the ${kind}'s own rules, and they can ask for more.${terms}`;
    return settled === "none" ? `Nothing read so far asks for quotes at ${price}. The ${kind}'s own rules might.` : `${st.need === "none" ? `${state} law asks for no bid at ${price}` : `Agora found no amount in ${state} law`}, so the ${kind}'s own rules decide. The answer above follows a typical ${kind}.${terms}`;
  }
  if (decides.length === 2) return `${state} law and ${asker.said} both ask for ${need(settled)} at ${price}.${terms}`;
  if (decides[0] === "local" && RANK[st.need ?? "none"] > RANK[local.need!]) return `${me}'s own rule is used here. ${state}'s is stricter on paper, so see the note below.${terms}`;
  if (decides[0] === "local") return `${me}'s own rule asks for ${need(local.need!)} at ${price}. ${st.need === null ? `Agora found no amount in ${state} law.` : `${state} law asks for ${need(st.need)}. Both apply, so it takes the stricter of the two.`}${terms}`;
  if (decides[0] === "state") return `${state} law asks for ${need(st.need!)} at ${price}. ${me} asks for ${need(local.need ?? "none")}. Both apply, so it takes the stricter of the two.${terms}`;
  return `At ${price}, no rule asks for quotes.`;
}
const need = (n: Need) => ({ none: "no bid", quotes: "quotes", formal: "a formal bid" })[n];
const whose = (s: string) => (/ under /.test(s) ? "its" : /s$/i.test(s) ? `${s}'` : `${s}'s`);
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** What home rule does to this state's limit, for one kind of government. Null where it doesn't come up. */
export function homeRuleLine(asker: Asker, state: string): string | null {
  const r = homeRuleIn(asker.state, asker.entity);
  if (!r || (asker.named && homeRuleOf({ state: asker.state, name: asker.name, entity: asker.entity }) === "no")) return null;
  const many = asker.entity === "county" ? "counties" : "cities";
  if (r.effect === "replaces") return `${r.has === "all" ? "Every one of" : "Some of"} ${state}'s ${many} can replace the state's limit with their own, higher or lower.`;
  if (r.effect === "binds") return `${state} ${many} can't set the state's limit aside.${r.sources[0]?.how === "excerpt" ? " Agora saw that only in a search result." : ""}`;
  return `Whether ${state}'s ${many} can set the state's limit aside isn't settled by anything Agora has read.`;
}

// ------------------------------------------------------------------ everything a government can buy, by amount

/** One stretch of amounts, with the same answer all the way along it. */
export interface Rung {
  from: number;
  above: boolean;
  /** Where it ends, and whether that amount is still in it. Null for the last one. */
  to: number | null;
  through: boolean;
  /** What the rules read so far ask for. Null when nobody has read the rule that would say. */
  need: Need | null;
  title: string;
  text: string;
  /** Whose rule sets it. */
  by: LaneId[];
  sources: { lane: LaneId; source: CheckSource }[];
  /** Who approves, by the government's own rules. Null when that isn't on file. */
  approver: { who: string; vote: boolean; text: string; source: CheckSource | null } | null;
  /** What to check before relying on it: the law may reach only some governments, say. */
  doubt: string | null;
}
export interface Ladder {
  asker: Asker;
  state: string;
  rungs: Rung[];
  lanes: Lane[];
  /** The same rules as a picture: amounts across, one layer to a row, and what they add up to. */
  grid: Grid;
  /** The answer in a sentence, and what it leaves out. */
  head: string;
  note: string;
  /** What the rules say about using a co-op's contract, when that is asked. */
  coop: RuleLine[];
  /** What to check about every amount, when the same thing hangs over them all. */
  doubt: string | null;
  /** The state's row in the 50-state research, in its own words and flags, where no amount in it is read line by line. */
  research: { quotes: string; formal_bid: string; source: string } | null;
  missing: string[];
}

/** One stretch of a layer's row, across every amount where it says the same thing. */
export interface GridCell {
  text: string;
  /** How much it asks for. Null, nothing read. */
  need: Need | null;
  /** The rule still applies, and the contract's own bid is what meets it. */
  met: boolean;
  /** How many columns it covers. */
  span: number;
}
export interface Grid {
  columns: { short: string; full: string; from: number; above: boolean; to: number | null; through: boolean }[];
  rows: { id: LaneId | "approver"; name: string; cells: GridCell[] }[];
  /** Steps that come on top of whatever the rows ask for, with the amounts they start and stop at. */
  added: { id: string; layer: "Federal" | "State" | "Local" | "Contract"; label: string; amount: string | null; from: number; to: number | null }[];
  /** All of it, for each stretch: what to do, who says yes, and the added steps that reach some of it. */
  sum: { amount: string; from: number; above: boolean; to: number | null; through: boolean; title: string; approver: string | null; steps: string[] }[];
}
/** A line that adds a step to a purchase, whatever the amounts say. Every one is shown: rules pile up, and none drops out
 * because another is stricter. */
export const isAdded = (l: RuleLine) => /coop|contract-ask|money-clauses|thing-exempt|^(dc-pricing|tx-1295|az-cancel|az-everify|az-israel)$/.test(l.id) || (l.id.startsWith("also-") && l.status !== "info");
export const addedTitle = (l: RuleLine) => ({ "contract-ask": "Check the contract", "coop-unread": "Ask about co-ops" })[l.id as "contract-ask"] ?? l.label;
const brief = (n: number) => (n >= 1_000_000 ? `$${+(n / 1_000_000).toFixed(2)}M` : n >= 1_000 ? `$${+(n / 1_000).toFixed(1)}K` : `$${n}`);

/** Every rung as columns, with neighbours that say the same thing joined into one cell. */
function gridOf(seen: { rung: Rung; lanes: Lane[] }[], coop: boolean, unread: { quotes: boolean; bid: boolean }, added: Grid["added"], rungs: Rung[]): Grid {
  type Raw = Omit<GridCell, "span">;
  const join = (cells: Raw[]) =>
    cells.reduce<GridCell[]>((out, c) => {
      const last = out.at(-1);
      if (last && last.text === c.text && last.need === c.need && last.met === c.met) last.span++;
      else out.push({ ...c, span: 1 });
      return out;
    }, []);
  const cell = ({ rung, lanes }: (typeof seen)[number], id: LaneId): Raw => {
    const lane = lanes.find((l) => l.id === id)!;
    const blank = (text: string): Raw => ({ text, need: null, met: false });
    if (lane.status === "off") return blank("Counts only when a federal grant pays");
    if (lane.status === "unread") return blank("Not read yet. Ask purchasing");
    if (id === "local" && (lane.need === "formal" ? unread.bid : unread.quotes)) return blank("Not read here. Ask purchasing");
    if (lane.status === "silent") return blank(lane.asks);
    if (lane.need === null) return blank("No amount found in the law");
    const label = lane.spans.filter((s) => s.from < rung.from || (s.from === rung.from && (!s.above || rung.above))).at(-1)?.label ?? lane.asks;
    const met = coop && id !== "federal" && lane.need !== "none";
    return { text: label, need: lane.need, met };
  };
  const short = (r: Rung) => {
    if (r.to === null) return r.from ? `${r.above ? "Over" : "From"} ${brief(r.from)}` : "Any amount";
    if (!r.from) return `${r.through ? "Up to" : "Under"} ${brief(r.to)}`;
    return r.from === r.to ? brief(r.from) : `${brief(r.from)} to ${brief(r.to)}`;
  };
  return {
    columns: seen.map(({ rung }) => ({ full: rungAmount(rung), short: short(rung), from: rung.from, above: rung.above, to: rung.to, through: rung.through })),
    rows: [
      { id: "federal", name: "Federal rules", cells: join(seen.map((s) => cell(s, "federal"))) },
      { id: "state", name: seen[0].lanes[1].name, cells: join(seen.map((s) => cell(s, "state"))) },
      { id: "local", name: seen[0].lanes[2].name, cells: join(seen.map((s) => cell(s, "local"))) },
      { id: "approver", name: "Who approves", cells: join(seen.map(({ rung: r }) => ({ text: r.approver ? `${r.approver.who.split(",")[0]}${r.approver.vote ? " votes" : ""}` : "Not on file. Ask purchasing", need: null, met: false }))) },
    ],
    added,
    sum: rungs.map((r) => ({
      amount: rungAmount(r),
      from: r.from, above: r.above, to: r.to, through: r.through,
      title: r.title,
      approver: r.approver ? `${r.approver.who}${r.approver.vote ? " votes" : " approves"}` : null,
      steps: added.filter((x) => (r.to === null || x.from < r.to) && (x.to === null || r.from < x.to)).map((x) => x.label),
    })),
  };
}

/** What a government can buy at every amount, with nothing in particular in mind: stackOf() at each stretch between the
 * amounts the rules name. A typical figure never appears here. Where a rule isn't read, the stretch says so. */
export function ladderOf(q: { asker: Asker; grant: boolean; coop: boolean; /** One thing to buy, whose own limits then shape every row. */ item?: string }): Ladder {
  const { asker, grant, coop, item = "" } = q;
  const row = stateRule(asker.state)!;
  const state = row.state;
  const see = (total: number) => stackOf({ asker, item, total, grant, coop });
  const first = see(1);
  const policy = heldPolicy({ name: asker.name, state: asker.state });
  const sought = policy ? null : localGap(asker.state, asker.name);
  const quotesUnread = Boolean(policy && !policy.rules.some((r) => r.kind === "quotes" && r.from !== null));
  const bidUnread = Boolean(policy && !policy.rules.some((r) => r.kind === "formal" && r.from !== null));
  const cuts = [
    ...first.lanes.flatMap((l) => l.spans.filter((s) => s.from > 0 && !(bidUnread && l.id === "local" && s.need === "formal") && !(quotesUnread && l.id === "local" && s.need === "quotes")).map((s) => ({ from: s.from, above: s.above }))),
    ...(policy?.rules ?? []).filter((r) => r.kind === "approval" && r.from).map((r) => ({ from: r.from!, above: r.above })),
  ].sort((a, b) => a.from - b.from || Number(a.above) - Number(b.above));
  const starts = [{ from: 0, above: false }, ...cuts].filter((c, i, all) => !i || c.from !== all[i - 1].from || c.above !== all[i - 1].above);
  const rungs: Rung[] = [];
  const seen: { rung: Rung; lanes: Lane[] }[] = [];
  starts.forEach((c, i) => {
    const next = starts[i + 1] ?? null;
    const s = see(!next ? c.from * 2 || 1 : next.from === c.from ? c.from : (c.from + next.from) / 2);
    const r = rungOf(s, c, next, { quotes: quotesUnread, bid: bidUnread }, coop, state);
    // A column of the picture stands wherever any layer changes, not only where the answer does.
    const before = seen.at(-1);
    const same = before && before.lanes.every((l, n) => l.need === s.lanes[n].need && l.asks === s.lanes[n].asks) && before.rung.title === r.title && before.rung.approver?.who === r.approver?.who && before.rung.by.join() === r.by.join();
    if (before && same) before.rung = { ...before.rung, to: r.to, through: r.through };
    else seen.push({ rung: { ...r }, lanes: s.lanes });
    const last = rungs.at(-1);
    if (last && last.title === r.title && last.need === r.need && last.text === r.text && last.by.join() === r.by.join() && last.approver?.who === r.approver?.who) Object.assign(last, { to: r.to, through: r.through });
    else rungs.push(r);
  });
  // Every added step, looked for in each stretch and just past each amount one of them names.
  const papers = [...(policy?.rules ?? []), ...(STATE_LAW[asker.state] ?? [])].filter((r) => r.kind === "paperwork");
  const extras = limitsFor({ state: asker.state, name: asker.name, entity: asker.entity, population: asker.population ?? null }, item)?.also ?? [];
  const looks = [...rungs.map((r) => (r.to === null ? r.from * 2 || 1 : (r.from + r.to) / 2)), ...papers.map((r) => (r.from ?? 0) + 1), ...extras.map((x) => (x.amount?.from ?? 0) + 1)];
  const steps = new Map<string, Grid["added"][number]>();
  for (const total of new Set(looks)) {
    const s = see(total);
    for (const [side, ls] of Object.entries(s.lines)) for (const l of ls) {
      if (!isAdded(l) || steps.has(l.id)) continue;
      const a = extras.find((x) => `also-${x.id}` === l.id)?.amount ?? null;
      const from = papers.find((r) => r.id === l.id)?.from;
      const amount = a ? [a.from === null ? null : `${a.above ? "over" : "from"} ${usd(a.from)}`, a.to === null ? null : `${a.through ? "up to" : "under"} ${usd(a.to)}`].filter(Boolean).join(", ") : from ? `from ${usd(from)}` : null;
      steps.set(l.id, { id: l.id, layer: ({ federal: "Federal", state: "State", local: "Local", contract: "Contract" } as const)[side as "local"], label: addedTitle(l), amount, from: a?.from ?? from ?? 0, to: a?.to ?? null });
    }
  }
  // Approvers go unnamed from the bottom up, so the gap is one amount.
  const gap = rungs.filter((r) => !r.approver).at(-1);
  // One caution over all of them is said once.
  const doubts = [...new Set(rungs.map((r) => r.doubt).filter(Boolean))];
  const shared = doubts.length === 1 && rungs.length > 1 && !asker.read ? doubts[0]! : null;
  const head = headOf(asker, state, rungs, grant, coop);
  if (shared) for (const r of rungs) r.doubt = null;
  const silent = !asker.read && first.lanes[1].status === "silent";
  return { asker, state, rungs, doubt: shared, lanes: first.lanes, grid: gridOf(seen, coop, { quotes: quotesUnread, bid: bidUnread }, [...steps.values()], rungs), research: silent ? { quotes: plainFlags(row.quotes), formal_bid: plainFlags(row.formal_bid), source: plainFlags(row.threshold_source) } : null, coop: coop ? see(1_000_000).map.lines.filter((l) => /coop/.test(l.id) && (l.layer === "agency" || l.layer === "state")) : [], ...head, missing: [...(policy ? policy.missing : [`${cap(whose(asker.said))} own purchasing rules: where quotes and bids start, and who approves.${sought ? ` Agora looked on ${day(sought.looked_on)}. ${sought.found}` : ""}`]), ...(policy && gap && !coop ? [gap.to === null ? "Who approves a purchase, at any amount." : `Who approves a purchase ${gap.through ? "of" : "under"} ${usd(gap.to)}${gap.through ? " or less" : ""}.`] : [])] };
}

/** Whether an amount falls inside a stretch. */
export const holds = (r: Pick<Rung, "from" | "above" | "to" | "through">, n: number) => (r.above ? n > r.from : n >= r.from) && (r.to === null || (r.through ? n <= r.to : n < r.to));

/** "Up to $3,000", "Over $3,000, up to $100,000", "$50,000 or more". */
export function rungAmount(r: Pick<Rung, "from" | "above" | "to" | "through">): string {
  const end = r.to === null ? "" : `${r.through ? "up to" : "under"} ${usd(r.to)}`;
  if (!r.from) return end ? cap(end) : "Any amount";
  if (r.from === r.to) return `Exactly ${usd(r.from)}`;
  if (!end) return r.above ? `Over ${usd(r.from)}` : `${usd(r.from)} or more`;
  return `${r.above ? "Over" : "From"} ${usd(r.from)}, ${end}`;
}

function rungOf(s: Stack, c: { from: number; above: boolean }, next: { from: number; above: boolean } | null, unread: { quotes: boolean; bid: boolean }, coop: boolean, state: string): Rung {
  const { asker, lanes, map } = s;
  const [fed, law, local] = lanes;
  // Where the government's own line hasn't been found, its lane says nothing here, and a law on file still does.
  const noBid = asker.read && unread.bid && s.settled === "formal";
  const blank = noBid || (asker.read && unread.quotes && s.settled !== "formal");
  // An unread government gets what the law alone asks for. The engine's typical figures stay out of a list of limits.
  const known = lanes.map((l) => (l === local && blank ? null : l.need)).filter((n): n is Need => n !== null);
  const strictest = known.sort((a, b) => RANK[b] - RANK[a])[0] ?? null;
  const own: Need | null = noBid ? strictest === "formal" ? "formal" : null : asker.read ? (blank ? (fed.need === "quotes" ? "quotes" : null) : fed.need === "quotes" && s.settled === "none" ? "quotes" : s.settled) : strictest;
  const setters = lanes.filter((l) => own !== null && own !== "none" && l.need === own && !(l === local && blank));
  const by = setters.length ? setters : own === "none" ? (local.need === "none" ? [local] : law.need === "none" ? [law] : [fed]) : [];
  const approval = map.approver_known ? map.lines.find((l) => l.layer === "approval") : undefined;
  const kind = KIND_WORD[asker.entity];
  // The government's own words say most, then the state's.
  const says = [...by].reverse()[0];
  const plain =
    own === "formal" ? { title: "A formal bid", text: says === law ? `${state} law asks for a bid at this size. ${law.why}` : (says?.why ?? "") }
    : own === "quotes" ? { title: local.need === "quotes" && !blank ? s.map.method.replace(/^No quotes needed$/, "Quotes") : law.need === "quotes" ? law.asks : "Quotes, or a bid", text: says?.why ?? "" }
    : own === "none" && asker.read ? { title: "No quotes needed", text: says?.why ?? "" }
    : own === "none" ? { title: law.need === "none" ? "No state bid" : "No quotes for the grant", text: `${says?.why ?? ""} ${cap(whose(asker.said))} own limit may be lower.` }
    : blank && !noBid ? { title: "Ask whether quotes are needed", text: unread.bid ? `Agora hasn't read where ${rulesName(asker)} starts asking for quotes or bids.` : `No formal bid at this size. Agora hasn't read where ${rulesName(asker)} starts asking for quotes.` }
    : { title: "Ask purchasing", text: `Agora found no ${state} dollar limit for this, and hasn't read the ${kind}'s own.` };
  const onContract = {
    title: own === null ? "Ask purchasing" : "Order from the contract",
    text: own === "formal" ? "The co-op's bid can stand in for a new one." : own === "quotes" ? "The co-op's bid can stand in for asking for quotes." : own === "none" ? (asker.read ? "No quotes are needed at this size, with a contract or without one." : `${says?.name ?? "The law"} asks for no bid at this size anyway.`) : "A contract may cover it, but Agora hasn't read the rule for this size.",
  };
  return {
    from: c.from, above: c.above, to: next?.from ?? null, through: next?.above ?? false,
    need: own, ...(coop ? onContract : plain), by: by.map((l) => l.id),
    sources: by.flatMap((l) => (l.source ? [{ lane: l.id, source: l.source }] : [])),
    doubt: by.map((l) => l.doubt).find(Boolean) ?? null,
    approver: approval ? { who: map.approver, vote: map.vote, text: approval.text, source: approval.source } : null,
  };
}
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
const rulesName = (a: Asker) => a.name.replace(/^(City and County|City|Town) of /, "");

function headOf(asker: Asker, state: string, rungs: Rung[], grant: boolean, coop: boolean): { head: string; note: string } {
  const me = cap(asker.said);
  const lead = grant ? "With a federal grant, " : "";
  const say = (x: string) => (lead ? lead + x : cap(x));
  const upTo = (need: Need) => {
    const i = rungs.findIndex((r) => r.need === null || RANK[r.need] > RANK[need]);
    const last = i < 0 ? null : (rungs[i - 1] ?? null);
    return last?.to ? `${last.through ? "up to" : "under"} ${usd(last.to)}` : null;
  };
  const free = upTo("none");
  const bid = rungs.find((r) => r.need === "formal");
  const bidAt = bid ? `${bid.above ? "Over" : "From"} ${usd(bid.from)}` : null;
  const unread = asker.read ? "" : ` ${cap(whose(asker.said))} own limits aren't read yet, and they can be lower.`;
  if (coop) return { head: say(`a co-op's contract can stand in for the bid.`), note: `Someone else already ran the competition. ${asker.read ? "The approvals below still apply." : `Check that ${asker.said} may use that co-op.`}${unread}` };
  if (!asker.read && grant && free) return { head: `Nothing read so far asks for quotes ${free}.`, note: `Above that, ${rungs.find((r) => r.need !== "none")?.by.includes("state") ? `${state} law` : "the grant"} does. ${bidAt ? `${bidAt}, ${state} law asks for a formal bid.` : ""}${unread}`.replace("  ", " ") };
  // A limit written for some governments isn't put to every one: "Only second-class cities".
  const some = !asker.named && rungs.some((r) => /^(Only|Unless) /.test(r.doubt ?? "")) ? `for some ${Object.values(AS).find((k) => k.entity === asker.entity)!.plural}, ` : "";
  const maybe = rungs.some((r) => r.doubt) ? " It may not settle it here, so read the caution below." : "";
  if (!asker.read && !free && bid) return { head: say(`${some}${state} law asks for quotes ${bid.above ? "up to" : "under"} ${usd(bid.from)}.`), note: `${bidAt}, it asks for a formal bid.${maybe}${unread}` };
  if (!asker.read) return free ? { head: say(`${some}${state} law asks for no bid ${free}.`), note: `${bidAt ? `${bidAt}, it asks for a formal bid.` : ""}${maybe}${unread}`.trim() } : { head: "Agora can't say yet.", note: `It found no dollar limit in ${state} law for everyday goods, so ${whose(asker.said)} own rules decide, and Agora hasn't read them.` };
  const after = bidAt ? `${bidAt}, it takes a formal bid, or a contract someone has already bid.` : "";
  if (free) return { head: say(`${lead ? asker.said : me} can buy ${free} without quotes.`), note: `Above that, it asks for quotes. ${after}` };
  if (!bid) return { head: say(`${lead ? asker.said : me} has rules Agora hasn't read in full.`), note: "What was found is below. Ask purchasing for the rest." };
  if (rungs[0].need === "quotes") return { head: say(`${lead ? asker.said : me} can buy ${bid.above ? "up to" : "under"} ${usd(bid.from)} without a formal bid.`), note: `It asks for ${/^(One|Two|Three|Four) quotes?$/.test(rungs[0].title) ? `at least ${rungs[0].title.toLowerCase()}` : "quotes"}, however small the purchase. ${after}` };
  return { head: say(`${lead ? asker.said : me} can buy ${bid ? `${bid.above ? "up to" : "under"} ${usd(bid.from)}` : ""} without a formal bid.`), note: `Agora hasn't read where it starts asking for quotes. ${after}` };
}
