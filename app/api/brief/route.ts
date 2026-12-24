// Read whatever a person hands over for a brief: multipart { text, file… }. The text and the files are read in memory
// and not kept. What comes back is the request made from them and the passages the brief will rest on.

import { NextResponse } from "next/server";
import { ActionError, startBrief } from "@/lib/actions";
import { EACH, readBriefFiles } from "@/lib/brief-files";
import { getDb } from "@/lib/db";
import { ParseError } from "@/lib/parser";
import { withSession } from "@/lib/session";
import { MAX_FILES, UploadError, uploadForm } from "@/lib/uploads";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const ALL = 150_000;

export const POST = withSession(async (req: Request) => {
  try {
    const form = await uploadForm(req, MAX_FILES);
    const parts = [String(form.get("text") ?? "").trim()];
    const notes: string[] = [];
    if (parts[0].length > EACH) notes.push("The pasted text was long, so only its first part was read.");
    parts[0] = parts[0].slice(0, EACH);
    const files = form.getAll("file").filter((v): v is File => v instanceof File && v.size > 0);
    // Checked before a page is read: without an agency there is no brief to write.
    if (files.length && !getDb().session.buyer) throw new ActionError("Select an agency first: the route depends on who is buying.");
    const read = await readBriefFiles(await Promise.all(files.map(async (f) => ({ name: f.name, data: Buffer.from(await f.arrayBuffer()) }))));
    parts.push(...read.parts);
    notes.push(...read.notes);
    const all = parts.filter(Boolean).join("\n\n");
    if (all.length > ALL) notes.push("The files are long together, so the last of them were not read in full.");
    return NextResponse.json({ result: await startBrief({ material: all.slice(0, ALL), notes: notes.slice(0, 8) }) });
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: err.code });
    if (err instanceof ParseError) return NextResponse.json({ error: err.message }, { status: 422 });
    if (err instanceof ActionError) return NextResponse.json({ error: err.message }, { status: 400 });
    console.error("[brief]", (err as Error).name);
    return NextResponse.json({ error: "Could not read that. Try pasting the text instead." }, { status: 500 });
  }
});
