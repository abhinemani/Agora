// What a reading's own words can't show about a rule: whether the document is the rule or only talks about it, whether it
// is still a draft, and whether Agora already holds another figure for the same thing. Each one becomes a doubt, so a
// person settles it. It also picks out the policies a document names, which are the next ones to look for. No model runs.

import type { FoundDoc, FoundRule, Wanted } from "./found-rules";
import type { LocalPolicy } from "./local-rules";
import { flat } from "./quote-text";
import type { PolicyRule } from "./types";

export type Standing = NonNullable<FoundDoc["standing"]>;
const ABOUT_IT = /\b(audit|briefing|presentation|memos?|memorandum|accountability report|report|study|staff report)\b/i;

/** Whether a document is a draft, or describes the rules without being one of them. Null when it is the rule itself. */
export function standingOf(label: string, text = ""): Standing | null {
  if (/\bdraft\b/i.test(label) || /\badopted:?\s*(date\b|_{3,})/i.test(text) || /^\W*draft\b/im.test(text.slice(0, 1500))) return "draft";
  if (ABOUT_IT.test(label)) return "describes";
  // A vote to buy one thing says how that thing was bought. An ordinance or a policy it adopts names no sum to be spent.
  if (/\bbe it resolved\b/i.test(text) && /\b(amount not to exceed|estimated amount)\b/i.test(text)) return "purchase";
  // A slide deck's or a memo's title often doesn't say it is one, and its first lines do.
  return !/policy|manual|directive|regulation|ordinance|resolution|code|handbook/i.test(label) && /\b(briefing|memorandum|final report|city auditor)\b/i.test(text.slice(0, 1200)) ? "describes" : null;
}
export const DRAFT = "The document is a draft. Find out whether it was adopted.";
export const DESCRIBES = "The document describes this rule and isn't the rule itself, so it may be out of date.";

export const PURCHASE = "The vote was for this purchase. It shows how this one was approved, and isn't a rule for others.";
const DOUBT: Record<Standing, string> = { draft: DRAFT, describes: DESCRIBES, purchase: PURCHASE };

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const VOTE = /\b(council|commissioners|court|board|trustees)\b/i;

/** The line on file that gives another figure for the same thing: where formal bids start, or where the vote starts. */
export function clashOf(r: Pick<FoundRule, "about" | "way" | "things" | "amount" | "approver" | "quote" | "lead" | "federal" | "does">, held: LocalPolicy | null): PolicyRule | null {
  const from = r.amount?.from;
  const words = `${r.lead ?? ""} ${r.quote}`;
  // A figure for some purchases only, or for changing a contract, is a rule of its own beside the general one.
  if (!held || !from || r.things.length || r.federal || !["any", "open"].includes(r.way) || r.does === "exempts" || /change order|amend|supplement|renew|professional|construction/i.test(words)) return null;
  const line =
    r.about === "approve" && VOTE.test(r.approver ?? "") ? held.rules.find((h) => h.kind === "approval" && h.elected && h.from && (!h.route || h.route === "open"))
    : r.about === "amount" && /\b(formal|sealed|competitive(ly)?)\b/i.test(words) ? held.rules.find((h) => h.kind === "formal" && h.from)
    : undefined;
  return line && line.from !== from ? line : null;
}
const clash = (h: PolicyRule) => `Agora holds ${usd(h.from!)} for this, from ${h.source.label}${h.source.dated ? ` (${h.source.dated})` : ""}. Find out which one is in force.`;
const OURS = (d: string) => Object.values(DOUBT).includes(d) || /^Agora holds \$/.test(d);

/** A rule with the doubts its document and the rules on file give it. Running it again replaces them. */
export function withDoubts<T extends FoundRule>(r: T, doc: Pick<FoundDoc, "standing">, held: LocalPolicy | null): T {
  const other = clashOf(r, held);
  return { ...r, doubts: [...r.doubts.filter((d) => !OURS(d)), ...(doc.standing ? [DOUBT[doc.standing]] : []), ...(other ? [clash(other)] : [])] };
}

/** The agency's own numbered policies that a document names where it speaks of buying: "Administrative Directive 4-05". */
export function namedIn(text: string): string[] {
  const page = text.replace(/\s+/g, " ");
  const out = new Set<string>();
  for (const m of page.matchAll(/\b(Administrative (?:Directive|Regulation|Order|Policy)|AD)s?,?\s+(?:No\.\s*)?([A-Z]?\d{1,3})-(\d{1,3})\b/g)) {
    const near = page.slice(Math.max(0, m.index - 60), m.index + m[0].length + 90);
    if (/purchas|procure|contract/i.test(near) && !/travel/i.test(page.slice(m.index, m.index + m[0].length + 60))) out.add(`${m[1] === "AD" ? "Administrative Directive" : m[1]} ${m[2]}-${m[3].padStart(2, "0")}`);
  }
  return [...out].sort();
}
/** Whether a title is the policy of that name: "AD 4-5, Contracting Standards" is Administrative Directive 4-05. */
const isNamed = (name: string, title: string) => {
  const [, a, b] = name.match(/ (\S+)-0*(\d+)$/)!;
  return new RegExp(`\\b(administrative \\w+|a\\.?[drop]\\.?)\\s+(no\\.\\s*)?${a}-0*${b}\\b`, "i").test(flat(title));
};
/** Each named policy as something to find. One that a program has read isn't wanted any more. */
export function namedWanted(docs: Pick<FoundDoc, "label" | "url" | "names" | "standing">[], searched: boolean, leads: { url: string; title: string; why: string }[] = []): Wanted[] {
  const names = new Map<string, string>();
  for (const d of docs) for (const n of d.names ?? []) if (!names.has(n)) names.set(n, d.label);
  return [...names].map(([name, by]): Wanted => {
    const read = docs.find((d) => !d.standing && isNamed(name, d.label));
    const lead = leads.find((l) => isNamed(name, l.title) && !standingOf(l.title));
    const base = { kind: `named:${flat(name)}`, name };
    if (read) return { ...base, status: "read", url: read.url, why: null };
    if (lead) return { ...base, status: "found", url: lead.url, why: lead.why };
    return { ...base, status: searched ? "missing" : "unsearched", url: null, why: `Named in "${by}".${searched ? " It didn't turn up online, so ask the agency for it." : ""}` };
  });
}
