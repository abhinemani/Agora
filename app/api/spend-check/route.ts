// Check a year of purchases against the contracts the agency can use: multipart { file }, or JSON { sample: true }.
// The file is read in memory and not kept.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { extractFile, ParseError, type InputFile } from "@/lib/parser";
import { withSession } from "@/lib/session";
import { checkSpend, SpendError } from "@/lib/spend-check";
import { UploadError, uploadForm } from "@/lib/uploads";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

const SAMPLE = "sample-purchases.csv";

export const POST = withSession(async (req: Request) => {
  try {
    let file: InputFile | null = null;
    if (req.headers.get("content-type")?.includes("application/json")) {
      if ((await req.json().catch(() => null))?.sample) file = { filename: SAMPLE, buffer: readFileSync(join(process.cwd(), "public", "test-contracts", SAMPLE)) };
    } else {
      const entry = (await uploadForm(req)).get("file");
      if (entry instanceof File) file = { filename: entry.name, buffer: Buffer.from(await entry.arrayBuffer()) };
    }
    if (!file || !/\.(csv|xlsx|xls)$/i.test(file.filename)) return NextResponse.json({ error: "Choose a CSV or XLSX file, one purchase per row." }, { status: 400 });
    const db = getDb();
    if (!db.session.buyer) return NextResponse.json({ error: "Select an agency first: which contracts are open depends on it." }, { status: 400 });
    const { rows } = await extractFile({ ...file, keep: false });
    return NextResponse.json({ result: checkSpend(db, db.session.buyer, rows ?? []) });
  } catch (err) {
    if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: err.code });
    if (err instanceof ParseError || err instanceof SpendError) return NextResponse.json({ error: err.message }, { status: 422 });
    console.error("[spend-check]", (err as Error).name);
    return NextResponse.json({ error: "Could not read that file." }, { status: 500 });
  }
});
