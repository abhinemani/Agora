// Read whatever a person hands over for a brief: multipart { text, file… }. The text and the files are read in memory
// and not kept. What comes back is the request made from them and the passages the brief will rest on.

import { NextResponse } from "next/server";
import { ActionError, startBrief } from "@/lib/actions";
import { extractFile, ParseError } from "@/lib/parser";
import { withSession } from "@/lib/session";
import { MAX_FILES, UploadError, uploadForm } from "@/lib/uploads";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

/** About sixty pages. More is cut, and the brief says so. */
const EACH = 60_000;
const ALL = 150_000;

async function textOf(file: File): Promise<string> {
  if (/\.(txt|text|md)$/i.test(file.name)) return file.text();
  if (!/\.(pdf|docx|csv|xlsx|xls)$/i.test(file.name)) throw new ParseError(`${file.name} can't be read here. Attach a PDF, Word, Excel, CSV or text file, or paste what it says.`);
  const doc = await extractFile({ filename: file.name, buffer: Buffer.from(await file.arrayBuffer()), keep: false });
  return doc.rows?.length ? doc.rows.map((r) => r.map((c) => String(c ?? "")).join("  ")).join("\n") : doc.pages.map((p) => p.text).join("\n");
}

export const POST = withSession(async (req: Request) => {
  try {
    const form = await uploadForm(req, MAX_FILES);
    const parts = [String(form.get("text") ?? "").trim()];
    const notes: string[] = [];
    if (parts[0].length > EACH) notes.push("The pasted text was long, so only its first part was read.");
    parts[0] = parts[0].slice(0, EACH);
    for (const f of form.getAll("file").filter((v): v is File => v instanceof File && v.size > 0)) {
      const text = (await textOf(f)).trim();
      if (!text) throw new ParseError(`${f.name} has no text to read. Paste what it says instead.`);
      if (text.length > EACH) notes.push(`${f.name} is long, so only its first part was read.`);
      parts.push(`File: ${f.name}\n${text.slice(0, EACH)}`);
    }
    const all = parts.filter(Boolean).join("\n\n");
    if (all.length > ALL) notes.push("The files are long together, so the last of them were not read in full.");
    return NextResponse.json({ result: await startBrief({ material: all.slice(0, ALL), notes }) });
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: err.code });
    if (err instanceof ParseError) return NextResponse.json({ error: err.message }, { status: 422 });
    if (err instanceof ActionError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[brief]", (err as Error).name);
    return NextResponse.json({ error: "Could not read that. Try pasting the text instead." }, { status: 500 });
  }
});
