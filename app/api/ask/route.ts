// Reads a request the way a person said it, for "What can I buy?": POST { text }. The reading is kept by its words
// (lib/ask-read.ts), and the page then draws from what is on file, so opening a page never calls the model.

import { NextResponse } from "next/server";
import { readAsk } from "@/lib/ask-read";
import { withSession } from "@/lib/session";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export const POST = withSession(async (req: Request) => {
  const body = (await req.json().catch(() => null)) as { text?: unknown } | null;
  const text = typeof body?.text === "string" ? body.text.trim().slice(0, 300) : "";
  if (!text) return NextResponse.json({ error: "Say what you need." }, { status: 400 });
  const ask = await readAsk(text);
  return NextResponse.json({ read: ask.read });
});
