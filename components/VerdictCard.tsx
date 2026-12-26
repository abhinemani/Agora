"use client";

// One verdict on how a request is bought, with the reason, the rule that decided it and what happens next. The same
// card leads the home page's shortlist, the results page and the packet; the logic is lib/verdict.ts. On the first two it
// also shows the rule, what Agora has done and the one step left (lib/legwork.ts), and folds what comes next and the runners-up.

import Link from "next/link";
import { useState, type ReactNode } from "react";
import type { Legwork } from "@/lib/legwork";
import type { PaperworkKind } from "@/lib/paperwork";
import type { FundingAnswer } from "@/lib/types";
import { plainFlags } from "@/lib/route-words";
import type { RankedOther, Verdict, VerdictKind } from "@/lib/verdict";

const label = "eyebrow";

const TONE: Record<VerdictKind, { bar: string; tag: string }> = {
  staff: { bar: "border-success-dark", tag: "bg-success-lighter text-success-darker" },
  quotes: { bar: "border-warning-dark", tag: "bg-warning-lighter text-warning-darker" },
  act_first: { bar: "border-warning-dark", tag: "bg-warning-lighter text-warning-darker" },
  purchasing: { bar: "border-primary-darker", tag: "bg-primary-lighter text-primary-darker" },
};
export const FUNDING_LABEL: Record<FundingAnswer, string> = { yes: "Yes", no: "No", not_sure: "Not sure" };

const STEP = "mt-3 flex min-h-[52px] w-full items-center justify-center bg-primary px-5 text-center text-ui-xs font-bold text-white no-underline hover:bg-primary-dark active:bg-primary-darker disabled:opacity-60 sm:inline-flex sm:w-auto sm:min-w-[16rem]";

function Done({ children }: { children: ReactNode }) {
  return (
    <li className="flex items-center gap-1.5">
      <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4 shrink-0 text-success-dark">
        <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
      <div className="min-w-0">{children}</div>
    </li>
  );
}

/** The price a person found, for a purchase they can make from anyone. The answer is worked out again for it. */
function PriceStep({ busy, label: text, onPrice, onQuotes }: { busy: boolean; label: string; onPrice: (total: number) => void; onQuotes?: () => void }) {
  const [typed, setTyped] = useState("");
  const total = Number(typed.replace(/[$,\s]/g, ""));
  const ok = Number.isFinite(total) && total > 0 && total < 1e9;
  return (
    <form
      className="mt-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (ok) onPrice(total);
      }}
    >
      <label htmlFor="price-found" className="block text-ui-xs font-bold text-ink">
        The total price, in dollars
      </label>
      <div className="mt-1 flex max-w-md gap-2">
        <input id="price-found" name="price" inputMode="decimal" autoComplete="off" value={typed} onChange={(e) => setTyped(e.target.value)} className="min-h-[48px] min-w-0 flex-1 bg-white px-3 text-body-md" />
        <button type="submit" disabled={busy || !ok} className="min-h-[48px] shrink-0 bg-primary px-4 text-ui-xs font-bold text-white hover:bg-primary-dark active:bg-primary-darker disabled:opacity-60">
          {text}
        </button>
      </div>
      {onQuotes && (
        <button type="button" disabled={busy} onClick={onQuotes} className="mt-1 inline-flex min-h-[44px] items-center text-ui-xs font-bold text-primary underline underline-offset-2 hover:text-primary-dark">
          Or ask suppliers for quotes
        </button>
      )}
    </form>
  );
}

