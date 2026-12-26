// The ways a government can buy something without running its own RFP or sealed bid, and what each one can and can't be
// used for: by state law first, then by the city's or county's own code. Every line carries the words it rests on.
// seed/rules/routes.json is built by scripts/import-routes.ts, which checks each quotation against the document it was
// read from. Server only. Research, not legal advice.

import data from "@/seed/rules/routes.json";
import { tokens } from "./assistant";
import { capText, floorText, plainFlags } from "./route-words";
import { stateFigure, type ItemLimits, type LimitStep } from "./buying-rules";
import { isRealBuyer } from "./demo";
import { extraRules, leftToItself } from "./extra-rules";
import { homeRuleDoubt } from "./home-rule";
import { heldPolicy, LOCAL_POLICIES, type LocalPolicy } from "./local-rules";
import { forStateAgency } from "./agency-reach";
import { buysOnly, endedOn, factsOf, farOver, figureMoves, onDay, reaches, today, unconfirmed, forOneUse, type Who } from "./route-facts";
import { forSchoolDistrict, UNPROVEN } from "./school-reach";
import { stateRule } from "./state-rules";
import { BUILDING, COVERS_WORK, kindOfThing, thingOf, WORK } from "./things";
import type { EntityType } from "./types";

export { BUILDING };

export type RoutePath = "small" | "coop" | "piggyback" | "state" | "federal" | "interlocal" | "sole_source" | "emergency" | "exempt" | "professional" | "special" | "change" | "preference";

export interface RouteLine {
  text: string;
  quote: string;
  cite: string;
  /** Where this line can be read, when it isn't the record's own document. */
  url?: string;
}
export interface BuyRoute {
  id: string;
  /** The state's code. */
  state: string;
  /** The government whose own rule this is, or null for a statewide one. */
  gov: string | null;
  /** Whom a statewide rule binds; null for every local government. */
  entity: EntityType | null;
  /** A rule anyone there may use, a purchase it made that way before, a term every contract carries, a rule for one kind of
   * money, or a part of the state's code that binds only a government that adopted it. */
  use: "rule" | "precedent" | "term" | "money" | "adopted";
  path: RoutePath;
  name: string;
  covers: string;
  things: string[];
  min: number | null;
  max: number | null;
  /** Which governments a statewide rule is for, when it isn't all of them. */
  only?: string | null;
  conditions: RouteLine[];
  limits: RouteLine[];
  approver: RouteLine | null;
  papers: RouteLine[];
  quote: string;
  cite: string;
  source: { label: string; url: string; dated: string | null };
  how: "official" | "excerpt";
  asks: string | null;
  /** Set for a school district, on a statewide rule whose law says it reaches school districts. */
  schools?: boolean;
}

const DATA = data as unknown as { read_on: string; routes: BuyRoute[]; missing: { state: string; gov: string | null; text: string }[] };
export const ROUTES_READ_ON = DATA.read_on;

/** What each way of buying is called, in the order a buyer would try them. */
export const PATHS: { path: RoutePath; label: string }[] = [
  { path: "exempt", label: "Exempt by name" },
  { path: "small", label: "Small purchase" },
  { path: "professional", label: "Chosen on qualifications" },
  { path: "coop", label: "Co-op contract" },
  { path: "state", label: "State contract" },
  { path: "piggyback", label: "Another government's contract" },
  { path: "interlocal", label: "Agreement between governments" },
  { path: "federal", label: "Federal contract" },
  { path: "preference", label: "Set-aside supplier" },
  { path: "sole_source", label: "Only one source" },
  { path: "change", label: "A contract already in place" },
  { path: "special", label: "Waiver" },
  { path: "emergency", label: "Emergency" },
];
export const pathLabel = (p: RoutePath) => PATHS.find((x) => x.path === p)!.label;
const rank = (p: RoutePath) => PATHS.findIndex((x) => x.path === p);
/** Paths that turn on what the thing is, so they count only when the request names it. */
const BY_NAME = new Set<RoutePath>(["exempt", "professional", "preference"]);
/** Paths that turn on something that happened, which a request can't show. */
const ON_CONTRACT = new Set<RoutePath>(["coop", "state", "piggyback", "federal"]);
const BY_FACTS = new Set<RoutePath>(["sole_source", "emergency", "special", "change"]);

