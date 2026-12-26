// The contracts agencies already hold, and how much of each agency's list Agora has. A short list is not a short set of
// contracts, so nothing here may be read as "this agency has no contract for that". Server only.

import data from "@/seed/agencies/contracts.json";
import { knownAgency, type Who } from "./memberships";

export interface HeldContract {
  agency: string;
  supplier: string | null;
  covers: string;
  number: string | null;
  start: string | null;
  end: string | null;
  approved_on: string | null;
  value: number | null;
  value_note: string | null;
  /** "own", "shared: <co-op>", "sole source" and the like, as the record says. */
  award: string;
  coop: string | null;
  others_may_use: "yes" | "no" | "not_stated";
  /** approved: the approval is on record. listed: on the agency's own contract list. proposed: on an agenda, and the vote wasn't checked. */
  status: "approved" | "listed" | "proposed";
  vote: string;
  source: string;
  url: string;
  check: string;
}
export interface ContractList {
  agency: string;
  name: string;
  url: string;
  as_of: string | null;
  loaded: boolean;
  /** Never "complete" unless the agency says the list is every contract it holds. */
  complete: "complete" | "partial" | "not_loaded";
  covers: string;
  leaves_out: string;
}
const { contracts, lists } = data as { read: string; contracts: HeldContract[]; lists: ContractList[] };
export const HELD_CONTRACTS = contracts;
export const CONTRACT_LISTS = lists;

/** What is on file for one agency, with a sentence on what is missing that belongs beside any list of its contracts. */
export function contractsOf(who: Pick<Who, "name" | "state">): { contracts: HeldContract[]; lists: ContractList[]; caution: string } {
  const id = knownAgency(who)?.id;
  const held = contracts.filter((c) => c.agency === id);
  const own = lists.filter((l) => l.agency === id);
  const caution = own.some((l) => l.complete === "complete")
    ? "This is the agency's full published list."
    : own.length
      ? "This isn't every contract the agency holds. Ask its purchasing office before going out to bid."
      : held.length
        ? "These come from single agenda items. The agency's own contract list hasn't been read, so it will hold others."
        : "The agency's contracts haven't been looked for, so an empty list doesn't mean it has none.";
  return { contracts: held, lists: own, caution };
}
