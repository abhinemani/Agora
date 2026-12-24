// What the home page's story shows from the data, worked out on the server so the page arrives with it: three requests with
// what Agora does for each, and what's under contract for a few things governments buy, program by program. Server-only.

import { fitScoreSets, requestTokens, titleNames } from "./assistant";
import { rulesFor } from "./buying-rules";
import { catalogIndex } from "./catalog";
import { EXAMPLES } from "./front-door";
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
export interface Ending {
  tab: string;
  request: string;
  done: string[];
  /** The one step a person takes. */
  left: string;
  note: string;
  /** Whether to point to the brief, which makes an email and a Word document from notes or files. */
  brief?: boolean;
}
export interface Story {
  shelves: Shelf[];
  endings: Ending[];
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

const QUANTITY = 40;
const LISTING = "lst_001";
const RIVERBEND: Buyer = { name: "City of Riverbend", state: "OR", entity_type: "municipality", population: null };
const NOTE = "An example from Riverbend, a fictional city.";
/** The packet's documents for an answer, as they read in a sentence: "requisition and justification memo". */
const papers = (v: Parameters<typeof packetKinds>[0]) => packetKinds(v).map((k) => PAPERWORK_LABEL[k].toLowerCase()).join(" and ");

/** The order, from the listing, the contract and the rules Agora holds for Riverbend. The verdict is decide()'s own, so the
 * home page can't promise an answer the product doesn't give. Null if the listing is gone or staff can't buy it. */
function order(db: Db): Ending | null {
  const listing = db.listings.find((l) => l.id === LISTING);
  const contract = listing && db.contracts.find((c) => c.id === listing.contract_id);
  const supplier = listing && db.suppliers.find((s) => s.id === listing.supplier_id);
  if (!listing || !contract || !supplier) return null;
  const total = listing.unit_price * QUANTITY;
  const name = `Riverbend ${contract.contract_number}`;
  const verdict = decide({ rules: rulesFor({ agency_settings: [] }, RIVERBEND), buyer: RIVERBEND, item: "folding tables", total, cover: "open", contract: name, contract_name: name, supplier: supplier.name, coop: null, funding: null, state: null });
  if (verdict.kind !== "staff") return null;
  return {
    tab: "Order it",
    request: EXAMPLES[0],
    done: [`Found the contract: ${supplier.name}, ${contract.contract_number}`, `Priced it: ${usd(total)}`, `Wrote the ${papers(verdict)}`],
    left: "Place the order",
    note: `${NOTE} The ${verdict.approver.toLowerCase()} approves it. Some contracts are ordered on the supplier's or co-op's own site, and Agora links there.`,
  };
}

/** The other two are the homepage examples that end in quotes and at purchasing; the eval case "front-door.guard.examples"
 * holds each to that answer. */
const QUOTES: Ending = {
  tab: "Get quotes",
  request: EXAMPLES[2],
  done: ["Checked the rule: three quotes needed", "Suggested suppliers to ask", "Wrote the quote request, with a link for each to answer"],
  left: "Pick the winner",
  note: `${NOTE} The buyer sends the links, and Agora compares the answers.`,
};
const DIRECTOR: Ending = {
  tab: "Ask the director",
  request: EXAMPLES[5],
  done: ["Checked the contracts: none covers it", `Wrote the ${papers({ kind: "purchasing", cover: "none", total: null, join: null })}`, "Put it all in one packet, with sources"],
  left: "Send it to purchasing",
  note: `${NOTE} Purchasing can approve it, or send it back with a reason.`,
  brief: true,
};

export const homeStory = (db: Db): Story => ({ shelves: shelves(), endings: [order(db), QUOTES, DIRECTOR].filter((e): e is Ending => e !== null) });
