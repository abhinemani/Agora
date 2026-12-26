// Turns research about agencies, whoever did it, into the one format Agora keeps (lib/found-rules.ts): the documents, each
// quoted passage as a rule for a person to check, and what is still to be found. The input is a metro research file: an
// `agencies` list whose rows carry `exact_quotes`, `not_confirmed` and `save_by_hand`, and a `documents` list. Its shape
// is described in README, "One format for research". A summary in a row is never taken as a rule: only its quotes are.

import { createHash } from "node:crypto";
import * as z from "zod/v4";
import { kindOf, wantedNow } from "./agency-docs";
import { quantitiesIn } from "./brief-ai";
import type { FoundDoc, FoundFile, FoundRule } from "./found-rules";
import { edgeOf } from "./policy-read";
import { flat } from "./quote-text";
import { ruleId } from "./rule-reader";
import type { EntityType } from "./types";

const day = z.string().regex(/^\d{4}-\d\d-\d\d$/);
const text = z.string().nullish();
export const Research = z.object({
  metro: z.string(),
  /** Set where each quote carries only its agency's main link, so the document named may not be the one quoted. */
  main_links: z.boolean().optional(),
  read_date: day,
  agencies: z.array(
    z.object({
      agency: z.string(),
      document_title: text,
      effective_or_revision_date: text,
      source_link: text,
      // Blank where nothing could be opened.
      read_date: z.union([day, z.literal("").transform(() => null)]).nullish(),
      exact_quotes: z.array(z.object({ topic: z.string(), section: text, page: z.union([z.string(), z.number()]).nullish(), text: z.string(), link: text })),
      save_by_hand: z.array(z.object({ link: z.string(), reason: z.string() })).nullish(),
    }),
  ),
  documents: z.array(z.object({ agency: z.string(), document: z.string(), date: text, link: z.string(), how_to_get_it: text })).nullish(),
});
export type Research = z.infer<typeof Research>;
type Row = Research["agencies"][number];

const LINK = "Main document link; section or notes name any other source";
const cell = z.union([z.string(), z.number()]).nullish().transform((v) => (v == null || v === "" ? null : String(v)));
const Workbook = z.object({
  "Buying rules": z.array(z.object({ Agency: z.string(), Document: cell, "Effective or revised": cell, "Source link": cell, "Date read": day })).min(1),
  "Exact quotes": z.array(z.object({ Agency: z.string(), Topic: z.string(), Section: cell, Page: cell, "Exact words": z.string(), [LINK]: cell })),
  "Documents to save": z.array(z.object({ Agency: z.string(), Document: z.string(), Date: cell, "Direct link": z.string(), "How to get it": cell })),
});

/** The same research kept as a workbook, one list for each sheet, in the shape above. */
export function readResearch(raw: unknown, metro = ""): Research {
  if (!raw || typeof raw !== "object" || !("Exact quotes" in raw)) return Research.parse(raw);
  const w = Workbook.parse(raw);
  return Research.parse({
    metro, main_links: true, read_date: w["Buying rules"][0]["Date read"],
    agencies: w["Buying rules"].map((r) => ({
      agency: r.Agency, document_title: r.Document, effective_or_revision_date: r["Effective or revised"], source_link: r["Source link"], read_date: r["Date read"],
      exact_quotes: w["Exact quotes"].filter((q) => q.Agency === r.Agency).map((q) => ({ topic: q.Topic, section: q.Section, page: q.Page, text: q["Exact words"], link: q[LINK] })),
    })),
    documents: w["Documents to save"].map((d) => ({ agency: d.Agency, document: d.Document, date: d.Date, link: d["Direct link"], how_to_get_it: d["How to get it"] })),
  });
}

