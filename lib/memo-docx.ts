// The memo to purchasing and what goes with it, as one Word document. Built in the browser from what is on the page.
// Load it with import(): the library is large.

import { Document, Footer, HeadingLevel, Packer, PageBreak, PageNumber, Paragraph, TextRun } from "docx";
import { bullet, GREY, heading, LOOK, NAVY, PAGE, PALE, para, run, table, WIDTH } from "./brief-docx";
import { draftLines, memoOf, STATUS_WORD } from "./memo";
import type { Packet } from "./packet";
import { LAYER_LABEL } from "./rule-map";
import { usd } from "./shopper";

const WRITE = "______________________________";
const turn = () => new Paragraph({ children: [new PageBreak()] });

/** `drafts` carries the person's own edits, by the draft's kind. */
export function memoDocument(p: Packet, drafts: Record<string, string> = {}, example = false): Document {
  const m = memoOf(p);
  const lines = p.route.lines;
  return new Document({
    title: m.title,
    creator: m.from ?? p.agency?.name ?? "Agora",
    ...LOOK,
    sections: [
      {
        properties: PAGE,
        footers: { default: new Footer({ children: [new Paragraph({ children: [run(`Agora's records as of ${m.date}. State rules are research findings, not legal advice.  Page `, { size: 16, color: GREY }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: GREY })] })] }) },
        children: [
          ...(example ? [para("An example made by Agora. The purchase is made up, and this government did not write it.", { bold: true, after: 160 })] : []),
          para(m.record ? "PURCHASE RECORD" : "MEMO TO PURCHASING", { bold: true, color: NAVY, size: 18, after: 80 }),
          table([1100, WIDTH - 1100], [[m.record ? "For" : "To", m.to], ["From", m.from ?? WRITE], ["Date", m.date], ["About", m.title]].map(([k, v]) => [{ text: k }, { text: v, bold: true }])),
          new Paragraph({ heading: HeadingLevel.HEADING_1, spacing: { before: 280, after: 100 }, children: [run(m.ask)] }),
          para(m.why, { after: 160 }),
          ...(m.record && m.way ? [para(`“${m.way.quote}” ${m.way.cite}. ${m.way.source}.`, { color: GREY, size: 19 })] : []),
          table([2500, WIDTH - 2500], [
            [{ text: "Total", bold: true, fill: PALE }, { text: [m.cost ?? "No price yet", m.cost_note].filter(Boolean).join(". "), bold: true, fill: PALE }],
            ...lines.map((l) => [{ text: "Item" }, { text: `${l.quantity.toLocaleString("en-US")} × ${l.title}${l.sku ? ` (${l.sku})` : ""} at ${usd(l.unit_price)} / ${l.unit}` }]),
            ...m.facts.map((f) => [{ text: f.label }, { text: f.blank ? WRITE : f.value, bold: !f.blank }]),
          ]),
          ...(m.first.length ? [heading(m.record ? "To do" : "Before anything is ordered"), ...m.first.slice(0, 5).map((x) => bullet(x.text, `${x.label}.`))] : []),
          para("", { after: 320 }),
          ...m.signers.flatMap((s) => [para(`${WRITE}${WRITE}   Date ____________`, { after: 0 }), para(`${s.role}${s.name ? `, ${s.name}` : ""}`, { color: GREY, size: 19, after: 160 })]),
          ...(m.record ? (m.unknowns.length ? [heading("Not known yet"), ...m.unknowns.map((x) => bullet(x))] : []) : [
          turn(),
          ...(m.way
            ? [
                heading("What lets it be bought this way"),
                para(`${m.way.name}, ${m.way.whose}. ${m.way.covers}`),
                ...m.way.takes.map((x) => bullet(x, "Condition:")),
                ...m.way.not.map((x) => bullet(x, "Limit:")),
                para(`“${m.way.quote}” ${m.way.cite}. ${m.way.source}.`, { color: GREY, size: 19 }),
              ]
            : []),
          heading("Every rule on this purchase"),
          table(
            [1700, 1100, WIDTH - 2800],
            [
              ["Whose rule", "Status", "What it says"].map((text) => ({ text, bold: true, fill: PALE })),
              ...m.lines.map((l) => [{ text: LAYER_LABEL[l.layer] }, { text: STATUS_WORD[l.status], bold: l.status === "needed" || l.status === "confirm" }, { text: `${l.label}. ${l.text}${l.source ? ` (${l.source.label})` : ""}` }]),
            ],
          ),
          ...(p.check ? [para(`Fee on this contract: ${p.check.fee.text}.${p.check.fee.detail ? ` ${p.check.fee.detail}` : ""}`)] : []),
          para(m.basis, { color: GREY, size: 19 }),
          ...(m.overlaps.length ? [heading("Where the rules overlap"), ...m.overlaps.map((x) => bullet(x))] : []),
          heading("Options considered"),
          ...m.options.map((o) => bullet(o.why, `${o.label}.`)),
          ...(!m.options.length || p.verdict.cover === "none" ? m.looked.map((x) => bullet(x)) : []),
          heading("Not known yet"),
          ...m.unknowns.map((x) => bullet(x)),
          ...(m.notes.length ? [heading("Worth knowing"), ...m.notes.map((x) => bullet(x))] : []),
          heading("Sources"),
          para(m.sources.map((x) => x.replace(/\.$/, "")).join("; "), { size: 19 }),
          ]),
          ...p.drafts
            .filter((d) => d.kind !== "memo")
            .flatMap((d) => [
              turn(),
              para(d.label, { color: GREY, size: 19 }),
              ...draftLines(drafts[d.kind] ?? d.text).map((l) =>
                l.kind === "gap" ? para("", { after: 0, size: 12 }) : l.kind === "title" || l.kind === "heading" ? heading(l.text) : l.kind === "bullet" ? bullet(l.text) : new Paragraph({ spacing: { after: 60 }, children: [...(l.label ? [run(`${l.label}: `, { bold: true })] : []), run(l.text)] }),
              ),
            ]),
        ],
      },
    ],
  });
}

export const memoBlob = (p: Packet, drafts?: Record<string, string>, example?: boolean) => Packer.toBlob(memoDocument(p, drafts, example));
export const memoFilename = (p: Packet) => `${p.verdict.small ? "record" : "memo"}-${p.request.item.replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 50)}.docx`;
