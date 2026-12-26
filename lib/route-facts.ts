// Which governments a record in seed/rules/routes.json reaches, and what its figure is on a given day. The records hold
// the law's words; seed/rules/facts.json holds the few things about them code has to act on. Anything neither settles is
// "unknown", and an unknown is never shown as open or as a firm no. Server only. Research, not legal advice.

import data from "@/seed/rules/facts.json";
import type { BuyRoute, RouteLine } from "./buy-routes";
import type { EntityType } from "./types";

/** Who is buying, as far as a rule can turn on it. */
export interface Who {
  state: string;
  name: string | null;
  entity: EntityType;
  population?: number | null;
}
interface Reach {
  min?: number;
  max?: number;
  kinds?: string[];
  places?: string[];
  except?: string[];
  /** Places the words may or may not reach, which a person has to check. */
  unsure?: string[];
  /** The words name something else as well, which Agora can't check. */
  more?: boolean;
  /** It narrows the rule to one use, so it says nothing about an ordinary purchase. */
  purpose?: boolean;
}
interface Facts {
  /** How many quotes the law asks for in this range, or "some" when it gives no number. None when the record is silent. */
  quotes?: number | "some";
  /** The amounts it changes to, each from a date, as the law prints them. */
  later?: { from: string; max: number; covers: string; quote: string; cite: string; url: string }[];
  until?: { date: string; quote: string; url: string };
  /** The figure on file is a base the law raises: always, or from a date. */
  moves?: boolean | string;
  buys?: "goods" | "services";
  /** The headline answer when a co-op contract counts only if the record's `only` holds, which Agora can't see. */
  head?: string;
}

const RECORDS = data.records as unknown as Record<string, Facts>;
const ONLY = data.only as unknown as Record<string, Reach>;
export const factsOf = (r: Pick<BuyRoute, "id">): Facts => RECORDS[r.id] ?? {};
export const factIds = () => ({ records: Object.keys(RECORDS), only: Object.keys(ONLY) });

export const today = () => new Date().toISOString().slice(0, 10);
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

/** A record as it stands on a day: with the figure in force then, and what is coming next. */
export function onDay(r: BuyRoute, on: string): BuyRoute {
  const { later = [], until } = factsOf(r);
  const now = later.filter((x) => x.from <= on).at(-1);
  const next = later.find((x) => x.from > on);
  const asks = later.length ? (next ? `This figure becomes $${next.max.toLocaleString("en-US")} on ${day(next.from)}.` : null) : r.asks;
  const ends = until ? `This law ends on ${day(until.date)}, unless it is extended.` : null;
  return { ...r, ...(now ? { max: now.max, covers: now.covers, quote: now.quote, cite: now.cite, source: { ...r.source, url: now.url } } : {}), asks: [asks, ends].filter(Boolean).join(" ") || null };
}
export const endedOn = (r: BuyRoute, on: string) => {
  const { until } = factsOf(r);
  return until && until.date < on ? `Ended ${day(until.date)}` : null;
};
/** Whether the law has been raising this figure, so the one on file may be too low. */
export const figureMoves = (r: BuyRoute, on: string) => {
  const { moves } = factsOf(r);
  return moves === true || (typeof moves === "string" && moves <= on);
};
/** An index has not tripled any figure here: the oldest base is from 2003. Past that a purchase is over the limit however it moved. */
export const farOver = (total: number, max: number) => total > max * 3;

const KINDS = ["city", "town", "village", "borough", "township"];
/** "town" for the Town of Example, or null when the name doesn't say. */
export function kindOfGov(who: Who): string | null {
  if (who.entity === "county") return "county";
  if (who.entity === "school_district") return "school";
  if (who.entity !== "municipality") return who.entity;
  const n = (who.name ?? "").toLowerCase();
  return KINDS.find((k) => n.startsWith(`${k} of `) || n.startsWith(`${k} and county of `) || n.endsWith(` ${k}`)) ?? null;
}
const plain = (s: string) => s.toLowerCase().replace(/^(city|town|village|borough|township) of /, "").replace(/[^a-z ]/g, "").trim();
const isPlace = (who: Who, place: string) => plain(who.name ?? "") === plain(place);

