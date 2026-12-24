// Read the discounts off list that NJSTART prints on its contracts' lines ("Discount %"), for the contracts whose price
// sheets Agora has read (seed/catalog/source/doc-prices). Every one is read, not only those with list prices: a contract
// that states discounts is how the importer tells a list price the sheet reader took for a contract price. The export held in seed/catalog/source/njstart has each
// contract's first ten lines only, so this reads every page of lines, one at a time.
//
//   npm run fetch:njstart-discounts
//
// Writes seed/catalog/source/discounts/njstart.json. Lines that state no discount, or a markup (a negative percent), are kept: they stop a
// computed price where two lines for a brand disagree (lib/discounts.ts).

import { readFileSync, writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { readDiscountLine, type DiscountLine } from "../lib/discounts";

const SRC = "seed/catalog/source";
const BASE = "https://www.njstart.gov/bso/external/purchaseorder/poSummary.sda";
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
const text = (html: string) => html.replace(/<br\s*\/?>/gi, "\n").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#39;|&rsquo;/g, "'").replace(/&quot;/g, '"');

interface Row { item: string; description: string; percent: number }
/** The lines on one page: each has its item number, its description, then a row of figures whose fifth is the discount. */
export function linesOf(html: string): Row[] {
  const parts = html.split(/Item #\s*(\d+):/);
  const out: Row[] = [];
  for (let i = 1; i + 1 < parts.length; i += 2) {
    const body = parts[i + 1];
    const description = text(body.match(/<td[^>]*class="t-head-01"[^>]*>([\s\S]*?)<\/td>/i)?.[1] ?? "").trim();
    const figures = body.split(/Total Cost\s*<\/td>\s*<\/tr>/i)[1]?.match(/<td[\s\S]*?<\/td>/gi)?.slice(0, 7).map((c) => text(c).trim()) ?? [];
    const percent = Number((figures[4] ?? "").replace(/,/g, ""));
    if (description && figures.length === 7 && figures[4] !== "") out.push({ item: parts[i], description, percent });
  }
  return out;
}

export async function page(number: string, n: number): Promise<string> {
  for (let tries = 0; ; tries++) {
    const res = await fetch(`${BASE}?docId=${encodeURIComponent(number)}&releaseNbr=0&external=true&parentUrl=close&currentPage=${n}`, { signal: AbortSignal.timeout(60_000) }).catch(() => null);
    if (res?.ok) return res.text();
    if (tries === 2) throw new Error(`${number} page ${n}: ${res?.status ?? "no answer"}`);
    await wait(5000);
  }
}

async function main() {
  const doc = JSON.parse(gunzipSync(readFileSync(`${SRC}/doc-prices/rows.json.gz`)).toString("utf8")) as { rows: { contract_id: string; basis: string }[] };
  const numbers = [...new Set(doc.rows.filter((r) => r.contract_id.startsWith("con_nj_")).map((r) => r.contract_id.slice(7)))].sort();
  const lines: DiscountLine[] = [];
  const contracts: Record<string, { lines: number; read: number }> = {};
  for (const number of numbers) {
    const url = `${BASE}?docId=${number}&releaseNbr=0&external=true&parentUrl=close`;
    const first = await page(number, 1);
    const total = Number(first.match(/\d+-\d+ of (\d+)/)?.[1] ?? 0);
    const rows = linesOf(first);
    for (let n = 2; rows.length < total && n <= Math.ceil(total / 10); n++) {
      await wait(400);
      rows.push(...linesOf(await page(number, n)));
    }
    contracts[number] = { lines: total || rows.length, read: rows.length };
    for (const r of rows) {
      const l = readDiscountLine(`con_nj_${number}`, r.item, r.description, r.percent, url);
      if (l) lines.push(l);
    }
    console.log(number, `${rows.length} of ${total || rows.length} lines read`);
    await wait(400);
  }
  writeFileSync(`${SRC}/discounts/njstart.json`, JSON.stringify({ retrieved: new Date().toISOString().slice(0, 10), contracts, lines }, null, 1) + "\n");
  console.log(`${lines.length} lines name a brand and a discount, on ${new Set(lines.map((l) => l.contract)).size} contracts`);
}
if (process.argv[1]?.endsWith("fetch-njstart-discounts.ts")) void main();
