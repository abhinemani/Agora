// The brief as a Word document. It is built in the person's browser from what is on the page, their edits included, so
// nothing is sent back to make it. Load it with import(): the library is large.

import { AlignmentType, BorderStyle, Document, Footer, HeadingLevel, LevelFormat, Packer, PageNumber, Paragraph, ShadingType, Table, TableCell, TableRow, TextRun, WidthType } from "docx";
import { ANSWER, AUDIENCE_LABEL, longDay, type Brief } from "./brief";
import { usd } from "./shopper";

// Letter paper with one-inch margins: 6.5 inches of text, in twentieths of a point.
export const WIDTH = 9360;
export const NAVY = "162E51";
const RULE = "C9C9C9";
export const PALE = "F0F4F8";
export const GREY = "565C65";

const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const thin = { style: BorderStyle.SINGLE, size: 4, color: RULE };
const rows = { top: none, bottom: thin, left: none, right: none };
const pad = { top: 60, bottom: 60, left: 100, right: 100 };

export const run = (text: string, o: { bold?: boolean; color?: string; size?: number; italics?: boolean } = {}) => new TextRun({ text, ...o });
export const para = (text: string, o: { after?: number; bold?: boolean; color?: string; size?: number; right?: boolean } = {}) =>
  new Paragraph({ spacing: { after: o.after ?? 120 }, alignment: o.right ? AlignmentType.RIGHT : AlignmentType.LEFT, children: [run(text, o)] });
export const heading = (text: string) => new Paragraph({ heading: HeadingLevel.HEADING_2, keepNext: true, spacing: { before: 220, after: 80 }, children: [run(text)] });
export const bullet = (text: string, lead?: string) => new Paragraph({ numbering: { reference: "points", level: 0 }, spacing: { after: 60 }, children: [...(lead ? [run(`${lead} `, { bold: true })] : []), run(text)] });
const passages = (text: string) => text.split(/\n+/).filter((s) => s.trim()).map((s) => para(s.trim()));

export function table(widths: number[], body: { text: string; bold?: boolean; right?: boolean; fill?: string }[][]) {
  return new Table({
    width: { size: WIDTH, type: WidthType.DXA },
    columnWidths: widths,
    rows: body.map(
      (cells, i) =>
        new TableRow({
          cantSplit: true,
          tableHeader: i === 0 && cells.every((c) => c.fill),
          children: cells.map((c, j) => new TableCell({ width: { size: widths[j], type: WidthType.DXA }, borders: rows, margins: pad, ...(c.fill ? { shading: { fill: c.fill, type: ShadingType.CLEAR, color: "auto" } } : {}), children: [para(c.text, { after: 0, bold: c.bold, right: c.right })] })),
        }),
    ),
  });
}

/** The type and bullets every document Agora writes shares. */
export const LOOK = {
  styles: {
    default: {
      document: { run: { font: "Calibri", size: 21 } },
      heading1: { run: { font: "Calibri", size: 36, bold: true, color: NAVY }, paragraph: { spacing: { after: 60 } } },
      heading2: { run: { font: "Calibri", size: 25, bold: true, color: NAVY } },
    },
  },
  numbering: { config: [{ reference: "points", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2022", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 360, hanging: 240 } } } }] }] },
};

export const PAGE = { page: { size: { width: 12240, height: 15840 }, margin: { top: 1200, bottom: 1100, left: 1440, right: 1440 } } };

export function briefDocument(b: Brief): Document {
  const by = [b.agency, b.from ? `Prepared by ${b.from}` : null, `For ${AUDIENCE_LABEL[b.audience].toLowerCase()}`, longDay(b.built_at)].filter(Boolean).join("  |  ");
  const head = (...xs: string[]) => xs.map((text, i) => ({ text, bold: true, fill: PALE, right: i > 0 }));
  return new Document({
    title: b.title,
    creator: b.from ?? b.agency ?? "Agora",
    ...LOOK,
    sections: [
      {
        properties: PAGE,
        footers: { default: new Footer({ children: [new Paragraph({ children: [run(`Prices, contracts and rules are from Agora's records as of ${longDay(b.built_at)}. State rules are research findings, not legal advice.  Page `, { size: 16, color: GREY }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: GREY })] })] }) },
        children: [
          new Paragraph({ heading: HeadingLevel.HEADING_1, children: [run(b.title)] }),
          para(by, { color: GREY, size: 19, after: 200 }),
          table([1900, WIDTH - 1900], b.facts.map((f) => [{ text: f.label, bold: true }, { text: f.value, bold: f.label === "Decision" }])),
          heading("Situation"),
          ...passages(b.prose.situation),
          heading("Recommendation"),
          ...passages(b.prose.recommendation),
          ...(b.next.length ? [heading("What happens next"), ...b.next.map((n) => bullet(n))] : []),
          ...(b.checks?.length ? [heading("Can the agency use the replacement?"), table([2500, 1500, WIDTH - 4000], b.checks.map((c) => [{ text: c.label, bold: true }, { text: c.answer ? ANSWER[c.answer] : "", bold: c.answer !== "yes" }, { text: c.text }]))] : []),
          heading("Cost"),
          ...(b.cost_note ? [para(b.cost_note)] : b.lines.length
            ? [
                table(
                  [4860, 1100, 1700, 1700],
                  [head("Item", "Quantity", "Unit price", "Amount"), ...b.lines.map((l) => [{ text: l.title }, { text: l.quantity.toLocaleString("en-US"), right: true }, { text: `${usd(l.unit_price)} / ${l.unit}`, right: true }, { text: usd(l.amount), right: true }]), ...(b.total !== null ? [[{ text: "Total", bold: true }, { text: "" }, { text: "" }, { text: usd(b.total), bold: true, right: true }]] : [])],
                ),
                para(`Price basis: ${b.price_basis}`, { color: GREY, size: 19 }),
              ]
            : [para("No price is on file. The cost will come from a quote.")]),
          ...(b.options.length ? [heading("Other options considered"), ...b.options.map((o) => bullet(o.why, `${o.label}.`))] : []),
          ...(b.gaps.length ? [heading("What is not known"), ...b.gaps.map((g) => bullet(g))] : []),
          ...(b.said.length ? [heading("What the requester provided"), para("Taken from the requester's own notes. Agora has not checked these.", { color: GREY, size: 19 }), ...b.said.map((s) => bullet(`\u201c${s.quote}\u201d`))] : []),
          heading("Sources"),
          para(`${b.sources.map((x) => x.replace(/\.$/, "")).join("; ")}.`, { size: 19 }),
        ],
      },
    ],
  });
}

export const briefBlob = (b: Brief) => Packer.toBlob(briefDocument(b));
export const briefBuffer = (b: Brief) => Packer.toBuffer(briefDocument(b));
export const briefFilename = (b: Brief) => `${b.title.replace(/[^\w]+/g, "-").replace(/^-+|-+$/g, "").toLowerCase().slice(0, 60)}.docx`;
