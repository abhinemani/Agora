// The agency's own contracts that end within a year, or ended in the last 90 days, each with the contracts already in
// place that cover the same thing and outlast it. Server-only.

import { matchingContracts } from "./contracts";
import type { Buyer, Db } from "./types";

export interface Renewal {
  id: string;
  title: string;
  number: string;
  supplier: string;
  end: string;
  /** Days left; negative once it has ended. */
  days: number;
  options: { id: string; label: string; supplier: string; title: string; end: string | null; join: boolean }[];
}

const DAY = 864e5;
const clip = (s: string) => (s.length > 120 ? `${s.slice(0, 117).trim()}…` : s);
export function renewalsFor(db: Db, buyer: Buyer | null, now = Date.now()): Renewal[] {
  if (!buyer) return [];
  return db.contracts
    .filter((c) => c.end && (c.register_of === buyer.name || (c.source === "own_contract" && !c.register_of && c.owner === buyer.name)))
    .map((c) => ({ c, days: Math.ceil((Date.parse(c.end) - now) / DAY) }))
    .filter(({ days }) => days >= -90 && days <= 365)
    .sort((a, b) => a.days - b.days)
    .slice(0, 50)
    .map(({ c, days }) => ({
      id: c.id,
      title: c.title,
      number: c.contract_number,
      supplier: db.suppliers.find((s) => s.id === c.supplier_id)?.name ?? "",
      end: c.end,
      days,
      options: matchingContracts(db, buyer, c.title)
        .filter((r) => r.id !== c.id && (!r.end || r.end > c.end))
        // Different contracts, not three suppliers on one award.
        .filter((r, i, all) => all.findIndex((x) => x.program === r.program && x.title === r.title) === i)
        .slice(0, 3)
        .map((r) => ({ id: r.id, label: `${r.program} ${r.number}`, supplier: r.supplier, title: clip(r.title), end: r.end, join: r.access === "join" })),
    }));
}
