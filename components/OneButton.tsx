"use client";

import Link from "next/link";
import { useState } from "react";
import type { Ending } from "@/lib/story";
import { TickFrame } from "./blueprint";
import { Arrow } from "./icons";

/** `asCity`: no agency is set, so an example runs as the city it comes from and gives the answer shown.
 * What pressing the button gets a buyer, three ways it can end: an order, quotes, or a request for the purchasing director.
 * Each shows the request, what Agora has already done, and the one step left to a person (lib/story.ts). */
export function OneButton({ endings, asCity, onRun }: { endings: Ending[]; asCity: boolean; onRun: (request: string) => void }) {
  const [at, setAt] = useState(0);
  const e = endings[at];
  if (!e) return null;
  return (
    <div>
      <div role="group" aria-label="Choose how a purchase ends" className="grid grid-cols-3">
        {endings.map((x, i) => (
          <button
            key={x.tab}
            type="button"
            aria-pressed={i === at}
            onClick={() => setAt(i)}
            className={`-ml-px min-h-[52px] border-2 border-primary px-1.5 text-ui-xs font-bold leading-tight first:ml-0 ${i === at ? "bg-primary text-white" : "bg-white text-primary hover:bg-primary-lighter"}`}
          >
            {x.tab}
          </button>
        ))}
      </div>
      <div className="mt-5">
        <TickFrame>
          <div className="border border-base-lighter bg-white" aria-live="polite">
            <div className="px-4 pb-4 pt-4 sm:px-6">
              <div className="eyebrow text-base-dark">Someone asks for</div>
              <div className="mt-0.5 font-heading text-heading-md font-bold leading-snug text-ink">“{e.request}”</div>
            </div>
            <div className="border-t border-base-lighter px-4 py-4 sm:px-6">
              <div className="eyebrow text-success-darker">Agora has done this</div>
              <ul className="mt-2.5 space-y-2.5">
                {e.done.map((d) => (
                  <li key={d} className="grid grid-cols-[1.25rem_minmax(0,1fr)] gap-2.5 text-ui-xs text-ink">
                    <svg aria-hidden="true" viewBox="0 0 20 20" className="mt-px h-5 w-5 text-success-dark">
                      <path d="M4 10.5l4 4 8-9" fill="none" stroke="currentColor" strokeWidth="3" />
                    </svg>
                    {d}
                  </li>
                ))}
              </ul>
            </div>
            <div className="border-l-8 border-primary bg-primary-lighter px-3 py-4 sm:px-4">
              <div className="eyebrow text-primary-darker">Left for a person</div>
              <div className="mt-0.5 font-heading text-heading-lg font-bold leading-tight text-ink">{e.left}</div>
            </div>
            <div className="px-4 pb-4 pt-4 sm:px-6">
              <button onClick={() => onRun(e.request)} className="min-h-[52px] w-full bg-primary px-4 text-ui-xs font-bold text-white hover:bg-primary-dark active:bg-primary-darker">
                {asCity ? "Try it as Riverbend" : "Try this one"}
              </button>
              <p className="mt-3 text-ui-4xs text-base-dark">{e.note}</p>
            </div>
          </div>
        </TickFrame>
      </div>
      {e.brief && (
        <Link href="/brief" className="mt-3 inline-flex min-h-[44px] items-center gap-1.5 text-ui-xs font-bold text-primary hover:underline">
          Or get an email and a Word document to send <Arrow className="h-4 w-4 shrink-0" />
        </Link>
      )}
    </div>
  );
}
