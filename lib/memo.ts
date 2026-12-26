// The memo a buyer sends to central purchasing. Page one is the decision: what to approve, what it costs, who sells it
// and on what contract, what has to happen first, and where to sign. Page two is the proof: every rule on the purchase
// (lib/rule-map.ts), met or not, with its source, then the options and what nobody knows yet. By rules only, from the
// packet; it never calls anything settled that isn't. The page, the printed copy, the Word file and the plain-text draft
// all read this one value. Client-safe.

import { countWord } from "./buying-rules";
import type { Packet } from "./packet";
import { usd } from "./shopper";
import { plainFlags } from "./route-words";
import type { RuleLine } from "./rule-map";
import type { FundingAnswer, RequestDetails } from "./types";

export interface MemoFact {
  label: string;
  value: string;
  /** Nobody has said yet. The page asks for it, and the printed copy leaves a line to write on. */
  blank?: boolean;
}
export interface Memo {
  /** A purchase staff can make from anyone: nobody has to decide anything, so it is a one-page record for the file. */
  record: boolean;
  title: string;
  to: string;
  from: string | null;
  date: string;
  /** What the reader is asked to do, in one sentence. */
  ask: string;
  /** Shown beside the ask: "$10,560", "About $11,800", or null when nothing has a price. */
  cost: string | null;
  cost_note: string | null;
  facts: MemoFact[];
  why: string;
  /** What has to happen before anything is ordered. */
  first: { label: string; text: string }[];
  signers: { role: string; name: string | null }[];
  /** The rule the purchase rests on: what it allows, what it takes, and what would rule it out. */
  way: { name: string; whose: string; covers: string; takes: string[]; not: string[]; quote: string; cite: string; source: string; url: string; seen: string | null } | null;
  lines: RuleLine[];
  overlaps: string[];
  basis: string;
  options: { label: string; why: string }[];
  /** Where Agora looked, when it found no other option to compare. */
  looked: string[];
  notes: string[];
  unknowns: string[];
  sources: string[];
}

/** The details only the requester has, in the order the page asks for them. */
export const DETAIL_FIELDS = [
  { key: "department", label: "Department", hint: "Who will use it" },
  { key: "purpose", label: "What it's for", hint: "One sentence purchasing can repeat" },
  { key: "needed_by", label: "Needed by", hint: "A date, or the event it's for" },
  { key: "deliver_to", label: "Deliver to", hint: "Building and address" },
  { key: "account_code", label: "Account code", hint: "The budget line that pays" },
] as const satisfies readonly { key: keyof RequestDetails; label: string; hint: string }[];

const FUNDED: Record<FundingAnswer, string> = { yes: "Yes", no: "No", not_sure: "Not sure. Purchasing to confirm" };
const stop = (s: string) => s.trim().replace(/[.\s]*$/, ".");
/** A sentence that starts with a record's own words may start in lower case. */
const sentences = (s: string) => cap(s.replace(/(\byet\. )([a-z])/g, (_, a, b) => a + b.toUpperCase()));
const cap = (s: string) => s.replace(/^./, (c) => c.toUpperCase());
const day = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
/** "40 folding tables", "a submersible drone", "office furniture". */
export const amountOf = (n: number, item: string) => (n <= 1 ? (/s$|(furniture|equipment|software|hardware|clothing|paper|fuel|gasoline|diesel|gravel|asphalt|concrete|salt|training|maintenance|work|repair|cleaning|landscaping|consulting|insurance|lumber|signage|fencing|lighting|flooring|roofing|paving|food|ink|toner|paint|mulch|sand)$|^(an?|the|one)\b/i.test(item) ? item : `${/^[aeiou]/i.test(item) ? "an" : "a"} ${item}`) : `${n.toLocaleString("en-US")} ${/[^s]s$/i.test(item) ? "" : "× "}${item}`);

/** One full stop, after a name like "National Furniture Co." too. */
const askOf = (p: Packet) => stop(request(p));

