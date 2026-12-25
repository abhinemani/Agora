// The files handed over for a brief, read into text. Anything with words in it is read here: PDFs, Office files, saved
// emails with their attachments, and scans and photos, which the model transcribes (lib/doc-ocr.ts). Nothing is kept,
// and the scan reader's log line says only how many pages it read. Server-only.

import { imageToPdf, readScan } from "./doc-ocr";
import { readBuffer } from "./doc-fetch";
import { MODEL, modelOn } from "./llm";
import { readEml, readMsg } from "./mail-file";
import { ParseError } from "./parser";

/** About sixty pages of one file. More is cut, and the brief says so. */
export const EACH = 60_000;
/** Pages of scans and photos read for one brief, across its files. */
export const SCAN_PAGES = 20;
/** Attachments read out of one saved email. */
const MAX_ATTACHED = 6;
const READS = /\.(pdf|docx?|pptx|xlsx?|csv|rtf|txt|text|md|jpe?g|png|eml|msg)$/i;

export interface BriefFile {
  name: string;
  data: Buffer;
}
interface Read {
  parts: string[];
  notes: string[];
}

const list = (names: string[]) => (names.length < 2 ? (names[0] ?? "") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`);

/** `each` is how much of one file is kept, in characters: a policy manual needs more than a note (lib/policy-read.ts). */
export async function readBriefFiles(files: BriefFile[], each = EACH): Promise<Read> {
  const scanned: string[] = [];
  const budget = { pages: SCAN_PAGES };
  const read = async (f: BriefFile, attached: boolean): Promise<Read> => {
    if (/\.hei[cf]$/i.test(f.name)) throw new ParseError(`${f.name} is in the iPhone's own photo format. Save it as a JPG, or take a screenshot of it, and attach that.`);
    if (!READS.test(f.name)) throw new ParseError(`${f.name} can't be read here. Attach a PDF, Word, PowerPoint, Excel, CSV or text file, a saved email or a photo, or paste what it says.`);
    const notes: string[] = [];
    const more: string[] = [];
    let text: string;
    if (/\.(eml|msg)$/i.test(f.name) && !attached) {
      const mail = whole(f.name, () => (/\.msg$/i.test(f.name) ? readMsg(f.data) : readEml(f.data)));
      text = mail.text;
      const some = mail.attachments.slice(0, MAX_ATTACHED);
      // One attachment that can't be read doesn't lose the email it came with.
      const got = await Promise.all(some.map((a) => read(a, true).catch((e: Error) => ({ parts: [], notes: [`${a.name}, attached to ${f.name}, was not read.${e instanceof ParseError ? "" : " Attach it on its own to see why."}`] }))));
      for (const g of got) more.push(...g.parts), notes.push(...g.notes);
      if (some.length < mail.attachments.length) notes.push(`Only the first ${MAX_ATTACHED} files attached to ${f.name} were read.`);
    } else if (/\.(txt|text|md|eml|msg)$/i.test(f.name)) text = f.data.toString("utf8");
    else {
      try {
        const pages = await readBuffer(f.data, f.name);
        text = pages.map((p) => p.text).join("\n");
        // A typed PDF with a scanned page in it: the reader finds nothing there, and says nothing.
        const empty = /\.pdf$/i.test(f.name) ? pages.filter((p) => p.text.replace(/\s/g, "").length < 15).map((p) => String(p.num)) : [];
        if (empty.length) notes.push(`Page${empty.length === 1 ? "" : "s"} ${list(empty.slice(0, 8))} of ${f.name} had no text that could be read. If ${empty.length === 1 ? "it is a picture" : "they are pictures"}, attach ${empty.length === 1 ? "it" : "them"} as a photo.`);
      } catch (e) {
        if ((e as { status?: string }).status !== "scan") throw new ParseError(`${f.name} couldn't be read${(e as { status?: string }).status ? `: ${(e as Error).message}` : ""}. Paste what it says instead.`);
        const scan = await transcribe(f, budget);
        text = scan.text;
        notes.push(...scan.notes);
        scanned.push(f.name);
      }
    }
    text = text.trim();
    if (!text) throw new ParseError(`${f.name} has no text to read. Paste what it says instead.`);
    if (text.length > each) notes.push(`${f.name} is long, so only its first part was read.`);
    return { parts: [`File: ${f.name}\n${text.slice(0, each)}`, ...more], notes };
  };
  const all = await Promise.all(files.map((f) => read(f, false)));
  return {
    parts: all.flatMap((r) => r.parts),
    notes: [...(scanned.length ? [`${list(scanned)} ${scanned.length === 1 ? "was" : "were"} read from a picture of the page. Check any figure or date taken from ${scanned.length === 1 ? "it" : "them"} against the original.`] : []), ...all.flatMap((r) => r.notes)],
  };
}

function whole<T>(name: string, fn: () => T): T {
  try {
    return fn();
  } catch {
    throw new ParseError(`${name} couldn't be opened. Paste what the email says instead.`);
  }
}

async function transcribe(f: BriefFile, budget: { pages: number }): Promise<{ text: string; notes: string[] }> {
  if (!modelOn()) throw new ParseError(`${f.name} is a picture of a page, and reading those isn't available right now. Paste what it says instead.`);
  const image = /\.(jpe?g|png)$/i.test(f.name);
  const allowed = budget.pages;
  if (allowed < 1) return { text: "(not read)", notes: [`${f.name} was not read: a brief reads up to ${SCAN_PAGES} scanned pages.`] };
  try {
    // The main model reads these: a misread digit would end up in a decision. The file's name stays out of the log.
    const pdf = image ? await imageToPdf(f.data, f.name) : f.data;
    const got = await readScan(pdf, "A page handed over for a brief", MODEL, {
      pages: (total) => {
        const n = Math.min(total, budget.pages);
        budget.pages -= n;
        return n;
      },
    });
    if (!got.pages.length) throw new Error("nothing came back");
    const missed = (got.total ?? got.page_count) - got.page_count;
    return {
      text: got.pages.map((p) => p.text).join("\n"),
      notes: [
        ...(missed > 0 ? [`${f.name} has ${got.total} scanned pages, and only the first ${got.page_count} were read.`] : []),
        ...(got.failed_runs ? [`Some pages of ${f.name} could not be read.`] : []),
      ],
    };
  } catch (e) {
    console.warn("[brief] a scan wasn't read:", (e as Error).name);
    throw new ParseError(`The words in ${f.name} couldn't be made out. Try a sharper, straighter photo, or paste what it says.`);
  }
}
