// Thin wrapper over the Anthropic SDK. Every caller has an offline fallback, so
// this returns null on any problem instead of throwing.
//
// Every call names its task, and what becomes of its output is logged
// (lib/ai-log.ts). A failed call is logged here. For one that returns, the
// caller runs its own checks and then reports the verdict with kept(),
// partly() or discarded(), passing back the same object it was given.
//
// Prompt caching: the system prompt is always marked for the cache, and so is
// `shared`, text a caller sends ahead of `user` because it repeats from call to
// call (the shopper's FACTS across a conversation's questions). A marked prefix
// shorter than the model's minimum (512 tokens on the current models) simply
// isn't cached, at no cost. Nothing that changes per call belongs in `system`
// or `shared`, or every call writes the cache and none reads it.

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type * as z from "zod/v4";
import { fingerprint, record, type Outcome, type Task, type Tokens } from "./ai-log";
import { apiKey } from "./api-key";

export const MODEL = "claude-sonnet-5-5";
/** Reading scanned documents (lib/doc-ocr.ts): a smaller, cheaper model, since most scans only need to be searchable.
 * The scans read before it changed were read by MODEL, and each stored scan records which model read it. */
export const SCAN_MODEL = process.env.AGORA_SCAN_MODEL || "claude-haiku-5-5";

let client: Anthropic | null = null;
function getClient() {
  const key = apiKey();
  if (!key) return null;
  client ??= new Anthropic({ apiKey: key, maxRetries: 1 });
  return client;
}

/** Stands in for the model in `npm run eval`: canned output for a call, or "off" for no model at all. */
export type Stub = ((call: { task: Task; system: string; user: string }) => unknown) | "off" | null;
let stub: Stub = null;
export const stubModel = (s: Stub) => void (stub = s);
/** Whether a model will answer: a stub when one is set, otherwise the API key. */
export const modelOn = () => (stub ? stub !== "off" : Boolean(apiKey()));

interface Pending {
  task: Task;
  prompt: string;
  ms: number;
  input: string;
  tokens?: Tokens;
}
const pending = new WeakMap<object, Pending>();
/** The system prompt each task last ran with, so the test set can tell when a prompt has changed. */
export const promptsSeen = new Map<Task, string>();

export async function structured<T extends z.ZodType>(opts: {
  task: Task;
  system: string;
  /** Text sent before `user` that repeats across calls, marked for the cache. The model reads `shared` and `user` as one message. */
  shared?: string;
  user: string;
  schema: T;
  /** What was asked, in a line, for the log. Not the whole document. */
  about?: string;
  maxTokens?: number;
  timeoutMs?: number;
  effort?: "low" | "medium" | "high";
  /** PDFs the model reads along with `user` (a scanned document's pages), base64-encoded. */
  documents?: { data: string; title?: string }[];
  /** Another model than MODEL for this call (SCAN_MODEL). The log's fingerprint covers it, so /quality keeps them apart. */
  model?: string;
}): Promise<z.infer<T> | null> {
  const model = opts.model ?? MODEL;
  const meta = { task: opts.task, prompt: fingerprint(model, opts.system), input: opts.about ?? "" };
  promptsSeen.set(opts.task, meta.prompt);
  const started = Date.now();
  const hold = (out: z.infer<T> | null, tokens?: Tokens) => {
    if (out && typeof out === "object") pending.set(out, { ...meta, ms: Date.now() - started, ...(tokens ? { tokens } : {}) });
    return out;
  };
  const fail = (reason: string, tokens?: Tokens) => {
    record({ ...meta, outcome: "failed", reason, ms: Date.now() - started, ...(tokens ? { tokens } : {}) });
    return null;
  };
  const cached = { type: "ephemeral" as const };

  if (stub === "off") return null;
  if (stub) {
    const canned = await stub({ task: opts.task, system: opts.system, user: `${opts.shared ?? ""}${opts.user}` });
    return canned == null ? null : hold(opts.schema.parse(canned) as z.infer<T>);
  }
  const c = getClient();
  if (!c) return null;
  try {
    const res = await c.messages.parse(
      {
        model,
        max_tokens: opts.maxTokens ?? 16000,
        system: [{ type: "text", text: opts.system, cache_control: cached }],
        messages: [
          {
            role: "user",
            content: [
              ...(opts.documents ?? []).map((d) => ({ type: "document" as const, source: { type: "base64" as const, media_type: "application/pdf" as const, data: d.data }, ...(d.title ? { title: d.title } : {}) })),
              ...(opts.shared ? [{ type: "text" as const, text: opts.shared, cache_control: cached }] : []),
              { type: "text" as const, text: opts.user },
            ],
          },
        ],
        output_config: { format: zodOutputFormat(opts.schema), effort: opts.effort ?? "low" },
      },
      { timeout: opts.timeoutMs ?? 30_000 },
    );
    const u = res.usage;
    const tokens: Tokens = { input: u.input_tokens, output: u.output_tokens, cache_write: u.cache_creation_input_tokens ?? 0, cache_read: u.cache_read_input_tokens ?? 0 };
    if (res.stop_reason === "refusal") return fail("The model declined to answer", tokens);
    if (res.stop_reason === "max_tokens") return fail("The answer ran past its length limit", tokens);
    const out = (res.parsed_output as z.infer<T> | null) ?? null;
    return out ? hold(out, tokens) : fail("The answer didn't fit the expected shape", tokens);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.warn("[llm] falling back to offline parsing:", message);
    return fail(`API error: ${message}`);
  }
}

/** A page the model opened while looking for something. */
export interface WebPage {
  url: string;
  title: string;
  /** Its text, or the PDF itself. */
  text?: string;
  pdf?: string;
}

