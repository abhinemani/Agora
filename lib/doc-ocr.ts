// Scanned contract documents into searchable text. A PDF with no text layer (a signed agreement, an
// amendment printed and scanned) is split into short runs of pages, and Claude transcribes each run
// through structured() (lib/llm.ts). What it returns is checked page by page: a page must be one of
// the pages sent, appear once, and carry text; anything else is dropped. The text goes into the
// document store marked as read from a scan (lib/doc-ingest.ts). Server-only.

import { degrees, PDFDocument } from "pdf-lib";
import * as z from "zod/v4";
import type { Page } from "./docs";
import { pieces, SCAN_MODEL, structured } from "./llm";

/** Pages per request: enough to keep the request count down, few enough that a dense run of price tables fits the answer. */
const RUN = 10;
/** And while a person waits. */
const SHORT_RUN = 4;
const MAX_PAGES = 600;

const SYSTEM =
  `You transcribe scanned government contract documents into plain text, so they can be searched.\n` +
  `- Transcribe every page you're given, in reading order, exactly as printed: numbers, prices, dates, names, part and contract numbers and punctuation as they appear.\n` +
  `- Keep each table row on one line, with cells separated by " | ".\n` +
  `- Don't summarize, correct, translate, reorder or add anything, and don't describe the page. Write [illegible] for words you can't read.\n` +
  `- A blank page, or one with only a signature, initials or a stamp: give what is printed (a name under a signature line, a date), or an empty string, and set legible to false.`;

const Schema = z.object({
  pages: z.array(
    z.object({
      page: z.number().int().describe("The page's number within this file, starting at 1."),
      text: z.string().describe("Everything printed on the page, transcribed."),
      legible: z.boolean().describe("False for a blank page, or one with only a signature, initials or a stamp."),
    }),
  ),
});

export interface ScanReading {
  pages: Page[];
  /** Pages in the file, and how many of them came back with text. */
  page_count: number;
  read: number;
  /** Pages in the whole file, when only some of them were asked for. */
  total?: number;
  /** Runs the model didn't answer (a failed call, an answer too long). */
  failed_runs: number;
}

/** Check one run's pages: each must be one of the pages sent, come back once, and carry text or be marked blank.
 * Returns the pages with text (renumbered to the original document), how many pages passed, and what failed. */
export function checkRun(out: z.infer<typeof Schema>, count: number, first: number): { kept: Page[]; passed: number; problems: string[] } {
  const seen = new Set<number>();
  const kept: Page[] = [];
  const problems: string[] = [];
  let passed = 0;
  for (const p of out.pages) {
    if (p.page < 1 || p.page > count) {
      problems.push(`page ${p.page} isn't one of the ${count} pages sent`);
      continue;
    }
    if (seen.has(p.page)) {
      problems.push(`page ${p.page} came back twice`);
      continue;
    }
    seen.add(p.page);
    const text = p.text.replace(/\u0000/g, "").trim();
    const hasText = text.replace(/\[illegible\]/gi, "").replace(/\s/g, "").length >= 3;
    if (hasText) kept.push({ num: first + p.page - 1, text });
    if (hasText || !p.legible) passed++;
    else problems.push(`page ${p.page} came back empty but marked legible`);
  }
  const missing = count - seen.size;
  if (missing > 0) problems.push(`${missing} of the ${count} pages didn't come back`);
  return { kept, passed, problems };
}

/** A PDF pdf-lib can't open (malformed cross-reference tables are common in scans) is sent whole, when it's short. */
const WHOLE_MAX_PAGES = 20;
const WHOLE_MAX_BYTES = 24 * 1024 * 1024;

async function slice(src: PDFDocument | Buffer, from: number, count: number): Promise<string> {
  if (Buffer.isBuffer(src)) return src.toString("base64");
  const out = await PDFDocument.create();
  const pages = await out.copyPages(src, Array.from({ length: count }, (_, i) => from + i));
  for (const p of pages) out.addPage(p);
  return Buffer.from(await out.save()).toString("base64");
}

/** Read a run of pages; a run the model can't answer whole is tried again in halves, down to one page. */
async function readRun(src: PDFDocument | Buffer, label: string, from: number, count: number, out: ScanReading, model = SCAN_MODEL): Promise<void> {
  const first = from + 1;
  const res = await structured({
    task: "scan_text",
    about: `${label}, pages ${first}-${from + count}`,
    system: SYSTEM,
    user: `Transcribe all ${count} page${count === 1 ? "" : "s"} of this scanned file (pages ${first} to ${from + count} of "${label}"). Number them 1 to ${count} as they appear in this file.`,
    documents: [{ data: await slice(src, from, count), title: label.slice(0, 200) }],
    schema: Schema,
    maxTokens: 32_000,
    timeoutMs: 300_000,
    effort: "low",
    model,
  });
  if (!res) {
    if (count > 1 && !Buffer.isBuffer(src)) {
      const half = Math.ceil(count / 2);
      await readRun(src, label, from, half, out, model);
      await readRun(src, label, from + half, count - half, out, model);
    } else out.failed_runs++;
    return;
  }
  const { kept, passed, problems } = checkRun(res, count, first);
  // Out of every page sent and every page returned, so an extra page (one the file doesn't have) counts against it.
  pieces(res, `${kept.length} of ${count} pages transcribed`, passed, Math.max(count, res.pages.length), problems.join("; "));
  out.pages.push(...kept);
  out.read += kept.length;
}

