"use client";

// Quotes as they are shown in more than one place: the comparison (the quotes page and the packet), the one line on the
// results page, and the fields of an answer (a supplier's own page, and the buyer writing one down).

import { useState, type ReactNode } from "react";
import type { PublicRound } from "@/lib/packet";
import { pricedAsks } from "@/lib/quotes";
import type { QuoteAnswer, QuoteSummary } from "@/lib/types";
import { longDate } from "./PurchasingReview";
import { Badge, Button, ErrorNote, money } from "./ui";

/** A calendar day, whatever the reader's time zone. */
export const dueDay = (d: string) => longDate(`${d}T12:00:00`);

export function QuotesLine({ quotes: q, quantity }: { quotes: QuoteSummary; quantity: number }) {
  const stale = q.quantity !== quantity;
  return (
    <section aria-label="Quotes" data-quotes={q.chosen ? "chosen" : "open"} className={`border-l-4 px-4 py-3 text-sm text-ink ${stale ? "border-warning-dark bg-warning-lighter" : "border-primary bg-primary-lighter"}`}>
      <p className="font-bold">{q.chosen ? `${q.chosen.supplier}${/s$/i.test(q.chosen.supplier) ? "'" : "'s"} quote was chosen, at ${money(q.chosen.total)}.` : `${q.priced} of ${q.asked} supplier${q.asked === 1 ? "" : "s"} asked ${q.priced === 1 ? "has" : "have"} sent a price. Answers are due ${dueDay(q.due)}.`}</p>
      {stale && <p className="mt-0.5">Those quotes are for {q.quantity.toLocaleString("en-US")}, and the request is now for {quantity.toLocaleString("en-US")}, so they don't count toward it.</p>}
    </section>
  );
}

/** Every supplier asked, lowest total first, then those with no price. `action` adds a last column. */
export function QuotesTable({ round: r, action }: { round: PublicRound; action?: (askId: string) => ReactNode }) {
  const asks = r.asks as (PublicRound["asks"][number] & { token: string })[];
  const priced = pricedAsks({ asks, quantity: r.quantity });
  const rest = asks.filter((a) => !priced.some((p) => p.ask.id === a.id));
  const cell = "py-2 pr-3 align-top";
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[36rem] text-left text-sm print:min-w-0">
          <thead>
            <tr className="border-b border-base-light text-ui-3xs text-base-dark">
              <th className="py-1.5 pr-3 font-normal">Supplier</th>
              <th className="py-1.5 pr-3 text-right font-normal">Each</th>
              <th className="py-1.5 pr-3 text-right font-normal">Delivery</th>
              <th className="py-1.5 pr-3 text-right font-normal">Total for {r.quantity.toLocaleString("en-US")}</th>
              <th className="py-1.5 pr-3 font-normal">Terms</th>
              {action && <th className="py-1.5 font-normal"><span className="sr-only">Action</span></th>}
            </tr>
          </thead>
          <tbody>
            {[...priced.map((p) => ({ a: p.ask, total: p.total as number | null })), ...rest.map((a) => ({ a, total: null }))].map(({ a, total }) => (
              <tr key={a.id} data-ask={a.supplier} className="border-b border-base-lighter">
                <td className={cell}>
                  <span className="font-bold text-ink">{a.supplier}</span> {r.chosen?.ask_id === a.id && <Badge tone="green">Chosen</Badge>}
                  <div className="text-ui-3xs text-base-dark">
                    {a.new_to_agency ? "New to the agency. " : ""}
                    {a.answer ? <Came answer={a.answer} /> : "No answer yet."}
                  </div>
                </td>
                {total === null ? (
                  <td colSpan={4} className={`${cell} text-base-darker`}>
                    {a.answer?.declined ? `Won't quote.${a.answer.note ? ` “${a.answer.note}”` : ""}` : ""}
                  </td>
                ) : (
                  <>
                    <td className={`${cell} text-right tabular-nums`}>{money(a.answer!.unit_price!)}</td>
                    <td className={`${cell} text-right tabular-nums`}>{a.answer!.delivery ? money(a.answer!.delivery) : "Included"}</td>
                    <td className={`${cell} text-right font-bold tabular-nums`}>{money(total)}</td>
                    <td className={`${cell} text-ui-2xs text-ink`}>{[a.answer!.offering, a.answer!.lead_time && `Delivers: ${a.answer!.lead_time}`, a.answer!.valid_until && `Valid until ${dueDay(a.answer!.valid_until)}`, a.answer!.note && `“${a.answer!.note}”`].filter(Boolean).join(". ") || "None given"}</td>
                  </>
                )}
                {action && <td className="py-2 align-top">{action(a.id)}</td>}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-2 text-ui-3xs text-base-dark">
        {r.asks.length} asked, {priced.length} with a price. Answers due {dueDay(r.due)}. The prices are the suppliers' own; Agora hasn't checked them.
      </p>
      {r.chosen && (
        <p className="mt-1 text-sm text-ink">
          Chosen by {r.chosen.by} on {longDate(r.chosen.at)}.{r.chosen.reason ? ` Reason: “${r.chosen.reason}”` : ""}
        </p>
      )}
    </div>
  );
}

function Came({ answer: a }: { answer: QuoteAnswer }) {
  return (
    <>
      {a.via === "link" ? `Answered by ${a.by} through its link` : `Written down by ${a.by}`}, {longDate(a.at)}
      {a.revised ? `, changed ${a.revised === 1 ? "once" : `${a.revised} times`}` : ""}.
    </>
  );
}

/** The fields of one answer. */
export function AnswerForm({ quantity, before, who, submit, onSubmit, onCancel }: { quantity: number; before: QuoteAnswer | null; who: boolean; submit: string; onSubmit: (answer: Record<string, unknown>) => Promise<unknown>; onCancel?: () => void }) {
  const [v, setV] = useState({
    name: before?.via === "link" ? before.by : "",
    unitPrice: before?.unit_price?.toString() ?? "",
    delivery: before?.delivery ? String(before.delivery) : "",
    offering: before?.offering ?? "",
    leadTime: before?.lead_time ?? "",
    validUntil: before?.valid_until ?? "",
    note: before?.note ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const num = (s: string) => (s.trim() ? Number(s.replace(/[$,\s]/g, "")) : null);
  const unit = num(v.unitPrice);
  const delivery = num(v.delivery);
  const total = unit && Number.isFinite(unit) && Number.isFinite(delivery ?? 0) ? Math.round((unit * quantity + (delivery ?? 0)) * 100) / 100 : null;
  const send = async (declined: boolean) => {
    if (!declined && (!unit || !Number.isFinite(unit) || unit <= 0)) return setError("Enter the unit price as a number, such as 24.50.");
    if (!declined && delivery !== null && !(delivery >= 0)) return setError("Enter the delivery cost as a number, or leave it blank.");
    if (who && !v.name.trim()) return setError("Enter your name.");
    setBusy(true);
    setError(null);
    try {
      await onSubmit({ ...(who ? { name: v.name } : {}), declined, unitPrice: declined ? null : unit, delivery: declined ? null : delivery, offering: v.offering, leadTime: v.leadTime, validUntil: v.validUntil || null, note: v.note });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const field = (key: keyof typeof v, label: string, props: React.InputHTMLAttributes<HTMLInputElement> = {}) => (
    <label className="block text-sm font-bold text-ink">
      {label}
      <input name={key} maxLength={300} value={v[key]} onChange={(e) => setV({ ...v, [key]: e.target.value })} className="mt-1 w-full font-normal" {...props} />
    </label>
  );
  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        {who && <div className="sm:col-span-2">{field("name", "Your name", { autoComplete: "name" })}</div>}
        {field("unitPrice", "Price for each, in dollars", { inputMode: "decimal" })}
        {field("delivery", "Delivery for the whole order, if any", { inputMode: "decimal" })}
        {field("offering", "Make and model offered")}
        {field("leadTime", "Delivery time", { placeholder: "3 weeks" })}
        {field("validUntil", "Quote valid until", { type: "date" })}
      </div>
      <label className="block text-sm font-bold text-ink">
        Anything else
        <textarea name="note" rows={3} maxLength={2000} value={v.note} onChange={(e) => setV({ ...v, note: e.target.value })} className="mt-1 w-full font-normal" />
      </label>
      {total !== null && (
        <p className="text-sm text-ink" role="status">
          Total for {quantity.toLocaleString("en-US")}: <strong>{money(total)}</strong>
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={busy} onClick={() => send(false)}>
          {submit}
        </Button>
        <Button variant="secondary" disabled={busy} onClick={() => send(true)}>
          {who ? "We won't be quoting" : "They won't quote"}
        </Button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="min-h-[44px] text-ui-xs font-bold text-primary">
            Cancel
          </button>
        )}
      </div>
      <ErrorNote message={error} />
    </div>
  );
}
