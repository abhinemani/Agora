// Every buying rule Agora holds, in one shape: which layer it belongs to, whom it reaches, what it covers, the amounts, what
// it asks for, who approves, its dates, its words, and how it fits the other layers. The rules are still read and corrected
// where they always were (routes.json, facts.json, home-rule.json and schools.json in seed/rules, lib/local-rules.ts and the
// 50-state research); this lays them side by side and drops none. seed/rules/same.json says which were read twice and which
// disagree. It decides nothing about a purchase: ruleMap() and decide() do. Server only. Research, not legal advice.

import home from "@/seed/rules/home-rule.json";
import same from "@/seed/rules/same.json";
import legal from "@/seed/rules/shared-routes.json";
import { allRoutes, routesOf, type BuyRoute, type RouteLine, type RoutePath } from "./buy-routes";
import { FEDERAL_MICRO_PURCHASE, FEDERAL_NOTE, fromPhrase } from "./buying-rules";
import { EXTRA_RULES, type ExtraRule } from "./extra-rules";
import { acceptedIn, foundFiles, foundFor, samePassage, type FoundFile, type FoundRule } from "./found-rules";
import { homeRuleIn, homeRuleOf, type HomeRule } from "./home-rule";
import { heldPolicy, LOCAL_POLICIES, STATE_LAW, stateLaw, type StateLaw } from "./local-rules";
import { endedOn, factsOf, onDay, reaches, today, type Who } from "./route-facts";
import { cautionOf, RESEARCH_ROWS, type ResearchRow } from "./research-rows";
import { capText, floorText, plainFlags } from "./route-words";
import { SCHOOL_LAWS } from "./school-reach";
import { allStateRules, STATE_RULES_RESEARCHED } from "./state-rules";
import type { EntityType, PolicyRule, RuleKind } from "./types";

export type Layer = "federal" | "state" | "local";
/** What a rule is about, in the order a buyer meets them. */
export const TOPICS = [
  { id: "amount", label: "Amounts and quotes", note: "How much can be bought before quotes or a formal bid." },
  { id: "approve", label: "Who approves", note: "Whose signature or vote it takes." },
  { id: "contract", label: "Co-ops and shared contracts", note: "Using a contract somebody else already bid." },
  { id: "exempt", label: "Named as not needing a bid", note: "Things the rules let through by name, with their conditions." },
  { id: "special", label: "One source, emergencies and waivers", note: "Ways that turn on facts somebody has to show." },
  { id: "paper", label: "Papers and terms", note: "What goes in the file or in the contract." },
  { id: "fit", label: "Which law reaches this agency", note: "Whether local rules can replace the state's, and which laws bind schools." },
] as const;
export type Topic = (typeof TOPICS)[number]["id"];

/** How a rule sits with the other layers. */
export type Fit =
  /** It stacks on whatever else applies. */
  | "adds"
  /** A local rule can be stricter than it, not looser. */
  | "floor"
  /** The agency's own rules can take its place. */
  | "gives_way"
  /** Nothing read settles which wins. */
  | "unsettled"
  /** It opens a way to buy, which the agency's own rules can still narrow. */
  | "allows"
  /** It binds only a government that adopted it. */
  | "if_adopted"
  /** A past purchase or a research note, never a rule to rely on. */
  | "example";

