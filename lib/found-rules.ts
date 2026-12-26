// What the reader found in one agency's documents, kept beside what is on file and never mixed with it. Each file in
// seed/rules/found/ holds one agency: the documents read, every rule found with its words, and what still has to be
// found. A rule counts toward an answer only once a person has accepted it. Server only.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { routesOf } from "./buy-routes";
import { heldPolicy } from "./local-rules";
import { flat, share } from "./quote-text";
import type { ReadRule } from "./rule-reader";
import type { EntityType, RuleKind } from "./types";

export interface FoundDoc {
  id: string;
  label: string;
  url: string | null;
  /** The copy kept in seed/rules/source/, where there is one. */
  file: string | null;
  /** What the text was when it was read, so a later look can tell whether it changed. */
  sha: string;
  chars: number;
  dated: string | null;
  read_on: string;
  kind: string;
  /** Sentences with an amount that no rule quotes. */
  unturned: string[];
  /** Quotes the check threw out. */
  dropped: number;
  unread_parts: number;
  /** Set when somebody's research quoted it (scripts/load-research.ts), and not the reader. */
  by?: "research";
  /** Set when it isn't the rule itself: a draft, an audit or a briefing that describes one, or a vote on one purchase. It doesn't fill a gap. */
  standing?: "draft" | "describes" | "purchase";
  /** The agency's own policies it names, by number (lib/found-checks.ts). */
  names?: string[];
}
export interface FoundRule extends ReadRule {
  doc: string;
  /** A person's answer, with the kind of line it is where it sets an amount or an approver. Null until somebody has looked. */
  review: { ok: boolean; on: string; why: string | null; as: RuleKind | null } | null;
  /** The last reading that gave it. A rule an old reading found is kept, and this says how old it is. */
  seen_on: string;
}
export interface Wanted {
  kind: string;
  name: string;
  /** Read, found but not read, looked for and not found, or never looked for. */
  status: "read" | "found" | "missing" | "unsearched";
  url: string | null;
  why: string | null;
}
export interface FoundFile {
  /** The directory's id. */
  id: string;
  agency: string;
  state: string;
  entity: EntityType;
  read_on: string;
  docs: FoundDoc[];
  rules: FoundRule[];
  wanted: Wanted[];
  /** Documents that opened and nobody has read, because of the spending limit. `--left` reads them without searching again. */
  left?: { url: string; title: string; kind: string }[];
}

const DIR = "seed/rules/found";
export const foundPath = (id: string) => join(process.cwd(), DIR, `${id}.json`);
let all: FoundFile[] | null = null;
export function foundFiles(): FoundFile[] {
  const at = join(process.cwd(), DIR);
  return (all ??= existsSync(at) ? readdirSync(at).filter((f) => f.endsWith(".json")).sort().map((f) => JSON.parse(readFileSync(join(at, f), "utf8")) as FoundFile) : []);
}
/** The rules a person has accepted. Nothing else found here reaches a page as a rule. */
export const acceptedIn = (f: FoundFile | null) => f?.rules.filter((r) => r.review?.ok) ?? [];
export const foundFor = (state: string, agency: string): FoundFile | null => foundFiles().find((f) => f.state === state && f.agency === agency) ?? null;

const RANK: Wanted["status"][] = ["read", "found", "missing", "unsearched"];
/** Put a new reading into what is on file. Rules only ever join: one that this reading didn't give again stays, with the
 * day it was last seen, and a person's answer stays with the rule it was given to. */
export function mergeFound(had: FoundFile | null, now: FoundFile): FoundFile {
  if (!had) return now;
  const old = new Map(had.rules.map((r) => [r.id, r]));
  const fresh = new Set(now.rules.map((r) => r.id));
  const docs = new Map([...had.docs, ...now.docs].map((d) => [d.id, d]));
  const wanted = new Map([...had.wanted, ...now.wanted].map((w) => [w.kind, w]));
  // Something read or found once stays so, whatever a later search turns up. Read means one of the documents still is it.
  const held = (w: Wanted) => w.status !== "read" || w.kind.startsWith("named:") || [...docs.values()].some((d) => d.kind === w.kind && !d.standing);
  for (const w of had.wanted) if (!wanted.has(w.kind)) wanted.set(w.kind, w);
  for (const w of had.wanted) if (held(w) && RANK.indexOf(w.status) < RANK.indexOf(wanted.get(w.kind)!.status)) wanted.set(w.kind, w);
  // One stays on the list until it is read.
  const left = [...new Map([...(had.left ?? []), ...(now.left ?? [])].map((l) => [l.url, l])).values()].filter((l) => ![...docs.values()].some((d) => d.url === l.url));
  return {
    ...now,
    ...(left.length ? { left } : {}),
    docs: [...docs.values()],
    rules: [...now.rules.map((r) => ({ ...r, review: old.get(r.id)?.review ?? r.review })), ...had.rules.filter((r) => !fresh.has(r.id))],
    wanted: [...wanted.values()],
  };
}

// ------------------------------------------------------------------ against what is on file

export interface HeldLine {
  id: string;
  name: string;
  quote: string;
  cite: string | null;
  /** Every figure the record rests on. */
  amounts: number[];
  source: string;
}
/** This agency's own rules on file, each with its words. */
export function heldLines(who: { name: string; state: string }): HeldLine[] {
  const held = heldPolicy(who);
  const amounts = (...xs: (number | null | undefined)[]) => xs.filter((x): x is number => Boolean(x)).map((x) => Math.round(x));
  return [
    ...routesOf(who.state, held?.agency ?? who.name).map((r) => ({ id: r.id, name: r.name, quote: r.quote, cite: r.cite, amounts: amounts(r.min, r.max), source: r.source.label })),
    ...(held?.rules ?? []).flatMap((r) => (r.quote ? [{ id: r.id, name: r.who ?? r.text, quote: r.quote, cite: null, amounts: amounts(r.from), source: r.source.label }] : [])),
  ];
}

/** Whether two passages are the same rule: the same words, or one inside the other, leaving out a list's own numbering. */
export function samePassage(a: string, b: string): boolean {
  const [x, y] = [a, b].map((s) => flat(s).replace(/(^|\s)\(?([a-z]|[ivx]{1,4}|\d{1,2})[.)]\s/g, "$1").replace(/^[^a-z0-9$]+|[^a-z0-9]+$/g, ""));
  return x.includes(y) || y.includes(x) || share(x, y) >= 0.5;
}
const same = (h: HeldLine, f: ReadRule) => samePassage(h.quote, f.quote) || Boolean(f.lead && samePassage(h.quote, f.lead));

export interface Compared {
  /** On file and found again. */
  both: { held: HeldLine; found: ReadRule }[];
  /** On file, and the reader didn't point at it. */
  missed: HeldLine[];
  /** Found, and not on file. */
  extra: ReadRule[];
}
export function compare(held: HeldLine[], found: ReadRule[]): Compared {
  const pairs = held.map((h) => ({ held: h, found: found.find((f) => same(h, f)) ?? null }));
  return {
    both: pairs.filter((p): p is Compared["both"][number] => p.found !== null),
    missed: pairs.filter((p) => !p.found).map((p) => p.held),
    extra: found.filter((f) => !held.some((h) => same(h, f))),
  };
}
