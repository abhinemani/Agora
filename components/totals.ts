"use client";

import { useEffect, useState } from "react";
import { useStore } from "./store";

type Catalog = { contracts: number; suppliers: number; products: number; programs: number; categories: { name: string; products: number }[] };
/** The counts the home page shows. The server sends its own first (lib/totals.ts). */
export type Totals = Pick<Catalog, "contracts" | "suppliers" | "programs">;
/** One request per agency: an agency's own contract register counts for that agency only. */
let asked: { agency: string; totals: Promise<Catalog> } | null = null;

/** What Agora holds today. The contract count comes whole from the server (/api/catalog/summary), the same one the
 * Contracts page shows; the others add Agora's own listings to the catalog's. The home page and the footer both read it here, so they can't show different counts.
 * Null until both parts are in. */
export function useTotals(): Catalog | null {
  const { db } = useStore();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  const loaded = Boolean(db);
  // The contract count too: importing or removing register rows changes it without changing the agency.
  const agency = `${db?.session.buyer?.name ?? ""}|${db?.contracts.length ?? 0}`;
  useEffect(() => {
    if (!loaded) return;
    let live = true;
    if (asked?.agency !== agency) {
      const totals = fetch("/api/catalog/summary").then((r) => {
        if (!r.ok) throw new Error(`catalog summary: ${r.status}`);
        return r.json() as Promise<Catalog>;
      });
      asked = { agency, totals };
    }
    const mine = asked!;
    mine.totals.then((c) => live && setCatalog(c)).catch(() => asked === mine && (asked = null));
    return () => {
      live = false;
    };
  }, [loaded, agency]);
  if (!db || !catalog) return null;
  return {
    contracts: catalog.contracts,
    suppliers: new Set(db.listings.map((l) => l.supplier_id)).size + catalog.suppliers,
    products: new Set(db.listings.map((l) => l.family ?? l.id)).size + catalog.products,
    programs: new Set(db.contracts.map((c) => c.vehicle).filter((v) => !!v && v !== "Reseller")).size + catalog.programs,
    categories: catalog.categories,
  };
}