export interface Rule {
  /** Its own id, unchanged, and a key that also says where it is kept: two sources use some of the same ids. */
  id: string;
  key: string;
  layer: Layer;
  /** Whom it is written for. A null narrows nothing. */
  reach: { state: string | null; gov: string | null; entity: EntityType[] | null; only: string | null };
  topic: Topic;
  /** The kind of route it opens, on the records that open one. */
  path: RoutePath | null;
  name: string;
  text: string;
  /** What it is about, where it isn't everything. */
  things: string[];
  /** From and to, in dollars, with whether each end is itself included. Null when no amount matters. */
  amount: { from: number | null; above: boolean; to: number | null; through: boolean } | null;
  /** What it asks for in that range. */
  asks: { need: "none" | "quotes" | "formal"; quotes: number | null } | null;
  approver: { who: string; vote: boolean; quote: string | null; cite: string | null } | null;
  /** Only when one kind of money pays: federal money, or another kind the text names. Null for any money. */
  money: "federal" | "named" | null;
  conditions: RouteLine[];
  limits: RouteLine[];
  papers: RouteLine[];
  /** What to check about it: a figure about to change, a law about to end. */
  check: string | null;
  quote: string | null;
  cite: string | null;
  source: { label: string; url: string | null; dated: string | null };
  /** The document itself, a passage a search returned, or a line of the 50-state research. */
  how: "official" | "excerpt" | "once" | "research";
  fit: Fit;
  /** What it does to a purchase. Null for a past purchase or a research note, which do nothing. */
  does: "requires" | "adds" | "exempts" | "replaces" | "forbids" | "conflict" | null;
  /** What its amount is a total of, where the text or a reader says. */
  counts: string | null;
  /** The legal route behind a shared contract (seed/rules/shared-routes.json). */
  legal: string | null;
  /** What goes in the file to show it was done, and the day it took effect. */
  proof: string | null;
  since: string | null;
  /** Read in its own document, seen only in part, or something nobody has read. */
  status: "confirmed" | "partly" | "lead";
}

const NOTHING = { things: [], conditions: [], limits: [], papers: [], approver: null, asks: null, amount: null, path: null, money: null, check: null, cite: null, does: null, counts: null, legal: null, proof: null, since: null, status: "confirmed" as const };

// ------------------------------------------------------------------ each source, in the one shape

const DOES_PATH: Record<RoutePath, Rule["does"]> = { small: "exempts", coop: "replaces", piggyback: "replaces", state: "replaces", federal: "replaces", interlocal: "replaces", exempt: "exempts", professional: "requires", preference: "exempts", sole_source: "exempts", emergency: "exempts", special: "exempts", change: "exempts" };
/** Which legal route each of these records opens. */
const LEGAL: Record<string, string> = legal.records;

const TOPIC_OF: Record<RoutePath, Topic> = { small: "amount", coop: "contract", piggyback: "contract", state: "contract", federal: "contract", interlocal: "contract", exempt: "exempt", professional: "exempt", preference: "exempt", sole_source: "special", emergency: "special", special: "special", change: "special" };
/** A limit written as 9999.99 stops short of $10,000, and a floor of 25000.01 starts above $25,000. */
const ends = (min: number | null, max: number | null): Rule["amount"] => (min === null && max === null ? null : { from: min === null ? null : Math.floor(min), above: min !== null && min % 1 !== 0, to: max === null ? null : Math.ceil(max), through: max !== null && max % 1 === 0 });

export function ruleOfRoute(r: BuyRoute): Rule {
  return {
    ...NOTHING,
    id: r.id, key: `route:${r.id}`, layer: r.gov ? "local" : "state",
    reach: { state: r.state, gov: r.gov, entity: r.entity ? [r.entity] : null, only: r.only ?? null },
    topic: r.use === "term" ? "paper" : TOPIC_OF[r.path], path: r.path, name: r.name, text: r.covers, things: r.things,
    amount: ends(r.min, r.max),
    approver: r.approver ? { who: r.approver.text, vote: false, quote: r.approver.quote, cite: r.approver.cite } : null,
    money: r.use !== "money" ? null : /\bfederal\b|\bFTA\b/i.test(`${r.name} ${r.covers}`) ? "federal" : "named",
    conditions: r.conditions, limits: r.limits, papers: r.papers, check: r.asks,
    quote: r.quote, cite: r.cite, source: r.source, how: r.how,
    does: r.use === "precedent" ? null : r.use === "term" ? "adds" : DOES_PATH[r.path], counts: factsOf(r).counts ?? null, legal: LEGAL[r.id] ?? null, status: r.how === "official" ? "confirmed" : "lead",
    fit: r.use === "precedent" ? "example" : r.use === "adopted" ? "if_adopted" : r.use === "term" || r.use === "money" || r.gov ? "adds" : r.path === "small" ? "floor" : "allows",
  };
}

const KIND_TOPIC: Record<RuleKind, Topic> = { discretion: "amount", quotes: "amount", formal: "amount", federal: "amount", approval: "approve", coop: "contract", paperwork: "paper" };
const KIND_NAME: Record<RuleKind, string> = { discretion: "No quotes needed", quotes: "Quotes", formal: "Formal bid", federal: "Quotes with federal money", approval: "Approval", coop: "Using a co-op", paperwork: "Papers" };
const KIND_ASKS: Partial<Record<RuleKind, "none" | "quotes" | "formal">> = { discretion: "none", quotes: "quotes", formal: "formal", federal: "quotes" };

