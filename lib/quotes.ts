// Quotes for one request: who was asked, what each answered, and which was chosen. The arithmetic and the rules, with
// no store, so the server and the pages share them. Actions are in lib/actions.ts. A supplier answers through a private
// link that shows the request and never another supplier's price; Agora emails no supplier.

import { usd, type Plan } from "./shopper";
import type { QuoteAnswer, QuoteAsk, QuoteRound, QuoteSummary, Request } from "./types";

export const MAX_SUPPLIERS = 12;
const round2 = (n: number) => Math.round(n * 100) / 100;

export const quoteTotal = (a: Pick<QuoteAnswer, "unit_price" | "delivery">, quantity: number) => (a.unit_price == null ? null : round2(a.unit_price * quantity + (a.delivery ?? 0)));

export interface PricedAsk {
  ask: QuoteAsk;
  answer: QuoteAnswer;
  total: number;
}
/** The answers with a price, lowest total first. */
export const pricedAsks = (r: Pick<QuoteRound, "asks" | "quantity">): PricedAsk[] =>
  r.asks
    .flatMap((ask) => {
      const total = ask.answer && !ask.answer.declined ? quoteTotal(ask.answer, r.quantity) : null;
      return ask.answer && total !== null ? [{ ask, answer: ask.answer, total }] : [];
    })
    .sort((a, b) => a.total - b.total);

/** Answers are taken to the end of the due date everywhere in the country (10:00 UTC the next day is midnight in Hawaii). */
export const closesAt = (due: string) => Date.parse(`${due}T00:00:00Z`) + 34 * 3_600_000;
export const isOpen = (r: Pick<QuoteRound, "due" | "chosen">, at = Date.now()) => !r.chosen && at < closesAt(r.due);

/** What choosing this quote has to explain, or null when it is the lowest and enough came in. */
export function mustExplain(r: Pick<QuoteRound, "asks" | "quantity">, askId: string, required: number): string | null {
  const priced = pricedAsks(r);
  const pick = priced.find((p) => p.ask.id === askId);
  const why: string[] = [];
  if (pick && pick.total > priced[0].total) why.push(`it is ${usd(round2(pick.total - priced[0].total))} more than the lowest quote`);
  if (priced.length < required) why.push(`${priced.length} of the ${required} quotes the rules ask for came in with a price`);
  return why.length ? why.join(", and ") : null;
}

export function summarize(r: QuoteRound): QuoteSummary {
  const priced = pricedAsks(r);
  const pick = r.chosen && priced.find((p) => p.ask.id === r.chosen!.ask_id);
  return {
    quantity: r.quantity,
    on_contract: r.on_contract,
    due: r.due,
    asked: r.asks.length,
    priced: priced.length,
    chosen: pick
      ? {
          supplier: pick.ask.supplier,
          total: pick.total,
          unit_price: pick.answer.unit_price!,
          delivery: pick.answer.delivery ?? 0,
          offering: pick.answer.offering,
          valid_until: pick.answer.valid_until,
          quoted_at: pick.answer.at,
          lowest: pick.total === priced[0].total,
          reason: r.chosen!.reason,
        }
      : null,
  };
}

/** The request's quotes, when they are for what it asks for now. */
export const currentQuotes = (request: Pick<Request, "quotes" | "parsed">): QuoteSummary | null => (request.quotes && request.quotes.quantity === request.parsed.quantity ? request.quotes : null);

/** The plan with the chosen quote as its route, so the packet and every draft name the same supplier and price. */
export function withQuote(plan: Plan, request: Request, contract: string | null): Plan {
  const q = currentQuotes(request);
  const c = q?.chosen;
  if (!q || !c) return plan;
  const title = `Buy from ${c.supplier} on its quote`;
  const against = q.priced === 1 ? "the only quote that came in with a price" : c.lowest ? `the lowest of ${q.priced} quotes` : `one of ${q.priced} quotes, and not the lowest`;
  const why = `${c.supplier} quoted ${usd(c.total)}, ${against}.${c.reason ? ` Reason given: ${c.reason.replace(/\.?$/, ".")}` : ""}`;
  const line = (name: string, quantity: number, unit_price: number, unit: string) => ({ listing_id: "", title: name, sku: "", quantity, unit_price, unit, amount: round2(quantity * unit_price) });
  return {
    ...plan,
    lines: [line(c.offering ?? request.parsed.item, q.quantity, c.unit_price, "each"), ...(c.delivery ? [line("Delivery", 1, c.delivery, "order")] : [])],
    total: c.total,
    supplier: c.supplier,
    headline: title,
    routes: [{ kind: "priced", recommended: true, title, body: why, refs: [], hits: [] }, ...plan.routes.map((r) => ({ ...r, recommended: false }))],
    unknowns: [`Agora has not checked ${c.supplier} or its quote.`, ...(c.valid_until ? [] : ["The quote doesn't say how long it is valid."])],
    file: { items: `${q.quantity} × ${c.offering ?? request.parsed.item}`, route: title, why, needed: "A purchase order and its approval" },
    quoted: { contract, at: c.quoted_at },
  };
}
