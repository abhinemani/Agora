"use client";

// The memo to central purchasing, as a sheet of paper: the decision on page one, the proof on page two
// (lib/memo.ts). The packet page, a shared link and the printed copy all show it.

import { useState } from "react";
import { DETAIL_FIELDS, draftLines, memoOf, STATUS_WORD, type Memo } from "@/lib/memo";
import type { Packet } from "@/lib/packet";
import { LAYER_LABEL, type LayerId, type LineStatus } from "@/lib/rule-map";
import type { FundingAnswer } from "@/lib/types";
import { useStore } from "./store";
import { Button, ErrorNote, money } from "./ui";

const TAG: Record<LineStatus, { mark: string; tone: string }> = {
  met: { mark: "✓", tone: "bg-success-lighter text-success-darker" },
  needed: { mark: "→", tone: "bg-primary-lighter text-primary-darker" },
  confirm: { mark: "?", tone: "bg-warning-lighter text-warning-darker" },
  info: { mark: "i", tone: "bg-base-lightest text-base-darker" },
  blocked: { mark: "✕", tone: "bg-error-lighter text-error-darker" },
};
const ORDER: LayerId[] = ["agency", "state", "contract", "money", "approval", "paperwork"];
const H = "font-heading text-heading-md font-bold text-ink";

function Blank({ label }: { label: string }) {
  return (
    <span className="bg-warning-lighter px-1 text-ink">
      <span className="print:hidden">Not given</span>
      <span className="hidden print:inline">____________________</span>
      <span className="sr-only"> ({label})</span>
    </span>
  );
}

