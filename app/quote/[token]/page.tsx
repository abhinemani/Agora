"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { AnswerForm, dueDay } from "@/components/Quotes";
import { post } from "@/components/store";
import { Alert, Card, ErrorNote, Loading, PageTitle, money } from "@/components/ui";
import type { QuoteAnswer } from "@/lib/types";

interface Seen {
  supplier: string;
  agency: string;
  asked_by: string;
  item: string;
  quantity: number;
  details: string;
  deliver_to: string | null;
  needed_by: string | null;
  due: string;
  open: boolean;
  answer: QuoteAnswer | null;
}

/** Where a supplier answers a quote request, through a link of its own. No account, and no sight of other suppliers. */
export default function SupplierQuotePage() {
  const { token } = useParams<{ token: string }>();
  const [q, setQ] = useState<Seen | null>(null);
  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    post<Seen>("/api/act", { action: "supplierQuote", token })
      .then(setQ)
      .catch((e) => setError((e as Error).message));
  }, [token]);
  if (!q) return error ? <ErrorNote message={error} /> : <Loading label="Opening the quote request" />;
  const a = q.answer;
  const total = a?.unit_price != null ? a.unit_price * q.quantity + (a.delivery ?? 0) : null;
  const row = (label: string, value: string) => (
    <div>
      <dt className="text-ui-3xs text-base-dark">{label}</dt>
      <dd className="text-sm text-ink">{value}</dd>
    </div>
  );
  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-10">
      <PageTitle eyebrow={`Quote request for ${q.supplier}`} title={`${q.quantity.toLocaleString("en-US")} × ${q.item}`}>
        {q.asked_by} at {q.agency} is asking for a quote. Other suppliers asked don't see this answer.
      </PageTitle>
      <Card className="p-5">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">{row("What is needed", q.details)}</div>
          {row("Answer by", dueDay(q.due))}
          {row("Needed by", q.needed_by ?? "Not specified")}
          {row("Deliver to", q.deliver_to ?? "Ask the agency")}
        </dl>
      </Card>
      {a && !editing && (
        <Alert type="success" heading={a.declined ? "The agency has been told you won't be quoting." : `Your quote is in: ${money(total!)}.`}>
          {q.open ? (
            <button type="button" onClick={() => setEditing(true)} className="min-h-[44px] font-bold text-primary underline">
              Change the answer
            </button>
          ) : (
            "The agency is no longer taking answers, so it can't be changed."
          )}
        </Alert>
      )}
      {!a && !q.open && <Alert type="info" heading="The agency is no longer taking answers on this request." />}
      {q.open && (!a || editing) && (
        <Card className="p-5">
          <h2 className="mb-4 font-heading text-heading-md font-bold text-ink">Your quote</h2>
          <AnswerForm
            who
            quantity={q.quantity}
            before={a}
            submit={a ? "Send the new answer" : "Send the quote"}
            onCancel={editing ? () => setEditing(false) : undefined}
            onSubmit={async (answer) => {
              setQ(await post<Seen>("/api/act", { action: "answerQuote", token, ...answer }));
              setEditing(false);
            }}
          />
        </Card>
      )}
    </div>
  );
}
