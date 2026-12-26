// What happens to a rule the reader found once a person has looked at it. An accepted rule joins the rulebook. An agency
// nobody has read by hand also gets a policy of its own from its accepted amounts and approvers, so its answers stop
// resting on state law alone. A rule with a doubt can't be accepted: read the document and enter it by hand instead.

import { gaps, ruleFrom } from "./policy-read";
import { acceptedIn, type FoundFile, type FoundRule } from "./found-rules";
import type { LocalPolicy } from "./local-rules";
import { agenciesIn, inStates, METROS } from "./metros";
import { flat } from "./quote-text";
import type { PolicyRule, RuleKind, RuleSource } from "./types";

export const KINDS: RuleKind[] = ["discretion", "quotes", "formal", "approval", "coop", "federal", "paperwork"];

/** What a rule comes to as a policy line, or why it can't be one. Its words are checked again on the way. */
export function lineOf(r: FoundRule, kind: RuleKind, f: FoundFile): PolicyRule | string {
  const doc = f.docs.find((d) => d.id === r.doc);
  const source: RuleSource = { label: doc?.label ?? "Its own document", url: doc?.url ?? null, dated: doc?.dated ?? null, how: "official" };
  const words = r.lead ? `${r.lead} ${r.quote}` : r.quote;
  const amount = kind === "coop" ? null : kind === "discretion" ? (r.amount?.to ?? null) : (r.amount?.from ?? (kind === "approval" ? (r.amount?.to ?? null) : null));
  // A rule about some things only can't stand for every purchase.
  if (r.things.length && ["discretion", "quotes", "formal", "approval"].includes(kind)) return `it covers only ${r.things.join(", ")}`;
  return ruleFrom({ kind, amount, quotes: kind === "quotes" ? r.quotes : null, count_quote: null, who: kind === "approval" ? r.approver : null, quote: words }, flat(words), source, `${f.id.replace(/^gov_/, "")}-${r.id}`);
}

/** Record a person's answer. `as` makes it a line that decides purchases; without it, the rule is only listed. */
export function answer(f: FoundFile, id: string, a: { ok: boolean; why?: string; as?: RuleKind; on: string }): FoundFile {
  const r = f.rules.find((x) => x.id === id);
  if (!r) throw new Error(`No rule ${id} in ${f.agency}'s file.`);
  if (!a.ok && !a.why) throw new Error("Say why it is turned down.");
  if (a.ok && r.doubts.length) throw new Error(`${id} has a doubt, so it can't be accepted: ${r.doubts.join(" ")}`);
  if (a.ok && a.as) {
    const line = lineOf(r, a.as, f);
    if (typeof line === "string") throw new Error(`${id} can't be a ${a.as} line: ${line}.`);
  }
  return { ...f, rules: f.rules.map((x) => (x.id === id ? { ...x, review: { ok: a.ok, on: a.on, why: a.why ?? null, as: a.ok ? (a.as ?? null) : null } } : x)) };
}

/** The policy an agency's accepted lines make. Null until one of them says where quotes or bids start, so that an agency
 * isn't called read on the strength of a single approval line. */
export function policyOf(f: FoundFile): LocalPolicy | null {
  const rules = acceptedIn(f).flatMap((r) => {
    const line = r.review?.as ? lineOf(r, r.review.as, f) : null;
    return line && typeof line !== "string" ? [line] : [];
  });
  if (!rules.some((r) => r.kind === "quotes" || r.kind === "formal")) return null;
  const metro = METROS.find((m) => inStates(m).includes(f.state) && rowsIn(m.id).has(f.id))?.policy ?? null;
  const left = f.wanted.filter((w) => w.status !== "read").map((w) => `${w.name}.`);
  return { agency: f.agency, state: f.state, entity: f.entity, metro, read_on: f.read_on, main: rules.find((r) => r.kind === "quotes" || r.kind === "formal")!.source, rules, missing: [...gaps(rules), ...left], notes: [] };
}
const rowsIn = (id: string) => new Set(agenciesIn(METROS.find((m) => m.id === id)!).map((a) => a.id));