function request(p: Packet): string {
  const v = p.verdict;
  const what = amountOf(p.request.quantity, p.request.item);
  const from = p.route.supplier ? ` from ${p.route.supplier}` : "";
  const on = p.route.contract ? ` on ${p.route.contract}` : "";
  const at = p.route.total !== null ? ` for ${usd(p.route.total)}` : "";
  if (v.small) return v.amount === null ? `Get one price for ${what}, ${v.small.limit}.` : `Buy ${what} from ${v.small.from}, for about ${usd(v.amount)}.`;
  if (v.cover === "none" || (v.kind === "purchasing" && v.cover === "off_contract")) return `Start a solicitation for ${what}.`;
  if (v.cover === "join" && v.kind !== "quotes") return `Decide whether ${p.agency?.name ?? "the agency"} can use ${v.join?.coop ?? "this contract"} to buy ${what}${from}.`;
  if (v.kind === "quotes") {
    if (v.cover === "open") return `Get a price for ${what}${from}${on}.`;
    const n = p.quotes_needed;
    return p.quotes ? `Choose from the quotes for ${what}.` : `Ask for ${n === null ? "" : `${countWord(n)} `}quote${n === 1 ? "" : "s"} on ${what}.`;
  }
  const buy = p.route.total === null ? `use of ${p.route.contract ?? "this route"} for ${what}${from}, at a price still to be quoted` : `${what}${from}${on}${at}`;
  if (v.kind === "staff") return `Order ${what}${from}${on}${at}.`;
  if (v.gate) return `Confirm this contract meets ${v.gate}'s condition, then approve ${what}${from}${on}${at}.`;
  if (p.request.funding === "yes") return `Confirm the federal terms, then approve ${buy}.`;
  if (p.request.funding === "not_sure") return `Confirm what money pays, then approve ${buy}.`;
  return `Approve ${buy}.`;
}

