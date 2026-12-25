// A government's buying rules, for /rules. GET ?state=&entity= gives its state's row from the 50-state research, with &name= what the rules on file say about its limits, and
// GET ?job= the result of a reading. POST starts one in the background: multipart { agency, state, text, file… } reads
// what a person hands over, and JSON { find: true, agency, state, domain } searches for the published policy, which needs
// an account. The text and the files are read in memory and not kept.

import { NextResponse } from "next/server";
import { ActionError } from "@/lib/actions";
import { readBriefFiles } from "@/lib/brief-files";
import { limitsFor } from "@/lib/buy-routes";
import { peopleIn } from "@/lib/directory";
import { currentScope } from "@/lib/db";
import { modelOn } from "@/lib/llm";
import { readJob, startJob } from "@/lib/parse-jobs";
import { ParseError } from "@/lib/parser";
import { FINDS_A_DAY, findPolicy, holdReading, POLICY_CHARS, readPolicy, spendFind } from "@/lib/policy-read";
import { withSession } from "@/lib/session";
import { stateRule } from "@/lib/state-rules";
import { UploadError, uploadForm } from "@/lib/uploads";
import type { EntityType, Policy } from "@/lib/types";
import { stateName } from "@/lib/vehicles";

export const dynamic = "force-dynamic";
export const maxDuration = 120;

const FILES = 3;
const ENTITIES: EntityType[] = ["municipality", "county", "school_district", "special_district", "state_agency", "higher_education", "tribal"];
const failure = (err: unknown) => {
  if (err instanceof UploadError) return { error: err.message, code: err.code };
  if (err instanceof ParseError) return { error: err.message, code: 422 };
  if (err instanceof ActionError) return { error: err.message, code: 400 };
  console.error("[rules]", (err as Error).name);
  return { error: "Could not read that. Try pasting the part with the dollar amounts.", code: 500 };
};
const owner = () => {
  const s = currentScope();
  return s?.user?.id ?? (s?.visitor ? `v:${s.visitor}` : "");
};
const who = (o: { agency?: unknown; state?: unknown; domain?: unknown }) => {
  const name = String(o.agency ?? "").trim().slice(0, 120);
  const state = String(o.state ?? "").toUpperCase();
  if (!name || stateName(state) === state) throw new ParseError("Pick a government first.");
  return { name, state, ...(typeof o.domain === "string" && o.domain ? { domain: o.domain.slice(0, 120) } : {}) };
};
const done = (p: Policy & { log_id?: string }) => {
  const { log_id, ...policy } = p;
  return { reading: holdReading(policy), policy, log_id: log_id ?? null };
};

export const GET = withSession(
  (req: Request) => {
    const q = new URL(req.url).searchParams;
    if (q.has("job")) {
      const job = readJob(q.get("job")!, owner());
      if (!job) return NextResponse.json({ error: "That reading is no longer on file. Start it again." }, { status: 404 });
      if (job.status === "working") return NextResponse.json({ status: "working" });
      if (job.status === "failed") return NextResponse.json({ error: job.error }, { status: job.code ?? 500 });
      return NextResponse.json({ status: "done", result: job.result });
    }
    const r = stateRule(q.get("state") ?? "");
    if (!r) return NextResponse.json({ row: null });
    const name = (q.get("name") ?? "").slice(0, 120);
    const entity = ENTITIES.find((e) => e === q.get("entity")) ?? "municipality";
    const state = q.get("state")!.toUpperCase();
    const limits = name ? limitsFor({ state, name, entity, population: peopleIn({ name, state }) }, "") : null;
    return NextResponse.json({ limits, row: { state: r.state, authority: q.get("entity") === "school_district" ? r.schools : r.local, quotes: r.quotes, formal_bid: r.formal_bid, source: r.threshold_source } });
  },
  { readOnly: true },
);

export const POST = withSession(async (req: Request) => {
  try {
    if (!modelOn()) throw new ParseError("Agora can't read a policy right now. The amounts can be typed in under Setup.");
    if (req.headers.get("content-type")?.includes("application/json")) {
      const buyer = who(await req.json().catch(() => ({})));
      const user = currentScope()?.user;
      if (!user) return NextResponse.json({ error: "Sign in to have Agora search for the policy.", signin: true }, { status: 401 });
      if (!spendFind(user.id)) return NextResponse.json({ error: `Agora searches for up to ${FINDS_A_DAY} policies a day for each account. Attach the policy instead, or come back tomorrow.` }, { status: 429 });
      return NextResponse.json({ job: startJob(owner(), async () => done(await findPolicy(buyer)), failure) }, { status: 202 });
    }
    const form = await uploadForm(req, FILES);
    const buyer = who({ agency: form.get("agency"), state: form.get("state") });
    const text = String(form.get("text") ?? "").trim().slice(0, POLICY_CHARS);
    const files = form.getAll("file").filter((v): v is File => v instanceof File && v.size > 0);
    if (!text && !files.length) throw new ParseError("Attach the policy, or paste the part with the dollar amounts.");
    const data = await Promise.all(files.map(async (f) => ({ name: f.name, data: Buffer.from(await f.arrayBuffer()) })));
    const label = files.length ? files.map((f) => f.name).join(", ").slice(0, 120) : "Pasted text";
    const job = startJob(
      owner(),
      async () => {
        const read = await readBriefFiles(data, POLICY_CHARS);
        const policy = await readPolicy([text, ...read.parts].filter(Boolean).join("\n\n"), buyer, { label, url: null, dated: null, how: "upload" });
        if (!policy) throw new ParseError("The reading didn't finish. Try again, or type the amounts in under Setup.");
        if (!policy.rules.length) throw new ParseError("Agora found no buying rules it could quote in that. Attach the policy itself, or paste the part with the dollar amounts.");
        return done({ ...policy, notes: read.notes.slice(0, 6) });
      },
      failure,
    );
    return NextResponse.json({ job }, { status: 202 });
  } catch (err) {
    const f = failure(err);
    return NextResponse.json({ error: f.error }, { status: f.code });
  }
});
