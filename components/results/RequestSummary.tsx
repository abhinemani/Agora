"use client";

import { useState } from "react";
import type { Buyer, Request } from "@/lib/types";
import { money } from "@/components/ui";
import { isRealBuyer } from "@/lib/demo";
import { amountOfRequest } from "@/lib/stated-amount";

const label = "eyebrow";

function Field({ name, value, note, missing = false, flagged = false }: { name: string; value: string; note?: string; missing?: boolean; flagged?: boolean }) {
  return (
    <div className={`flex flex-col gap-0.5 px-4 pb-3.5 pt-3 ${flagged ? "bg-warning-lighter" : "bg-white"}`}>
      <dt className={`${label} ${flagged ? "text-warning-darker" : "text-base-dark"}`}>{name}</dt>
      <dd className={`text-body-md font-bold leading-snug ${missing && !flagged ? "text-base-dark" : "text-ink"}`}>{value}</dd>
      {note && <dd className={`text-ui-3xs ${flagged ? "text-warning-darker" : "text-base-dark"}`}>{note}</dd>}
    </div>
  );
}

/** The request as a formal query: what was read from the buyer's words, field by field.
 * The words themselves sit underneath, small, as the record of what was entered. */
export function RequestSummary({ request, amount, buyer, counts, onAgency, changing }: { request: Request; /** The size of purchase the answer was worked out for (lib/verdict.ts). */ amount: number | null; buyer: Buyer | null; counts: string | null; onAgency: () => void; changing: boolean }) {
  const p = request.parsed;
  const stated = amountOfRequest(request);
  // An estimate from the demo's own listings says nothing about a real government's purchase.
  const total = amount ?? stated?.total ?? (isRealBuyer(buyer) ? null : p.est_total || null);
  const cost = total ? `${stated?.ceiling && stated.total === total ? "Up to" : "About"} ${money(total, false)}` : null;
  const [open, setOpen] = useState(false);
  // The reader guesses a department from the demo city's list, so a real government sees one only if the request names it.
  const department = p.department && (!isRealBuyer(buyer) || request.raw_text.toLowerCase().includes(p.department.toLowerCase())) ? p.department : null;
  const item = p.item ? p.item.charAt(0).toUpperCase() + p.item.slice(1) : request.raw_text;
  return (
    <div className="bg-brand-deep px-5 pb-5 pt-4 text-onbrand">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h1 className={`${label} text-onbrand-soft`}>Request</h1>
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="-my-3 inline-flex min-h-[44px] items-center text-ui-xs font-bold text-onbrand underline underline-offset-2 lg:hidden">
          {open ? "Hide the details" : "Details"}
        </button>
        {counts && <p className="text-ui-2xs text-onbrand-soft max-lg:hidden">{counts}</p>}
      </div>
      {/* On a phone the answer comes first, so the fields wait behind one line. */}
      {!open && (
        <p className="mt-1 text-body-sm font-bold lg:hidden">
          {p.quantity.toLocaleString("en-US")} × {p.item || request.raw_text}
          <span className="block text-ui-xs font-normal text-onbrand-soft">{[buyer ? `${buyer.name}, ${buyer.state}` : "No agency selected", cost].filter(Boolean).join(" · ")}</span>
        </p>
      )}
      <dl className={`${open ? "" : "max-lg:hidden"} mt-3 grid grid-cols-2 gap-px border border-brand-line bg-brand-line lg:grid-cols-[repeat(auto-fit,minmax(160px,1fr))]`} title={request.parse_mode === "llm" ? "Read by Claude" : "Read with offline rules"}>
        <Field name="Item" value={item} note={p.category ?? undefined} />
        <Field name="Quantity" value={String(p.quantity)} />
        <Field name="Needed by" value={p.deadline ? p.deadline.charAt(0).toUpperCase() + p.deadline.slice(1) : "Not specified"} missing={!p.deadline} />
        {department && <Field name="Department" value={department} />}
        <Field name="Estimated total" value={cost ?? "Not priced"} missing={!total} note={stated && stated.total === total ? (request.price_entered ? "The price entered" : "From the request") : request.preference_answer === "yes" ? "Local and MBE preference applied" : undefined} />
        {request.funding && <Field name="Grant or federal money" value={request.funding === "yes" ? "Yes" : request.funding === "no" ? "No" : "Not sure"} note={request.funding === "not_sure" ? "Sent to purchasing" : undefined} />}
        <Field name="Agency" value={buyer ? buyer.name : "Not selected"} note={buyer ? buyer.state : "Required to check eligibility"} flagged={!buyer} />
      </dl>
      <div className={`${open || !buyer || changing ? "" : "max-lg:hidden"} mt-3 flex flex-wrap items-center gap-x-5 gap-y-2`}>
        <p className="min-w-0 flex-[1_1_320px] text-ui-2xs text-onbrand-soft">Entered as: “{request.raw_text}”</p>
        <button type="button" onClick={onAgency} className="inline-flex min-h-[44px] items-center rounded-md border border-onbrand-soft px-4 text-ui-xs font-bold text-onbrand hover:bg-onbrand/10">
          {changing ? "Cancel" : buyer ? "Change agency" : "Select agency"}
        </button>
      </div>
    </div>
  );
}
