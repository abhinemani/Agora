// Whether a city's or county's own rules can replace its state's bidding law. Home rule in general doesn't settle that, so
// each state's entry says what a source says about buying, and keeps apart what Agora only infers. A government's own
// status comes from a named list or is "possible": nothing here guesses it. seed/rules/home-rule.json is the research.
// Server only. Research, not legal advice.

import data from "@/seed/rules/home-rule.json";
import type { EntityType } from "./types";

export interface HomeRuleSource {
  cite: string;
  /** The words, when the document itself was read. */
  quote: string | null;
  url: string;
  /** "excerpt" was seen only in a search result. */
  how: "read" | "excerpt";
}
export interface HomeRule {
  /** Which of them have the power: every one, some, none, or not confirmed. */
  has: "all" | "some" | "none" | "unknown";
  how: string | null;
  /** What it does to the state's bidding law: local rules replace it, it binds anyway, nothing read settles it, or no source was found. */
  effect: "replaces" | "binds" | "unsettled" | "unknown";
  says: string;
  inferred: string | null;
  /** What it takes, where that isn't home rule: "purchasing policies of its own". */
  power?: string;
  /** The population a charter usually takes. A place that shrank can keep one, so it never rules a place out. */
  over?: number;
  named?: { names: string[]; complete: boolean; label: string; url: string; as_of: string | null; how: "read" | "excerpt" };
  /** The first one is what the effect rests on. */
  sources: HomeRuleSource[];
}

interface Who {
  state: string;
  name: string | null;
  entity: EntityType;
  population?: number | null;
}

const STATES = data.states as unknown as Record<string, { city: HomeRule; county: HomeRule }>;
export const HOME_RULE_READ_ON = data.read_on;
export const homeRuleStates = () => Object.keys(STATES);

export function homeRuleIn(state: string, entity: EntityType): HomeRule | null {
  return entity === "municipality" ? (STATES[state]?.city ?? null) : entity === "county" ? (STATES[state]?.county ?? null) : null;
}

const KIND = /^(?:consolidated )?(city and county|city|town|village|borough|township|municipality|county) of | (county|parish|borough|township|city and county)$/;
const plain = (s: string) =>
  s
    .normalize("NFD")
    .toLowerCase()
    .replace(KIND, "")
    .replace(/ city$/, "")
    .replace(/\bst\b\.?/g, "saint")
    .replace(/\bmt\b\.?/g, "mount")
    .replace(/[^a-z]/g, "");
const kindIn = (s: string) => {
  const m = KIND.exec(s.toLowerCase());
  return m ? (m[1] ?? m[2]) : / city$/i.test(s) ? "city" : null;
};
/** Whether a list means this government. The same name under another kind ("Bethel Park Borough" for the Municipality
 * of Bethel Park, or the City of Chester beside Chester Township) is only "possible", and so is any township, since its
 * name often repeats across a state. */
function listed(names: string[], name: string): "yes" | "no" | "possible" {
  const mine = kindIn(name);
  const hits = names.filter((n) => plain(n) === plain(name)).map(kindIn);
  if (!hits.length) return "no";
  return hits.some((k) => !k || (k === mine && k !== "township")) ? "yes" : "possible";
}

/** Whether this government has the power: "yes" or "no" from a list or a rule for all of them, else "possible" or "unknown". */
export function homeRuleOf(who: Who): "yes" | "no" | "possible" | "unknown" {
  const r = homeRuleIn(who.state, who.entity);
  if (!r) return "unknown";
  if (r.has === "all") return "yes";
  if (r.has === "none") return "no";
  if (r.named && who.name) {
    const on = listed(r.named.names, who.name);
    if (on === "yes" || (on === "no" && r.named.complete)) return on;
  }
  return r.has === "unknown" ? "unknown" : "possible";
}

/** Why a state's limit may not be this government's, or null where it holds: the power is missing, or state law binds anyway. */
export function homeRuleDoubt(who: Who): string | null {
  const r = homeRuleIn(who.state, who.entity);
  if (!r || !who.name) return null;
  const has = homeRuleOf(who);
  if (has === "no") return null;
  const kind = who.entity === "county" ? "county" : "city";
  if (r.effect === "binds") return r.sources[0]?.how === "excerpt" ? `State law appears to bind every ${kind} here, but Agora saw that only in a search result.` : null;
  if (r.effect === "unknown") return `Agora hasn't confirmed whether home rule lets this ${kind} replace the state's figure with its own.`;
  const power = r.power ?? "home rule";
  if (r.effect === "unsettled") return has === "yes" ? `This ${kind} has ${power}. Agora found nothing that settles whether that lets it replace the state's figure.` : `This ${kind} may have ${power}. Agora hasn't confirmed that, or whether it would let the ${kind} replace the state's figure.`;
  return has === "yes" ? `This ${kind} has ${power}, so its own rules can replace the state's figure. Agora hasn't read them.` : `A ${kind} here with ${power} can replace the state's figure. Agora hasn't confirmed whether this one does.`;
}
