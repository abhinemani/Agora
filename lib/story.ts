// What the home page's story shows from the data, worked out on the server so the page arrives with it: one request with its
// answer, and what's under contract for a few things governments buy, program by program. Server-only.

import { fitScoreSets, requestTokens, titleNames } from "./assistant";
import { rulesFor } from "./buying-rules";
import { catalogIndex } from "./catalog";
import { packetKinds, PAPERWORK_LABEL } from "./paperwork";
import { usd } from "./shopper";
import { stateName } from "./vehicles";
import type { Buyer, Db } from "./types";
import { decide } from "./verdict";

export interface Shelf {
  /** As it reads mid-sentence, and what is searched. */
  item: string;
  contracts: number;
  /** Every program with one, most contracts first. `state` is set for a state's own contracts. */
  programs: { name: string; contracts: number; state: string | null }[];
}
export interface Worked {
  request: string;
  label: string;
  rows: [string, string][];
}
export interface Story {
  shelves: Shelf[];
  worked: Worked | null;
}

// Each is also a search the page offers. Run a new one as a buyer first: it must come back with a sensible answer.
const ITEMS = ["playground equipment", "school buses", "copiers", "body armor", "elevator maintenance"];
/** A contract counts when its title names the item and covers nearly all of the request's words. */
const NAMES_IT = 85;

const g = globalThis as unknown as { __agoraShelves?: { day: string; shelves: Shelf[] } };

/** Current contracts whose titles name each item, by program. Federal schedules are left out: most are closed to local governments. */
function shelves(): Shelf[] {
  const day = new Date().toISOString().slice(0, 10);
  if (g.__agoraShelves?.day === day) return g.__agoraShelves.shelves;
  const idx = catalogIndex();
  const out = ITEMS.map((item) => {
    const words = requestTokens(item);
    const programs = new Map<string, Shelf["programs"][number]>();
    idx.contracts.forEach((c, i) => {
      if ((c.end && c.end < day) || c.coop_id === "gsa_mas" || fitScoreSets(words, idx.cTitle[i], idx.cScope[i], idx.cWeights) < NAMES_IT || !titleNames(item, c.title)) return;
      const have = programs.get(c.coop);
      if (have) have.contracts++;
      else programs.set(c.coop, { name: c.coop, contracts: 1, state: c.state_contract ? stateName(c.state_contract.state) : null });
    });
    const list = [...programs.values()].sort((a, b) => b.contracts - a.contracts || a.name.localeCompare(b.name));
    return { item, contracts: list.reduce((n, p) => n + p.contracts, 0), programs: list };
  }).filter((s) => s.programs.length > 1);
  g.__agoraShelves = { day, shelves: out };
  return out;
}

const REQUEST = "40 folding tables for the rec center";
const QUANTITY = 40;
const LISTING = "lst_001";
const RIVERBEND: Buyer = { name: "City of Riverbend", state: "OR", entity_type: "municipality", population: null };

/** The worked example's answer, from the listing, the contract and the rules Agora holds for Riverbend. The verdict is
 * decide()'s own, so the home page can't promise an answer the product doesn't give. Null if the listing is gone. */
function worked(db: Db): Worked | null {
  const listing = db.listings.find((l) => l.id === LISTING);
  const contract = listing && db.contracts.find((c) => c.id === listing.contract_id);
  const supplier = listing && db.suppliers.find((s) => s.id === listing.supplier_id);
  if (!listing || !contract || !supplier) return null;
  const total = listing.unit_price * QUANTITY;
  const name = `Riverbend ${contract.contract_number}`;
  const verdict = decide({ rules: rulesFor({ agency_settings: [] }, RIVERBEND), buyer: RIVERBEND, item: "folding tables", total, cover: "open", contract: name, contract_name: name, supplier: supplier.name, coop: null, funding: null, state: null });
  return {
    request: REQUEST,
    label: verdict.label,
    rows: [
      ["Buy from", supplier.name],
      ["Under", `${name}, the city's own contract`],
      ["Total", `${QUANTITY} × ${usd(listing.unit_price)} = ${usd(total)}`],
      ["Approved by", verdict.approver],
      ["Drafted", packetKinds(verdict).map((k) => PAPERWORK_LABEL[k]).join(" and ").replace(/ and (.)/g, (_, c: string) => ` and ${c.toLowerCase()}`)],
    ],
  };
}

export const homeStory = (db: Db): Story => ({ shelves: shelves(), worked: worked(db) });
