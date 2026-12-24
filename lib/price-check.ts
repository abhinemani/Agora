// Whether a price sheet was read with the wrong column. Shared by the catalog importer (scripts/import-catalog.ts) and
// the server's price-sheet reader (lib/price-sheets.ts), so a misread sheet is caught where it is read and again where
// it is imported. Pure: no server modules.

const words = (t: string) => t.toLowerCase().match(/[a-z][a-z0-9]{2,}/g) ?? [];

/** Two item names that share most of their words: the same item, not a neighbouring size or zone. */
export function sameItem(a: string, b: string): boolean {
  const mine = new Set(words(a));
  const theirs = new Set(words(b));
  const both = [...mine].filter((w) => theirs.has(w)).length;
  return both / (new Set([...mine, ...theirs]).size || 1) >= 0.6;
}

/** The first row a sheet prices more than ten times above or below the same item's awarded price on the same
 * contract, or null. One such row means the sheet read the wrong column (a quantity or a square footage as the price):
 * NJSTART's "T2580 Price Schedule.xlsx" was read at $31,000 a square foot to shampoo carpet, against the award's $0.25.
 * List prices are skipped: they sit above what the contract pays by design. */
/** A figure on a price sheet that isn't the item's price, whatever the reader called it: a markup over a fuel terminal's
 * daily rack price ($0.029 "for" a gallon of gasoline), a figure the sheet itself marks for a quote, or a
 * not-to-exceed rate on a line that never says so. */
export function notAPrice(r: { item: string; note?: string | null; unit?: string | null; line: string; basis: string }): boolean {
  if (/^gal/i.test(r.unit ?? "") && /\brack\b/i.test(`${r.item} ${r.note ?? ""}`)) return true;
  if (/\$\s*[\d,]+(?:\.\d+)?\s*QUOTE/.test(r.line)) return true;
  return r.basis === "ceiling" && !/not[ -]to[ -]exceed|\bNTE\b|maximum|ceiling|up to/i.test(`${r.item} ${r.note ?? ""} ${r.line}`);
}

export function offColumn(
  rows: { item: string; price: number; basis?: string | null }[],
  awarded: { name: string; price: number }[],
): { item: string; price: number; awarded: number } | null {
  for (const r of rows) {
    if (r.basis === "list_price" || !(r.price > 0)) continue;
    for (const x of awarded)
      if (x.price > 0 && (r.price / x.price > 10 || x.price / r.price > 10) && sameItem(r.item, x.name)) return { item: r.item, price: r.price, awarded: x.price };
  }
  return null;
}
