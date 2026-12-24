// BuyBoard's catalog award reports: which vendor was awarded which brand's price list, at what discount. They hold no item
// prices and no list prices, so nothing here is a price or becomes one (lib/discounts.ts). Only rows marked "Yes" are kept,
// and only for a vendor the catalog lists on that contract number. Hourly rates are left out.
//
//   npm run import:brand-awards     needs pdftotext (poppler-utils); downloads the reports into a gitignored cache
//
// Writes seed/catalog/brand-awards.json, read by lib/brands.ts. Run it after the catalog importer, whose contracts it names.

import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { BrandAwards } from "../lib/brands";
import { catalogIndex, supplierKey } from "../lib/catalog";

const CACHE = join(process.cwd(), "seed/catalog/source/price-files/cache");
const HOST = "https://assets-us-01.kc-usercontent.com/37044744-256f-009a-8039-e00bdaabaf39";
const REPORTS = [
  { number: "760-25", url: `${HOST}/46bfb6a1-97b9-4ee7-bf3e-c86f57dbaf8a/760-25.pdf` },
  { number: "767-25", url: `${HOST}/33bd2f18-21c3-4c65-93a4-2c3850eb374b/767-25.pdf` },
  { number: "747-24", url: `${HOST}/05613264-1eea-4b58-aaf2-e88c01a3e8b5/747-24-Award-Tabulation-Report.pdf` },
  { number: "781-25", url: `${HOST}/6b0462a9-cc45-4c59-a78d-81057662e4ff/781-25.pdf` },
];

