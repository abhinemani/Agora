// The contracts agencies already hold, and how much of each agency's list Agora has. A short list is not a short set of
// contracts, so nothing here may be read as "this agency has no contract for that". Server only.

import data from "@/seed/agencies/contracts.json";
import { knownAgency, type Who } from "./memberships";

export interface HeldContract {
  agency: string;
  supplier: string | null;
  covers: string;
  /** The list names the supplier and not what the contract is for, so no request may be matched to it. */
  covers_unknown?: boolean;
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
  /** What the list says about renewing it, in its own words. */
  renewals?: string | null;
  /** The date of the list it was on: a year, a month or a day. */
  listed_on?: string | null;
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

/** Past the last date on file. It may have been renewed, so this is a reason to ask, not proof that it's over. */
export const hasEnded = (c: HeldContract, today = new Date().toISOString().slice(0, 10)) => c.end !== null && c.end < today;

/** Whether a contract may be offered as a way to buy: its last date hasn't passed, Agora knows what it is for, and where
 * no last date is on file, the list that names it isn't years old. */
export const canOffer = (c: HeldContract, today = new Date().toISOString().slice(0, 10)) =>
  !c.covers_unknown && !hasEnded(c, today) && (c.end !== null || !c.listed_on || Number(today.slice(0, 4)) - Number(c.listed_on.slice(0, 4)) <= 2);

/** What is on file for one agency, with a sentence on what is missing that belongs beside any list of its contracts. */
export function contractsOf(who: Pick<Who, "name" | "state">, today = new Date().toISOString().slice(0, 10)): { contracts: HeldContract[]; lists: ContractList[]; caution: string } {
  const id = knownAgency(who)?.id;
  const all = contracts.filter((c) => c.agency === id);
  // A list is a snapshot: a contract past its last date may have been renewed since, so it stays, after the ones in force.
  const held = [...all.filter((c) => !hasEnded(c, today)), ...all.filter((c) => hasEnded(c, today))];
  const past = held.filter((c) => hasEnded(c, today)).length;
  const own = lists.filter((l) => l.agency === id);
  const caution = own.some((l) => l.complete === "complete")
    ? "This is the agency's full published list."
    : own.length
      ? "This isn't every contract the agency holds. Ask its purchasing office before going out to bid."
      : held.length
        ? "These come from single agenda items. The agency's own contract list hasn't been read, so it will hold others."
        : "The agency's contracts haven't been looked for, so an empty list doesn't mean it has none.";
  return { contracts: held, lists: own, caution: past ? `${caution} ${past === 1 ? "One is" : `${past} are`} past the end date on file, so check whether ${past === 1 ? "it was" : "they were"} renewed.` : caution };
}