export function MemoSheet({ packet: p, status, details }: { packet: Packet; status?: React.ReactNode; /** The form for what only the requester knows, between the decision and the proof. */ details?: React.ReactNode }) {
  const m: Memo = memoOf(p);
  const shown = m.first.slice(0, 5);
  const lines = p.route.lines;
  return (
    <section aria-label={m.record ? "Purchase record" : "Memo to purchasing"} data-record={m.record || undefined} data-memo data-verdict={p.verdict.kind} id="draft-memo" className="scroll-mt-24 border border-base-light bg-white px-4 py-6 sm:px-10 sm:py-9 print:border-0 print:p-0">
      <div className="memo-page space-y-6">
        <header className="border-b-2 border-primary-darker pb-4">
          <p className="eyebrow text-primary">{m.record ? "Purchase record" : "Memo to purchasing"}</p>
          <dl className="mt-3 grid gap-x-8 gap-y-1 text-ui-xs text-ink sm:grid-cols-2 print:grid-cols-2">
            {[
              [m.record ? "For" : "To", m.to],
              ["Date", m.date],
              ["From", m.from],
              ["About", m.title],
            ].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[3.5rem_minmax(0,1fr)]">
                <dt className="text-base-dark">{k}</dt>
                <dd className="font-bold">{v ?? <Blank label="From" />}</dd>
              </div>
            ))}
          </dl>
        </header>

        <div>
          <p className="eyebrow text-base-dark">{m.record ? "The purchase" : p.verdict.kind === "staff" ? "The order" : "Decision needed"}</p>
          <h1 className="mt-1.5 max-w-[34ch] font-heading text-heading-lg font-bold leading-tight text-ink sm:text-heading-xl">{m.ask}</h1>
          <p className="mt-3 max-w-[68ch] text-body-sm leading-relaxed text-ink">{m.why}</p>
          {m.record && m.way && (
            <p data-way className="mt-3 max-w-[68ch] border-l-4 border-primary-light pl-3 text-ui-xs text-base-darker">
              “{m.way.quote}” {m.way.cite}.{" "}
              <a href={m.way.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-primary">
                {m.way.source}
              </a>
              {m.way.seen && ` ${m.way.seen}`}
            </p>
          )}
        </div>

        {status}

        <div className="border-y border-base-light py-4">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <span className="font-heading text-heading-xl font-bold tabular-nums text-ink">{m.cost ?? "No price yet"}</span>
            {m.cost_note && <span className="text-ui-xs text-base-darker">{m.cost_note}</span>}
          </div>
          {lines.length > 0 && (
            <ul className="mt-1 text-ui-xs text-base-darker">
              {lines.map((l) => (
                <li key={l.sku + l.title}>
                  {l.quantity.toLocaleString("en-US")} × {l.title}
                  {l.sku ? ` (${l.sku})` : ""} at {money(l.unit_price)} / {l.unit}
                  {lines.length > 1 ? `: ${money(l.amount)}` : ""}
                </li>
              ))}
            </ul>
          )}
          <dl className="mt-4 grid gap-x-8 gap-y-2.5 text-ui-xs sm:grid-cols-2 print:grid-cols-2">
            {m.facts.map((f) => (
              <div key={f.label} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-2">
                <dt className="text-base-dark">{f.label}</dt>
                <dd className="font-bold text-ink">{f.blank ? <Blank label={f.label} /> : f.value}</dd>
              </div>
            ))}
          </dl>
        </div>

        {shown.length > 0 && (
          <div>
            <h2 className={H}>{m.record ? "To do" : "Before anything is ordered"}</h2>
            <ul className="mt-2 space-y-2 text-ui-xs text-ink">
              {shown.map((x) => (
                <li key={x.label + x.text} className="grid grid-cols-[1rem_minmax(0,1fr)] gap-2.5">
                  <span aria-hidden className="mt-1 h-3.5 w-3.5 border-2 border-base-dark" />
                  <span>
                    <strong>{x.label}.</strong> {x.text}
                  </span>
                </li>
              ))}
            </ul>
            {m.first.length > shown.length && <p className="mt-2 text-ui-2xs text-base-darker">{m.first.length - shown.length} more under “Every rule on this purchase”.</p>}
          </div>
        )}

        <div className="memo-sign grid gap-x-8 gap-y-6 pt-4 sm:grid-cols-2 print:grid-cols-2">
          {m.signers.map((s) => (
            <div key={s.role} className="border-t border-ink pt-1.5 text-ui-2xs text-base-darker">
              <strong className="text-ink">{s.role}</strong>
              {s.name ? `, ${s.name}` : ""}
              <span className="float-right">Date</span>
            </div>
          ))}
        </div>
      </div>

      {details && <div className="mt-6 print:hidden">{details}</div>}
      {m.record && m.unknowns.length > 0 && (
        <div className="mt-6">
          <Bullets title="Not known yet" items={m.unknowns} />
        </div>
      )}

      {!m.record && <div className="memo-proof mt-9 space-y-7 border-t-2 border-primary-darker pt-7">
        {m.way && (
          <div data-way>
            <h2 className={H}>What lets it be bought this way</h2>
            <p className="mt-2 text-ui-xs text-ink">
              <strong>{m.way.name}</strong>, {m.way.whose}. {m.way.covers}
            </p>
            <div className="mt-3 grid gap-x-8 gap-y-3 text-ui-xs text-ink sm:grid-cols-2 print:grid-cols-2">
              {([["What it takes", m.way.takes], ["What would rule it out", m.way.not]] as const).map(
                ([label, items]) =>
                  items.length > 0 && (
                    <div key={label}>
                      <h3 className="eyebrow text-base-darker">{label}</h3>
                      <ul className="mt-1 list-disc space-y-1 pl-4">
                        {items.map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    </div>
                  ),
              )}
            </div>
            <p className="mt-3 border-l-4 border-primary-light pl-3 text-ui-xs text-base-darker">
              “{m.way.quote}” {m.way.cite}.{" "}
              <a href={m.way.url} target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-primary">
                {m.way.source}
              </a>
            </p>
            {m.way.seen && <p className="mt-2 text-ui-3xs text-base-dark">{m.way.seen}</p>}
          </div>
        )}
        <div>
          <h2 className={H}>Every rule on this purchase</h2>
          <div className="mt-2 border-t border-base-lighter">
            {ORDER.filter((l) => m.lines.some((x) => x.layer === l)).map((layer) => (
              <div key={layer} className="memo-layer border-b border-base-lighter py-3 sm:grid sm:grid-cols-[9rem_minmax(0,1fr)] sm:gap-5 print:grid print:grid-cols-[7rem_minmax(0,1fr)] print:gap-3">
                <h3 className="eyebrow text-base-darker">{LAYER_LABEL[layer]}</h3>
                <ul className="mt-1.5 space-y-3 sm:mt-0">
                  {m.lines
                    .filter((x) => x.layer === layer)
                    .map((l) => (
                      <li key={l.id} data-rule={l.id} className="text-ui-xs text-ink">
                        <span className={`mr-1.5 inline-flex items-center gap-1 px-1.5 py-0.5 text-ui-4xs font-bold ${TAG[l.status].tone}`}>
                          <span aria-hidden>{TAG[l.status].mark}</span> {STATUS_WORD[l.status]}
                        </span>
                        <strong>{l.label}.</strong> {l.text}
                        {l.source && (
                          <span className="mt-0.5 block text-ui-3xs text-base-dark">
                            {l.source.quote && l.source.quote.length < 400 && !l.text.includes(l.source.quote) ? `“${l.source.quote}” ` : ""}
                            {l.source.url ? (
                              <a href={l.source.url} target={l.source.url.startsWith("/") ? undefined : "_blank"} rel="noreferrer" className="underline underline-offset-2 hover:text-primary">
                                {l.source.label}
                              </a>
                            ) : (
                              l.source.label
                            )}
                          </span>
                        )}
                      </li>
                    ))}
                </ul>
              </div>
            ))}
          </div>
          {p.check && (
            <p className="mt-2 text-ui-xs text-ink">
              <strong>Fee on this contract:</strong> {p.check.fee.text}.{p.check.fee.detail ? ` ${p.check.fee.detail}` : ""}
            </p>
          )}
          <p className="mt-2 text-ui-3xs text-base-dark">{m.basis}</p>
        </div>

        {m.overlaps.length > 0 && <Bullets title="Where the rules overlap" items={m.overlaps} />}
        <div>
          <h2 className={H}>Options considered</h2>
          <ul className="mt-2 space-y-1.5 text-ui-xs text-ink">
            {m.options.map((o) => (
              <li key={o.label}>
                <strong>{o.label}.</strong> {o.why}
              </li>
            ))}
            {(!m.options.length || p.verdict.cover === "none") && m.looked.map((l) => <li key={l}>{l}</li>)}
          </ul>
        </div>
        <Bullets title="Not known yet" items={m.unknowns} />
        {m.notes.length > 0 && <Bullets title="Worth knowing" items={m.notes} />}
        <div>
          <h2 className={H}>Sources</h2>
          <ul className="mt-2 space-y-0.5 text-ui-2xs text-base-darker">
            {p.sources.map((s) => (
              <li key={`${s.n}-${s.label}`}>
                {s.n !== null && `Ref ${s.n}. `}
                {s.href ? (
                  <a href={s.href} className="underline underline-offset-2 hover:text-primary">
                    {s.label}
                  </a>
                ) : (
                  s.label
                )}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-ui-3xs text-base-dark">Agora&apos;s records as of {m.date}. State rules are research findings, not legal advice.</p>
        </div>
      </div>}
    </section>
  );
}

function Bullets({ title, items }: { title: string; items: string[] }) {
  return (
    <div>
      <h2 className={H}>{title}</h2>
      <ul className="mt-2 list-disc space-y-1 pl-4 text-ui-xs text-ink">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

/** A draft set in type. The words are the draft's own; a [bracketed] blank is marked so it isn't missed. */
export function DraftBody({ text }: { text: string }) {
  const marked = (s: string) => s.split(/(\[[^\]]+\])/).map((x, i) => (i % 2 ? <mark key={i} className="bg-warning-lighter px-0.5 text-ink">{x}</mark> : x));
  return (
    <div className="space-y-1 text-ui-xs leading-relaxed text-ink">
      {draftLines(text).map((l, i) =>
        l.kind === "gap" ? (
          <div key={i} className="h-1.5" />
        ) : l.kind === "title" ? (
          <p key={i} className="font-heading text-heading-md font-bold">{l.text}</p>
        ) : l.kind === "heading" ? (
          <p key={i} className="pt-1 font-bold">{l.text}</p>
        ) : l.kind === "bullet" ? (
          <p key={i} className="relative pl-4 before:absolute before:left-1 before:content-['•']">{marked(l.text)}</p>
        ) : (
          <p key={i} className="break-words">
            {l.label && <strong>{l.label}: </strong>}
            {marked(l.text)}
          </p>
        ),
      )}
    </div>
  );
}

const PAYS: [FundingAnswer, string][] = [["yes", "Yes"], ["no", "No"], ["not_sure", "Not sure"]];

/** The few things no record holds. Asked before the memo goes, and folded once they are in. */
export function DetailsForm({ packet: p, onDone }: { packet: Packet; onDone: () => Promise<void> }) {
  const { act } = useStore();
  const d = p.request.details ?? {};
  const fields = [...(p.made_by ? [] : [{ key: "from" as const, label: "Your name", hint: "It goes on the memo" }]), ...DETAIL_FIELDS];
  const was = (k: (typeof fields)[number]["key"]) => d[k] ?? (k === "needed_by" ? p.request.needed_by : k === "department" ? p.request.department : null) ?? "";
  const missing = fields.filter((f) => !was(f.key)).length + (p.request.funding ? 0 : 1);
  const [open, setOpen] = useState(missing > 0);
  const [words, setWords] = useState<Record<string, string>>(() => Object.fromEntries(fields.map((f) => [f.key, was(f.key)])));
  const [pays, setPays] = useState(p.request.funding);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await act("setDetails", { requestId: p.request.id, ...words });
      if (pays && pays !== p.request.funding) await act("setFunding", { requestId: p.request.id, answer: pays });
      await onDone();
      setOpen(false);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="min-h-[44px] text-ui-xs font-bold text-primary print:hidden">
        {missing ? `Add the ${missing} missing detail${missing === 1 ? "" : "s"}` : "Change the details"}
      </button>
    );
  return (
    <form
      data-details
      aria-label="Details for the memo"
      onSubmit={(e) => {
        e.preventDefault();
        void save();
      }}
      className="border border-primary bg-primary-lighter px-4 py-4 print:hidden sm:px-6"
    >
      <h2 className={H}>{p.verdict.small ? "Add these to the record" : "Purchasing will ask for these"}</h2>
      <p className="mt-0.5 text-ui-xs text-base-darker">They go straight onto the {p.verdict.small ? "record" : "memo and its attachments"}. Leave any blank to fill in by hand.</p>
      <div className="mt-3 grid gap-x-5 gap-y-3 sm:grid-cols-2">
        {fields.map((f) => (
          <label key={f.key} className="block text-ui-xs font-bold text-ink">
            {f.label}
            <input name={f.key} maxLength={300} value={words[f.key]} placeholder={f.hint} onChange={(e) => setWords({ ...words, [f.key]: e.target.value })} className="mt-1 min-h-[44px] w-full bg-white font-normal" />
          </label>
        ))}
        <fieldset>
          <legend className="text-ui-xs font-bold text-ink">Is grant or federal money paying?</legend>
          <div className="mt-1 flex">
            {PAYS.map(([k, label]) => (
              <button key={k} type="button" aria-pressed={pays === k} onClick={() => setPays(k)} className={`-ml-px min-h-[44px] flex-1 border px-3 text-ui-xs font-bold first:ml-0 ${pays === k ? "border-primary bg-primary text-white" : "border-base-light bg-white text-primary"}`}>
                {label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <Button type="submit" disabled={busy}>
          {busy ? "Adding them" : p.verdict.small ? "Put them on the record" : "Put them on the memo"}
        </Button>
        <button type="button" onClick={() => setOpen(false)} className="min-h-[44px] text-ui-xs font-bold text-primary">
          Skip for now
        </button>
      </div>
      <ErrorNote message={error} />
    </form>
  );
}