/** The EXIF orientation of a JPG: 1 is upright, and also the answer when it doesn't say. */
export function orientation(b: Buffer): number {
  for (let at = 2; at + 10 < b.length && b[at] === 0xff; at += 2 + b.readUInt16BE(at + 2)) {
    if (b[at + 1] === 0xda) break;
    if (b[at + 1] !== 0xe1 || b.toString("latin1", at + 4, at + 8) !== "Exif") continue;
    const tiff = b.subarray(at + 10, at + 2 + b.readUInt16BE(at + 2));
    const little = tiff.toString("latin1", 0, 2) === "II";
    const u16 = (i: number) => (i + 2 > tiff.length ? 0 : little ? tiff.readUInt16LE(i) : tiff.readUInt16BE(i));
    const ifd = tiff.length < 8 ? 0 : little ? tiff.readUInt32LE(4) : tiff.readUInt32BE(4);
    for (let i = 0; i < u16(ifd); i++) if (u16(ifd + 2 + i * 12) === 0x0112) return u16(ifd + 10 + i * 12) || 1;
    return 1;
  }
  return 1;
}

/** An image of a page (a JPG or PNG attachment) as a one-page PDF, so the scan reader can read it like any scan. */
export async function imageToPdf(buffer: Buffer, filename: string): Promise<Buffer> {
  const doc = await PDFDocument.create();
  // By its first bytes, since a screenshot is often named for the wrong one.
  const png = buffer.length > 8 ? buffer.readUInt32BE(0) === 0x89504e47 : /\.png$/i.test(filename);
  const img = png ? await doc.embedPng(new Uint8Array(buffer)) : await doc.embedJpg(new Uint8Array(buffer));
  const page = doc.addPage([img.width, img.height]);
  page.drawImage(img, { x: 0, y: 0, width: img.width, height: img.height });
  // A phone stores a photo the way its sensor lay and notes which way is up; a PDF viewer doesn't read that note.
  const turn = png ? 0 : { 3: 180, 6: 90, 8: 270 }[orientation(buffer)];
  if (turn) page.setRotation(degrees(turn));
  return Buffer.from(await doc.save());
}

/** Transcribe a scanned PDF with the scan model, or another (the main model re-reads scanned price sheets). Throws when
 * the file can't be opened as a PDF. With `some`, a person is waiting: `pages` says how many of the file's pages to read,
 * and they are read in short runs at once. */
export async function readScan(buffer: Buffer, label: string, model = SCAN_MODEL, some?: { pages: (total: number) => number }): Promise<ScanReading> {
  let src: PDFDocument | Buffer;
  let total: number;
  try {
    src = await PDFDocument.load(new Uint8Array(buffer), { ignoreEncryption: true });
    total = Math.min(src.getPageCount(), MAX_PAGES);
  } catch (e) {
    // pdf-lib can't split it; pdf-parse (pdf.js) is more forgiving, so count its pages there and send it whole if it's short.
    const { PDFParse } = await import("pdf-parse");
    const parser = new PDFParse({ data: new Uint8Array(buffer) });
    try {
      total = (await parser.getText()).total;
    } finally {
      await parser.destroy();
    }
    if (total > WHOLE_MAX_PAGES || buffer.length > WHOLE_MAX_BYTES) throw new Error(`the file can't be split into pages (${(e as Error).message}), and at ${total} pages it is too long to send whole`);
    const out: ScanReading = { pages: [], page_count: total, read: 0, failed_runs: 0 };
    await readRun(buffer, label, 0, total, out, model);
    out.pages.sort((a, b) => a.num - b.num);
    return out;
  }
  const out: ScanReading = { pages: [], page_count: total, read: 0, failed_runs: 0 };
  if (some) {
    out.total = total;
    out.page_count = total = some.pages(total);
    await Promise.all(Array.from({ length: Math.ceil(total / SHORT_RUN) }, (_, i) => readRun(src, label, i * SHORT_RUN, Math.min(SHORT_RUN, total - i * SHORT_RUN), out, model)));
  } else for (let from = 0; from < total; from += RUN) await readRun(src, label, from, Math.min(RUN, total - from), out, model);
  out.pages.sort((a, b) => a.num - b.num);
  return out;
}
