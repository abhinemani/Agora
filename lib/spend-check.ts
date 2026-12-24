// "Check your spend": a year of purchase orders or P-card lines against the contracts the agency can use today. Each line
// lands in one group, by rule: it names a contract; its supplier holds one the agency can use; another supplier does;
// a co-op the agency isn't on does; or nothing on file covers it. A lower price is claimed only where a part number
// matches a contract price the agency can buy at. The file is read in memory and nothing from it is kept or logged, and
// columns Agora doesn't use (cardholders, card numbers) are never read. Server-only.

import { supplierKey } from "./catalog";
import { matchingContracts, usableContracts, type ContractRow } from "./contracts";
import { contractPrices } from "./quote-check";
import { toAmount } from "./register";
import type { Buyer, Db } from "./types";

type Field = "vendor" | "description" | "amount" | "quantity" | "unit_price" | "part" | "contract";
const HEADERS: Record<Field, RegExp> = {
  vendor: /^(vendor|supplier|merchant|payee|contractor)( name)?$/i,
  description: /^((line |item |commodity |po )?description|item|memo|purpose|commodity|product|goods?\/services?)$/i,
  amount: /^((line |net |transaction |extended |po |invoice )?(amount|total|price extended)|extended|spend|total (amount|cost|price))$/i,
  quantity: /^(qty|quantity)( ordered)?$/i,
  unit_price: /^(unit (price|cost)|price each|cost each|price per unit)$/i,
  part: /^((part|item|catalog|model) ?(#|no\.?|number)|sku|part)$/i,
  contract: /^contract ?(#|no\.?|number|id)?$/i,
};

export class SpendError extends Error {}
export type SpendGroup = "named" | "supplier" | "covered" | "join" | "none";

export interface SpendRow {
  vendor: string;
  description: string;
  amount: number;
  quantity: number | null;
  unit_price: number | null;
  part: string;
  contract: string;
}
export interface SpendContract {
  id: string;
  label: string;
  supplier: string;
  title: string;
}
export interface SpendItem {
  vendor: string;
  description: string;
  amount: number;
  /** Lines in the file it adds up. */
  lines: number;
  group: SpendGroup;
  contract: SpendContract | null;
  /** The contract number the file gave. */
  named: string | null;
}
export interface SpendPrice {
  vendor: string;
  description: string;
  part: string;
  quantity: number;
  paid: number;
  price: number;
  difference: number;
  contract: string;
  vintage: string;
}
export interface SpendReport {
  agency: string;
  lines: number;
  total: number;
  groups: { id: SpendGroup; amount: number; lines: number }[];
  /** The largest purchases in each group. */
  items: SpendItem[];
  /** Co-ops the agency isn't on, by how much of the spending their contracts would cover. */
  joins: { program: string; amount: number; purchases: number }[];
  prices: SpendPrice[];
  /** Rows left out, by reason. */
  skipped: { reason: string; rows: number }[];
}

const cell = (v: unknown) => (v == null ? "" : String(v).replace(/\s+/g, " ").trim());
export const MAX_LINES = 10_000;
/** Different purchases matched by what they are, the largest first; the rest are matched by supplier only. */
const MATCHED = 400;
const SHOWN = 25;

export function readSpend(table: unknown[][]): { rows: SpendRow[]; skipped: SpendReport["skipped"] } {
  let at = -1;
  let cols: Partial<Record<Field, number>> = {};
  for (let r = 0; r < Math.min(table.length, 15) && at < 0; r++) {
    const found: Partial<Record<Field, number>> = {};
    (table[r] ?? []).forEach((h, i) => {
      for (const f of Object.keys(HEADERS) as Field[]) if (found[f] === undefined && HEADERS[f].test(cell(h))) found[f] = i;
    });
    if (found.vendor !== undefined && (found.amount !== undefined || (found.quantity !== undefined && found.unit_price !== undefined))) [at, cols] = [r, found];
  }
  if (at < 0) throw new SpendError("Couldn't find the header row. The file needs a vendor column and an amount column (or a quantity and a unit price), one purchase per row.");
  const body = table.slice(at + 1).filter((r) => (r ?? []).some((v) => cell(v)));
  if (body.length > MAX_LINES) throw new SpendError(`That file has ${body.length.toLocaleString("en-US")} rows. Agora checks up to ${MAX_LINES.toLocaleString("en-US")} at a time, so split it by quarter or department.`);
  const get = (r: unknown[], f: Field) => (cols[f] === undefined ? "" : cell(r[cols[f]!]));
  const skipped = new Map<string, number>();
  const skip = (reason: string) => void skipped.set(reason, (skipped.get(reason) ?? 0) + 1);
  const rows: SpendRow[] = [];
  for (const r of body) {
    const vendor = get(r, "vendor");
    const quantity = toAmount(get(r, "quantity")) || null;
    const unit_price = toAmount(get(r, "unit_price")) || null;
    const raw = get(r, "amount");
    const amount = raw ? toAmount(raw) : quantity && unit_price ? Math.round(quantity * unit_price * 100) / 100 : null;
    if (/^\(.*\)$|^-|^\$-|-$/.test(raw)) skip("a credit or refund");
    else if (!vendor) skip(/total/i.test(r.map(cell).join(" ")) ? "a total line" : "no vendor");
    else if (/^(grand |sub-?)?total\b/i.test(vendor)) skip("a total line");
    else if (amount == null) skip("no readable amount");
    else if (amount > 0) rows.push({ vendor, description: get(r, "description"), amount, quantity, unit_price, part: get(r, "part"), contract: get(r, "contract") });
    else skip("a zero amount");
  }
  if (!rows.length) throw new SpendError("No row has both a vendor and an amount Agora can read.");
  return { rows, skipped: [...skipped].map(([reason, n]) => ({ reason, rows: n })) };
}

const ref = (c: ContractRow): SpendContract => ({ id: c.id, label: `${c.program} ${c.number}`, supplier: c.supplier, title: c.title.length > 120 ? `${c.title.slice(0, 117).trim()}…` : c.title });
const round2 = (n: number) => Math.round(n * 100) / 100;

export function checkSpend(db: Db, buyer: Buyer, table: unknown[][]): SpendReport {
  const { rows, skipped } = readSpend(table);
  const open = usableContracts(db, buyer);
  const bySupplier = new Map<string, ContractRow[]>();
  for (const c of open) {
    const k = supplierKey(c.supplier);
    if (k.length > 2) (bySupplier.get(k) ?? bySupplier.set(k, []).get(k)!).push(c);
  }

  // The same thing from the same vendor is one purchase, however many lines it took.
  const items = new Map<string, SpendItem>();
  for (const r of rows) {
    const named = /[a-z0-9]/i.test(r.contract) && !/^(n\/?a|none|no)$/i.test(r.contract) ? r.contract : null;
    const k = [supplierKey(r.vendor) || r.vendor.toLowerCase(), r.description.toLowerCase(), named ?? ""].join("|");
    const it = items.get(k) ?? items.set(k, { vendor: r.vendor, description: r.description, amount: 0, lines: 0, group: "none", contract: null, named }).get(k)!;
    it.amount = round2(it.amount + r.amount);
    it.lines++;
  }
  const all = [...items.values()].sort((a, b) => b.amount - a.amount);
  const joins = new Map<string, { amount: number; purchases: number }>();
  const matches = new Map<string, ContractRow[]>();
  const about = (d: string) => {
    const k = d.toLowerCase();
    if (!matches.has(k)) matches.set(k, matches.size < MATCHED && /[a-z]{3}/i.test(d) ? matchingContracts(db, buyer, d) : []);
    return matches.get(k)!;
  };
  for (const it of all) {
    if (it.named) {
      it.group = "named";
      continue;
    }
    const found = about(it.description);
    const key = supplierKey(it.vendor);
    const own = found.find((c) => c.access === "open" && supplierKey(c.supplier) === key) ?? bySupplier.get(key)?.[0];
    const other = found.find((c) => c.access === "open");
    const join = found.filter((c) => c.access === "join");
    if (own) [it.group, it.contract] = ["supplier", ref(own)];
    else if (other) [it.group, it.contract] = ["covered", ref(other)];
    else if (join.length) {
      [it.group, it.contract] = ["join", ref(join[0])];
      for (const program of new Set(join.map((c) => c.program))) {
        const j = joins.get(program) ?? joins.set(program, { amount: 0, purchases: 0 }).get(program)!;
        j.amount = round2(j.amount + it.amount);
        j.purchases++;
      }
    }
  }

  const usable = new Set(open.map((c) => c.number.toLowerCase()));
  const prices = rows
    .flatMap((r) => {
      if (!r.part || !r.unit_price || !r.quantity) return [];
      const p = contractPrices(db, r.part).filter((x) => usable.has(x.number.toLowerCase())).sort((a, b) => a.price - b.price)[0];
      // More than three times apart is a different pack size, not a better price.
      if (!p || r.unit_price - p.price < 0.01 || r.unit_price > p.price * 3) return [];
      return [{ vendor: r.vendor, description: r.description || p.product, part: r.part, quantity: r.quantity, paid: r.unit_price, price: p.price, difference: round2((r.unit_price - p.price) * r.quantity), contract: `${p.supplier}, ${p.coop} ${p.number}`, vintage: p.vintage }];
    })
    .sort((a, b) => b.difference - a.difference);

  const order: SpendGroup[] = ["covered", "supplier", "join", "none", "named"];
  return {
    agency: buyer.name,
    lines: rows.length,
    total: round2(rows.reduce((n, r) => n + r.amount, 0)),
    groups: order.map((id) => ({ id, amount: round2(all.filter((x) => x.group === id).reduce((n, x) => n + x.amount, 0)), lines: all.filter((x) => x.group === id).reduce((n, x) => n + x.lines, 0) })),
    items: order.flatMap((id) => all.filter((x) => x.group === id).slice(0, SHOWN)),
    joins: [...joins].map(([program, j]) => ({ program, ...j })).sort((a, b) => b.amount - a.amount).slice(0, 5),
    prices: prices.slice(0, 50),
    skipped,
  };
}
