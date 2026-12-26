// The rules that aren't a way to buy but change what a purchase needs: a step to add, a route that is barred, a rule about
// which law wins, or how to count the amount (seed/rules/extra.json). ruleMap() puts them on a purchase and decide() acts on
// the bans. Server only: each comes to the browser as a line. Research, not legal advice.

import data from "@/seed/rules/extra.json";
import type { ExtraLine } from "./buying-rules";
import { heldPolicy } from "./local-rules";
import { reaches, type Who } from "./route-facts";
import type { ThingKind } from "./things";
import type { EntityType } from "./types";

export interface ExtraRule {
  id: string;
  /** Null for a federal rule. */
  state: string | null;
  entity: EntityType[] | null;
  /** The one government whose own rule it is. Left out for a law. */
  gov?: string;
  /** Which governments of that kind, in words facts.json explains. Left out where it reaches them all. */
  only?: string;
  does: ExtraLine["does"];
  name: string;
  text: string;
  quote: string | null;
  cite: string;
  source: { label: string; url: string; dated: string | null; file: string | null };
  status: "confirmed" | "partly" | "lead";
  amount: ExtraLine["amount"];
  /** What the amount is a total of. */
  counts: string | null;
  things: string[];
  kind: ThingKind | null;
  route: string[] | null;
  legal: string[] | null;
  money: ExtraLine["money"];
  proof: string | null;
  /** Written for a program that a member or a vendor pays a fee to. */
  fee: boolean;
  /** The day it took effect, where the law gives one. */
  since: string | null;
  check: string | null;
  /** False for one that belongs in the list of rules but asks nothing of a purchase by itself. */
  shown: boolean;
  /** About transit vehicles and what runs them (lib/rolling-stock.ts). */
  vehicles?: boolean;
  /** The law sets no amount and leaves this agency to write its own buying rules. */
  leaves?: boolean;
  /** Reaches only a contract that a body outside the state bid. */
  outside?: boolean;
  /** A ban that turns on a fact nobody has given, and the fact. */
  ask?: string;
  /** Things the ban leaves out, in the law's own list. */
  unless?: string[];
  /** About taking over a contract another agency bid for itself. */
  assigned?: boolean;
}

export const EXTRA_RULES = data.rules as unknown as ExtraRule[];

/** Whether a law that has been read leaves this government to write its own buying rules, so there is no state amount to find. */
export const leftToItself = (who: Who): boolean =>
  EXTRA_RULES.some((r) => r.leaves && !r.kind && r.state === who.state && r.entity?.includes(who.entity) && reaches({ only: r.only ?? null, gov: null, entity: who.entity }, who) === "yes");

/** The ones that can ask something of this government's purchases. */
export const extraRules = (who: Who, on: string): (ExtraLine & Pick<ExtraRule, "kind" | "things" | "unless">)[] =>
  EXTRA_RULES.filter((r) => r.shown && (!r.state || (r.state === who.state && !(who.name && heldPolicy({ name: who.name, state: who.state })?.apart))) && (!r.gov || (who.name && r.gov === (heldPolicy({ name: who.name, state: who.state })?.agency ?? who.name))) && (!r.entity || r.entity.includes(who.entity)) && (!r.since || r.since <= on) && (!r.only || reaches({ only: r.only, gov: null, entity: who.entity }, who) !== "no")).map((r) => ({
    id: r.id, layer: r.gov ? "local" : r.state ? "state" : "federal", does: r.does, label: r.name, text: r.text, amount: r.amount, route: r.route, legal: r.legal, money: r.money, proof: r.proof, fee: r.fee, check: r.check, lead: r.status === "lead", cite: r.cite, quote: r.quote, source: r.source.dated ? `${r.source.label}, ${r.source.dated}` : r.source.label, url: r.source.url, kind: r.kind, things: r.things, unless: r.unless, outside: r.outside, ask: r.ask, vehicles: r.vehicles, assigned: r.assigned,
  }));
