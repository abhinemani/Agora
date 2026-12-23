"use client";

// One verdict on how a request is bought, with the reason, the rule that decided it and what happens next. The same
// card leads the home page's shortlist, the results page and the packet; the logic is lib/verdict.ts.

import type { ReactNode } from "react";
import type { FundingAnswer } from "@/lib/types";
import type { RankedOther, Verdict, VerdictKind } from "@/lib/verdict";

const label = "font-mono text-[10.5px] uppercase tracking-[0.12em]";

const TONE: Record<VerdictKind, { bar: string; tag: string }> = {
  staff: { bar: "border-success-dark", tag: "bg-success-lighter text-success-darker" },
  quotes: { bar: "border-warning-dark", tag: "bg-warning-lighter text-warning-darker" },
  act_first: { bar: "border-warning-dark", tag: "bg-warning-lighter text-warning-darker" },
  purchasing: { bar: "border-primary-darker", tag: "bg-primary-lighter text-primary-darker" },
};
export const FUNDING_LABEL: Record<FundingAnswer, string> = { yes: "Yes", no: "No", not_sure: "Not sure" };

export function VerdictCard({
  verdict: v,
  provisional = null,
  others = [],
  funding,
  onFunding,
  busy = false,
  children,
}: {
  verdict: Verdict;
  /** What still has to be settled before the verdict stands, or null. */
  provisional?: string | null;
  others?: RankedOther[];
  funding?: FundingAnswer | null;
  /** Leave out to show the answer without the question. */
  onFunding?: (a: FundingAnswer) => void;
  busy?: boolean;
  children?: ReactNode;
}) {
  const tone = TONE[v.kind];
  return (
    <section aria-label="Verdict" data-verdict={v.kind} className={`border border-l-8 bg-white ${tone.bar}`}>
      <div className="px-5 pb-4 pt-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className={`${label} px-1.5 py-1 font-bold leading-none ${tone.tag}`}>Verdict</span>
          {provisional && <span className="text-ui-2xs text-base-darker">{provisional}</span>}
        </div>
        <h2 className="mt-2 font-heading text-heading-lg font-bold leading-tight text-ink">{v.label}</h2>
        <p className="mt-1.5 max-w-[68ch] text-body-sm leading-relaxed text-ink">{v.reason}</p>

        <dl className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
          <div>
            <dt className={`${label} text-base-dark`}>The rule</dt>
            <dd className="mt-1 text-sm text-ink">{v.rule}</dd>
            <dd className="mt-0.5 text-ui-3xs text-base-dark">
              Approved by: {v.approver}. {v.rule_basis}
            </dd>
          </div>
          <div>
            <dt className={`${label} text-base-dark`}>What happens next</dt>
            <dd className="mt-1">
              <ol className="list-decimal space-y-1 pl-4 text-sm text-ink">
                {v.next.map((x) => (
                  <li key={x} className={x.startsWith("Coming:") ? "text-base-dark" : ""}>
                    {x}
                  </li>
                ))}
              </ol>
            </dd>
          </div>
        </dl>

        {(v.notes.length > 0 || v.state_warnings.length > 0) && (
          <div className="mt-4 space-y-2 border-l-4 border-warning-dark bg-warning-lighter px-3 py-2.5 text-ui-2xs text-ink">
            {v.notes.map((x) => (
              <p key={x}>{x}</p>
            ))}
            {v.state_warnings.map((w) => (
              <p key={w.text}>
                <strong>Check with purchasing.</strong> {w.text} State research says: “{w.state_text}” Source: {w.source}. Not legal advice.
              </p>
            ))}
          </div>
        )}
      </div>

      {(onFunding || funding !== undefined) && (
        <fieldset className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-base-lighter px-5 py-3">
          <legend className="float-left mr-1 text-sm font-bold text-ink">Is this paid for with grant or federal money?</legend>
          {onFunding ? (
            <span className="flex">
              {(Object.keys(FUNDING_LABEL) as FundingAnswer[]).map((a) => (
                <button
                  key={a}
                  type="button"
                  disabled={busy}
                  aria-pressed={funding === a}
                  onClick={() => onFunding(a)}
                  className={`-ml-px min-h-[40px] border px-3.5 text-ui-xs font-bold first:ml-0 disabled:opacity-60 ${funding === a ? "border-[#162E51] bg-[#162E51] text-white" : "border-base-light bg-white text-primary hover:bg-primary-lighter/40"}`}
                >
                  {FUNDING_LABEL[a]}
                </button>
              ))}
            </span>
          ) : (
            <span className="text-sm text-ink">{funding ? FUNDING_LABEL[funding] : "Not answered yet"}</span>
          )}
          {funding === "not_sure" && <span className="text-ui-2xs text-base-darker">Purchasing gets the question with the request.</span>}
        </fieldset>
      )}

      {others.length > 0 && (
        <div className="border-t border-base-lighter px-5 py-3">
          <h3 className={`${label} text-base-dark`}>Ranked lower</h3>
          <ol start={2} className="mt-1.5 list-decimal space-y-1 pl-5 text-ui-2xs text-base-darker">
            {others.map((o) => (
              <li key={o.label}>
                {o.href ? (
                  <a href={o.href} className="font-bold text-ink underline decoration-base-light underline-offset-2 hover:text-primary">
                    {o.label}
                  </a>
                ) : (
                  <span className="font-bold text-ink">{o.label}</span>
                )}
                . {o.why}
              </li>
            ))}
          </ol>
        </div>
      )}
      {children && <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-base-lighter px-5 py-3">{children}</div>}
    </section>
  );
}
