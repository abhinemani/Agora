"use client";

import { useEffect, useState } from "react";
import { useStore } from "./store";

type Catalog = { contracts: number; suppliers: number; products: number; programs: number; categories: { name: string; products: number }[] };
let asked: Promise<Catalog> | null = null;

/** What Agora holds today: its own listings and contracts plus the co-op and state catalog, which stays on the server
 * (/api/catalog/summary). The home page and the footer both read it here, so they can't show different counts.
 * Null until both parts are in. */
export function useTotals(): Catalog | null {
  const { db } = useStore();
  const [catalog, setCatalog] = useState<Catalog | null>(null);
  useEffect(() => {
    let live = true;
    asked ??= fetch("/api/catalog/summary").then((r) => {
      if (!r.ok) throw new Error(`catalog summary: ${r.status}`);
      return r.json();
    });
    asked.then((c) => live && setCatalog(c)).catch(() => (asked = null));
    return () => {
      live = false;
    };
  }, []);
  if (!db || !catalog) return null;
  return {
    contracts: db.contracts.length + catalog.contracts,
    suppliers: new Set(db.listings.map((l) => l.supplier_id)).size + catalog.suppliers,
    products: new Set(db.listings.map((l) => l.family ?? l.id)).size + catalog.products,
    programs: new Set(db.contracts.map((c) => c.vehicle).filter((v) => !!v && v !== "Reseller")).size + catalog.programs,
    categories: catalog.categories,
  };
}