interface Piece {
  x: number;
  y: number;
  text: string;
}
const unescape = (s: string) => s.replace(/&quot;/g, '"').replace(/&apos;|&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

/** Each page as pieces of text: words on one line, split where a column gap falls. */
function pages(file: string): Piece[][] {
  const xml = execFileSync("pdftotext", ["-bbox", file, "-"], { maxBuffer: 1 << 28 }).toString("utf8");
  return xml.split("<page ").slice(1).map((page) => {
    const words = [...page.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">(.*?)<\/word>/g)].map((m) => ({ x: +m[1], end: +m[3], y: (+m[2] + +m[4]) / 2, text: unescape(m[5]) }));
    words.sort((a, b) => a.y - b.y || a.x - b.x);
    const lines: (typeof words)[] = [];
    for (const w of words) {
      const l = lines.find((l) => Math.abs(l[0].y - w.y) < 2.5);
      if (l) l.push(w);
      else lines.push([w]);
    }
    return lines.flatMap((l) => {
      const out: (Piece & { end: number })[] = [];
      for (const w of l.sort((a, b) => a.x - b.x)) {
        const last = out[out.length - 1];
        if (last && w.x - last.end < 7) {
          last.text += ` ${w.text}`;
          last.end = w.end;
        } else out.push({ ...w });
      }
      return out;
    });
  });
}

interface Row {
  page: number;
  section: string;
  vendor: string;
  catalog: string;
  percent: number;
}

/** The awarded discount rows of one report. A row's vendor and catalog can wrap, centered on the line that carries its
 * percentage, so each piece of text goes to the nearest such line. */
function read(file: string): { period: [string, string]; rows: Row[]; seen: number } {
  const rows: Row[] = [];
  let seen = 0;
  let period: [string, string] | null = null;
  let section = "";
  pages(file).forEach((pieces, i) => {
    const when = pieces.map((p) => p.text.match(/For the Period (\d\d)\/(\d\d)\/(\d{4}) to (\d\d)\/(\d\d)\/(\d{4})/)).find(Boolean);
    if (when) period = [`${when[3]}-${when[1]}-${when[2]}`, `${when[6]}-${when[4]}-${when[5]}`];
    // A page can hold several tables: each starts at its own "Vendor Name" heading, under its section's title.
    const heads = pieces.filter((p) => p.text === "Vendor Name").sort((a, b) => a.y - b.y);
    const titles = pieces.filter((p) => /^\d+\.( |$)/.test(p.text)).sort((a, b) => a.y - b.y);
    heads.forEach((head, h) => {
      const above = h ? heads[h - 1].y : 0;
      const title = titles.filter((t) => t.y > above && t.y < head.y).pop();
      if (title) section = pieces.filter((p) => p.y >= title.y - 1 && p.y < head.y - 8 && p.text !== "Percent").map((p) => p.text).join(" ");
      const next = heads[h + 1];
      const nextTitle = next && titles.filter((t) => t.y > head.y && t.y < next.y).pop();
      const end = nextTitle ? nextTitle.y - 1 : next ? next.y - 8 : Infinity;
      const body = pieces.filter((p) => p.y >= head.y + 7 && p.y < end);
      const marks = body
        .filter((p) => /^(Yes|No)$/.test(p.text))
        .map((a) => ({ y: a.y, yes: a.text === "Yes", percent: body.find((p) => Math.abs(p.y - a.y) < 2.5 && /^-?\d+(\.\d+)?%$/.test(p.text)), vendor: [] as Piece[], catalog: [] as Piece[] }));
      if (!marks.length || !/discount/i.test(section) || /services? rate/i.test(section)) return;
      for (const p of body) {
        if (/^(Yes|No|-?\d+(\.\d+)?%|\$[\d,.]+)$/.test(p.text)) continue;
        const near = marks.reduce((a, b) => (Math.abs(b.y - p.y) < Math.abs(a.y - p.y) ? b : a));
        if (Math.abs(near.y - p.y) > 26) continue;
        (p.x < head.x + 6 ? near.vendor : near.catalog).push(p);
      }
      const join_ = (ps: Piece[]) => ps.sort((a, b) => a.y - b.y || a.x - b.x).map((p) => p.text).join(" ").replace(/\s+/g, " ").trim();
      for (const m of marks) {
        if (!m.percent) continue;
        seen++;
        if (m.yes) rows.push({ page: i + 1, section, vendor: join_(m.vendor), catalog: join_(m.catalog), percent: parseFloat(m.percent.text) });
      }
    });
  });
  if (!period) throw new Error(`${file} doesn't say what period it covers`);
  return { period, rows, seen };
}

/** "1. Discount (%) off catalog/price list for Office Furniture." is about "Office Furniture". */
const about = (s: string) => s.replace(/^\d+\.\s*/, "").replace(/^(Discount (Percentage )?\(%\) off (the )?(catalog ?\/ ?price ?list for)?\s*)+/i, "").replace(/\s*\(.*$/, "").replace(/[.\s]+$/, "").trim();

/** Where a printed name turns to another of the same company's names. */
const ALSO = /\(|\)|\bdba\b|\bfka\b|\bformerly\b/i;
const COMMON = new Set("and the of for inc llc co corp company ltd lp dba fka products product supply supplies solutions services service group systems technologies technology equipment furniture office school texas usa america international enterprises sales design industries commercial recreation park play sports".split(" "));
const own = (s: string) => new Set((s.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 2 && !COMMON.has(w)));

function main() {
  mkdirSync(CACHE, { recursive: true });
  const idx = catalogIndex();
  const out: BrandAwards = { read: "2026-12-24", reports: [], contracts: {} };
  for (const r of REPORTS) {
    const file = join(CACHE, `buyboard-${r.number}-awards.pdf`);
    if (!existsSync(file)) execFileSync("curl", ["-sSf", "-m", "120", "-o", file, r.url]);
    const { period, rows, seen } = read(file);
    const held = idx.contracts.filter((c) => c.coop_id === "coop_buyboard" && c.number === r.number).map((c) => ({ id: c.id, names: [idx.supplierById.get(c.supplier)!.name, ...idx.supplierById.get(c.supplier)!.aliases] }));
    const found = new Map<string, string | null>();
    /** The contract for a vendor as the report prints it: "Kompan, Inc.", or a name with its legal name or dba beside it. */
    const contractFor = (vendor: string): string | null => {
      if (found.has(vendor)) return found.get(vendor)!;
      const parts = [vendor, ...vendor.split(ALSO)].map(supplierKey).filter((k) => k.length >= 3);
      let hits = held.filter((h) => h.names.some((n) => parts.includes(supplierKey(n)) || n.split(ALSO).map(supplierKey).some((k) => k.length >= 5 && parts.includes(k))));
      if (!hits.length) {
        const v = own(vendor);
        hits = held.filter((h) => h.names.some((n) => {
          const w = own(n);
          return w.size > 0 && [...w].every((x) => v.has(x)) && (w.size > 1 || [...w][0].length > 4);
        }));
      }
      const id = hits.length === 1 ? hits[0].id : null;
      found.set(vendor, id);
      return id;
    };
    const report = out.reports.push({ number: r.number, url: r.url, from: period[0], to: period[1], covers: {} }) - 1;
    let kept = 0;
    for (const row of rows) {
      const id = contractFor(row.vendor);
      if (!id || !row.catalog) continue;
      const list = (out.contracts[id] ??= { report, vendor: row.vendor, awards: [] });
      const a = { catalog: row.catalog, percent: row.percent, for: about(row.section), page: row.page };
      const covers = row.section.match(/\((?!%\))([^()]*)/)?.[1]?.replace(/[).\s]+$/, "");
      if (covers) out.reports[report].covers[a.for] = covers;
      if (list.awards.some((x) => x.catalog === a.catalog && x.for === a.for && x.percent === a.percent)) continue;
      list.awards.push(a);
      kept++;
    }
    const missing = [...found].filter(([, id]) => !id).map(([v]) => v);
    console.log(`${r.number}: ${seen} rows, ${rows.length} awarded, ${kept} kept on ${Object.values(out.contracts).filter((c) => c.report === report).length} of ${held.length} contracts; ${missing.length} vendor names not matched`);
    if (process.argv.includes("--audit")) {
      console.log("  not matched:", missing.join(" | "));
      console.log("  on file without a row:", held.filter((h) => !out.contracts[h.id]).map((h) => h.names[0]).join(" | "));
      for (const [v, id] of [...found].filter(([, id]) => id)) if (supplierKey(v) !== supplierKey(held.find((h) => h.id === id)!.names[0])) console.log(`  ${v}  ->  ${held.find((h) => h.id === id)!.names[0]}`);
    }
  }
  writeFileSync(join(process.cwd(), "seed/catalog/brand-awards.json"), `${JSON.stringify(out)}\n`);
}
main();
