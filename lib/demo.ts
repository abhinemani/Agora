// Agora's store holds invented suppliers and contracts, for the three invented governments of the demo. A real government
// never sees them: an answer to "can we buy this?" can't rest on a contract that doesn't exist.

import { DEMO_RULES } from "./buying-rules";
import type { Buyer, Db } from "./types";

/** A buyer is real unless it is one of the demo's own governments. With no buyer picked, the demo is on show. */
export const isRealBuyer = (buyer: Pick<Buyer, "name"> | null | undefined) => Boolean(buyer && !DEMO_RULES[buyer.name]);

const invented = (email: string | undefined) => Boolean(email?.endsWith(".example"));

/** The store as this buyer may search it: whole for the demo, and without the invented contracts and listings for a real government. */
export function searchable(db: Db): Db {
  if (!isRealBuyer(db.session.buyer)) return db;
  const gone = new Set(db.contracts.filter((c) => c.verification === "demo" && !c.catalog_id).map((c) => c.id));
  const made = new Set(db.suppliers.filter((s) => invented(s.claim?.email)).map((s) => s.id));
  return { ...db, session: db.session, contracts: db.contracts.filter((c) => !gone.has(c.id)), listings: db.listings.filter((l) => !gone.has(l.contract_id ?? "") && !made.has(l.supplier_id)) };
}