export function memoOf(p: Packet): Memo {
  const v = p.verdict;
  const d = p.request.details ?? {};
  const map = p.map;
  const total = p.route.total;
  const starting = (!v.small && v.cover === "none") || (v.kind === "purchasing" && v.cover === "off_contract");
  const unchosen = v.small !== null || (v.kind === "quotes" && v.cover !== "open");
  const said = (value: string | null | undefined) => ({ value: value ?? "", blank: !value });
  const agency = p.agency?.name ?? "The agency";
  const demo = Boolean(p.check?.lines.some((l) => /demo/i.test(l.source?.label ?? "")));

  const facts: MemoFact[] = [
    { label: "What it's for", ...said(d.purpose) },
    { label: "Supplier", value: starting || unchosen ? "To be chosen" : (p.route.supplier ?? "To be chosen") },
    { label: "Contract", value: starting ? "None fits" : v.small ? "None needed" : unchosen && v.cover === "join" ? "None in place" : `${p.route.contract ?? "None"}${demo ? " (an invented record, for demonstration)" : ""}` },
    ...(p.relied ? [{ label: "Allowed by", value: `${p.relied.name} (${p.relied.gov ?? "state law"}, ${p.relied.cite})${v.amount === null && p.relied.max !== null ? ", if the price fits" : v.gate ? ", if its condition is met" : ""}` }] : []),
    { label: "Price basis", value: total !== null ? p.price_basis : v.amount_stated ? "The requester's own figure" : "No price on file" },
    { label: "Needed by", ...said(d.needed_by ?? p.request.needed_by) },
    { label: "Deliver to", ...said(d.deliver_to) },
    { label: "Grant or federal money", ...said(p.request.funding && FUNDED[p.request.funding]) },
    { label: "Account code", ...said(d.account_code) },
  ];

  // What a person must do before ordering, most binding first. The approval itself is the signature block.
  const waiting = map.lines.filter((l) => l.layer !== "approval" && l.id !== "state-row" && l.label !== "What it would need off contract" && !(starting && l.id === "agency-unpriced") && (l.status === "needed" || l.status === "confirm"));
  const first = [...waiting.filter((l) => l.status === "needed"), ...waiting.filter((l) => l.status === "confirm")].map((l) => ({ label: l.label, text: sentences(l.text) }));

  const blanks = facts.filter((f) => f.blank && f.label !== "Grant or federal money").map((f) => f.label.charAt(0).toLowerCase() + f.label.slice(1));
  const unknowns = [
    ...(total === null && !v.amount_stated && !p.unknowns.some((u) => /^What this will cost/.test(u)) ? ["What it will cost. Agora holds no price for it."] : []),
    ...(!p.request.funding ? ["Whether grant or federal money pays for it. That can change the rules."] : p.request.funding === "not_sure" ? ["Whether grant or federal money pays for it. The requester isn't sure."] : []),
    ...(blanks.length ? [`From the requester: ${blanks.join(", ")}.`] : []),
    ...(p.agency ? [] : ["Which agency is buying. The rules here are typical ones until it is known."]),
    ...p.unknowns.map(stop),
    ...map.missing.map(stop),
  ];

  const r = p.relied ?? null;
  const way: Memo["way"] = r && {
    name: r.name,
    whose: r.gov ?? "State law",
    covers: stop(r.covers),
    takes: [...r.conditions.map((l) => stop(l.text)), ...(r.approver ? [stop(r.approver.text)] : []), ...r.papers.map((l) => stop(l.text))],
    not: r.limits.map((l) => stop(l.text)),
    quote: r.quote,
    cite: r.cite,
    source: r.source.label,
    url: r.source.url,
    seen: r.how === "excerpt" ? "Seen only in a search excerpt. Read the code itself before relying on it." : r.asks,
  };

  if (v.small) return recordOf({ p, facts, first, unknowns, way });
  return {
    record: false,
    title: cap(p.request.quantity <= 1 ? p.request.item : amountOf(p.request.quantity, p.request.item)),
    to: `Purchasing${p.agency ? `, ${p.agency.name}` : ""}`,
    from: [p.made_by ?? d.from, (p.made_by ?? d.from) && p.request.department].filter(Boolean).join(", ") || null,
    date: day(p.built_at),
    ask: askOf(p),
    cost: total === null ? (v.amount_stated ? `About ${usd(v.amount!)}` : null) : unchosen && !p.quotes ? `About ${usd(total)}` : usd(total),
    cost_note: v.amount_stated ? "The requester's own figure. The order sets the final cost." : total === null ? "The price comes from a quote or a bid." : unchosen && !p.quotes ? "At the one price on file. The quotes set the final cost." : null,
    facts,
    why: `${v.answer}. ${stop(v.reason)}`,
    first,
    signers: [
      { role: "Requested by", name: p.made_by ?? d.from ?? null },
      { role: map.vote ? `Approved by the ${map.approver.replace(/^(?!Board|Commissioners)./, (c) => c.toLowerCase())}, by vote` : map.approver_known ? `Approved by: ${map.approver}` : "Approved by (purchasing to name)", name: null },
    ],
    way,
    lines: map.lines.map((l) => ({ ...l, text: sentences(l.text) })),
    overlaps: map.overlaps,
    basis: p.rules_basis,
    options: p.others.map((o) => ({ label: o.label, why: stop(o.why) })),
    looked: p.looked,
    notes: [...v.notes.map(stop), ...v.state_warnings.map((w) => `${stop(w.text)} State research says: “${plainFlags(w.state_text)}” Source: ${plainFlags(w.source)}.`)],
    unknowns: [...new Set(unknowns)].length ? [...new Set(unknowns)] : [`Nothing Agora can see. ${agency}'s own knowledge of the supplier isn't in its records.`],
    sources: p.sources.map((s) => (s.n === null ? s.label : `Ref ${s.n}. ${s.label}`)),
  };
}

export const STATUS_WORD: Record<RuleLine["status"], string> = { met: "Met", needed: "To do", confirm: "To check", info: "Note", blocked: "Not allowed" };

/** The record of a small purchase: what was bought and for how much, the rule that allows it, and what to keep with it. It
 * leaves out the proof purchasing would want, since nothing goes to purchasing. */
function recordOf({ p, facts, first, unknowns, way }: { p: Packet; facts: MemoFact[]; first: Memo["first"]; unknowns: string[]; way: Memo["way"] }): Memo {
  const v = p.verdict;
  const by = p.made_by ?? p.request.details?.from ?? null;
  const has = (label: string) => facts.find((f) => f.label === label)!;
  const money = v.sure ? [] : [{ label: "The agency's own limit", text: `Agora hasn't read it. Check that a purchase ${v.small!.limit} needs no quotes.` }];
  return {
    record: true,
    title: cap(p.request.quantity <= 1 ? p.request.item : amountOf(p.request.quantity, p.request.item)),
    to: `The file${p.agency ? `, ${p.agency.name}` : ""}`,
    from: [by, by && p.request.department].filter(Boolean).join(", ") || null,
    date: day(p.built_at),
    ask: askOf(p),
    cost: v.amount === null ? null : `About ${usd(v.amount)}`,
    cost_note: v.amount === null ? `Any price ${v.small!.limit} can be bought this way.` : "The requester's own figure. The receipt sets the final cost.",
    facts: [has("What it's for"), { label: "Bought from", value: "", blank: true }, ...facts.filter((f) => f.label === "Allowed by"), has("Grant or federal money"), has("Account code")],
    why: `${v.answer}. ${stop(v.reason)}`,
    first: [...money, ...first.filter((x) => /federal|grant|quotes start/i.test(x.label)), { label: "Keep with this", text: "The receipt or invoice, and the price that was found." }],
    signers: [{ role: "Bought by", name: by }],
    way,
    lines: [],
    overlaps: [],
    basis: p.rules_basis,
    options: [],
    looked: [],
    notes: v.notes.map(stop),
    unknowns: [...new Set(unknowns.filter((u) => /^Which agency/.test(u) || (v.amount === null && /^What (it|this) will cost/.test(u))))],
    sources: way ? [way.source] : [],
  };
}