/** What each subject of the research is about, in the reader's terms. A subject it doesn't know is left for a person as a paper. */
const TOPIC: [RegExp, Pick<FoundRule, "about" | "does">][] = [
  [/no quotes/i, { about: "amount", does: "exempts" }],
  [/quote|formal bid/i, { about: "amount", does: "requires" }],
  [/approve/i, { about: "approve", does: "adds" }],
  [/co-?op|contracts/i, { about: "contract", does: "replaces" }],
  [/exception|exempt/i, { about: "exempt", does: "exempts" }],
  [/federal|grant/i, { about: "fit", does: "adds" }],
  [/preference/i, { about: "special", does: "adds" }],
];
export const UNCHECKED = "Quoted by the research, and not yet compared with the document.";
export const MAIN_LINK = "The research links every quote to the agency's main document, so these words may come from another one. The section says which.";
const hash = (s: string, n: number) => createHash("sha256").update(s).digest("hex").slice(0, n);
const web = (s: string | null | undefined) => (s && /^https?:\/\//.test(s) ? s : null);

/** The amount a passage starts or stops at, when it names exactly one. With more, only a person can say which counts. */
function amountIn(quote: string): FoundRule["amount"] {
  const said = [...quantitiesIn(quote.match(/\$\s?[\d,.]+(?:\s?(?:million|thousand|[MK])\b)?/gi)?.join(" ; ") ?? "")].filter((n) => n >= 100);
  if (said.length !== 1) return null;
  const edge = edgeOf(quote, said[0]);
  if (!edge) return null;
  return edge === "ceiling" ? { from: null, above: false, to: said[0], through: !/(less than|under|below)\s*\$?\s?[\d,]+/i.test(quote) } : { from: said[0], above: edge === "above", to: null, through: false };
}

/** One agency's row in the kept format. `copies` holds the text of documents kept in the repository, by address: a quote
 * found in its copy loses the doubt that nobody compared it. */
export function fromResearch(r: Research, row: Row, gov: { id: string; name: string; state: string; entity: EntityType }, copies: Map<string, { file: string; text: string }> = new Map()): FoundFile {
  const on = row.read_date ?? r.read_date;
  const listed = (r.documents ?? []).filter((d) => d.agency === row.agency);
  const main = web(row.source_link);
  const docs = new Map<string, FoundDoc>();
  // The document a row rests on is the one with the amounts, whatever it calls itself.
  const docFor = (link: string | null) => {
    const url = link ?? main;
    const id = hash(url ?? row.document_title ?? row.agency, 8);
    if (!docs.has(id)) {
      const d = listed.find((x) => x.link === url);
      const label = d?.document ?? (url === main ? row.document_title : null) ?? `A document of ${gov.name}`;
      const copy = url ? copies.get(url) : undefined;
      docs.set(id, { id, label, url, file: copy?.file ?? null, sha: copy ? hash(flat(copy.text), 16) : "", chars: copy?.text.length ?? 0, dated: d?.date ?? (url === main ? (row.effective_or_revision_date ?? null) : null), read_on: on, kind: url === main && gov.entity !== "school_district" && kindOf(gov.entity, label, null) !== "code" ? "manual" : (kindOf(gov.entity, label, url) ?? "manual"), unturned: [], dropped: 0, unread_parts: 0, by: "research" });
    }
    return docs.get(id)!;
  };
  const rules = new Map<string, FoundRule>();
  for (const q of row.exact_quotes) {
    const quote = q.text.replace(/\s+/g, " ").trim();
    if (quote.length < 8) continue;
    const doc = docFor(web(q.link));
    const page = copies.get(doc.url ?? "")?.text;
    // Research joins two passages with [...]. Each has to be in the copy.
    const there = page && quote.split(/\s*\[?(?:\.\.\.|…)\]?\s*|\s+\|\s+/).every((p) => flat(page).includes(flat(p)));
    const kind = TOPIC.find(([re]) => re.test(q.topic))?.[1] ?? { about: "paper", does: "adds" };
    const id = ruleId(quote, kind.does);
    rules.set(id, {
      id, ...kind, name: q.topic, says: null, quote, lead: null, cite: [q.section, q.page ? `page ${q.page}` : null].filter(Boolean).join(", ") || null,
      amount: amountIn(quote), quotes: null, approver: null, way: kind.about === "contract" ? "coop" : "any", federal: /federal/i.test(q.topic), things: [],
      doubts: there ? [] : [page ? "These words aren't in the copy Agora keeps." : UNCHECKED, ...(r.main_links ? [MAIN_LINK] : [])], doc: doc.id, review: null, seen_on: on,
    });
  }
  // What a person has to save is a lead with its address, not a document nobody could find.
  const leads = [...(row.save_by_hand ?? []).map((s) => ({ url: s.link, title: s.reason, why: s.reason })), ...listed.filter((d) => /^save by hand/i.test(d.how_to_get_it ?? "")).map((d) => ({ url: d.link, title: /^(to save by hand|not found)$/i.test(d.document) ? d.how_to_get_it! : d.document, why: d.how_to_get_it! }))]
    .filter((l) => web(l.url))
    .map((l) => ({ ...l, why: l.why.replace(/Claude's readers/g, "automated readers"), kind: kindOf(gov.entity, l.title, l.url) ?? "manual" }));
  const wanted = wantedNow(gov.entity, [...docs.values()], leads);
  // One page stands for each kind of document. The rest are kept beside them, so none of the pages to save is lost.
  const shown = new Set(wanted.map((w) => w.url));
  for (const l of leads) {
    if (shown.has(l.url)) continue;
    shown.add(l.url);
    wanted.push({ kind: `page:${hash(l.url, 8)}`, name: "Another page to save by hand", status: "found", url: l.url, why: l.why });
  }
  return { id: gov.id, agency: gov.name, state: gov.state, entity: gov.entity, read_on: on, docs: [...docs.values()], rules: [...rules.values()], wanted };
}
