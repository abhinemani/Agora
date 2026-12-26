// The law behind using a contract somebody else bid (seed/rules/shared-routes.json). "It's a co-op contract" isn't one rule:
// Texas has eight legal routes, and the route decides which steps and bans apply. Texas is the first state read this way.
// Server only. Research, not legal advice.

import data from "@/seed/rules/shared-routes.json";
import { lawRead, names } from "./buy-routes";
import type { SharedFacts } from "./rule-map";
import { kindOfThing } from "./things";
import type { Who } from "./route-facts";
import type { EntityType } from "./types";

export interface LegalRoute {
  /** "A" to "H", in Texas. */
  id: string;
  name: string;
  law: string;
  use: string;
  needs: string;
  /** What it stands in for, and what it doesn't. */
  satisfies: string;
  quote: string | null;
  cite: string | null;
  source: { label: string; url: string; dated: string | null; file: string | null } | null;
  buys: "goods" | null;
  entities: EntityType[] | null;
  things: string[];
  status: "confirmed" | "lead";
  /** The law's own words that bring special districts in. */
  districts?: { quote: string; cite: string; file: string };
  /** What nobody has settled about it. */
  open: string | null;
}
export interface Program {
  id: string;
  name: string;
  /** The routes it can rest on. Empty where nothing read says. */
  routes: string[];
  lead: string | null;
  fee: boolean | null;
  settled: boolean;
  note: string | null;
  /** Its id in Agora's co-op directory, when it has one. */
  coop: string | null;
}
export interface FittedLaw extends LegalRoute {
  fit: "yes" | "check" | "no";
  why: string;
}

const STATES = data.states as unknown as Record<string, { routes: LegalRoute[]; programs: Record<string, Omit<Program, "id">> }>;
export const legalStates = () => Object.keys(STATES);
export const legalRoutesOf = (state: string): LegalRoute[] => STATES[state]?.routes ?? [];
export const programsOf = (state: string): Program[] => Object.entries(STATES[state]?.programs ?? {}).map(([id, p]) => ({ id, ...p }));
/** A program by its own id, its co-op's id or its name. */
export const programOf = (state: string, key: string | null | undefined): Program | null => programsOf(state).find((p) => key && (p.id === key || p.coop === key || p.name === key)) ?? null;
/** The state of the body that runs a co-op's bids, from whichever state's list names it. */
export const leadOf = (key: string): string | null => legalStates().map((s) => programOf(s, key)?.lead ?? null).find(Boolean) ?? null;

const COVERED = new Set<EntityType>(["municipality", "county", "school_district"]);

/** Which of a state's legal routes are open to this government for this thing, for one program or for all. */
export function lawsFor(who: Who, item: string, program: Program | null = null): FittedLaw[] {
  const kind = kindOfThing(item);
  // A district is on firm ground once its own law is read and the sharing law names its kind.
  const known = COVERED.has(who.entity) || lawRead(who);
  return legalRoutesOf(who.state)
    .filter((r) => !program || program.routes.includes(r.id) || (r.id === "H" && !known))
    .map((r) => {
      const put = (fit: FittedLaw["fit"], why: string) => ({ ...r, fit, why });
      if (r.entities && !r.entities.includes(who.entity)) return put("no", r.id === "C" ? "For cities only" : r.id === "G" ? "For school districts only" : "Not for this kind of agency");
      if (r.id === "H" && known) return put("no", "Its own law has been read");
      if (r.status === "lead") return put("check", "Its own law hasn't been read");
      if (!COVERED.has(who.entity) && !(known && who.entity === "special_district" && r.districts)) return put("check", "Check it against the agency's own law");
      if (r.buys === "goods" && item && kind !== "goods") return put("no", "Goods only");
      if (r.things.length && item && !r.things.some((t) => names(t, item))) return put("check", "The department's contracts are for technology, so ask whether this is on one");
      if (r.id === "D" && kind === "service") return put("check", "The law says “item”, so ask about a service");
      return program && !program.settled ? put("check", "Name the public agency that ran the bid") : put("yes", "Open to it");
    });
}

/** What ruleMap() needs to know about a shared contract: the legal routes still open, who ran the bid, and whether a fee is paid. */
export function sharedFacts(who: Who, item: string, programs: Program[], x: Partial<SharedFacts> = {}): SharedFacts {
  const one = programs.length === 1 ? programs[0] : null;
  const open = [...new Set(programs.flatMap((p) => lawsFor(who, item, p).filter((l) => l.fit !== "no").map((l) => l.id)))];
  const all = <T,>(vs: T[]) => (vs.length && vs.every((v) => v === vs[0]) ? vs[0] : null);
  return { programs: programs.map((p) => p.name), legal: open, lead: all(programs.map((p) => p.lead)), fee: all(programs.map((p) => p.fee)), named: true, public_bid: one?.id === "local-contract", ...x };
}