export function ruleOfLine(r: PolicyRule, at: { state: string; gov: string | null; entity: EntityType[] | null }): Rule {
  const need = KIND_ASKS[r.kind];
  return {
    ...NOTHING,
    id: r.id, key: `policy:${r.id}`, layer: at.gov ? "local" : "state",
    reach: { ...at, only: null },
    topic: KIND_TOPIC[r.kind], path: r.kind === "coop" ? "coop" : null, name: r.kind === "approval" ? (r.who ?? KIND_NAME.approval) : KIND_NAME[r.kind], text: r.text,
    amount: r.from ? { from: r.from, above: r.above, to: null, through: false } : null,
    asks: need ? { need, quotes: r.quotes ?? null } : null,
    approver: r.kind === "approval" && r.who ? { who: r.who, vote: Boolean(r.elected), quote: r.quote, cite: r.source.label } : null,
    money: r.kind === "federal" ? "federal" : null,
    quote: r.quote, source: { label: r.source.label, url: r.source.url, dated: r.source.dated }, how: r.source.how === "excerpt" || r.source.how === "once" ? r.source.how : "official", status: r.source.how === "excerpt" ? "lead" : r.source.how === "once" ? "partly" : "confirmed",
    does: r.kind === "discretion" ? "exempts" : r.kind === "coop" ? "replaces" : r.kind === "approval" || r.kind === "paperwork" ? "adds" : "requires",
    fit: at.gov ? "adds" : r.kind === "coop" ? "allows" : r.kind === "paperwork" ? "adds" : "floor",
  };
}

const CFR = { label: "2 CFR 200.320", url: "https://www.ecfr.gov/current/title-2/part-200/section-200.320", dated: null };
const everyone = { state: null, gov: null, entity: null, only: null };
const FEDERAL: Rule[] = [
  { ...NOTHING, id: "fed-micro", key: "federal:fed-micro", layer: "federal", reach: everyone, topic: "amount", name: "One fair price", text: FEDERAL_NOTE, amount: { from: null, above: false, to: FEDERAL_MICRO_PURCHASE, through: true }, asks: { need: "none", quotes: null }, does: "exempts", money: "federal", quote: "Micro-purchases may be awarded without soliciting competitive price or rate quotations if the recipient or subrecipient considers the price reasonable", cite: "2 CFR 200.320(a)(1)", source: CFR, how: "official", fit: "adds" },
  { ...NOTHING, id: "fed-quotes", key: "federal:fed-quotes", layer: "federal", reach: everyone, topic: "amount", name: "Quotes from several suppliers", text: "Above the micro-purchase threshold, a purchase takes quotes from enough qualified suppliers, and a bid for the largest ones. The rule gives no number of quotes.", amount: { from: FEDERAL_MICRO_PURCHASE, above: true, to: null, through: false }, asks: { need: "quotes", quotes: null }, does: "requires", money: "federal", quote: "price or rate quotations must be obtained from an adequate number of qualified sources", cite: "2 CFR 200.320(a)(2)", source: CFR, how: "official", fit: "adds" },
  { ...NOTHING, id: "fed-clauses", key: "federal:fed-clauses", layer: "federal", reach: everyone, topic: "paper", name: "Federal contract terms", text: "A contract counts for federal money only when its own text carries the federal terms.", does: "adds", money: "federal", quote: null, cite: "2 CFR Part 200, Appendix II", source: { label: "2 CFR Part 200, Appendix II", url: "https://www.ecfr.gov/current/title-2/part-200/appendix-Appendix%20II%20to%20Part%20200", dated: null }, how: "official", fit: "adds" },
];

const CITY: EntityType[] = ["municipality"], COUNTY: EntityType[] = ["county"], SCHOOL: EntityType[] = ["school_district"];

