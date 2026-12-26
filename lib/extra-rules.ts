// The rules that aren't a way to buy but change what a purchase needs: a step to add, a route that is barred, a rule about
// which law wins, or how to count the amount (seed/rules/extra.json). ruleMap() puts them on a purchase and decide() acts on
// the bans. Server only: each comes to the browser as a line. Research, not legal advice.

import data from "@/seed/rules/extra.json";
import type { ExtraLine } from "./buying-rules";
import { heldPolicy } from "./local-rules";
import type { Who } from "./route-facts";
import type { ThingKind } from "./things";
import type { EntityType } from "./types";

export interface ExtraRule {
  id: string;
  /** Null for a federal rule. */
  state: string | null;
  entity: EntityType[] | null;
  /** The one government whose own rule it is. Left out for a law. */
  gov?: string;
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
}

export const EXTRA_RULES = data.rules as unknown as ExtraRule[];

/** The ones that can ask something of this government's purchases. */
export const extraRules = (who: Pick<Who, "state" | "entity" | "name">, on: string): (ExtraLine & Pick<ExtraRule, "kind" | "things">)[] =>
  EXTRA_RULES.filter((r) => r.shown && (!r.state || r.state === who.state) && (!r.gov || (who.name && r.gov === (heldPolicy({ name: who.name, state: who.state })?.agency ?? who.name))) && (!r.entity || r.entity.includes(who.entity)) && (!r.since || r.since <= on)).map((r) => ({
    id: r.id, layer: r.gov ? "local" : r.state ? "state" : "federal", does: r.does, label: r.name, text: r.text, amount: r.amount, route: r.route, legal: r.legal, money: r.money, proof: r.proof, fee: r.fee, check: r.check, lead: r.status === "lead", cite: r.cite, quote: r.quote, source: r.source.dated ? `${r.source.label}, ${r.source.dated}` : r.source.label, url: r.source.url, kind: r.kind, things: r.things,
  }));
