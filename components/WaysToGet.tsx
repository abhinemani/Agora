// The parts of "Can I get this?" around the rules (app/what-can-i-buy/page.tsx): what Agora understood, the one thing to do
// next, what it takes at each amount when nobody has a price, and the ways to get it. Server components, for a phone first.
// Everything shown comes from lib/ask-read.ts and lib/ways-to-get.ts.

import Link from "next/link";
import type { Ask } from "@/lib/ask-read";
import type { Bracket, Standing, Ways } from "@/lib/ways-to-get";
import { Feedback } from "./Feedback";

const h2 = "font-heading text-heading-lg font-bold text-ink";
const tag = "px-1.5 py-0.5 text-ui-4xs font-bold text-ink";
const link = "inline-flex min-h-[44px] items-center font-bold text-primary underline underline-offset-2";
const summary = "flex min-h-[52px] cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 py-2 text-body-sm font-bold text-ink";
const box = "border border-base-light bg-white px-4 sm:px-5";
const day = (iso: string) => (/^\d{4}-\d\d-\d\d$/.test(iso) ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : iso);
const STANDING: Record<Standing, { text: string; tone: string }> = {
  member: { text: "The agency is in it", tone: "bg-success-lighter" },
  lead: { text: "May be in it, not confirmed", tone: "bg-warning-lighter" },
  open: { text: "May join", tone: "bg-base-lighter" },
  ask: { text: "Not checked", tone: "bg-base-lighter" },
};