function researched(): Rule[] {
  return allStateRules().flatMap((s) => {
    const base = { ...NOTHING, layer: "state" as const, how: "research" as const, status: "lead" as const, quote: null, source: { label: `${plainFlags(s.threshold_source)}, from Agora's 50-state research`, url: "/data/coops#states", dated: STATE_RULES_RESEARCHED } };
    const at = (entity: EntityType[] | null) => ({ state: s.code, gov: null, entity, only: null });
    const one = (id: string, topic: Topic, name: string, text: string, entity: EntityType[] | null, fit: Fit): Rule => ({ ...base, id: `${s.code}-${id}`, key: `research:${s.code}-${id}`, reach: at(entity), topic, name, text: plainFlags(text), fit });
    return [
      one("bids", "amount", "Research note on limits", `Quotes: ${s.quotes}. Formal bids: ${s.formal_bid}.`, null, "example"),
      one("coop-local", "contract", "Research note on co-ops", `${s.local}. Before using one: ${s.lead_test}.`, [...CITY, ...COUNTY], "example"),
      one("coop-schools", "contract", "Research note on co-ops", `${s.schools}. Before using one: ${s.lead_test}.`, SCHOOL, "example"),
    ];
  });
}

const ROW_TOPIC: [RegExp, Topic, string][] = [
  [/co-?op|piggyback|open to locals|schedules|interlocal|joint proc|across state|regional council|DIR |joining|membership|local government contracts|intergovernmental|another buyer/i, "contract", "Co-ops and shared contracts"],
  [/home rule|which law wins/i, "fit", "Which law applies"],
  [/construction/i, "amount", "Building work"],
  [/formal|quotes|no competition|micro|informal|three written/i, "amount", "Bids and quotes"],
  [/exempt|professional|school buses|computers|rolling stock/i, "exempt", "Left out of bidding"],
];
const NEED: Record<string, NonNullable<Rule["asks"]>["need"]> = { "requires formal process": "formal", "requires competitive bidding": "formal", "requires quotes": "quotes", "allows direct purchase": "none" };
/** A row of the 50-state research. It keeps the researcher's words and says how far to trust them. */
function ruleOfRow(r: ResearchRow): Rule {
  const [, topic, name] = ROW_TOPIC.find(([re]) => re.test(r.topic)) ?? [null, "paper" as const, "Other rules"];
  const need = NEED[r.effect];
  return {
    ...NOTHING,
    id: r.id, key: `research:${r.id}`, layer: "state", reach: { state: r.state, gov: null, entity: r.entity, only: null },
    topic, name: `Research note: ${name.charAt(0).toLowerCase()}${name.slice(1)}`, text: r.text, amount: r.amount, asks: need ? { need, quotes: null } : null, counts: r.counts,
    check: `Written for: ${r.for || "any government in the state"}. ${cautionOf(r)}`,
    quote: r.quote, cite: r.cite, source: { ...r.source, dated: null }, since: r.since, how: "research", fit: "example", status: r.kept ? "partly" : "lead",
  };
}

function homeRules(): Rule[] {
  return Object.entries(home.states as unknown as Record<string, { city: HomeRule; county: HomeRule }>).flatMap(([state, both]) =>
    ([["city", CITY], ["county", COUNTY]] as const).map(([k, entity]): Rule => {
      const h = both[k];
      const s = h.sources[0] as HomeRule["sources"][number] | undefined;
      return { ...NOTHING, id: `${state}-home-${k}`, key: `home:${state}-home-${k}`, layer: "state", reach: { state, gov: null, entity, only: null }, topic: "fit", does: "conflict", status: s?.how === "read" ? "confirmed" : "lead", name: "Local rules against the state's", text: h.says, check: h.inferred, quote: s?.quote ?? null, cite: s?.cite ?? null, source: { label: s?.cite ?? "No source found", url: s?.url ?? null, dated: home.read_on }, how: s?.how === "read" ? "official" : "excerpt", fit: fitOf(h.effect) };
    }),
  );
}
const fitOf = (e: HomeRule["effect"]): Fit => (e === "replaces" ? "gives_way" : e === "binds" ? "floor" : "unsettled");

const schoolRules = (): Rule[] => SCHOOL_LAWS.map((l, i) => ({ ...NOTHING, id: `${l.state}-school-${i}`, key: `school:${l.state}-school-${i}`, layer: "state", reach: { state: l.state, gov: null, entity: SCHOOL, only: null }, topic: "fit", does: "requires", name: "A law that also binds schools", text: `${l.text} It covers ${l.cites.join(", ")}.`, quote: l.quote, cite: l.cite, source: l.source, how: "official", fit: "adds" }));

