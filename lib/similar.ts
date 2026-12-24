// Contracts other agencies hold for the same thing, nearest first: what purchasing looks at before writing a new
// solicitation. They are not open to the agency, so nothing here is a route or a price: whether one can be used depends on
// its terms, its supplier and the state's law. Only published state and county contracts are listed; another agency's own
// register never is. Server-only.

import { agreesWith, catalogContract, subjectOf } from "./catalog";
import { findPassage, saysShared } from "./contract-check";
import { closedContracts } from "./contracts";
import { pagesOnFile } from "./docs";
import { stateName } from "./vehicles";
import type { Buyer, Db, SimilarContract } from "./types";

/** The states each state with contracts on file touches (Hawaii touches none). */
const TOUCHES: Record<string, string[]> = {
  AR: ["LA", "MO", "MS", "OK", "TN", "TX"],
  HI: [],
  NJ: ["DE", "NY", "PA"],
  NY: ["CT", "MA", "NJ", "PA", "VT"],
  OR: ["CA", "ID", "NV", "WA"],
};
export const nearness = (buyer: string, holder: string): SimilarContract["where"] => (buyer === holder ? "same_state" : TOUCHES[holder]?.includes(buyer) ? "next_state" : "farther");
const ORDER = { same_state: 0, next_state: 1, farther: 2 } as const;

export async function similarContracts(db: Db, buyer: Buyer | null, item: string, category: string | null, max = 5): Promise<SimilarContract[]> {
  if (!buyer) return [];
  const subject = subjectOf(item, category);
  const soon = new Date(Date.now() + 60 * 864e5).toISOString().slice(0, 10);
  const seen = new Set<string>();
  const near = closedContracts(db, buyer, item)
    .flatMap((r) => {
      const c = catalogContract(r.id);
      // A preferred source sells to its own state's agencies; a contract about to end is no use to anyone starting now.
      if (!c?.state_contract || c.state_contract.preferred || (r.end && r.end < soon) || !agreesWith(subject, c, item)) return [];
      return [{ r, c, s: c.state_contract, where: nearness(buyer.state, c.state_contract.state) }];
    })
    .sort((a, b) => ORDER[a.where] - ORDER[b.where] || (b.r.fit ?? 0) - (a.r.fit ?? 0) || (b.c.end ?? "").localeCompare(a.c.end ?? ""))
    // One per award, or per title in a program that lists each supplier's contract apart: they share their terms.
    .filter(({ r }) => {
      const key = r.award?.key ?? `${r.program}|${r.title.toLowerCase()}`;
      return !seen.has(key) && Boolean(seen.add(key));
    })
    .slice(0, max);
  return Promise.all(
    near.map(async ({ r, c, s, where }) => ({
      id: r.id,
      holder: s.owner ?? stateName(s.state),
      program: r.program,
      number: r.number,
      title: r.title,
      supplier: r.supplier,
      end: r.end,
      where,
      state: s.state,
      others_on_award: r.award ? r.award.size - 1 : 0,
      shared: findPassage(await pagesOnFile(db, c.id, ["cooperative piggyback political subdivisions participating agencies authorized users"]), saysShared),
    })),
  );
}