export interface Choice {
  label: string;
  href: string;
  on: boolean;
  /** What it ends in, in a few words. */
  ends: string;
}
/** What the request was taken to mean, and the other ways to read it. It asks only when they end differently. */
export function Understood({ ask, choices, differ }: { ask: Ask; choices: Choice[]; differ: boolean }) {
  return (
    <section data-understood className="border-l-4 border-primary bg-white px-4 py-4 sm:px-5">
      <h2 className="text-body-sm font-bold text-ink">{ask.read ? "What Agora understood" : "Used as typed"}</h2>
      <p className="mt-1 max-w-[62ch] text-body-sm text-ink">{ask.understood ?? `Agora looked up “${ask.readings[0].item}”.`} Not right? Change the words above.</p>
      {choices.length > 1 && (
        <>
          <p data-ask-question={differ || undefined} className="mt-4 text-body-sm font-bold text-ink">
            {differ ? (ask.question ?? "Which one is it?") : "It could be any of these. The rules come out the same."}
          </p>
          <ul className="mt-2 grid gap-2 sm:grid-cols-2">
            {choices.map((c) => (
              <li key={c.href}>
                <Link href={c.href} scroll={false} data-reading aria-current={c.on || undefined} className={`flex h-full min-h-[64px] flex-col justify-center border px-3 py-2 no-underline ${c.on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`}>
                  <span className="text-ui-xs font-bold">{c.label}</span>
                  <span className="mt-0.5 text-ui-3xs">{c.ends}</span>
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <Feedback id={ask.log_id} className="mt-3" />
    </section>
  );
}

export function NextStep({ step }: { step: { title: string; text: string } }) {
  return (
    <div data-next-step className="border-b border-base-lighter bg-primary-lighter px-4 py-4 sm:px-6">
      <h3 className="eyebrow text-ink">Do this next</h3>
      <p className="mt-1 text-body-md font-bold text-ink">{step.title}</p>
      <p className="mt-1 max-w-[62ch] text-body-sm text-ink">{step.text}</p>
    </div>
  );
}

/** With no price yet: what it takes at each amount, each one opening the full answer. */
export function ByAmount({ said, item, rows, keep }: { said: string; item: string; rows: (Bracket & { href: string })[]; /** The request so far, for the box that takes an exact amount. */ keep: Record<string, string> }) {
  return (
    <section data-by-amount>
      <h2 className={h2}>It depends on the price</h2>
      <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">
        Pick what {item} will probably cost {said}, and Agora shows every rule on it.
      </p>
      <ul className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
        {rows.map((r) => (
          <li key={r.amount}>
            <Link href={r.href} scroll={false} data-bracket={r.at} className="block px-4 py-3 no-underline hover:bg-primary-lighter/40 sm:px-5">
              <span className="block text-ui-xs font-bold tabular-nums text-primary underline underline-offset-2">{r.amount}</span>
              <span className="block text-body-sm font-bold text-ink">
                {r.word}. {r.title}
              </span>
              <span className="block text-ui-2xs text-base-darker">{r.approver ? `Approved by: ${r.approver}` : "Who approves isn't on file. Purchasing can say."}</span>
            </Link>
          </li>
        ))}
      </ul>
      <form action="/what-can-i-buy" className="mt-3 flex items-end gap-2">
        {Object.entries(keep).map(([k, v]) => (
          <input key={k} type="hidden" name={k} value={v} />
        ))}
        <div className="min-w-0 flex-1 sm:max-w-xs">
          <label htmlFor="ask-cost" className="block text-ui-2xs font-bold text-ink">
            Or type an amount
          </label>
          <input id="ask-cost" name="cost" required placeholder="$20,000" inputMode="numeric" maxLength={14} className="mt-1 h-12 w-full bg-white text-body-md tabular-nums text-ink" />
        </div>
        <button type="submit" className="min-h-[48px] bg-primary px-6 text-ui-xs font-bold text-white hover:bg-primary-dark">
          Show
        </button>
      </form>
    </section>
  );
}

/** The contracts that could supply it, nearest first: the agency's own, shared ones, then other governments'. */
export function WaysToGet({ ways, said, named }: { ways: Ways; said: string; named: boolean }) {
  const { own, shared, neighbors, others } = ways;
  return (
    <section data-ways-to-get>
      <h2 className={h2}>Ways to get it</h2>
      <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">
        {own.length + shared.length === 0 ? "Agora found no contract by that name. It may be filed under another one, so try other words or ask purchasing." : "A contract somebody already bid can save the agency its own bid. Read what each one still needs."}
      </p>
      <div className="mt-3 space-y-2">
        {own.length > 0 && (
          <div className={`${box} py-4`} data-own-contracts>
            <h3 className="text-body-sm font-bold text-ink">Contracts {said} already has</h3>
            <ul className="mt-2 divide-y divide-base-lighter">
              {own.map(({ contract: c, check }, i) => (
                <li key={i} className="py-3 text-ui-xs leading-relaxed text-ink">
                  <p className="font-bold">{c.covers}</p>
                  <p>{[c.supplier, c.end ? `ends ${day(c.end)}` : null].filter(Boolean).join(" · ")}</p>
                  {check && <p className="font-bold">{check}</p>}
                  <a href={c.url} target="_blank" rel="noreferrer" className={link}>
                    Open the record
                  </a>
                </li>
              ))}
            </ul>
            <p className="max-w-[65ch] text-ui-2xs leading-relaxed text-ink">{ways.caution}</p>
          </div>
        )}
        {shared.length > 0 && (
          <div className={box} data-shared-contracts>
            <h3 className="pt-4 text-body-sm font-bold text-ink">Shared contracts that fit</h3>
            <ul className="divide-y divide-base-lighter">
              {shared.map((w) => (
                <li key={w.id} data-standing={w.standing}>
                  <details>
                    <summary className={summary}>
                      <span className="min-w-0 flex-1 basis-56">
                        <span className="block">{w.supplier || w.title}</span>
                        <span className="block text-ui-2xs font-normal text-base-darker">
                          {w.coop}. {w.title}
                        </span>
                      </span>
                      <span className={`${tag} ${STANDING[w.standing].tone}`}>{STANDING[w.standing].text}</span>
                    </summary>
                    <div className="space-y-2 pb-4 text-ui-xs leading-relaxed text-ink">
                      <p className="max-w-[65ch]">{w.proof}</p>
                      <p className="font-bold">
                        {w.answer.word}. {w.answer.why}
                      </p>
                      {w.answer.missing.length > 0 && (
                        <ul className="list-disc space-y-1 pl-5">
                          {w.answer.missing.map((m) => (
                            <li key={m.fact}>
                              {m.fact}. Ask {m.who}.
                            </li>
                          ))}
                        </ul>
                      )}
                      <ol className="list-decimal space-y-1 pl-5">
                        {w.answer.needs.map((n) => (
                          <li key={n}>{n}</li>
                        ))}
                      </ol>
                      <p>{[w.number && `Contract ${w.number}`, w.end && `ends ${day(w.end)}`].filter(Boolean).join(", ") || "No contract number or end date on file."}</p>
                      <Link href={`/contracts/${encodeURIComponent(w.id)}`} className={link}>
                        Open the contract
                      </Link>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
            {ways.more > 0 && <p className="border-t border-base-lighter py-3 text-ui-2xs text-base-darker">{ways.more} more on file may fit.</p>}
          </div>
        )}
        {named && neighbors.length + others.length > 0 && (
          <details className={box} data-other-governments>
            <summary className={summary}>What other governments bought ({neighbors.length + others.length})</summary>
            <p className="max-w-[65ch] pb-2 text-ui-xs leading-relaxed text-ink">These aren&apos;t open to {said} by themselves. They show who sells it and what a contract looks like.</p>
            <ul className="divide-y divide-base-lighter border-t border-base-lighter pb-2">
              {neighbors.map((c, i) => (
                <li key={`n${i}`} className="py-3 text-ui-xs leading-relaxed text-ink">
                  <p className="font-bold">{c.covers}</p>
                  <p>{[c.supplier, "its own record says other agencies may use it"].filter(Boolean).join(" · ")}</p>
                  <a href={c.url} target="_blank" rel="noreferrer" className={link}>
                    Open the record
                  </a>
                </li>
              ))}
              {others.map((c) => (
                <li key={c.id} className="py-3 text-ui-xs leading-relaxed text-ink">
                  <p className="font-bold">{c.title}</p>
                  <p>{[c.holder, c.supplier, c.end ? `ends ${day(c.end)}` : null].filter(Boolean).join(" · ")}</p>
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>
    </section>
  );
}