/** Whether a rule reaches this government: "yes", "no", or "unknown" when it turns on something Agora can't see. */
export function reaches(r: Pick<BuyRoute, "only" | "gov" | "entity" | "schools">, who: Who | null): "yes" | "no" | "unknown" {
  // The state records were read for cities and counties. A school district, a university or a state agency often has a law of its own,
  // so a record reaches one only if it was written for it or its law says so.
  if (who && !r.gov && !r.schools && r.entity !== who.entity && who.entity !== "municipality" && who.entity !== "county") {
    const kinds = r.only ? ONLY[r.only]?.kinds : null;
    if (!kinds?.includes(kindOfGov(who)!)) return "unknown";
  }
  if (!r.only) return "yes";
  const f = ONLY[r.only];
  if (!who?.name || !f) return "unknown";
  const answers: (boolean | null)[] = [];
  if (f.kinds) {
    const k = kindOfGov(who);
    answers.push(k ? f.kinds.includes(k) : null);
  }
  if (f.places) answers.push(f.places.some((p) => isPlace(who, p)));
  if (f.except) answers.push(!f.except.some((p) => isPlace(who, p)));
  if (f.unsure?.some((p) => isPlace(who, p))) answers.push(null);
  // The laws count the people who live there, not the students.
  const n = who.entity === "school_district" ? null : who.population;
  // Laws count people by the last census, and Agora's figure may be a later estimate: close to the line, a person checks.
  const near = (line: number) => Boolean(n) && Math.abs(n! - line) < line * 0.05;
  if (f.min !== undefined) answers.push(!n || near(f.min) ? null : n >= f.min);
  if (f.max !== undefined) answers.push(!n || near(f.max) ? null : n <= f.max);
  if (answers.includes(false)) return "no";
  return f.more || answers.includes(null) ? "unknown" : "yes";
}

export const forOneUse = (r: Pick<BuyRoute, "only">) => Boolean(r.only && ONLY[r.only]?.purpose);

/** Whether a government with home rule may set a different figure, by the record's own caution. One that only says a local
 * charter can be stricter leaves the state's limit standing. */
export const yields = (r: BuyRoute, entity: EntityType) => {
  if (entity === "school_district") return false;
  const said = [r.asks, ...r.limits.map((l) => l.text)].join(" ");
  return /\bhome rule\b/i.test(said) && !(entity === "county" && /\bhome rule cit(y|ies)\b/i.test(said) && !/\bcount(y|ies)\b/i.test(said));
};

/** What a condition only explains, rather than something a person has to confirm before relying on the route. */
const EXPLAINS = /\b(meets|satisfies) (the )?(state |city's |county's )?bidding|stands in for|^Any dollar amount|counts? as|^The law names|^Bids are not needed|^If federal money pays|still apply|^The terms are|^The same goes for|count(s)? too|^Cities, boroughs and other|^The law counts|^School law sends|^Governments can also|^A body created|^The public body can be|deals with the supplier itself|serve the city's best interests/i;
const GATE = /\bmust (first )?(have|adopt|be certified|be set up)\b|\bfirst (adopt|accept)|\bhave authorized\b/i;
/** The conditions a person has to confirm before a route is open. On a shared contract that is every one that isn't an
 * explanation; on a small purchase, only one that has to be in place beforehand, since the rest are its ordinary steps. */
export const unconfirmed = (r: BuyRoute): RouteLine[] => r.conditions.filter((c) => !EXPLAINS.test(c.text) && (r.path !== "small" || GATE.test(c.text)));

/** Whether a rule's words reach goods, services or both. Null when they don't say. */
export function buysOnly(r: BuyRoute): "goods" | "services" | null {
  const { buys } = factsOf(r);
  if (buys) return buys;
  const said = `${r.covers} ${r.quote} ${r.things.join(" ")}`;
  return /\b(goods|supplies|materials|equipment|commodit\w+)\b/i.test(said) && !/\b(services?|labor|repair|construction|work)\b/i.test(said) ? "goods" : null;
}
