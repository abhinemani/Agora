// A brief: one email and one short document made from whatever a person hands over (typed notes, a pasted email
// thread, attached files). The figures, contracts, rules and sources come from the purchase packet; the person's own
// statements are kept as quotes from what they gave and always said to be theirs. This file is rule-based, complete
// on its own, and safe to import in the browser. The model's part is lib/brief-ai.ts.

import type { Packet } from "./packet";
import { usd } from "./shopper";
import type { CheckAnswer, FundingAnswer } from "./types";

export const AUDIENCES = ["leadership", "council", "finance", "purchasing"] as const;
export type Audience = (typeof AUDIENCES)[number];
export const AUDIENCE_LABEL: Record<Audience, string> = {
  leadership: "Leadership",
  council: "Council or board",
  finance: "Finance",
  purchasing: "Purchasing",
};

export const SAID_KINDS = ["need", "deadline", "money", "constraint", "history", "preference"] as const;
/** Something the person's material says, with the passage it says it in. */
export interface Said {
  kind: (typeof SAID_KINDS)[number];
  point: string;
  quote: string;
}

/** The one question asked before writing, only when the answer would change the outcome. */
export interface BriefQuestion {
  about: "quantity" | "funding";
  text: string;
}

/** What Agora took from the material, sent back to the page. The material itself isn't kept. */
export interface BriefStart {
  request_id: string;
  need: string;
  quantity: number;
  said: Said[];
  /** Other purchases the material mentions. A brief covers one. */
  also: string[];
  /** What the reading had to leave out or assume, in sentences. */
  notes: string[];
  audience: Audience;
  question: BriefQuestion | null;
}

export interface BriefEmail {
  subject: string;
  body: string;
}

/** The two passages of the document a person may reword. Everything else in it is laid out from the records. */
export interface BriefProse {
  situation: string;
  recommendation: string;
}

export interface Brief {
  /** Null for a brief about a contract that is ending, which has no request and no packet. */
  request_id: string | null;
  audience: Audience;
  agency: string | null;
  from: string | null;
  item: string;
  title: string;
  decision: string;
  email: BriefEmail;
  prose: BriefProse;
  /** Label and value: what the reader is deciding on. */
  facts: { label: string; value: string }[];
  lines: { title: string; quantity: number; unit: string; unit_price: number; amount: number }[];
  total: number | null;
  price_basis: string;
  /** Said in place of the cost table, where there is nothing to add up. */
  cost_note?: string;
  /** The contract check, line by line, for a contract that would replace another. */
  checks?: { label: string; answer: CheckAnswer | null; text: string }[];
  options: { label: string; why: string }[];
  next: string[];
  gaps: string[];
  /** For the person writing it, shown on the page only. */
  unread: string[];
  said: Said[];
  sources: string[];
  written_by: "template" | "llm";
  log_id?: string;
  built_at: string;
}

export const ANSWER: Record<CheckAnswer, string> = { yes: "Yes", no: "No", unconfirmed: "Not confirmed" };

/** An email stays short enough to be read on a phone. */
export const EMAIL_WORDS = 150;
export const words = (s: string) => s.split(/\s+/).filter(Boolean).length;
const stop = (s: string) => s.trim().replace(/[.\s]*$/, ".");
export const longDay = (iso: string) => new Date(iso).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

const FUNDED: Record<FundingAnswer, string> = { yes: "Grant or federal money", no: "The agency's own money", not_sure: "Not settled" };

/** "40 folding tables", or "40 × folding table" where the item is named in the singular. */
const howMuch = (n: number, item: string) => (n <= 1 ? item : `${n.toLocaleString("en-US")} ${/[^s]s$/i.test(item) ? "" : "× "}${item}`);

