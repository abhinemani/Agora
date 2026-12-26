// The homepage's guided search ("the front door"): rules shared by the page and its tests.
// Client-safe: no server modules. The shortlist itself comes from the product dive (lib/dive.ts)
// through /api/act; this file decides what kind of request it is, how an order of a given size is
// bought, and which way out to recommend when nothing on the shortlist fits.

import { bandFor, countWord, offContractLimit, rulesOwner, type RuleSet } from "./buying-rules";
import type { DiveFilter, DiveState } from "./dive";
import type { FundingAnswer } from "./types";

/** Requests for software, services and construction are bought under contracts and priced by quote: the product
 * shortlist doesn't fit them, so they go straight to the results page and its contract sections. */
const CONTRACT_SHAPED =
  /\b(software|saas|platform|system|systems|portal|app|application|services?|consult\w*|consultants?|hours|staffing|staff augmentation|engineering|architect\w*|design services|construction|construct|renovat\w*|retrofit|install\w*|maintenance|repair|repairs|janitorial|landscaping|audit|study|assessment|training|management|hosting|subscription|licen[cs]es?|implementation|program management|project manager|dispatch|computer-aided|cad|erp|crm|gis|permitting|licensing|records management|case management|payroll|e-?procurement|cybersecurity|cloud|gps|avl|telematics|tracking|fleet management)\b/i;

/** The homepage's examples. Between them they show where a request can end: "40 folding tables" and "A box of pencils" are
 * ones staff can buy, "400 desk fans" is priced but needs quotes, and nothing on file covers "A submersible drone", so it goes
 * to purchasing with a scope started. "Permitting software" and "Elevator maintenance" are contract work whose answer turns on
 * the agency. The eval case "front-door.guard.examples" runs each one as several states: every example but the drone has to find
 * something, and the fans and the drone have to keep the ending they are here to show. */
export const EXAMPLES = ["40 folding tables for the rec center", "A box of pencils for the front desk", "400 desk fans for the cooling centers", "Permitting software", "Elevator maintenance", "A submersible drone for dam inspections"];

export type RequestKind = "product" | "contract";
export function requestKind(text: string): RequestKind {
  return CONTRACT_SHAPED.test(text) ? "contract" : "product";
}

export type Route = "pcard" | "po" | "quotes" | "bid" | "quote";
/** How an order is paid for, and the agency's rule that decides it (lib/buying-rules.ts). */
export function routeFor(total: number | null, rules: RuleSet, opts: { onContract: boolean }): { route: Route; rule: string } {
  const b = bandFor(total, rules, opts.onContract);
  const route: Record<typeof b.band, Route> = { quick_buy: "pcard", contract_po: "po", po: "po", quotes: "quotes", formal: "bid", quote_first: "quote" };
  return { route: route[b.band], rule: b.text };
}
export const ROUTE_LABEL: Record<Route, string> = { pcard: "P-card", po: "Purchase order", quotes: "Needs quotes", bid: "Purchasing", quote: "Price by quote" };

export type OffRampPath = "contract_quote" | "informal_quotes" | "solicitation";

export interface OffRamp {
  /** The estimated total for the order: quantity times the lowest and highest price a buyer would pay. Null when nothing is priced. */
  total: { min: number; max: number } | null;
  recommended: OffRampPath;
  /** One sentence on why that path, from the numbers. */
  because: string;
  /** Whether the panel should open above the shortlist: nothing fits, one thing does, or nothing is priced. */
  loud: boolean;
}

/** Products matched by their words, and every one was judged not to be what was asked for. The results page answers these
 * from contracts and solicitations, as it does when the catalog has nothing at all. After the first turn, filters are the
 * person's own answers, and removing one may bring something back. */
export const noneFit = (s: Pick<DiveState, "items" | "set_aside" | "filters">, first: boolean) => !s.items.length && Boolean(s.set_aside?.length) && (first || !s.filters.length);

const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;

/** Which way out to recommend. A quote under a contract the buyer can already use is the least work; without one,
 * a small order is quoted informally and a large one is solicited. `stated` is the purchase's own figure where the request
 * gives one: it decides, never the price of one piece on the shortlist. */