/** The memo in plain text, for an email or a system that takes nothing else. */
export function memoText(m: Memo): string {
  const list = (xs: string[]) => xs.map((x) => `  - ${x}`);
  if (m.record)
    return [
      "PURCHASE RECORD",
      "",
      `For: ${m.to}`,
      `From: ${m.from ?? "[Your name, department]"}`,
      `Date: ${m.date}`,
      `Subject: ${m.title}`,
      "",
      `${m.ask} ${m.why}`,
      "",
      ...m.facts.map((f) => `  ${f.label}: ${f.blank ? `[${f.label}]` : f.value}`),
      `  Total: ${m.cost ?? "[Total]"}`,
      ...(m.way ? ["", "The rule", `  ${m.way.name}, ${m.way.whose}: ${m.way.covers}`, `  “${m.way.quote}” ${m.way.cite}`] : []),
      "",
      "To do",
      ...list(m.first.map((x) => `${x.label}: ${x.text}`)),
      ...(m.unknowns.length ? ["", "Not known yet", ...list(m.unknowns)] : []),
    ].join("\n");
  return [
    "MEMORANDUM",
    "",
    `To: ${m.to}`,
    `From: ${m.from ?? "[Your name, department]"}`,
    `Date: ${m.date}`,
    `Subject: ${m.title}`,
    "",
    "1. Decision needed",
    `  ${m.ask}`,
    `  ${m.why}`,
    "",
    "2. The purchase",
    ...m.facts.map((f) => `  ${f.label}: ${f.blank ? `[${f.label}]` : f.value}`),
    `  Total: ${m.cost ?? "to be set by quote"}`,
    "",
    ...(m.first.length ? ["3. Before anything is ordered", ...list(m.first.map((x) => `${x.label}: ${x.text}`)), ""] : []),
    ...(m.way ? ["What lets it be bought this way", `  ${m.way.name}, ${m.way.whose}: ${m.way.covers}`, ...list([...m.way.takes, ...m.way.not.map((x) => `Limit: ${x}`), `“${m.way.quote}” ${m.way.cite}`]), ""] : []),
    `${m.first.length ? 4 : 3}. Options considered`,
    ...list(m.options.length ? m.options.map((o) => `${o.label}. ${o.why}`) : m.looked),
    "",
    `${m.first.length ? 5 : 4}. What is not known`,
    ...list(m.unknowns),
  ].join("\n");
}

// ------------------------------------------------------------------ the drafts that go with it

export interface DraftLine {
  kind: "title" | "heading" | "bullet" | "field" | "text" | "gap";
  label?: string;
  text: string;
}

/** A plain-text draft as the pieces a page or a Word file sets in type. The words are untouched. */
export function draftLines(text: string): DraftLine[] {
  return text.split("\n").map((raw): DraftLine => {
    const s = raw.trim();
    if (!s) return { kind: "gap", text: "" };
    if (/^[A-Z][A-Z ()]{4,}$/.test(s)) return { kind: "title", text: s };
    if (/^\d+\. \S/.test(raw) && s.length < 60) return { kind: "heading", text: s };
    if (/^\s+- /.test(raw)) return { kind: "bullet", text: s.slice(2) };
    const field = /^([A-Z][^:.?“"[\]]{1,40}):\s+(\S.*)$/.exec(s);
    return field ? { kind: "field", label: field[1], text: field[2] } : { kind: "text", text: s };
  });
}
