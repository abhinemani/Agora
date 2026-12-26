// "Our AC died at the rec center." The model says what the person likely needs, in up to three readings; it never says
// whether they can buy it. The amount, the grant and the emergency are kept only when the person's own words say so. Each
// reading is then answered by rules (lib/can-buy.ts), and the page asks which one is meant only when the answers differ.
// Without the model, the words are used as typed. Server only.

import * as z from "zod/v4";
import { fingerprint } from "./ai-log";
import { modelOn, MODEL, pieces, structured } from "./llm";
import { loadKept, saveKept } from "./dive-memo";
import { statedAmount, withoutAmount } from "./stated-amount";
import { BUILDING, thingOf, WORK } from "./things";

export const NEEDS = ["goods", "service", "construction", "professional"] as const;
export type NeedKind = (typeof NEEDS)[number];
export interface Reading {
  /** What it would be, in a few plain words: "Repair the air conditioner". */
  label: string;
  kind: NeedKind;
  /** The thing as a contract would name it: "air conditioning repair". What the rules read. */
  item: string;
  /** Other names a contract might use for it. */
  words: string[];
}
export interface Ask {
  text: string;
  /** What Agora took the request to mean, in a sentence. Null when the words were used as typed. */
  understood: string | null;
  readings: Reading[];
  /** What to ask when the readings lead to different rules. */
  question: string | null;
  urgent: boolean;
  /** In the person's own words only. */
  amount: number | null;
  grant: boolean;
  /** Read by the model, or used as typed. */
  read: boolean;
  log_id?: string;
}

const SYSTEM =
  `A city, county or school employee typed what they need into Agora, in their own words. Say what they most likely need to buy, so that rules and contracts can be looked up. You don't decide whether they can buy it, and you never mention laws, limits, bids, quotes, approvals, prices, suppliers or brands.\n` +
  `- readings: one to three ways to read the request, the likeliest first. Give more than one only when they are different kinds of purchase, such as repairing a thing or replacing it, buying a product or hiring someone, a temporary worker or a professional firm. A clear request gets one.\n` +
  `  - label: two to six plain words that start with a verb, like "Repair the air conditioner".\n` +
  `  - kind: "goods" for a thing, including software; "service" for someone's work; "construction" for building work, or replacing a part of a building such as its roof or its central heating and cooling system; "professional" for licensed or expert professions such as engineering, architecture, accounting, auditing, surveying or law.\n` +
  `  - item: two to five lowercase words naming it the way a government contract title would, like "air conditioning repair services" or "GPS fleet tracking". No place, no agency, no amount.\n` +
  `  - words: two to four other short names contract titles use for the same thing, such as "HVAC services" or "office furniture". Broader headings count, unrelated ones don't.\n` +
  `- understood: one short sentence about the need itself, not the person, like "The air conditioning at a recreation center has failed and needs fixing soon." or "This is a purchase of office chairs." Never write the amount, or "someone" or "the person". Nothing the person didn't say or clearly imply, and no figures they didn't give.\n` +
  `- question: when there is more than one reading, one short question that settles it, like "Is it being repaired or replaced?" Otherwise null.\n` +
  `- urgent: true only when something is broken, dangerous or stopped, or they say it can't wait.\n` +
  `If the text isn't a request for something to buy, return no readings.`;
export const ASK_VERSION = fingerprint(MODEL, SYSTEM);

const Schema = z.object({
  readings: z.array(z.object({ label: z.string(), kind: z.enum(NEEDS), item: z.string(), words: z.array(z.string()) })).describe("One to three, likeliest first."),
  understood: z.string(),
  question: z.string().nullable(),
  urgent: z.boolean(),
});

const GRANT = /\b(grants?|federal(ly)? (money|funds?|funded)|cdbg|arpa|fema|fta)\b/i;
const NO_GRANT = /\b(no|not|without|isn't|aren't)\b[^.,;]{0,20}\b(grants?|federal)\b/i;
const URGENT = /\b(emergency|urgent|asap|right away|immediately|died|broke(n)?|burst|flood(ed|ing)?|leak(s|ing)?|failed|out of service|stopped working)\b/i;
/** A claim about rules, prices or who may sell: not the reader's to make. */
const NOT_ITS_JOB = /\$|%|\b(law|legal(ly)?|allowed|permitted|illegal|bids?|bidding|quotes?|threshold|limit|approv\w+|council|must|required?|exempt\w*)\b/i;
const clean = (s: string) => s.trim().replace(/\s+/g, " ").replace(/[.]+$/, "");