/** What the brief asks its reader to do. */
export function decisionFor(p: Packet, audience: Audience): string {
  const what = howMuch(p.request.quantity, p.request.item);
  const cost = p.route.total !== null ? ` at ${usd(p.route.total)}` : "";
  const v = p.verdict;
  if (v.kind === "act_first") {
    const step = v.join ? `join ${v.join.coop}` : "clear the contract for use";
    return audience === "purchasing" ? `Confirm whether the agency can ${step}, so it can buy ${what}${cost}.` : `Agree that purchasing should look at whether to ${step}, so the agency can buy ${what}${cost}.`;
  }
  if (v.kind === "purchasing") return audience === "purchasing" ? `Take on the purchase of ${what}${cost}.` : `Agree to send the purchase of ${what}${cost} to purchasing.`;
  if (v.kind === "quotes") return `Agree to ask suppliers for quotes on ${what}. No order is placed until they are compared.`;
  if (audience === "finance") return `Confirm the money is available for ${what}${cost}.`;
  return `Approve ${what}${cost}.`;
}

/** A note about what Agora didn't read. It is for the person writing the brief, not for whoever receives it. */
const UNREAD = /\bread\b/;

/** What nobody has settled yet: from the packet's unknowns, the material, and the request itself. */
function gapsFor(p: Packet, start: Pick<BriefStart, "notes" | "also">): string[] {
  const gaps = start.notes.filter((n) => !UNREAD.test(n));
  if (start.also.length) gaps.push(`The notes also mention ${start.also.join(", ")}. This brief covers only ${p.request.item}.`);
  if (p.route.total === null) gaps.push("No total. Agora holds no price for this, so the cost comes from a quote.");
  if (!p.request.needed_by) gaps.push("The date it is needed by was not given.");
  if (!p.request.funding || p.request.funding === "not_sure") gaps.push("Whether grant or federal money pays for any of it. If it does, stricter rules apply.");
  for (const w of p.verdict.state_warnings) gaps.push(stop(w.text));
  gaps.push(...p.verdict.notes.map(stop), ...p.unknowns.filter((u) => u !== "Nothing flagged.").map(stop));
  return [...new Set(gaps)].slice(0, 8);
}

/** The whole brief from the records, with no model. */
export function briefTemplate(p: Packet, start: Pick<BriefStart, "said" | "notes" | "also">, audience: Audience, priceBasis: string): Brief {
  const decision = decisionFor(p, audience);
  // Before quotes are in, the one price on file is a guide and not the cost.
  const cost = p.route.total === null ? null : p.verdict.kind === "quotes" ? `About ${usd(p.route.total)}, at the one price on file. The quotes set the final cost.` : usd(p.route.total);
  const gaps = gapsFor(p, start);
  // The email already leaves the date blank and gives the missing total; its one open point is something else.
  const open = gaps.find((g) => !/^(The date|No total)/.test(g));
  const who = p.agency?.name ?? "The agency";
  const why = start.said.filter((s) => s.kind === "need" || s.kind === "constraint" || s.kind === "deadline").slice(0, 3);
  const under = p.route.contract ? `${p.route.contract}${p.route.supplier ? `, held by ${p.route.supplier}` : ""}` : null;
  // Off contract, a supplier with a price on file is one to ask, not the one chosen.
  const unchosen = p.verdict.kind === "quotes" && !p.route.contract;
  const facts = [
    { label: "Decision", value: decision },
    { label: "Cost", value: cost ?? "To be set by quote" },
    { label: "Supplier", value: unchosen ? "To be chosen from the quotes" : (p.route.supplier ?? "Not chosen") },
    { label: "Contract", value: p.route.contract ?? "None" },
    { label: "When needed", value: p.request.needed_by?.replace(/^./, (c) => c.toUpperCase()) ?? "Not given" },
    { label: "Paid from", value: p.request.funding ? FUNDED[p.request.funding] : "Not given" },
    { label: "Approver", value: p.verdict.approver },
  ];
  const situation = [`${who} needs ${howMuch(p.request.quantity, p.request.item)}${p.request.needed_by ? ` (${p.request.needed_by})` : ""}.`, ...(why.length ? [`According to the requester: ${why.map((s) => stop(s.point)).join(" ")}`] : [])].join(" ");
  const recommendation = [stop(`${p.verdict.label}: ${p.verdict.reason}`), ...(under ? [`The route is ${stop(under)}`] : []), `Before ordering: ${stop(p.route.needed)}`].join(" ");
  const email: BriefEmail = {
    subject: `Decision needed: ${p.request.item}`,
    body: [
      "Hello,",
      "",
      `I need a decision. ${decision}`,
      "",
      `Cost: ${cost ?? "to be set by quote"}`,
      ...(under ? [`Contract: ${under}`] : []),
      `When needed: ${p.request.needed_by ?? "[Date]"}`,
      "",
      `${stop(p.verdict.reason)}`,
      ...(open ? ["", `Still open: ${open}`] : []),
      "",
      "Please reply by [Date]. A short document with the options, the cost and the sources is attached.",
      "",
      "Thank you,",
      p.made_by ?? "[Your name]",
    ].join("\n"),
  };
  return {
    request_id: p.request.id,
    audience,
    agency: p.agency?.name ?? null,
    from: p.made_by,
    item: p.request.item,
    title: `${p.request.item.replace(/^./, (c) => c.toUpperCase())}: decision brief`,
    decision,
    email,
    prose: { situation, recommendation },
    facts,
    lines: p.route.lines.map((l) => ({ title: l.title, quantity: l.quantity, unit: l.unit, unit_price: l.unit_price, amount: l.amount })),
    total: p.route.total,
    price_basis: priceBasis,
    options: p.others.slice(0, 4).map((o) => ({ label: o.label, why: o.why })),
    next: p.verdict.next.slice(0, 5).map((n) => n.replace(/ from here\.$/, " in Agora.")),
    gaps,
    unread: start.notes.filter((n) => UNREAD.test(n)),
    said: start.said.slice(0, 8),
    sources: p.sources.slice(0, 8).map((s) => s.label),
    written_by: "template",
    built_at: p.built_at,
  };
}

