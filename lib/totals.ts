// What Agora holds, before a visitor's own agency is known: the counts in the home page the server sends and in its share
// picture. Counted the way components/totals.ts counts them in the browser. Server-only.
import { catalogTotals } from "./catalog";
import { searchableContracts } from "./contracts";
import { getDb } from "./db";

export function heldTotals() {
  const db = getDb();
  const catalog = catalogTotals();
  return {
    contracts: searchableContracts(db, null),
    suppliers: new Set(db.listings.map((l) => l.supplier_id)).size + catalog.suppliers,
    programs: new Set(db.contracts.map((c) => c.vehicle).filter((v) => !!v && v !== "Reseller")).size + catalog.programs,
  };
}
