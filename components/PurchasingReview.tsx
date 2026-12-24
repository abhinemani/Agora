"use client";

// A request's trip to purchasing: sending it with a note, purchasing's answer, and what was said, for the packet page.

import { useState } from "react";
import type { PacketReview } from "@/lib/packet";
import type { FundingAnswer, PurchasingReview, RouteSnapshot } from "@/lib/types";
import { useStore } from "./store";
import { Button, ErrorNote, money } from "./ui";

export const longDate = (d: string) => new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
const inWords = (r: RouteSnapshot) => [r.label, r.total === null ? null : money(r.total), r.contract ?? r.supplier].filter(Boolean).join(", ");

/** Where the request stands with purchasing. Read-only: the results page, the packet and the printed copy show it. */
export function PurchasingStatus({ review: r, sentAt, changed = null }: { review: PurchasingReview | null | undefined; sentAt: string; changed?: RouteSnapshot | null }) {
  const d = r?.decision;
  const tone = !d ? "border-primary bg-primary-lighter" : d.answer === "approved" && !changed ? "border-success-dark bg-success-lighter" : "border-warning-dark bg-warning-lighter";
  return (
    <section aria-label="Purchasing" data-review={d?.answer ?? "waiting"} className={`border-l-4 px-4 py-3 text-sm text-ink ${tone}`}>
      <p className="font-bold">
        {!d ? `Waiting on purchasing since ${longDate(sentAt)}.` : `Purchasing ${d.answer === "approved" ? "approved this" : "sent this back"} on ${longDate(d.at)}.`}
      </p>
      {d ? (
        <>
          <p className="mt-0.5">
            {d.reply ? `“${d.reply}” ` : ""}
            Answered by {d.by}, for: {inWords(d.route)}.
          </p>
          {changed && <p className="mt-1 font-bold">The route has changed since, to {inWords(changed)}. That answer doesn't cover it, so send it again.</p>}
        </>
      ) : (
        <p className="mt-0.5">
          {r?.sent_by ? `Sent by ${r.sent_by}.` : "Sent because the requester wasn't sure whether grant or federal money pays for it."}
          {r?.note ? ` “${r.note}”` : ""}
        </p>
      )}
    </section>
  );
}

/** The form that fits who is looking: the requester sends it, purchasing answers it. */
export function PurchasingForm({ requestId, mine, funding, review, onDone }: { requestId: string; mine: boolean; funding: FundingAnswer | null; review: PacketReview | null; onDone: () => void }) {
  const { act, role } = useStore();
  const [words, setWords] = useState("");
  const [pays, setPays] = useState<"yes" | "no" | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const waiting = Boolean(review && !review.decision);
  const answering = waiting && (role === "procurement" || !mine);
  const canSend = mine && !answering && (!review || !review.sent_by || (review.decision && (review.decision.answer === "returned" || review.changed)));
  if (!answering && !canSend) return null;

  const run = async (action: string, args: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await act(action, { requestId, ...args });
      setWords("");
      onDone();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const label = answering ? "Note to the requester" : "Note to purchasing";
  return (
    <section id="purchasing" aria-label={answering ? "Answer for purchasing" : "Send to purchasing"} className="scroll-mt-24 space-y-3 border border-base-light bg-white px-4 py-4 print:hidden">
      <h2 className="font-heading text-heading-md font-bold text-ink">{answering ? "Answer this request" : review ? "Send it again" : "Send this to purchasing"}</h2>
      {answering && funding === "not_sure" && (
        <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-ink">
          <legend className="float-left mr-1 font-bold">Does grant or federal money pay for this?</legend>
          {(["yes", "no"] as const).map((a) => (
            <label key={a} className="inline-flex min-h-[44px] items-center gap-2">
              <input type="radio" name="purchasing-funding" value={a} checked={pays === a} onChange={() => setPays(a)} /> {a === "yes" ? "Yes" : "No"}
            </label>
          ))}
        </fieldset>
      )}
      <label className="block text-sm font-bold text-ink">
        {label} <span className="font-normal text-base-dark">{answering ? "(needed to send it back)" : "(optional)"}</span>
        <textarea name="purchasing-note" rows={3} maxLength={2000} value={words} onChange={(e) => setWords(e.target.value)} className="mt-1 w-full font-normal" />
      </label>
      <div className="flex flex-wrap items-center gap-3">
        {answering ? (
          <>
            <Button disabled={busy || (funding === "not_sure" && !pays)} onClick={() => run("decideRequest", { answer: "approved", reply: words, funding: pays })}>
              Approve
            </Button>
            <Button variant="secondary" disabled={busy || !words.trim()} onClick={() => run("decideRequest", { answer: "returned", reply: words, funding: pays })}>
              Send back
            </Button>
          </>
        ) : (
          <>
            <Button disabled={busy} onClick={() => run("sendToPurchasing", { note: words })}>
              {busy ? "Sending" : "Send to purchasing"}
            </Button>
            <span className="text-ui-2xs text-base-darker">It appears in the agency's purchasing inbox in Agora, with this packet.</span>
          </>
        )}
      </div>
      <ErrorNote message={error} />
    </section>
  );
}
