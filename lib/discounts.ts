// The discount a contract gives off a brand's price list, matched to the price list it applies to. Pure rules, used by
// the catalog importer: a contract price is computed (list price less the discount) only when both come from the same
// contract and exactly one stated discount fits the sheet the list price was read from.

export interface DiscountLine {
  contract: string;
  /** The contract's own item number for the line. */
  item: string;
  /** "Price Line 7" in the award: a brand can carry a different discount on each. */
  price_line: number | null;
  brand: string;
  /** Percent off list. Zero or negative (a markup) is kept so that it can block a computed price. */
  percent: number;
  /** The line as the contract prints it. */
  text: string;
  source_url: string;
}

/** Words in a brand's name that don't tell it from another. */
const GENERIC = new Set(["inc", "llc", "co", "corp", "company", "the", "and", "of", "usa", "sports", "recreation", "products", "group", "systems", "brand", "all", "types", "calibers"]);
const words = (s: string) => s.toLowerCase().replace(/&amp;/g, "&").match(/[a-z0-9]+/g) ?? [];
const brandWords = (brand: string) => {
  const w = words(brand.replace(/\(.*?\)/g, " "));
  const own = w.filter((x) => x.length > 1 && !GENERIC.has(x));
  return own.length ? own : w;
};

/** What one contract line says: its price line, brand and discount. Null when it names no brand or isn't a discount off a list. */
export function readDiscountLine(contract: string, item: string, description: string, percent: number, source_url: string): DiscountLine | null {
  const text = description.replace(/[ \t\u00a0]+/g, " ").trim();
  if (!Number.isFinite(percent) || /mark ?-?up/i.test(text)) return null;
  const brand = text.match(/\bBrand(?: Name)?s?\s*:?\s+([^\n]+?)\s*(?=\n|$|Region Served|Price List Date|Delivery|Primary Vendor|Secondary Vendor|Volume Discount|Please refer)/i)?.[1]?.trim();
  if (!brand || brand.length > 80) return null;
  const line = text.match(/\bPrice Line\s*(?:\/ ?Category)?\s*#?\s*(\d+)/i)?.[1];
  return { contract, item, price_line: line ? Number(line) : null, brand, percent, text: text.replace(/\s+/g, " "), source_url };
}

/** The price lines a sheet's name says it is for: "Price Lines 7 10 32 - Thomas Steele", "Price Line 9 and 23 - Beretta". */
export function sheetPriceLines(label: string): number[] {
  const m = label.match(/\bPrice Lines?\s+((?:\d+\b[\s,&]*(?:and\s+)?)+)/i);
  return m ? (m[1].match(/\d+/g) ?? []).map(Number) : [];
}

/** The one discount that applies to a price sheet, or null. The sheet's name has to carry the line's brand and, where
 * the name gives price lines, one of them; and every line that fits has to state the same discount. */
export function discountFor(label: string, lines: DiscountLine[]): DiscountLine | null {
  const have = new Set(words(label));
  const at = sheetPriceLines(label);
  const fits = lines.filter((l) => brandWords(l.brand).every((w) => have.has(w)) && (!at.length || (l.price_line != null && at.includes(l.price_line))));
  // Each price line the sheet covers needs its own stated discount.
  if (at.some((n) => !fits.some((l) => l.price_line === n))) return null;
  const percents = new Set(fits.map((l) => l.percent));
  if (percents.size !== 1) return null;
  return fits[0].percent > 0 && fits[0].percent < 90 ? fits[0] : null;
}

/** What a computed price is called wherever one shows. Its vintage opens with "Computed:", which is how pages tell. */
export const COMPUTED_NOTE = "Computed price (list less the contract discount)";
export const isComputed = (vintage: string | null | undefined) => /^Computed:/.test(vintage ?? "");
/** The source line under a computed price: both figures, and where each came from. */
export const computedVintage = (list: number, d: DiscountLine, sheet: string, read: string) =>
  `Computed: list $${list.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} less ${d.percent}% for ${d.brand} (contract line ${d.item}); list price on "${sheet}", read ${read}`;

/** List price less the discount, to the cent. */
export const lessDiscount = (list: number, percent: number) => Math.round(list * (100 - percent) + 1e-6) / 100;