export function offRamp(state: Pick<DiveState, "matched" | "pay_range" | "by_quote" | "items">, quantity: number, rules: RuleSet, stated: number | null = null): OffRamp {
  const q = Math.max(1, quantity);
  const total = stated != null ? { min: stated, max: stated } : state.pay_range ? { min: state.pay_range.min * q, max: state.pay_range.max * q } : null;
  const usableQuote = state.by_quote.filter((c) => c.usable);
  const priced = state.items.some((i) => i.price != null);
  const loud = state.matched <= 1 || !priced;
  if (usableQuote.length)
    return {
      total,
      recommended: "contract_quote",
      because: `${usableQuote.length === 1 ? "One contract" : `${usableQuote.length} contracts`} open to this agency ${usableQuote.length === 1 ? "sells" : "sell"} a match without a price on file. A quote under a contract needs no new solicitation.`,
      loud,
    };
  const lowest = total && total.max > total.min ? "The lowest total" : "The total";
  const limit = offContractLimit(rules);
  const who = rulesOwner(rules).replace(/^A typical/, "a typical");
  // The state's own bid limit stands in where the government's rules haven't been read (lib/buying-rules.ts).
  const law = rules.basis === "typical" && rules.limits?.steps.length ? rules.limits.name : null;
  if (!total || bandFor(total.min, rules, false).band !== "formal")
    return {
      total,
      recommended: "informal_quotes",
      because: total
        ? total.min < limit
          ? `${lowest}, ${usd(total.min)}, is under ${usd(limit)}, where ${who} starts to require quotes. A few suppliers' prices are enough.`
          : `${lowest}, ${usd(total.min)}, is in the range where ${who} requires ${countWord(rules.quotes_required)} quote${rules.quotes_required === 1 ? "" : "s"}.`
        : "Nothing here has a price, so quotes from a few suppliers set one.",
      loud,
    };
  return {
    total,
    recommended: "solicitation",
    because: `${total.max > total.min ? "Even the lowest total" : "The total"}, ${usd(total.min)}, is ${rules.above?.bid ? "over" : "at or over"} ${usd(rules.bid_threshold)}, where ${law ?? who} requires a formal bid, and no contract open to this agency prices it by quote.`,
    loud,
  };
}

// ---------------------------------------------------------------- the address

/** What the address keeps, so the back button, a refresh and a shared link return to the same shortlist. */
export interface FrontDoorUrl {
  need: string;
  query?: string;
  filters?: DiveFilter[];
  quantity?: number;
  funding?: FundingAnswer;
  /** The total price the buyer found, when they typed one in. */
  price?: number;
}

const b64 = (s: string) => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
const unb64 = (s: string) => decodeURIComponent(escape(atob(s.replace(/-/g, "+").replace(/_/g, "/"))));

export function toSearch(u: FrontDoorUrl): string {
  const p = new URLSearchParams();
  p.set("q", u.need);
  if (u.query && u.query !== u.need) p.set("item", u.query);
  if (u.quantity && u.quantity > 1) p.set("n", String(u.quantity));
  if (u.filters?.length) p.set("f", b64(JSON.stringify(u.filters)));
  if (u.funding) p.set("fund", u.funding);
  if (u.price) p.set("price", String(u.price));
  return `?${p.toString()}`;
}

export function fromSearch(search: string): FrontDoorUrl | null {
  const p = new URLSearchParams(search);
  const need = p.get("q")?.trim();
  if (!need) return null;
  let filters: DiveFilter[] | undefined;
  try {
    const f = p.get("f");
    const parsed = f ? JSON.parse(unb64(f)) : undefined;
    if (Array.isArray(parsed)) filters = parsed.slice(0, 20);
  } catch {
    filters = undefined;
  }
  const n = Number(p.get("n"));
  const fund = p.get("fund");
  const price = Number(p.get("price"));
  return { need: need.slice(0, 300), query: p.get("item")?.slice(0, 200) || undefined, filters, quantity: Number.isFinite(n) && n >= 1 ? Math.floor(n) : undefined, funding: fund === "yes" || fund === "no" || fund === "not_sure" ? fund : undefined, price: Number.isFinite(price) && price > 0 && price < 1e9 ? price : undefined };
}