export const govSlug = (name: string) => name.toLowerCase().replace(/[^a-z]+/g, "-").replace(/^-|-$/g, "");
export const localGovs = (state: string) => LOCAL_POLICIES.filter((p) => p.state === state.toUpperCase());
export const localGov = (state: string, slug: string): LocalPolicy | null => localGovs(state).find((p) => govSlug(p.agency) === slug) ?? null;

/** The statewide routes (`gov` null), for one kind of government or all, or one government's own. For school districts,
 * each says whether the law reaches them (lib/school-reach.ts). A state agency gets only those that do (lib/agency-reach.ts). */
export function routesOf(state: string, gov: string | null, entity: EntityType | null = null): BuyRoute[] {
  const code = state.toUpperCase();
  const routes = DATA.routes.filter((r) => r.state === code && r.gov === gov && (gov !== null || !entity || !r.entity || r.entity === entity));
  if (gov !== null) return routes;
  return entity === "school_district" ? forSchoolDistrict(routes) : entity === "state_agency" ? forStateAgency(routes) : routes;
}
/** Every record on file, for every state. */
export const allRoutes = (): readonly BuyRoute[] => DATA.routes;
export const missingFor = (state: string, gov: string | null) => DATA.missing.filter((m) => m.state === state.toUpperCase() && m.gov === gov).map((m) => m.text);
/** Whether state law, as Agora read it, sets a dollar limit for goods. Where it doesn't, the city's or county's own rules do.
 * Wisconsin's figures for goods bind its towns, and leave cities and villages to their own rules. */
export const goodsLimit = (routes: BuyRoute[]) => routes.some((r) => r.path === "small" && r.use === "rule" && !r.things.length && !/^Only towns/.test(r.only ?? "") && r.only !== UNPROVEN && !(r.entity === "school_district" && r.max === null));
export const deepStates = () => [...new Set(DATA.routes.map((r) => r.state))];

export interface FittedRoute extends BuyRoute {
  /** Open on what is known, open only if a person can show the facts, or closed by the amount. */
  fit: "open" | "if" | "closed" | "before";
  /** Why, in a few words. */
  why: string;
  /** The limits that touch the thing being bought. */
  watch: string[];
  /** What a person has to confirm before relying on it. */
  first: RouteLine[];
  /** Agora can't tell whether the rule reaches this government. */
  doubt: string | null;
  /** The rule's own line that leaves this thing out. */
  bars: RouteLine | null;
}

const GENERIC = new Set(tokens("service services product products equipment supplies item items purchase contract goods other general related public local government"));
/** The search drops "software" as filler, but to a rule it is the thing itself: many states exempt it by name. */
const read = (s: string) => s.split(/\b(software)\b/i).flatMap((part) => (/^software$/i.test(part) ? ["software"] : tokens(part)));
const words = (s: string) => new Set(read(s).filter((w) => w.length > 2 && !GENERIC.has(w)));
/** Everyday words and the word a rule uses for that kind of thing. */
const KIND_OF: Record<string, string> = Object.fromEntries(
  Object.entries({
    furniture: "chair desk table bookcase cubicle couch sofa shelf shelving workstation",
    vehicle: "truck car van ambulance bus suv pickup sedan",
    technology: "software laptop computer tablet server monitor printer saas app router switch",
    attorney: "lawyer counsel",
    hotel: "lodging",
    electricity: "electric power",
    catering: "caterer lunch dinner breakfast",
    subscription: "membership",
  }).flatMap(([kind, list]) => list.split(" ").map((w) => [w, kind])),
);
/** The work and the person who does it are one thing to a rule: engineering services are engineers. */
const SAME: Record<string, string> = Object.fromEntries(
  ["engineers engineering", "architects architecture architectural", "auditors audit auditing", "attorneys lawyers legal", "accountants accounting", "surveyors surveying"].flatMap((group) => tokens(group).map((w, _, all) => [w, all[0]])),
);
const same = (s: string) => [...words(s)].map((w) => SAME[w] ?? w);
/** Tail words that say nothing: hotel rooms are hotels, conference registration is conferences. */
const TAIL = /\s+(rooms?|services?|registrations?|fees?|bills?|tickets?)$/i;
/** The thing itself, without what it is for: "catering for a council meeting" is catering. */
const core = (s: string) => {
  const head = s.split(/\s+(?:for|from|with|in|at|to|on|by)\s+/i)[0];
  return head.replace(TAIL, "") || head;
};
/** Whether a phrase in a rule names the thing. Both must end on the same word, or on that word's kind, and every word of the
 * phrase has to be in the thing: "water" doesn't cover water bottles, and "food trucks" doesn't cover a truck. */