export function VerdictCard({
  verdict: v,
  provisional = null,
  others = [],
  funding,
  onFunding,
  busy = false,
  work,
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
  /** What is done and the step left, with what the button and the documents do. Leave out on the packet, which prints everything. */
  work?: Legwork & { href?: string; onStep?: () => void; onPrice?: (total: number) => void; onQuotes?: () => void; onPaper: (kind: PaperworkKind) => void; error?: string | null };
  children?: ReactNode;
}) {
  const tone = TONE[v.kind];
  const rule = (
    <dl className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
      <div>
        <dt className={`${label} text-base-dark`}>{work ? "Who approves" : "The rule"}</dt>
        {!work && <dd className="mt-1 text-sm text-ink">{v.rule}</dd>}
        <dd className="mt-0.5 text-ui-3xs text-base-dark">
          Approved by: {v.approver}. {v.rule_basis}
        </dd>
      </div>
      <div>
        <dt className={`${label} text-base-dark`}>What happens next</dt>
        <dd className="mt-1">
          <ol className="list-decimal space-y-1 pl-4 text-sm text-ink">
            {v.next.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ol>
        </dd>
      </div>
    </dl>
  );
  const ranked = others.length > 0 && (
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
  );
  return (
    <section aria-label="Verdict" data-verdict={v.kind} className={`border border-l-8 bg-white ${tone.bar}`}>
      <div className="px-5 pb-4 pt-4">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <span className={`${label} px-1.5 py-1 font-bold leading-none ${tone.tag}`}>{v.label}</span>
          {provisional && <span className="text-ui-2xs text-base-darker">{provisional}</span>}
        </div>
        <h2 className="mt-2 font-heading text-heading-lg font-bold leading-tight text-ink">{v.answer}</h2>
        <p className="mt-1.5 max-w-[68ch] text-body-sm leading-relaxed text-ink">{v.reason}</p>

        {work ? (
          <p data-deciding-rule className="mt-3 max-w-[68ch] border-l-4 border-primary-light pl-3 text-ui-xs text-base-darker">
            <strong className="text-ink">The rule.</strong> {v.rule}
          </p>
        ) : (
          rule
        )}

        {(v.notes.length > 0 || v.state_warnings.length > 0) && (
          <div className="mt-4 space-y-2 border-l-4 border-warning-dark bg-warning-lighter px-3 py-2.5 text-ui-2xs text-ink">
            {v.notes.map((x) => (
              <p key={x}>{x}</p>
            ))}
            {v.state_warnings.map((w) => (
              <p key={w.text}>
                <strong>Check with purchasing.</strong> {w.text} State research says: “{plainFlags(w.state_text)}” Source: {plainFlags(w.source)}. Not legal advice.
              </p>
            ))}
          </div>
        )}
      </div>

      {work && (
        <>
          <div className="border-t border-base-lighter px-5 py-3">
            <h3 className={`${label} text-success-darker`}>Agora has done this</h3>
            <ul className="mt-1.5 flex flex-wrap gap-x-5 gap-y-1 text-ui-xs text-ink">
              {[...work.done, "Drafted the paperwork"].map((d) => (
                <Done key={d}>{d}</Done>
              ))}
            </ul>
            <p className="mt-1 flex flex-wrap gap-x-5">
              {work.papers.map((d) => (
                <button key={d.kind} type="button" disabled={busy} onClick={() => work.onPaper(d.kind)} className="inline-flex min-h-[44px] items-center text-left text-ui-xs font-bold text-primary underline underline-offset-2 hover:text-primary-dark disabled:opacity-60">
                  {d.label}
                </button>
              ))}
            </p>
          </div>
          <div data-step={work.step.to} className="bg-primary-lighter px-5 py-4">
            <h3 className={`${label} text-primary-darker`}>One step left</h3>
            <p className="mt-0.5 font-heading text-heading-md font-bold leading-snug text-ink">{work.step.title}</p>
            {work.step.to === "price" && work.onPrice ? (
              <PriceStep busy={busy} label={work.step.label} onPrice={work.onPrice} onQuotes={work.onQuotes} />
            ) : work.href ? (
              <Link href={work.href} className={STEP} {...(work.step.to === "site" ? { target: "_blank", rel: "noreferrer" } : {})}>
                {work.step.label}
              </Link>
            ) : (
              <button type="button" disabled={busy} onClick={work.onStep} className={STEP}>
                {work.step.label}
              </button>
            )}
            {work.error && (
              <p role="alert" className="mt-2 text-ui-xs text-error-darker">
                {work.error}
              </p>
            )}
          </div>
        </>
      )}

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
                  className={`-ml-px min-h-[40px] border px-3.5 text-ui-xs font-bold first:ml-0 disabled:opacity-60 ${funding === a ? "border-primary bg-primary text-white" : "border-base-light bg-white text-primary hover:bg-primary-lighter/40"}`}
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

      {work ? null : ranked}
      {work && (
        <details className="group border-t border-base-lighter">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-3 px-5 text-ui-xs font-bold text-primary [&::-webkit-details-marker]:hidden">
            {others.length ? "What happens next, and the other options" : "What happens next"}
            <span aria-hidden="true" className="text-body-md group-open:rotate-45">
              +
            </span>
          </summary>
          <div className="px-5 pb-4 [&>dl]:mt-0">{rule}</div>
          {ranked}
        </details>
      )}
      {children && <div className="flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-base-lighter px-5 py-3">{children}</div>}
    </section>
  );
}
