// Which of a state's records bind its own agencies. The statewide records were read for cities and counties, and a state
// agency usually buys under a different law with different amounts, so nothing is lent to one unless a law says so. A record
// reaches a state agency when it was written for them, or when seed/rules/agencies.json quotes the words that bring them
// under it. Server only. Research, not legal advice.

import data from "@/seed/rules/agencies.json";
import type { BuyRoute, RouteLine } from "./buy-routes";

interface AgencyLaw extends RouteLine {
  state: string;
  /** How the citations of the records it covers begin. */
  cites: string[];
  source: { label: string; url: string; dated: string | null };
  /** Records under those citations that aren't for state agencies. */
  nots: string[];
}
export const AGENCY_LAWS = (data as { laws: AgencyLaw[] }).laws;

/** A record whose words are about a city or a county says nothing true of a state agency, whatever law it comes from. */
const LOCAL = /\b(cit(y|ies)|count(y|ies)|towns?|boroughs?|local governments?|municipalit(y|ies))\b/i;

export const agencyLawFor = (r: Pick<BuyRoute, "id" | "state" | "cite" | "covers" | "only">) => (LOCAL.test(`${r.covers} ${r.only ?? ""}`) ? null : (AGENCY_LAWS.find((l) => l.state === r.state && l.cites.some((c) => r.cite.startsWith(c)) && !l.nots.includes(r.id)) ?? null));

/** A state's statewide records as they stand for one of its own agencies. */
export const forStateAgency = (routes: BuyRoute[]): BuyRoute[] => routes.filter((r) => r.entity === "state_agency" || (!r.entity && agencyLawFor(r)));