const EXTRA_TOPIC: Record<ExtraRule["does"], Topic> = { requires: "amount", adds: "paper", forbids: "contract", replaces: "contract", exempts: "exempt", conflict: "fit" };
const ruleOfExtra = (r: ExtraRule): Rule => ({
  ...NOTHING,
  id: r.id, key: `extra:${r.id}`, layer: r.gov ? "local" : r.state ? "state" : "federal", reach: { state: r.state, gov: r.gov ?? null, entity: r.entity, only: r.only ?? null },
  topic: r.route ? "contract" : EXTRA_TOPIC[r.does], name: r.name, text: r.text, things: r.things, amount: r.amount, money: r.money === "transit" ? "federal" : r.money, check: r.check,
  quote: r.quote, cite: r.cite, source: r.source, how: r.status === "lead" ? "excerpt" : "official", fit: r.does === "exempts" || r.does === "replaces" ? "allows" : "adds",
  does: r.does, counts: r.counts, proof: r.proof, since: r.since, status: r.status,
});

/** A rule the reader found in an agency's own document, once a person has accepted it (lib/found-rules.ts). */
export function ruleOfFound(r: FoundRule, f: FoundFile): Rule {
  const doc = f.docs.find((d) => d.id === r.doc);
  const need = r.review?.as ? KIND_ASKS[r.review.as] : undefined;
  return {
    ...NOTHING,
    id: r.id, key: `found:${f.id}:${r.id}`, layer: "local", reach: { state: f.state, gov: f.agency, entity: [f.entity], only: null },
    topic: r.about, name: r.name, text: r.says ?? r.quote, things: r.things, amount: r.amount, asks: need ? { need, quotes: r.quotes } : null,
    approver: r.approver ? { who: r.approver, vote: false, quote: r.lead ?? r.quote, cite: r.cite } : null, money: r.federal ? "federal" : null,
    quote: r.lead ? `${r.lead} […] ${r.quote}` : r.quote, cite: r.cite, source: { label: doc?.label ?? "Its own document", url: doc?.url ?? null, dated: doc?.dated ?? null }, how: "official", fit: "adds", does: r.does,
  };
}

let BOOK: Rule[] | null = null;
/** Everything on file, for every state. */
export const rulebook = (): Rule[] =>
  (BOOK ??= [
    ...FEDERAL,
    ...Object.entries(STATE_LAW).flatMap(([state, laws]) => laws.map((r) => ruleOfLine(r, { state, gov: null, entity: r.entities }))),
    ...LOCAL_POLICIES.flatMap((p) => p.rules.map((r) => ruleOfLine(r, { state: p.state, gov: p.agency, entity: [p.entity] }))),
    ...allRoutes().map(ruleOfRoute),
    ...researched(),
    ...RESEARCH_ROWS.map(ruleOfRow),
    ...homeRules(),
    ...schoolRules(),
    ...EXTRA_RULES.map(ruleOfExtra),
    ...foundFiles().flatMap((f) => acceptedIn(f).map((r) => ruleOfFound(r, f))),
  ]);

// ------------------------------------------------------------------ one agency's rules

/** The records that say what a policy line says. */
export const SAME = same.same as Record<string, string[]>;

export interface Difference {
  state: string;
  gov: string | null;
  entity: string;
  rules: string[];
  says: string;
  uses: string;
}
export const DIFFERENCES = same.differ as Difference[];

export interface StackedRule extends Rule {
  /** "check" when it turns on something Agora can't see about this agency, such as its population. */
  reaches: "yes" | "check";
  /** A second copy of the same rule, from another reading. */
  also: Rule[];
}
export interface RuleStackOf {
  rules: StackedRule[];
  differences: Difference[];
  /** What a source says about local rules against the state's, for this kind of government. Null where none was read. */
  against: string | null;
}

