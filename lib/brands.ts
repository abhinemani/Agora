// Which brands a contract was awarded, and at what discount off each brand's price list. From BuyBoard's award reports
// (scripts/import-brand-awards.ts). These are terms of the contract, never prices: the reports carry no list prices, so
// nothing is computed from them, and the pages always say "off list". Server-only.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { stem } from "./assistant";

export interface BrandAward {
  /** The price list or catalog, as the report names it. */
  catalog: string;
  percent: number;
  /** The kind of thing the discount is for, e.g. "Office Furniture". */
  for: string;
  page: number;
}
export interface BrandAwards {
  read: string;
  reports: { number: string; url: string; from: string; to: string; /** What a section's title says it covers, by section. */ covers: Record<string, string> }[];
  contracts: Record<string, { report: number; /** The vendor as the report prints it. */ vendor: string; awards: BrandAward[] }>;
}

const g = globalThis as unknown as { __agoraBrands?: { data: BrandAwards; index: Map<string, { contract: string; words: string[]; award: BrandAward }[]> } };

/** Words in a price list's name that don't name a brand, or that a request uses for something else ("label", "grass"):
 * a brand made only of these isn't searched for, though the contract's page still lists it. */
const NOT_BRAND = new Set(
  "price list lists pricelist pricing catalog catalogs catalogue master product products full line all other various and the of for inc llc co corp company ltd lp by hw sw coe discount list standard general custom new best one max net pro plus supply supplies solution solutions service services group system systems technology technologies equipment furniture furnishing furnishings office school classroom education educational library science lab laboratory cafeteria dining dormitory auditorium seating chair chairs table tables desk desks storage locker lockers file filing cabinet cabinets shelving modular healthcare medical church custodial janitorial jan san cleaning chemical chemicals paper floor mat mats bag bags liner liners trash waste recycling dispenser soap towel tissue food safety repair part parts park parks playground play recreation outdoor indoor sport sports athletic shade shelter shelters canopy bench benches bleacher bleachers surfacing turf rubber water aquatic pool splash fitness site amenities amenity picnic grill bike bikes computer computers laptop laptops desktop desktops tablet tablets notebook hardware software network networks networking server servers printer printers scanner projector display displays monitor monitors screen screens camera cameras cable cabling wire wireless phone audio video visual sign signs signage digital security power battery batteries accessory accessories supplies interior interiors design commercial industrial international american america texas usa national home green blue red black white kids children absolute academia action adventure aluminum anchor armor articulated artistic autopilot bark benchmark biometric box boss brother business cable capital capitol carpets casework checkpoint chief chromebook citizen classic community complete comprehensive concepts connection controlled cooler creative crown dakota data depot designs distributing distributors diversified doc dog dynamics empire engineering enhancement entrust environments ergonomic everywhere fit frog future gar gateway global grass ground hbf hush icon identification imaging impact included infinity inland innovations instruments intelligent jar kitting label lable labs ledge let liberty link listen lockstep log magic magnetic manhattan mart matting mats media meteor metropolitan milestone miracle mobile modern nook origin parcel performance perpetual photo planar platinum presentation prime promise public quantum response rolls scenic shaw skyline smith soft source southern spec special specialty specials star steel store structures studio stylus sun superior synthetic team tech techs three tot transact transaction trident triple true ultra uniform unc universal vault vortex western world".split(" "),
);
/** The distinctive words of a price list's name: "DELL price list (3% - 21%)" is "dell". */
export const brandOf = (catalog: string): string[] => (catalog.replace(/\(.*?\)/g, " ").toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => w.length > 1 && !NOT_BRAND.has(w) && !/^\d+$/.test(w));

function load() {
  if (g.__agoraBrands) return g.__agoraBrands;
  const data = JSON.parse(readFileSync(join(process.cwd(), "seed/catalog/brand-awards.json"), "utf8")) as BrandAwards;
  const index = new Map<string, { contract: string; words: string[]; award: BrandAward }[]>();
  for (const [contract, c] of Object.entries(data.contracts))
    for (const award of c.awards) {
      // "Westgate Apple Laptops price list" from Westgate is Apple's; a vendor's own list keeps its name.
      const vendor = new Set(brandOf(c.vendor.replace(/[()]/g, " ")));
      const all = brandOf(award.catalog);
      const others = all.filter((w) => !vendor.has(w));
      const words = others.length ? others : all;
      if (words.length) (index.get(words[0]) ?? index.set(words[0], []).get(words[0])!).push({ contract, words, award });
    }
  return (g.__agoraBrands = { data, index });
}

/** The brands awarded on one contract, and the report that says so. */
export function brandsOn(contractId: string): { awards: BrandAward[]; report: BrandAwards["reports"][number]; read: string } | null {
  const { data } = load();
  const c = data.contracts[contractId];
  return c ? { awards: c.awards, report: data.reports[c.report], read: data.read } : null;
}

export interface BrandHit extends BrandAward {
  /** The report's contract number and the period its discounts were awarded for. */
  number: string;
  from: string;
  to: string;
}
/** Contracts awarded a brand the request names in full ("Dell laptops" and Dell's price list), the best discount on each.
 * `rest` is the request without the brand, for the caller to check that the contract is about the same thing. */
export function brandHits(request: string): { hits: Map<string, BrandHit>; rest: string } {
  const { data, index } = load();
  const asked = request.toLowerCase().match(/[a-z0-9]+/g) ?? [];
  const have = new Set(asked);
  const named = new Set<string>();
  const hits = new Map<string, BrandHit>();
  // The part of the request the discount is for breaks ties: a laptop's discount is on computers, not on repair parts.
  const wanted = new Set(asked.map(stem));
  const suits = (a: BrandAward, contract: string) => new Set((`${a.for} ${data.reports[data.contracts[contract].report].covers[a.for] ?? ""}`.toLowerCase().match(/[a-z0-9]+/g) ?? []).map(stem).filter((w) => wanted.has(w))).size;
  /** "Westgate Dell Laptops price list" answers "Dell laptops" ahead of its Desktops list. */
  const names = (a: BrandAward) => (a.catalog.toLowerCase().match(/[a-z0-9]+/g) ?? []).filter((w) => wanted.has(stem(w))).length;
  const fit = new Map<string, number>();
  for (const w of have)
    for (const x of index.get(w) ?? []) {
      if (!x.words.every((y) => have.has(y))) continue;
      for (const y of x.words) named.add(y);
      const best = hits.get(x.contract);
      const s = suits(x.award, x.contract);
      if (!best || s > fit.get(x.contract)! || (s === fit.get(x.contract) && (names(x.award) > names(best) || (names(x.award) === names(best) && x.award.percent > best.percent)))) {
        fit.set(x.contract, s);
        const { number, from, to } = data.reports[data.contracts[x.contract].report];
        hits.set(x.contract, { ...x.award, number, from, to });
      }
    }
  // Where a section is for what was asked, a discount awarded only for something else (Dell's printers) doesn't answer it.
  if ([...fit.values()].some(Boolean)) for (const [id, s] of fit) if (!s && !/^All Other/.test(hits.get(id)!.for)) hits.delete(id);
  return { hits, rest: asked.filter((w) => !named.has(w)).join(" ") };
}
