// One way to buy without a bid: what it covers, what it takes and what it can't be used for, each with the words it rests
// on. No hooks, so the server's rules pages and the answer on a request both use it.

import { capText, floorText, ruleOf, whoFor } from "@/lib/route-words";
import type { BuyRoute, FittedRoute, RouteLine } from "@/lib/buy-routes";

const FIT = {
  open: { word: "Open", tone: "bg-success-lighter text-success-darker" },
  if: { word: "Has a condition", tone: "bg-warning-lighter text-ink" },
  before: { word: "Done before", tone: "bg-primary-lighter text-primary-darker" },
  closed: { word: "Closed", tone: "bg-base-lighter text-base-darker" },
};

function Lines({ title, lines, tone }: { title: string; lines: RouteLine[]; tone: string }) {
  if (!lines.length) return null;
  return (
    <div className={`border-l-4 pl-3 ${tone}`}>
      <h4 className="text-ui-xs font-bold text-ink">{title}</h4>
      <ul className="mt-1 space-y-1.5 text-ui-xs text-ink">
        {lines.map((l) => (
          <li key={l.text + l.cite}>{l.text}</li>
        ))}
      </ul>
    </div>
  );
}

export function RouteCard({ route: r, label, watch = [], fit, why, open = false }: { route: BuyRoute; label: string; watch?: string[]; fit?: FittedRoute["fit"]; why?: string; open?: boolean }) {
  const limits = [...r.limits].sort((a, b) => Number(watch.includes(b.text)) - Number(watch.includes(a.text)));
  const cap = r.min !== null && r.max !== null ? `${floorText(r.min)}, ${capText(r.max).toLowerCase()}` : r.max !== null ? capText(r.max) : r.min !== null ? floorText(r.min) : null;
  const quoted: RouteLine[] = [{ text: r.covers, quote: r.quote, cite: r.cite }, ...r.conditions, ...r.limits, ...(r.approver ? [r.approver] : []), ...r.papers].filter((l) => l.quote);
  return (
    <details open={open || undefined} data-route={r.path} data-fit={fit} className="group border-b border-base-lighter last:border-b-0">
      <summary className="flex min-h-[64px] cursor-pointer list-none items-start gap-3 px-4 py-3.5 hover:bg-base-lightest sm:px-5 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="w-full text-body-sm font-bold text-ink">{r.name}</span>
            <span data-whose className="border border-base-light px-1.5 py-px text-ui-4xs font-bold text-base-darker">{ruleOf(r.gov)}</span>
            {fit && <span className={`px-1.5 py-0.5 text-ui-4xs font-bold ${FIT[fit].tone}`}>{FIT[fit].word}</span>}
            {why ? <span className="text-ui-3xs text-base-darker">{[why, why === r.only && cap].filter(Boolean).join(". ")}</span> : <span className="text-ui-3xs tabular-nums text-base-darker">{[whoFor(r), cap].filter(Boolean).join(". ")}</span>}
          </span>
          <span className="mt-0.5 block text-ui-xs text-base-darker">{r.covers}</span>
          {watch[0] && <span className="mt-1 block text-ui-xs font-bold text-ink">Watch: {watch[0]}</span>}
        </span>
        <span aria-hidden className="mt-1 shrink-0 text-ui-xs font-bold text-primary group-open:hidden">Show</span>
        <span aria-hidden className="mt-1 hidden shrink-0 text-ui-xs font-bold text-primary group-open:inline">Hide</span>
      </summary>
      <div className="space-y-4 px-4 pb-5 sm:px-5">
        <Lines title="What it takes" lines={r.conditions} tone="border-primary-light" />
        <Lines title="What it can't be used for" lines={limits} tone="border-warning" />
        <Lines title="Who approves" lines={r.approver ? [r.approver] : []} tone="border-base-light" />
        <Lines title="Papers to keep" lines={r.papers} tone="border-base-light" />
        {r.asks && <p className="text-ui-xs text-ink"><strong>Ask purchasing:</strong> {r.asks}</p>}
        <details className="text-ui-2xs">
          <summary className="flex min-h-[44px] cursor-pointer items-center font-bold text-primary">Read the rule&apos;s own words</summary>
          <ul className="space-y-3 border-l-4 border-base-lighter pl-3 text-base-darker">
            {quoted.map((l, i) => (
              <li key={i}>
                <q>{l.quote}</q> {l.url ? (
                  <a href={l.url} target="_blank" rel="noreferrer" className="font-bold text-primary underline underline-offset-2">
                    {l.cite}
                  </a>
                ) : (
                  <span className="font-bold">{l.cite}</span>
                )}
              </li>
            ))}
          </ul>
          <p className="mt-2 text-base-darker">
            {label}.{" "}
            <a href={r.source.url} target="_blank" rel="noreferrer" className="font-bold text-primary underline underline-offset-2">
              {r.source.label}
              {r.source.dated ? `, ${r.source.dated}` : ""}
            </a>
            {r.how === "excerpt" && ". Agora saw this only in a search result, so check it before relying on it."}
          </p>
        </details>
      </div>
    </details>
  );
}