/** Every rule that reaches one agency, once each, federal first and its own last. A name of null asks for any government of that kind. */
export function rulesReaching(who: Who, on = today()): RuleStackOf {
  const held = who.name ? heldPolicy({ name: who.name, state: who.state }) : null;
  const h = homeRuleIn(who.state, who.entity);
  const state: Fit = !h ? "floor" : homeRuleOf(who) === "no" ? "floor" : fitOf(h.effect);
  const dated = (r: BuyRoute) => (endedOn(r, on) ? null : onDay(r, on));
  const records = [...(held?.apart ? [] : routesOf(who.state, null, who.entity)), ...(held ? routesOf(who.state, held.agency) : [])];
  const routes = records.flatMap((raw): StackedRule[] => {
    const r = dated(raw);
    const reach = r ? reaches(r, who) : "no";
    return r && reach !== "no" ? [{ ...ruleOfRoute(r), reaches: reach === "yes" ? "yes" : "check", also: [] }] : [];
  });
  const byKey = new Map(routes.map((r) => [r.key, r]));
  const mine = (r: Rule) => (r.layer === "federal" || (r.reach.state === who.state && !held?.apart)) && r.reach.gov === null && (!r.reach.entity || r.reach.entity.includes(who.entity)) && (!r.reach.only || reaches({ only: r.reach.only, gov: null, entity: who.entity }, who) !== "no");
  const lines = [
    ...stateLaw(who.state, who.entity).map((r: StateLaw) => ruleOfLine(r, { state: who.state, gov: null, entity: r.entities })),
    ...(held?.rules ?? []).map((r) => ruleOfLine(r, { state: who.state, gov: held!.agency, entity: [held!.entity] })),
  ].map((r): StackedRule => ({ ...r, reaches: "yes", also: (SAME[r.id] ?? []).flatMap((id) => byKey.get(`route:${id}`) ?? []) }));
  const rest = rulebook().filter((r) => /^(federal|research|home|school|extra):/.test(r.key) && mine(r)).map((r): StackedRule => ({ ...r, reaches: "yes", also: (SAME[r.id] ?? []).flatMap((id) => byKey.get(`route:${id}`) ?? []) }));
  // A research row that says what a record says joins it, or the line that record is already part of.
  const said = new Map(RESEARCH_ROWS.filter((r) => r.twins.length).map((r) => [`research:${r.id}`, r.twins.map((id) => `route:${id}`)]));
  const joined = new Set<string>();
  for (const r of rest) {
    const keys = said.get(r.key);
    const twin = keys && ([...lines, ...rest].find((l) => l.also.some((x) => keys.includes(x.key))) ?? routes.find((x) => keys.includes(x.key)));
    if (twin) joined.add((twin.also.push(r), r.key));
  }
  // One found in its own document joins the line that says the same, and otherwise stands by itself.
  const file = who.name ? foundFor(who.state, held?.agency ?? who.name) : null;
  const more = acceptedIn(file).flatMap((x): StackedRule[] => {
    const r = ruleOfFound(x, file!);
    const twin = [...lines, ...routes].find((l) => l.layer === "local" && l.quote && samePassage(l.quote, x.quote));
    if (twin) twin.also.push(r);
    return twin ? [] : [{ ...r, reaches: "yes", also: [] }];
  });
  const paired = new Set([...lines, ...rest].flatMap((l) => l.also.map((r) => r.key)));
  const order: Layer[] = ["federal", "state", "local"];
  const rules = [...rest.filter((r) => r.how !== "research"), ...lines, ...routes.filter((r) => !paired.has(r.key)), ...more, ...rest.filter((r) => r.how === "research" && !joined.has(r.key))]
    .map((r) => (r.layer === "state" && r.fit === "floor" ? { ...r, fit: state } : r))
    .sort((a, b) => order.indexOf(a.layer) - order.indexOf(b.layer) || Number(a.fit === "example") - Number(b.fit === "example") || (a.amount?.from ?? 0) - (b.amount?.from ?? 0));
  const differences = DIFFERENCES.filter((d) => d.state === who.state && d.entity === who.entity && (d.gov === null || d.gov === held?.agency));
  return { rules, differences, against: h?.says ?? null };
}

/** "Over $25,000, under $150,000", or null where the amount doesn't matter. */
export function amountText(a: Rule["amount"]): string | null {
  if (!a) return null;
  const to = a.to === null ? null : capText(a.through ? a.to : a.to - 0.01);
  if (!a.from) return to;
  if (to) return `${floorText(a.above ? a.from + 0.01 : a.from)}, ${to[0].toLowerCase()}${to.slice(1)}`;
  const from = fromPhrase(a.from, a.above);
  return from[0].toUpperCase() + from.slice(1);
}
