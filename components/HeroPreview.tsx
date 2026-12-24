import type { Worked } from "@/lib/story";
import { Mark, TickFrame } from "./blueprint";

/** A real request beside the answer Agora gives it (lib/story.ts). It arrives with the page and doesn't move, so it's there
 * however fast a visitor scrolls. */
export function HeroPreview({ worked, onRun }: { worked: Worked; onRun: () => void }) {
  return (
    <TickFrame>
      <div className="border border-base-lighter bg-white">
        <div className="flex items-start justify-between gap-3 px-4 pb-3 pt-4 sm:px-5">
          <div>
            <div className="eyebrow text-base-dark">City of Riverbend staff ask for</div>
            <div className="mt-0.5 text-body-sm font-bold text-ink">“{worked.request}”</div>
          </div>
          <Mark className="h-6 w-6 shrink-0" />
        </div>
        <div className="border-l-8 border-success-dark bg-success-lighter/50 px-4 py-3">
          <div className="eyebrow text-success-darker">Agora answers</div>
          <div className="mt-0.5 font-heading text-heading-lg font-bold leading-tight text-ink">{worked.label}</div>
        </div>
        <dl className="divide-y divide-base-lighter px-4 sm:px-5">
          {worked.rows.map(([k, v]) => (
            <div key={k} className="grid grid-cols-[5.75rem_minmax(0,1fr)] gap-3 py-2.5 text-ui-2xs">
              <dt className="text-base-dark">{k}</dt>
              <dd className="font-bold text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="px-4 pb-3 pt-3 sm:px-5">
          <button onClick={onRun} className="min-h-[48px] w-full bg-primary px-4 text-ui-xs font-bold text-white hover:bg-primary-dark active:bg-primary-darker">
            Try this request
          </button>
        </div>
        <p className="px-4 pb-4 text-ui-4xs text-base-dark sm:px-5">Demo data. Riverbend is a fictional city, and another agency&apos;s answer follows its own rules and contracts.</p>
      </div>
    </TickFrame>
  );
}