export function names(phrase: string, item: string) {
  const a = same(core(phrase));
  const b = same(core(item));
  const [x, y] = [a[a.length - 1], b[b.length - 1]];
  if (!x || !y) return false;
  if (x === y) return a.every((w) => b.includes(w));
  const kind = KIND_OF[y];
  if (kind !== x) return false;
  return a.every((w) => w === x || b.includes(w) || w === "office" || w === "information");
}
/** The kinds of thing a rule can carve out in a few words, such as "Not technology", and how to spot one. */
const CARVED: [RegExp, (item: string) => boolean, string][] = [
  [/\b(never reaches|not for|not|can't|no)\b[^.]*\bconstruction\b|construction[^.]*\b(own rules|can't)\b/i, (i) => BUILDING.test(i), "Construction has its own rules"],
  [/\b(not|doesn't cover|does not cover) (contracts for )?services\b|\bsupplies, materials and equipment\. It does not mention services\b/i, (i) => BUILDING.test(i) || WORK.test(thingOf(i)), "Goods, not services"],
  [/\b(road|highway)\b[^.]*\b(its own limit|another section)\b/i, (i) => ROAD.test(i), "Road work has its own rules"],
  [/\bnot technology\b/i, (i) => names("technology", i), "Technology has its own rules"],
];
const ROAD = /\b(roads?|roadway|streets?|highways?|bridges?|paving|resurfac\w*)\b/i;

/** The routes for one thing at one price: what is open, what needs facts shown, what was done before, and what the amount
 * closes. What a rule names nothing about goes to `other`, so nobody is told a road-building limit covers chairs. */
export function fitRoutes(all: BuyRoute[], item: string, total: number | null, also: BuyRoute[] = [], who: Who | null = null, on = today()): { fits: FittedRoute[]; other: BuyRoute[] } {
  const routes = all.map((r) => onDay(r, on));
  const other: BuyRoute[] = [];
  const fits: FittedRoute[] = [];
  const asked = item.trim();
  const want = words(asked);
  // Where the rules say a profession is chosen on qualifications, taking price quotes for it is the wrong way in.
  const profession = Boolean(asked) && [...routes, ...also].some((r) => r.path === "professional" && r.use === "rule" && r.things.some((t) => names(t, asked)));
  // Where the law sets building work its own limit, the limit for goods and services doesn't reach it.
  const building = BUILDING.test(asked) && routes.some((r) => r.path === "small" && r.things.some((t) => BUILDING.test(t)));
  // A limit written for this very thing beats the general one: Louisiana's $25,000 for road equipment, not its $60,000.
  const own = Boolean(asked) && total !== null ? routes.filter((r) => r.path === "small" && r.things.some((t) => names(t, asked)) && reaches(r, who) !== "no") : [];
  const passed = own.length > 0 && own.every((r) => r.max !== null && r.max < total!);
  const kind = kindOfThing(asked);
  for (const r of routes) {
    if (r.use === "term" || r.use === "adopted") continue;
    const named = Boolean(asked) && (r.things.some((t) => names(t, asked)) || (BUILDING.test(asked) && r.things.some((t) => /^(construction|building)$/i.test(t))));
    // A route about particular things counts only for them. What an emergency rule lists is an example, not a limit.
    const particular = BY_NAME.has(r.path) || r.use === "precedent" || r.use === "money" || (r.things.length > 0 && r.path !== "emergency");
    if ((particular && !named) || r.use === "money") {
      other.push(r);
      continue;
    }
    const watch = asked ? r.limits.filter((l) => (BUILDING.test(asked) && BUILDING.test(l.text)) || [...want].some((w) => words(l.text).has(w))).map((l) => l.text) : [];
    const reach = reaches(r, who);
    const first = unconfirmed(r);
    const doubt = reach === "unknown" ? (r.only ?? "Written for cities and counties, so check that it covers this one") : null;
    const bar = carved(r, asked);
    const only = asked ? buysOnly(r) : null;
    const put = (fit: FittedRoute["fit"], why: string) => fits.push({ ...r, watch, fit, why, first, doubt, bars: bar?.line ?? null });
    const ended = endedOn(r, on);
    if (ended) put("closed", ended);
    else if (reach === "no") put("closed", r.only!);
    else if (total !== null && r.max !== null && total > r.max) put(r.path === "small" && figureMoves(r, on) && !farOver(total, r.max) ? "if" : "closed", figureMoves(r, on) && !farOver(total, r.max) ? `${capText(r.max)} on file, and the figure has been going up` : capText(r.max));
    else if (total !== null && r.min !== null && total < r.min) put("closed", floorText(r.min));
    else if (r.use === "precedent") put("before", "A purchase it made this way");
    else if (bar) put("closed", bar.why);
    else if (only === "goods" && kind !== "goods" && !named) put(factsOf(r).buys ? "closed" : "if", factsOf(r).buys ? "Goods, not services" : `Written for goods, so check that it covers ${kind === "service" ? "a service" : "building work"}`);
    else if (factsOf(r).buys === "works" && kind === "service") put("closed", "Building work and goods, not services");
    else if (only === "services" && kind === "goods" && !named) put("closed", "Services, not goods");
    else if (passed && r.path === "small" && !r.things.length) put("closed", "This has its own, lower limit");
    else if (building && r.path === "small" && !r.things.length && !COVERS_WORK.test(r.covers)) put("closed", "Construction has its own rules");
    else if (doubt) put("if", doubt);
    else if (r.path === "small" && profession) put("if", "Chosen on qualifications first, not on price");
    else if (r.limits.some((l) => /not for goods that/i.test(l.text))) put("if", "Services. Goods go through central purchasing");
    else if (r.path === "sole_source" && named) put("if", "Named, if only one source sells it");
    else if (r.path === "change") put("if", "Only on a contract already in place");
    else if (BY_FACTS.has(r.path)) put("if", "Someone has to show the facts");
    // A set-aside is a supplier, not a thing: it opens nothing for the same chair bought from anyone else.
    else if (r.path === "preference") put("if", "Named, if bought from this supplier");
    else if (BY_NAME.has(r.path)) {
      // "Paving, when owners pay a third of it" is named only if that is so.
      const strings = r.conditions.length > 0 || /\b(when|if|only|where)\b/i.test(r.covers);
      put(strings ? "if" : "open", strings ? "Named, with conditions" : "Named in the rules");
    }
    else if (total === null && r.min !== null) put("if", floorText(r.min));
    // A small-purchase rule with no figure has one that moves each year, so nobody is told it is open.
    else if (r.path === "small" && r.max === null) put("if", r.entity === "school_district" ? "Up to a limit set outside this law" : "Up to a limit that changes");
    else if (r.path === "interlocal") put("if", "Only from another government");
    else if (first.length) put("if", `First: ${first[0].text.replace(/\.$/, "")}${first.length > 1 ? `, and ${first.length - 1} more to confirm` : ""}`);
    else if (ON_CONTRACT.has(r.path)) put("open", "On a contract that sells it");
    else put("open", r.max !== null ? capText(r.max) : "At any amount");
  }
  return { fits: sorted(fits), other };
}
const carved = (r: BuyRoute, item: string): { why: string; line: RouteLine } | null => {
  for (const [rule, is, why] of item ? CARVED : []) {
    const line = is(item) ? r.limits.find((l) => rule.test(l.text)) : undefined;
    if (line) return { why, line };
  }
  return null;
};
const FIT_ORDER = { open: 0, before: 1, if: 2, closed: 3 };
const sorted = (fits: FittedRoute[]) => fits.sort((a, b) => FIT_ORDER[a.fit] - FIT_ORDER[b.fit] || Number(/^Named/.test(b.why)) - Number(/^Named/.test(a.why)) || rank(a.path) - rank(b.path) || (a.min ?? 0) - (b.min ?? 0));

const ownRoutes = (who: Who) => (who.name ? routesOf(who.state, heldPolicy({ name: who.name, state: who.state })?.agency ?? who.name) : []);

/** Everything open to one government for one thing: its own routes, and the state's where its own say nothing on that way of buying. */
export function waysFor(who: Who, item: string, total: number | null, on = today()) {
  const own = ownRoutes(who);
  const law = lawFor(who);
  const local = fitRoutes(own, item, total, law, who, on);
  const has = new Set(local.fits.map((f) => f.path));
  const state = fitRoutes(law, item, total, own, who, on);
  // State law fills in where a government's own rules say nothing. What it exempts by name counts beside them.
  const fits = [...local.fits, ...state.fits.filter((f) => !has.has(f.path))];
  return { fits: sorted(fits), read: own.length > 0 };
}
const lawFor = (who: Who) => (who.name && heldPolicy({ name: who.name, state: who.state })?.apart ? [] : routesOf(who.state, null, who.entity));

/** The one way in a purchase rests on, for the memo: what the rules name first, then the kind of contract it uses, or the
 * small-purchase rule its amount falls under. Null when nothing Agora has read opens it. A route with something left to
 * confirm counts, because the memo lists what that is. */
export function reliedOn(who: Who, item: string, total: number | null, by: "state" | "coop" | "own" | "open_market"): FittedRoute | null {
  const all = waysFor(who, item, total).fits;
  const fits = all.filter((f) => f.fit === "open" || (f.fit === "if" && !f.doubt && f.first.length > 0 && /^First: /.test(f.why)));
  const at = (...paths: RoutePath[]) => paths.map((p) => fits.find((f) => f.path === p)).find(Boolean) ?? null;
  const named = fits.find((f) => BY_NAME.has(f.path)) ?? null;
  if (by === "own") return null;
  if (by === "state") return named ?? at("state", "piggyback");
  // The law on co-ops, with its condition still to be met, and never a rule on some other government's contract in its place.
  if (by === "coop") return named ?? at("coop") ?? all.find((f) => f.path === "coop" && f.fit === "if" && factsOf(f).head) ?? at("piggyback");
  return named ?? at("small");
}

// ------------------------------------------------------------------ the limits a verdict follows

const COUNTS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5 };
/** How many quotes a small-purchase rule takes: a number, "some" where it gives none, or 0 where it asks for nothing. */
function quotesOf(r: BuyRoute): number | "some" {
  const { quotes } = factsOf(r);
  if (quotes !== undefined) return quotes;
  // A record nobody has described: read it from its name, where "three quotes" is said outright.
  const m = /\b(one|two|three|four|five)\b[^.]*\b(quotes?|bids|requests)\b/i.exec(r.name);
  if (m) return COUNTS[m[1].toLowerCase()];
  return /\b(quotes?|informal bids?)\b/i.test(r.name) ? "some" : 0;
}
/** Some laws name no figure and leave it to a yearly notice, so the one on file is said beside their words. */
const withFigure = (r: BuyRoute) => (r.covers.includes("$") ? r.covers : `${r.covers} The figure on file is $${r.max!.toLocaleString("en-US")}.`);
const stepOf = (r: BuyRoute): LimitStep => ({ from: r.min, max: r.max!, quotes: quotesOf(r), text: withFigure(r), cite: r.cite, quote: r.quote, label: r.source.label, url: r.source.url });
const top = (steps: { max: number | null }[]) => Math.max(...steps.map((s) => s.max!));

/** Who a figure is for, as a caution beside it. */
const reachText = (only: string) => (/^(cit|count|villag|borough|third)/i.test(only) ? `This figure is for ${only[0].toLowerCase()}${only.slice(1)}. Check that it covers this one.` : `${only}.`);

/** The condition on using a co-op's contract, when every rule on file that allows one has a condition. */
function coopLimit(fits: FittedRoute[]): ItemLimits["coop"] {
  const shared = fits.filter((f) => (f.path === "coop" || f.path === "piggyback") && f.fit !== "closed");
  if (!shared.length || shared.some((f) => f.fit === "open")) return null;
  // A rule written for co-ops speaks before one on using another government's contract.
  const ways = shared.some((f) => f.path === "coop") ? shared.filter((f) => f.path === "coop") : shared;
  // A rule that only has steps to take comes before one that limits which contracts count.
  const f = ways.find((w) => !w.doubt && w.first.length) ?? ways.find((w) => factsOf(w).head) ?? ways[0];
  const text = f.doubt ? `${f.doubt.replace(/\.$/, "")}.` : f.first.map((l) => `${l.text.replace(/\.$/, "")}.`).join(" ");
  if (!text) return null;
  return { why: f.name, text, cite: f.cite, quote: f.quote, label: f.source.label, url: f.source.url, head: f.doubt ? (factsOf(f).head ?? null) : null };
}

const COVERED: EntityType[] = ["municipality", "county", "school_district"];

/** Whether a law written for this kind of agency has been read. A city's or a county's is never lent to another kind. */
export const lawRead = (who: Who): boolean => COVERED.includes(who.entity) || leftToItself(who) || [limitsFor(who, "")].some((l) => l?.sure || l?.law?.sure);

/** Whether the state lets this government use a co-op only as far as its own rules allow. */
export const ownRulesDecide = (who: Who): boolean =>
  who.entity !== "state_agency" && routesOf(who.state, null).some((r) => r.path === "coop" && factsOf(r).own_rules);

/** What the rules say about the size of a purchase of this thing: the government's own where they treat it apart from
 * everything else, or its state's where its own haven't been read. The verdict follows these before any typical figure.
 * Null when nothing on file bears on it. */
export function limitsFor(who: Who, item: string, on = today()): ItemLimits | null {
  if (!who.name || !isRealBuyer({ name: who.name })) return null;
  const own = ownRoutes(who);
  const out = limitsBy(who, item, on, own.length > 0);
  if (!own.length || own.some((r) => r.path === "small")) return out;
  // Its own exceptions, such as a sole source rule, set no dollar limit, so they go beside the state's and never hide it.
  const law = limitsBy(who, item, on, false);
  return out && law && (law.steps.length || law.closed) ? { ...out, law } : (out ?? law);
}

/** One side of it: the government's own records, or its state's. */
function limitsBy(who: Who, item: string, on: string, mine: boolean): ItemLimits | null {
  const own = ownRoutes(who);
  const law = lawFor(who);
  const { fits } = fitRoutes(mine ? own : law, item, null, mine ? law : own, who, on);
  const rule = stateRule(who.state);
  const name = mine ? who.name! : `${rule?.state ?? who.state} law`;
  const kindOf = kindOfThing(item);
  // Steps, bans and conditions that aren't a way to buy, for this kind of government and this thing.
  const also = extraRules(who, on).filter((x) => (!x.kind || x.kind === kindOf) && (!x.things.length || (Boolean(item) && x.things.some((t) => names(t, item)))) && !(item && x.unless?.some((t) => new RegExp(`\\b${t}`, "i").test(item))));
  const line = (f: FittedRoute, l: RouteLine | null, why: string) => ({ why, text: l?.text ?? f.covers, cite: l?.cite ?? f.cite, quote: l?.quote ?? f.quote, label: f.source.label, url: f.source.url });
  const small = fits.filter((f) => f.path === "small" && f.max !== null && !forOneUse(f));
  const apart = (f: FittedRoute) => f.things.length > 0;
  const live = small.filter((f) => f.fit !== "closed" && !/^Written for goods/.test(f.why));
  // A limit written for this very thing beats the general one.
  const building = kindOfThing(item) === "building";
  const use = live.some(apart) ? live.filter((f) => apart(f) || (building && COVERS_WORK.test(f.covers))) : mine ? [] : live;
  const sure = use.filter((f) => !f.doubt);
  const steps = (sure.length ? sure : use).map(stepOf).sort((a, b) => a.max - b.max);
  const higher = sure.length ? use.find((f) => f.doubt && f.max! > top(sure)) : use[0];
  const moving = use.some((f) => figureMoves(f, on));
  // Home rule is a second reason to check, so it is said beside the first.
  const doubt = [higher ? `${sure.length ? `The law has a higher limit too, $${higher.max!.toLocaleString("en-US")}. ` : ""}${reachText(higher.doubt!)}` : moving ? "The figure on file has been going up, so check the current one." : null, mine ? null : homeRuleDoubt(who)].filter(Boolean).join(" ") || null;

  const barred = mine && !use.length ? small.find((f) => f.bars) : undefined;
  const named = fits.filter((f) => /^Named/.test(f.why) && !f.doubt);
  const skilled = named.find((f) => f.path === "professional");
  const exempt = named.find((f) => f.path === "exempt" && f.fit === "open");
  const out: ItemLimits = {
    whose: mine ? "own" : "law",
    name,
    steps,
    sure: steps.length > 0 && !doubt,
    doubt: steps.length ? doubt : null,
    closed: barred ? line(barred, barred.bars, barred.why) : skilled ? line(skilled, null, "Chosen on qualifications first, not on price") : null,
    exempt: exempt ? { ...line(exempt, null, exempt.name), grant: exempt.approver && /\bgrant/i.test(exempt.approver.text) ? exempt.approver.text : null } : null,
    coop: coopLimit(waysFor(who, item, null, on).fits),
  };
  // No record gives this government a figure for goods, or none written for schools: the 50-state research sometimes does.
  // It is never sure, and never stands in where a record says this government is left out.
  const school = who.entity === "school_district";
  // Where a law that binds school districts gives the limit, that is the answer, and the research isn't needed.
  const theirs = school && use.some((f) => f.schools || f.entity === "school_district");
  const leftOut = small.some((f) => !apart(f) && f.fit === "closed" && f.why === f.only);
  if (!mine && !theirs && (school || ((who.entity === "municipality" || who.entity === "county") && !steps.length && !leftOut)) && rule && kindOfThing(item) === "goods") {
    const bid = stateFigure(rule.formal_bid, who.entity);
    if (bid !== null) {
      const quotes = stateFigure(rule.quotes, who.entity);
      const from = { cite: plainFlags(rule.threshold_source), quote: null, label: "Agora's 50-state research", url: "/data/coops#states" };
      const at = (n: number) => n - 0.01;
      const line = `Agora's 50-state research on ${rule.state} gives, for formal bids: ${plainFlags(rule.formal_bid)}.`;
      out.steps = quotes !== null && quotes < bid ? [{ from: null, max: at(quotes), quotes: 0, text: line, ...from }, { from: quotes, max: at(bid), quotes: "some", text: line, ...from }] : [{ from: null, max: at(bid), quotes: 0, text: line, ...from }];
      out.doubt = `This is a figure from Agora's 50-state research, not read from the law itself.`;
    }
  }
  return out.steps.length || out.closed || out.exempt || out.coop || also.length ? { ...out, also } : null;
}
