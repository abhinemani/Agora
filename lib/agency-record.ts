// Everything Agora holds about one government, in one record: its rules at each layer, what each amount needs, who approves,
// its co-ops, contracts and documents, and what hasn't been found. It only gathers: every rule, limit and membership here is
// worked out where it always is, so nothing in this file decides anything. Server only, for the directory.
//
// `npm run build:agencies` writes one for every government in the metro areas to seed/agencies/records/.

import { hasEnded, contractsOf } from "./agency-contracts";
import { govSlug } from "./buy-routes";
import { findGovernment } from "./directory";
import { foundFor } from "./found-rules";
import { heldPolicy, localGap } from "./local-rules";
import { FACTS, membershipsOf, type Fact, type FactName } from "./memberships";
import { gapsOf } from "./region";
import { askerOf, ladderOf, rungAmount } from "./rule-lanes";
import { rulesReaching, type Rule, type StackedRule } from "./rulebook";
import type { EntityType } from "./types";

/** read: its own rules are on file. checking: passages were found and wait for a person. not_found: somebody looked. not_looked: nobody has. */
export type LocalStatus = "read" | "checking" | "not_found" | "not_looked";

export interface AgencyRecord {
  id: string;
  name: string;
  also_called: string[];
  jurisdiction: { state: string; kind: EntityType; county: string | null; metro: string | null; people: number | null };
  local: { status: LocalStatus; read_on: string | null; looked_on: string | null; found: string | null };
  /** What each amount needs once every layer is applied, with no grant and no co-op. Null for a kind of agency the amounts can't be worked out for. */
  limits: { amount: string; from: number; needs: string; set_by: string[]; approver: string | null }[] | null;
  local_rules: LocalRule[];
  /** The keys of the state and federal rules that reach it, in rules.json. */
  state_rules: string[];
  federal_rules: string[];
  disagreements: string[];
  /** Only the co-ops with something on file: a yes, a no or a lead. "Not checked" and "not found" never mean "not a member". */
  coops: { name: string; facts: Partial<Record<FactName, Pick<Fact, "status" | "proof" | "url" | "as_of">>> }[];
  contracts: { on_file: { supplier: string | null; covers: string; number: string | null; end: string | null; award: string; url: string }[]; past_end_date: number; caution: string };
  documents: { label: string; url: string; dated: string | null; saved_as: string | null; read: "checked" | "once" | "excerpt" | "not_opened" }[];
  /** Passages found in its documents that no person has accepted yet, so none of them is a rule here. */
  waiting: { passages: number; file: string } | null;
  notes: string[];
  missing: string[];
}
export interface LocalRule {
  id: string;
  topic: string;
  text: string;
  from: number | null;
  /** Whether it starts above that amount, rather than at it. */
  above: boolean;
  quotes: number | null;
  approver: string | null;
  quote: string | null;
  cite: string | null;
  url: string | null;
  read: "checked" | "once" | "excerpt";
}

const READ = { official: "checked", once: "once", excerpt: "excerpt", research: "excerpt" } as const;

const localRule = (r: Rule): LocalRule => ({
  id: r.key, topic: r.topic, text: r.text, from: r.amount?.from ?? null, above: r.amount?.above ?? false, quotes: r.asks?.quotes ?? null,
  approver: r.approver?.who ?? null, quote: r.quote, cite: r.cite, url: r.source.url, read: READ[r.how],
});

export interface AgencyAt {
  id: string;
  name: string;
  state: string;
  entity: EntityType;
  size?: number;
  metro?: string | null;
}

