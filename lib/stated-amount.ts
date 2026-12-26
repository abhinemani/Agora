// The price a person types into their own request: "a fire truck, about $400,000", "$45,000 of office furniture",
// "40 chairs at $300 each". It says what size of purchase this is, so it decides which limits apply until a real price
// does. It is the requester's figure, never shown as a price Agora found. Client-safe.

export interface StatedAmount {
  /** For the whole purchase, in dollars. */
  total: number;
  /** "Up to", "under", "a budget of": the most it can be, not what it costs. */
  ceiling: boolean;
  /** "$45,000 of office furniture": the figure is the purchase, whatever one piece of it costs. */
  whole: boolean;
}

const N = String.raw`(\d[\d,]*(?:\.\d+)?)\s*(k|thousand|m|mm|million)?(?![\w%])`;
const MONEY = String.raw`(?:\$\s*${N}|${N}\s*(?:dollars|usd)\b)`;
const BEFORE = String.raw`(?:\b(?:with\s+)?(?:an?\s+)?(?:total\s+)?(?:budget|budgeted|cap|limit)(?:\s+(?:of|is|at|around|about))?|\b(?:costing|costs?|priced|worth|estimated|totall?ing|for|at)(?:\s+(?:at|about|around|up to|under|roughly|approximately))?|\b(?:about|around|roughly|approximately|approx\.?|under|below|less than|up to|no more than|at most|max(?:imum)?|over|more than|at least)|~)`;
const EACH = String.raw`\s*(?:/\s*|per\s+|an?\s+)?(?:each|apiece|ea\b\.?|unit|piece)\b`;
const PHRASE = new RegExp(String.raw`,?\s*(?:${BEFORE}\s*)?${MONEY}(?:\s*(?:to|-|–|and)\s*${MONEY})?(${EACH})?(\s*(?:worth\s+)?of\b|\s+(?:budget|total|in total|in all)\b)?`, "i");
const CEILING = /\b(?:budget|budgeted|cap|limit|under|below|less than|up to|no more than|at most|max(?:imum)?)\b/i;

const value = (digits: string | undefined, scale: string | undefined) => {
  if (!digits) return null;
  const n = Number(digits.replace(/,/g, "")) * (!scale ? 1 : /^(k|thousand)$/i.test(scale) ? 1_000 : 1_000_000);
  return Number.isFinite(n) && n > 0 && n < 1e10 ? n : null;
};

export function statedAmount(text: string, quantity = 1): StatedAmount | null {
  const m = PHRASE.exec(text);
  if (!m) return null;
  const low = value(m[1], m[2]) ?? value(m[3], m[4]);
  const high = value(m[5], m[6]) ?? value(m[7], m[8]);
  if (low === null) return null;
  // "$5 to $8 thousand" and a range's upper end: the larger one decides which limits apply.
  const n = Math.max(low, high ?? 0);
  const before = text.slice(0, m.index);
  const tail = m[10] ?? "";
  const count = Math.max(1, quantity);
  const each = Boolean(m[9]) || (count > 1 && !tail && (/\bat\s*\$?$|\bat\s+\$/i.test(m[0].replace(/\d[\s\S]*$/, "")) || /(?:^|\s)(?:[\d,]+|an?)$/i.test(before) || /^\s+(?!(?:for|in|total|to|with|from|by|before|and|or|on|at)\b)[a-z]/i.test(text.slice(m.index + m[0].length))));
  return { total: Math.round(n * (each ? count : 1) * 100) / 100, ceiling: CEILING.test(m[0]), whole: /of\b/i.test(tail) && !each };
}

/** What a request on file is for in dollars: the price its owner entered, or the figure in their own words. */
export const amountOfRequest = (r: { raw_text: string; parsed: { quantity: number }; price_entered?: number | null }): StatedAmount | null =>
  r.price_entered ? { total: r.price_entered, ceiling: false, whole: false } : statedAmount(r.raw_text, r.parsed.quantity);

/** The request without the money in it, so "$45,000 of office furniture" isn't read as 45,000 pieces. */
export function withoutAmount(text: string): string {
  const rest = text.replace(PHRASE, " ").replace(/\s+/g, " ").replace(/\s+([,.;])/g, "$1").replace(/^[\s,;.:-]+|[\s,;:-]+$/g, "").trim();
  return /[a-z]{2}/i.test(rest) ? rest : text;
}