/** What a search turned up. `refused` holds the pages that wouldn't open, with the API's reason: a site whose robots rules
 * bar automated reading answers "url_not_allowed". */
export interface Browsed {
  pages: WebPage[];
  seen: { url: string; title: string }[];
  refused: { url: string; why: string }[];
  /** How many searches it ran. Each is billed on top of its words. */
  searches: number;
}

/** Have the model search the web and open pages, and hand back what it opened. What it says about them is dropped: the
 * caller reads the pages itself. The searching and fetching run on the API's side, which keeps to each site's robots rules. */
export async function browse(opts: { task: Task; system: string; user: string; about?: string; searches: number; fetches: number; domains?: string[]; timeoutMs?: number }): Promise<Browsed | null> {
  const meta = { task: opts.task, prompt: fingerprint(MODEL, opts.system), input: opts.about ?? "" };
  promptsSeen.set(opts.task, meta.prompt);
  const started = Date.now();
  const fail = (reason: string) => (record({ ...meta, outcome: "failed", reason, ms: Date.now() - started }), null);
  if (stub === "off") return null;
  const out: Browsed = { pages: [], seen: [], refused: [], searches: 0 };
  const tokens: Tokens = { input: 0, output: 0, cache_write: 0, cache_read: 0 };
  if (stub) {
    const canned = (await stub({ task: opts.task, system: opts.system, user: opts.user })) as Partial<Browsed> | null;
    if (!canned) return null;
    Object.assign(out, canned);
  } else {
    const c = getClient();
    if (!c) return null;
    try {
      const messages: Anthropic.MessageParam[] = [{ role: "user", content: opts.user }];
      // The API pauses a long turn; it goes on when its own words are sent back.
      for (let turn = 0; turn < 4; turn++) {
        const res = await c.messages.create(
          {
            model: MODEL,
            max_tokens: 8000,
            system: opts.system,
            messages,
            tools: [
              { type: "web_search_20260318", name: "web_search", max_uses: opts.searches, allowed_callers: ["direct"], ...(opts.domains?.length ? { allowed_domains: opts.domains } : {}) },
              ...(opts.fetches ? [{ type: "web_fetch_20260318" as const, name: "web_fetch" as const, max_uses: opts.fetches, max_content_tokens: 60_000, allowed_callers: ["direct" as const] }] : []),
            ],
            output_config: { effort: "low" },
          },
          { timeout: opts.timeoutMs ?? 120_000 },
        );
        tokens.input += res.usage.input_tokens;
        tokens.output += res.usage.output_tokens;
        tokens.cache_write += res.usage.cache_creation_input_tokens ?? 0;
        tokens.cache_read += res.usage.cache_read_input_tokens ?? 0;
        out.searches += res.usage.server_tool_use?.web_search_requests ?? 0;
        const asked = new Map(res.content.flatMap((b) => (b.type === "server_tool_use" && b.name === "web_fetch" ? [[b.id, String((b.input as { url?: string }).url ?? "")]] : [])));
        for (const b of res.content) {
          if (b.type === "web_search_tool_result" && Array.isArray(b.content)) out.seen.push(...b.content.map((x) => ({ url: x.url, title: x.title })));
          if (b.type === "web_fetch_tool_result" && b.content.type === "web_fetch_tool_result_error") out.refused.push({ url: asked.get(b.tool_use_id) ?? "", why: b.content.error_code });
          if (b.type !== "web_fetch_tool_result" || b.content.type !== "web_fetch_result") continue;
          const d = b.content.content;
          out.pages.push({ url: b.content.url, title: d.title ?? "", ...(d.source.type === "base64" ? { pdf: d.source.data } : { text: d.source.data }) });
        }
        if (res.stop_reason === "refusal") return fail("The model declined to answer");
        if (res.stop_reason !== "pause_turn") break;
        messages.push({ role: "assistant", content: res.content });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      console.warn("[llm] browsing failed:", message);
      return fail(`API error: ${message}`);
    }
  }
  pending.set(out, { ...meta, ms: Date.now() - started, ...(tokens.input ? { tokens } : {}) });
  return out;
}

type Detail = { output?: string; reason?: string; declined?: boolean; kept?: number; of?: number };

function settle(out: object | null | undefined, outcome: Outcome, d: Detail): string | undefined {
  const p = out ? pending.get(out) : undefined;
  if (!p) return undefined;
  pending.delete(out!);
  if (outcome !== "kept" && d.reason) console.warn(`[${p.task}] ${outcome}:`, d.reason);
  return record({ ...p, outcome, ...d });
}

/** The output passed its checks and was shown. Returns the log id, which the page sends back with a thumbs up or down. */
export const kept = (out: object | null | undefined, output: string, d: Omit<Detail, "output"> = {}) => settle(out, "kept", { ...d, output });
/** Some of the output passed and was shown; the rest was dropped. */
export const partly = (out: object | null | undefined, output: string, d: Omit<Detail, "output">) => settle(out, "partial", { ...d, output });
/** The output failed a check and nothing of it was shown. */
export const discarded = (out: object | null | undefined, reason: string, output: string) => settle(out, "discarded", { reason, output });

/** Report output that was checked piece by piece: kept when every piece passed, discarded when none did. */
export function pieces(out: object | null | undefined, output: string, keptN: number, of: number, reason: string, d: Pick<Detail, "declined"> = {}) {
  if (keptN >= of) return kept(out, output, { ...d, kept: keptN, of });
  return settle(out, keptN ? "partial" : "discarded", { output, reason, kept: keptN, of });
}
