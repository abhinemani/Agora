// The ways a government can buy something without running its own RFP or sealed bid, and what each one can and can't be
// used for: by state law first, then by the city's or county's own code. Every line carries the words it rests on.
// seed/rules/routes.json is built by scripts/import-routes.ts, which checks each quotation against the document it was
// read from. Server only. Research, not legal advice.

import data from "@/seed/rules/routes.json";
import { tokens } from "./assistant";
import { capText, floorText } from "./route-words";
import { heldPolicy, LOCAL_POLICIES, type LocalPolicy } from "./local-rules";
import type { EntityType } from "./types";

export type RoutePath = "small" | "coop" | "piggyback" | "state" | "federal" | "interlocal" | "sole_source" | "emergency" | "exempt" | "professional" | "special" | "change" | "preference";

export interface RouteLine {
  text: string;
  quote: string;
  cite: string;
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

/** The statewide routes (`gov` null), for one kind of government or all, or one government's own. */
export function routesOf(state: string, gov: string | null, entity: EntityType | null = null): BuyRoute[] {
  const code = state.toUpperCase();
  return DATA.routes.filter((r) => r.state === code && r.gov === gov && (gov !== null || !entity || !r.entity || r.entity === entity));
}
export const missingFor = (state: string, gov: string | null) => DATA.missing.filter((m) => m.state === state.toUpperCase() && m.gov === gov).map((m) => m.text);
/** Whether state law, as Agora read it, sets a dollar limit for goods. Where it doesn't, the city's or county's own rules do.
 * Wisconsin's figures for goods bind its towns, and leave cities and villages to their own rules. */
export const goodsLimit = (routes: BuyRoute[]) => routes.some((r) => r.path === "small" && r.use === "rule" && !r.things.length && !/^Only towns/.test(r.only ?? ""));
export const deepStates = () => [...new Set(DATA.routes.map((r) => r.state))];

export interface FittedRoute extends BuyRoute {
  /** Open on what is known, open only if a person can show the facts, or closed by the amount. */
  fit: "open" | "if" | "closed" | "before";
  /** Why, in a few words. */
  why: string;
  /** The limits that touch the thing being bought. */
  watch: string[];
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
  [/\b(not|doesn't cover|does not cover) (contracts for )?services\b|\bsupplies, materials and equipment\. It does not mention services\b/i, (i) => BUILDING.test(i) || WORK.test(i), "Goods, not services"],
  [/\b(road|highway)\b[^.]*\b(its own limit|another section)\b/i, (i) => ROAD.test(i), "Road work has its own rules"],
  [/\bnot technology\b/i, (i) => names("technology", i), "Technology has its own rules"],
];
const ROAD = /\b(roads?|roadway|streets?|highways?|bridges?|paving|resurfac\w*)\b/i;
/** A request for someone's work, not for a thing. */
const WORK = /\b(services?|consult\w*|engineer\w*|architect\w*|attorneys?|lawyers?|audit(or|ors|s)?|repairs?|cleaning|landscaping|training)$/i;
export const BUILDING = /\b(construct\w*|renovat\w*|remodel\w*|build-?out|roof(ing)?|paving|demolition|public works?)\b/i;

/** The routes for one thing at one price: what is open, what needs facts shown, what was done before, and what the amount
 * closes. What a rule names nothing about goes to `other`, so nobody is told a road-building limit covers chairs. */
export function fitRoutes(routes: BuyRoute[], item: string, total: number | null, also: BuyRoute[] = []): { fits: FittedRoute[]; other: BuyRoute[] } {
  const other: BuyRoute[] = [];
  const fits: FittedRoute[] = [];
  const asked = item.trim();
  const want = words(asked);
  // Where the rules say a profession is chosen on qualifications, taking price quotes for it is the wrong way in.
  const profession = Boolean(asked) && [...routes, ...also].some((r) => r.path === "professional" && r.use === "rule" && r.things.some((t) => names(t, asked)));
  // Where the law sets building work its own limit, the limit for goods and services doesn't reach it.
  const building = BUILDING.test(asked) && routes.some((r) => r.path === "small" && r.things.some((t) => BUILDING.test(t)));
  // A limit written for this very thing beats the general one: Louisiana's $25,000 for road equipment, not its $60,000.
  const own = Boolean(asked) && total !== null ? routes.filter((r) => r.path === "small" && r.things.some((t) => names(t, asked))) : [];
  const passed = own.length > 0 && own.every((r) => r.max !== null && r.max < total!);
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
    const put = (fit: FittedRoute["fit"], why: string) => fits.push({ ...r, watch, fit, why });
    if (total !== null && r.max !== null && total > r.max) put("closed", capText(r.max));
    else if (total !== null && r.min !== null && total < r.min) put("closed", floorText(r.min));
    else if (r.use === "precedent") put("before", "A purchase it made this way");
    else if (carved(r, asked)) put("closed", carved(r, asked)!);
    else if (passed && r.path === "small" && !r.things.length) put("closed", "This has its own, lower limit");
    else if (building && r.path === "small" && !r.things.length && !/construct|repair|public work|improvement/i.test(r.covers)) put("closed", "Construction has its own rules");
    else if (r.only) put("if", r.only);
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
    else if (r.path === "small" && r.max === null) put("if", "Up to a limit that changes");
    else if (r.path === "interlocal") put("if", "Only from another government");
    else if (ON_CONTRACT.has(r.path)) put("open", "On a contract that sells it");
    else put("open", r.max !== null ? capText(r.max) : "At any amount");
  }
  return { fits: sorted(fits), other };
}
const carved = (r: BuyRoute, item: string) => (item ? CARVED.find(([rule, is]) => is(item) && r.limits.some((l) => rule.test(l.text)))?.[2] : undefined);
const FIT_ORDER = { open: 0, before: 1, if: 2, closed: 3 };
const sorted = (fits: FittedRoute[]) => fits.sort((a, b) => FIT_ORDER[a.fit] - FIT_ORDER[b.fit] || Number(/^Named/.test(b.why)) - Number(/^Named/.test(a.why)) || rank(a.path) - rank(b.path) || (a.min ?? 0) - (b.min ?? 0));

/** Everything open to one government for one thing: its own routes, and the state's where its own say nothing on that way of buying. */
export function waysFor(who: { state: string; name: string | null; entity: EntityType }, item: string, total: number | null) {
  const own = who.name ? routesOf(who.state, heldPolicy({ name: who.name, state: who.state })?.agency ?? who.name) : [];
  const law = routesOf(who.state, null, who.entity);
  const local = fitRoutes(own, item, total, law);
  const has = new Set(local.fits.map((f) => f.path));
  const state = fitRoutes(law, item, total, own);
  // State law fills in where a government's own rules say nothing. What it exempts by name counts beside them.
  const fits = [...local.fits, ...state.fits.filter((f) => !has.has(f.path))];
  return { fits: sorted(fits), read: own.length > 0 };
}

/** The one way in a purchase rests on, for the memo: what the rules name first, then the kind of contract it uses, or the
 * small-purchase rule its amount falls under. Null when nothing Agora has read opens it. */
export function reliedOn(who: { state: string; name: string | null; entity: EntityType }, item: string, total: number | null, by: "state" | "coop" | "own" | "open_market"): FittedRoute | null {
  const fits = waysFor(who, item, total).fits.filter((f) => f.fit === "open");
  const at = (...paths: RoutePath[]) => paths.map((p) => fits.find((f) => f.path === p)).find(Boolean) ?? null;
  const named = fits.find((f) => BY_NAME.has(f.path)) ?? null;
  if (by === "own") return null;
  if (by === "state") return named ?? at("state", "piggyback");
  if (by === "coop") return named ?? at("coop", "piggyback");
  return named ?? at("small");
}