/** `saved` maps a link to the copy kept in the repository. `reach` lets a caller that asks for thousands reuse the rules a kind of government shares. */
export function agencyRecord(a: AgencyAt, saved: Map<string, string> = new Map(), reach: (a: AgencyAt) => { rules: StackedRule[]; differences: { says: string }[] } = (x) => rulesReaching({ state: x.state, name: x.name, entity: x.entity, population: x.size || null })): AgencyRecord {
  const held = heldPolicy({ name: a.name, state: a.state });
  const gap = localGap(a.state, held?.agency ?? a.name);
  const found = foundFor(a.state, held?.agency ?? a.name);
  const { rules, differences } = reach(a);
  const asker = askerOf(held ? `${a.state.toLowerCase()}.${govSlug(held.agency)}` : a.id);
  const contracts = contractsOf({ name: a.name, state: a.state });

  const documents = new Map<string, AgencyRecord["documents"][number]>();
  const add = (label: string, url: string | null, dated: string | null, read: AgencyRecord["documents"][number]["read"]) => {
    if (url && !documents.has(url)) documents.set(url, { label, url, dated, saved_as: saved.get(url) ?? null, read });
  };
  const mine = rules.filter((r) => r.layer === "local");
  for (const r of mine) for (const x of [r, ...r.also]) if (x.layer === "local") add(x.source.label, x.source.url, x.source.dated, READ[x.how]);
  if (held) add(held.main.label, held.main.url, held.main.dated, READ[held.main.how as keyof typeof READ]);
  for (const d of found?.docs ?? []) add(d.label, d.url, d.dated, "once");
  if (gap) add("Its purchasing page", gap.url, null, "not_opened");
  for (const w of found?.wanted ?? []) if (w.status === "found") add(w.name, w.url, null, "not_opened");

  return {
    id: a.id,
    name: held?.agency ?? a.name,
    also_called: [...new Set([...(held?.aka ?? []), a.name])].filter((n) => n !== (held?.agency ?? a.name)),
    jurisdiction: { state: a.state, kind: a.entity, county: findGovernment({ name: a.name, state: a.state })?.county ?? null, metro: a.metro ?? null, people: a.size || null },
    local: {
      status: held ? "read" : found?.rules.some((r) => !r.review) ? "checking" : gap ? "not_found" : "not_looked",
      read_on: held?.read_on ?? null, looked_on: held ? null : (gap?.looked_on ?? null), found: held ? null : (gap?.found ?? null),
    },
    limits: asker ? ladderOf({ asker, grant: false, coop: false }).rungs.map((r) => ({ amount: rungAmount(r), from: r.from, needs: r.need === null ? "Not on file: ask purchasing" : r.title, set_by: r.by, approver: r.approver?.who ?? null })) : null,
    local_rules: mine.map(localRule),
    state_rules: rules.filter((r) => r.layer === "state").map((r) => r.key),
    federal_rules: rules.filter((r) => r.layer === "federal").map((r) => r.key),
    disagreements: differences.map((d) => d.says),
    coops: membershipsOf({ name: a.name, state: a.state, entity: a.entity }).flatMap((m) => {
      const facts = FACTS.filter((f) => f !== "eligible" && ["yes", "no", "lead"].includes(m[f].status));
      return facts.length ? [{ name: m.coop.name, facts: Object.fromEntries(facts.map((f) => [f, { status: m[f].status, proof: m[f].proof, url: m[f].url, as_of: m[f].as_of }])) }] : [];
    }),
    contracts: {
      on_file: contracts.contracts.map((c) => ({ supplier: c.supplier, covers: c.covers, number: c.number, end: c.end, award: c.award, url: c.url })),
      past_end_date: contracts.contracts.filter((c) => hasEnded(c)).length,
      caution: contracts.caution,
    },
    documents: [...documents.values()],
    waiting: found?.rules.some((r) => !r.review) ? { passages: found.rules.filter((r) => !r.review).length, file: `seed/rules/found/${found.id}.json` } : null,
    notes: held?.notes ?? [],
    missing: held || gap || found ? gapsOf(a.state, held?.agency ?? a.name, a.entity).map((g) => (g.why ? `${g.name}. ${g.why}` : g.name)) : ["Its own purchasing rules. Nobody has looked for them yet."],
  };
}

/** A state or federal rule as rules.json keeps it, once for every agency it reaches. */
export const sharedRule = (r: Rule) => ({
  ...localRule(r), name: r.name, layer: r.layer, for: r.reach.entity, only: r.reach.only, to: r.amount?.to ?? null, through: r.amount?.through ?? false,
  conditions: r.conditions.length, check: r.check, source: r.source.label, dated: r.source.dated,
});
