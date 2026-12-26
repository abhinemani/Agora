// Which of a state's records bind a school district. Schools often have purchasing laws of their own, and the statewide
// records were read for cities and counties, so nothing is lent to a school district unless a law says so. A record reaches
// one when it was written for school districts, or when seed/rules/schools.json quotes the words that bring them under it.
// Every other statewide record stays a question to check. Server only. Research, not legal advice.

import data from "@/seed/rules/schools.json";
import type { BuyRoute, RouteLine } from "./buy-routes";
import { BUILDING, COVERS_WORK } from "./things";

interface SchoolLaw extends RouteLine {
  state: string;
  /** How the citations of the records it covers begin. */
  cites: string[];
  source: { label: string; url: string; dated: string | null };
  /** `only` texts that say nothing against a school district. */
  drops: string[];
  /** Records under those citations that aren't for school districts. */
  nots: string[];
}
export const SCHOOL_LAWS = (data as { laws: SchoolLaw[] }).laws;
export const UNPROVEN = "Written for cities and counties, so check that it covers a school district";

export const schoolLawFor = (r: Pick<BuyRoute, "id" | "state" | "cite">) => SCHOOL_LAWS.find((l) => l.state === r.state && l.cites.some((c) => r.cite.startsWith(c)) && !l.nots.includes(r.id)) ?? null;

/** What a record says it covers, said of a school district. */
const forSchools = (s: string) =>
  s
    .replace(/^(A|Any) ((county, city|city, town|city, county) or (town|county)|city or (county|parish)|county|city|local government)( agency)?(?= )/, "A school district")
    .replace(/\ba (city or (county|parish)|county|city|local government)( agency)?(?= (may|can|must|asks?|needs?)\b)/g, "a school district")
    .replace(/\b(cities|towns) and counties\b/g, "school districts");
/** A caution about a city's or county's own rules becomes the one that is true of a school district. */
const cautions = (asks: string | null) => {
  if (!asks) return null;
  const said = asks.split(/(?<=[.!?])\s+/);
  const kept = said.filter((s) => !/\b(cit(y|ies)|count(y|ies)|towns?|parish|locality|charter|home rule)\b/i.test(s));
  return [...kept, ...(kept.length < said.length ? ["The board’s own policy can be stricter."] : [])].join(" ");
};

const isBuilding = (r: BuyRoute) => r.things.some((t) => BUILDING.test(t));

/** A state's statewide records as they stand for a school district. */
export function forSchoolDistrict(routes: BuyRoute[]): BuyRoute[] {
  const known: BuyRoute[] = [];
  const rest: BuyRoute[] = [];
  for (const r of routes) {
    const law = r.entity ? null : schoolLawFor(r);
    if (r.entity) known.push(r);
    else if (law) known.push({ ...r, schools: true, only: r.only && law.drops.includes(r.only) ? null : r.only, covers: forSchools(r.covers), asks: cautions(r.asks), conditions: [{ text: law.text, quote: law.quote, cite: law.cite }, ...r.conditions] });
    else rest.push({ ...r, only: r.only ?? UNPROVEN });
  }
  // Where the school limit is known, a city's or county's isn't put beside it. A separate limit for building work stays, as
  // one to check, unless a school law sets that too.
  const small = known.filter((r) => r.path === "small" && r.use === "rule");
  const goods = small.some((r) => !r.things.length);
  const works = small.some((r) => isBuilding(r) || (!r.things.length && COVERS_WORK.test(r.covers)));
  return [...known, ...rest.filter((r) => r.path !== "small" || !(isBuilding(r) ? works : goods))];
}