/** The one question worth asking: how many, when a price turns on it; otherwise who pays, when that changes the verdict. */
export function questionFor(q: { quantityStated: boolean; priced: boolean; fundingStated: boolean; fundingChangesIt: boolean }): BriefQuestion | null {
  if (!q.quantityStated && q.priced) return { about: "quantity", text: "How many are needed?" };
  if (!q.fundingStated && q.fundingChangesIt) return { about: "funding", text: "Does grant or federal money pay for any of it?" };
  return null;
}

/** The sentence that asks for something, for when no model reads the notes: the first that says so, or the first line. */
export function needSentence(material: string): string {
  const lines = material.split(/\n+|(?<=[.!?])\s+/).map((s) => s.trim()).filter((s) => s.length > 3 && !/^(from|to|cc|bcc|sent|date|subject|re|fwd?):/i.test(s) && !/^-{2,}/.test(s) && !/^(hi|hello|dear|thanks|thank you)\b[^.]{0,30}$/i.test(s));
  const asks = lines.find((s) => /\b(need(s|ed)?|buy|purchase|order|looking for|replace|want(s)? to get|quote for)\b/i.test(s) && /[a-z]{3}/i.test(s));
  return (asks ?? lines[0] ?? material).slice(0, 300);
}

/** The thing asked for in that sentence: "The rec center needs 40 folding tables before June" gives "40 folding tables before June". */
export const askedFor = (sentence: string) => sentence.match(/\b(?:needs?|needed|want(?:s|ed)? to (?:buy|get|order|purchase)|looking (?:for|to buy)|buy(?:ing)?|purchas(?:e|ing)|replac(?:e|ing)|order(?:ing)?|quotes? for)\s+(?:to (?:buy|purchase|order|replace)\s+)?(\S.{2,})$/i)?.[1] ?? sentence;
/** When it is needed, where a sentence says "before" or "by" a time. */
export const neededBy = (sentence: string) => sentence.match(/\b(?:before|by|no later than)\s+(?:the\s+|end of\s+|early\s+|late\s+|mid-?\s*)*(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|spring|summer|fall|winter|next|this|school|year|\d)[^.,;()]{0,40}/i)?.[0].trim() ?? null;

/** A link that opens the person's own mail app with the email filled in. Nothing is sent from Agora. */
export const mailto = (e: BriefEmail) => `mailto:?subject=${encodeURIComponent(e.subject)}&body=${encodeURIComponent(e.body.replace(/\n/g, "\r\n"))}`;