// Size variants: the same product from the same supplier on the same contract, in different sizes
// ("Folding table, 60W x 30D x 30H" and "Folding table, 72W x 18D x 30H"). The guided search shows them as one card
// with a size switch. Only sizes are folded: a name that differs in anything else is its own product.
// A number, a fraction or a mixed number: "72", "8.5", "1/2", "8 1/2".
const NUM = String.raw`\d+(?:\s+\d+\s*\/\s*\d+|\s*\/\s*\d+|\.\d+)?`;
const LENGTH = String.raw`(?:"|''|in\.?(?![a-z])|inch(?:es)?(?![a-z])|ft\.?(?![a-z])|foot(?![a-z])|feet(?![a-z])|'|cm(?![a-z])|mm(?![a-z]))`;
// W, D, H and L count only inside a dimension ("72W x 18D"): on their own, "40W" is watts.
const UNIT = String.raw`(?:${LENGTH}|[WDHL](?![a-z]))`;
const SIZE = new RegExp(
  String.raw`(?<![\w.])(?:${NUM}\s*${UNIT}?(?:\s*[x×]\s*${NUM}\s*${UNIT}?)+|${NUM}\s*-?\s*${LENGTH}(?:\s+(?:diameter|dia\.?|round|long|wide|deep|high|tall)(?![a-z]))?)`,
  "gi",
);
/** A part or model code in brackets at the end of a name: "(F031854D00)". */
const CODE = /\s*\((?=[^)]*\d)[A-Z0-9][A-Z0-9 ./-]{3,}\)\s*$/i;

/** A name without its sizes and its bracketed code, and the sizes it named. */
export function sizeOf(name: string): { base: string; size: string } {
  const plain = name.replace(CODE, "");
  const sizes = plain.match(SIZE) ?? [];
  const base = plain
    .replace(SIZE, " ")
    .replace(/\s+/g, " ")
    .replace(/\s*,(\s*,)+/g, ",")
    .replace(/\s+,/g, ",")
    .replace(/^[\s,;:-]+|[\s,;:-]+$/g, "")
    .trim();
  // A name can print its size twice ("30" × 60" T-Leg model: 30" x 60" tabletop"): name it once.
  const seen = new Set<string>();
  const size = sizes
    .map((s) => s.trim())
    .filter((s) => {
      const k = s.toLowerCase().replace(/[×]/g, "x").replace(/\s+/g, "");
      return !seen.has(k) && seen.add(k);
    })
    .join(", ");
  return { base, size };
}

export interface VariantGroup<T> {
  /** The name every variant shares, without its size. */
  base: string;
  /** In the order they came, which is rank order: the first is the one shown first. */
  items: T[];
  /** Each item's size, in the same order. Empty for a group of one. */
  sizes: string[];
}

/** Folds size variants together, keeping rank order: a group sits where its best-ranked member did. */
export function foldVariants<T extends { name: string; supplier: string; contract_number: string | null; unit?: string | null }>(items: T[]): VariantGroup<T>[] {
  const groups = new Map<string, { base: string; items: T[]; sizes: string[] }>();
  const order: string[] = [];
  items.forEach((item, i) => {
    const { base, size } = sizeOf(item.name);
    // A name with no size, or no name left once the size is gone, stays on its own.
    const key = size && base ? [item.supplier, item.contract_number ?? "", item.unit ?? "", base.toLowerCase()].join("|") : `#${i}`;
    const g = groups.get(key);
    // Two items of the same size aren't variants of each other: keep the second as its own product.
    if (g && !g.sizes.includes(size)) {
      g.items.push(item);
      g.sizes.push(size);
      return;
    }
    const k = g ? `#${i}` : key;
    groups.set(k, { base, items: [item], sizes: [size] });
    order.push(k);
  });
  return order.map((k) => {
    const g = groups.get(k)!;
    return g.items.length > 1 ? g : { base: g.items[0].name, items: g.items, sizes: [] };
  });
}