/** What the person's own words settle, whatever the model says. */
const said = (text: string) => ({ amount: statedAmount(text)?.total ?? null, grant: GRANT.test(text) && !NO_GRANT.test(text) });
const LEAD = /^(?:(?:hi|hello|hey|please|so)[,!.]?\s+)*(?:(?:can|could|may) (?:i|we) (?:just )?(?:buy|get|purchase|order)|(?:i|we)(?:'d like| would like| want| need)(?: to (?:buy|get|purchase|order))?|(?:i'm|we're) looking for|looking for|buy|get|purchase|order)\s+(?:an?\s+|some\s+|the\s+)?/i;

/** The request used as typed: what the page shows when there is no model, or before it has answered. */
export function asTyped(text: string): Ask {
  const item = clean(withoutAmount(text).replace(LEAD, "").replace(/\?+$/, "")).slice(0, 80) || clean(text).slice(0, 80);
  const kind: NeedKind = BUILDING.test(item) ? "construction" : WORK.test(thingOf(item)) ? "service" : "goods";
  return { text, understood: null, readings: [{ label: item.charAt(0).toUpperCase() + item.slice(1), kind, item, words: [] }], question: null, urgent: URGENT.test(text), read: false, ...said(text) };
}

/** The item as the rules should read it. The kind the model gave is spelled into the name, so the rules' own reading of the
 * words (lib/things.ts) decides, and a professional service is never taken for a thing. */
export function itemFor(r: Pick<Reading, "item" | "kind">): string {
  if (r.kind === "construction" && !BUILDING.test(r.item)) return `${r.item} construction`;
  if ((r.kind === "service" || r.kind === "professional") && !WORK.test(thingOf(r.item))) return `${r.item} services`;
  return r.item;
}

const KIND = "ask";
const keyOf = (text: string) => clean(text).toLowerCase().slice(0, 300);
/** A reading already made, without asking the model: a page may be opened by anyone, any number of times. */
export const askOnFile = (text: string) => loadKept<Ask>(KIND, ASK_VERSION, keyOf(text));
export const canRead = modelOn;

/** Reads a request, from file or from the model. Falls back to the words as typed. */
export async function readAsk(text: string): Promise<Ask> {
  const have = await askOnFile(text);
  if (have) return have;
  const out = await structured({ task: "ask_read", about: text, system: SYSTEM, user: `REQUEST: ${text}`, schema: Schema, maxTokens: 900, timeoutMs: 20_000 });
  if (!out) return asTyped(text);
  const why: string[] = [];
  const figures = new Set(text.match(/\d+/g) ?? []);
  const stray = (s: string) => (s.match(/\d+/g) ?? []).some((n) => !figures.has(n));
  const bad = (s: string, max: number) => !s || s.length > max || NOT_ITS_JOB.test(s) || stray(s);
  const seen = new Set<string>();
  const readings = out.readings.flatMap((r): Reading[] => {
    const item = clean(r.item).toLowerCase();
    const label = clean(r.label);
    if (bad(item, 60) || bad(label, 60)) return why.push(`Said something that isn't its to say: ${label} / ${item}`), [];
    if (seen.has(`${r.kind}|${item}`)) return [];
    seen.add(`${r.kind}|${item}`);
    return [{ label, kind: r.kind, item, words: [...new Set(r.words.map((w) => clean(w).toLowerCase()))].filter((w) => !bad(w, 40) && w !== item).slice(0, 4) }];
  }).slice(0, 3);
  const understood = clean(out.understood);
  const okSaid = !bad(understood, 200);
  const question = out.question ? clean(out.question).replace(/\?*$/, "?") : null;
  const okAsk = !question || !bad(question, 120);
  if (!okSaid) why.push("The sentence held a figure or a rule");
  if (!okAsk) why.push("The question held a figure or a rule");
  const log_id = pieces(out, JSON.stringify(out), readings.length + Number(okSaid) + Number(Boolean(question) && okAsk), out.readings.length + 1 + Number(Boolean(question)), why.join("; ") || "No reading survived");
  if (!readings.length) return { ...asTyped(text), log_id };
  const ask: Ask = { text, understood: okSaid ? `${understood}.` : null, readings, question: readings.length > 1 && okAsk ? question : null, urgent: out.urgent || URGENT.test(text), read: true, log_id, ...said(text) };
  saveKept(KIND, ASK_VERSION, keyOf(text), ask);
  return ask;
}
