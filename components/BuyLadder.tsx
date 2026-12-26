// Everything a government can buy, by amount: what it takes, who approves, and whose rule says so, each with its words.
// A server component, drawn from ladderOf() (lib/rule-lanes.ts). Drawn for a phone first.

import Link from "next/link";
import type { ReactNode } from "react";
import { RuleGrid } from "./RuleGrid";
import { LEVEL, Words } from "./RuleStack";
import { limitsFor } from "@/lib/buy-routes";
import { rungAmount, type Asker, type Ladder, type Rung } from "@/lib/rule-lanes";
import type { RuleLine } from "@/lib/rule-map";

const h2 = "font-heading text-heading-lg font-bold text-ink";
const tag = "bg-base-lighter px-1.5 py-0.5 text-ui-4xs font-bold text-ink";

export function BuyLadder({ ladder, grant, coop, grantHref, coopHref, rulesHref, keep }: { ladder: Ladder; grant: boolean; coop: boolean; grantHref: string; coopHref: string; rulesHref: string; keep?: ReactNode }) {
  const { asker, rungs, missing } = ladder;
  const named = namedOf(asker);
  const pill = (on: boolean) => `inline-flex min-h-[44px] items-center border px-3 text-ui-2xs font-bold no-underline ${on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`;
  return (
    <div className="space-y-9">
      <section aria-label="What it can buy" className="border border-base-light bg-white">
        <div data-buy-head className="bg-brand px-4 py-5 text-onbrand sm:px-6 sm:py-6">
          <p className="text-ui-2xs text-onbrand-soft">
            {asker.said.charAt(0).toUpperCase() + asker.said.slice(1)}
            {grant && " · federal grant"}
            {coop && " · co-op contract"}
          </p>
          <h2 className="mt-1 font-heading text-heading-xl font-bold leading-tight text-onbrand">{ladder.head}</h2>
          <p className="mt-2 max-w-[60ch] text-body-sm text-onbrand">{ladder.note}</p>
          {keep}
        </div>
        {ladder.doubt && (
          <p data-buy-doubt className="border-b border-base-lighter px-4 py-3 text-ui-xs leading-relaxed text-ink sm:px-6">
            <span className="font-bold">Check first: </span>
            {ladder.doubt}
          </p>
        )}
        <ol data-buy-ladder className="divide-y divide-base-lighter">
          {rungs.map((r) => (
            <li key={`${r.from}${r.above}`} data-need={r.need ?? "unread"} className="grid gap-x-6 gap-y-2 px-4 py-4 sm:grid-cols-[11rem_1fr] sm:px-6">
              <h3 className="text-body-sm font-bold tabular-nums text-ink">{rungAmount(r)}</h3>
              <div className="min-w-0">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-body-md font-bold text-ink">
                    {canWord(r, asker.read, coop)}
                  </span>
                  {(r.by.length ? r.by.map((b) => LEVEL[b]) : ["Not read yet"]).map((t) => (
                    <span key={t} className={tag}>
                      {t}
                    </span>
                  ))}
                </p>
                <p className="mt-1 max-w-[65ch] text-ui-xs leading-relaxed text-ink">{r.text}</p>
                {r.doubt && <p className="mt-1 max-w-[65ch] text-ui-xs font-bold leading-relaxed text-ink">{r.doubt}</p>}
                <p data-approver={r.approver ? "known" : "unread"} className="mt-2 text-ui-xs text-ink">
                  <span className="font-bold">Who approves: </span>
                  {r.approver ? `${r.approver.who}${r.approver.vote ? ", by a vote" : ""}` : "not on file. Ask purchasing."}
                </p>
                <Sources rung={r} />
              </div>
            </li>
          ))}
        </ol>
        {named.map((n) => (
          <div key={n.title} data-named={n.word} className="grid gap-x-6 gap-y-1 border-t border-base-lighter px-4 py-4 sm:grid-cols-[11rem_1fr] sm:px-6">
            <h3 className="text-body-sm font-bold text-ink">{n.word}</h3>
            <div className="min-w-0">
              <p className="text-body-md font-bold text-ink">{n.title}</p>
              <p className="mt-1 max-w-[65ch] text-ui-xs leading-relaxed text-ink">{n.text}</p>
              <Words source={n.source} />
            </div>
          </div>
        ))}
        <p className="border-t border-base-lighter px-4 py-3 text-ui-3xs text-base-darker sm:px-6">For everyday goods. Building work and services can have rules of their own, so say what you need above.</p>
      </section>

      <section className="border border-base-light bg-white">
        <RuleGrid grid={ladder.grid} coop={coop} />
        <div className="flex flex-wrap gap-2 px-4 py-3 sm:px-6">
          <Link href={grantHref} scroll={false} aria-current={grant || undefined} className={pill(grant)}>
            {grant ? "Take the grant away" : "What if a grant pays?"}
          </Link>
          <Link href={coopHref} scroll={false} aria-current={coop || undefined} className={pill(coop)}>
            {coop ? "Take the contract away" : "What if it's on a co-op contract?"}
          </Link>
        </div>
      </section>

      {ladder.coop.length > 0 && (
        <section>
          <h2 className={h2}>Before using a co-op</h2>
          <ul className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
            {ladder.coop.map((l: RuleLine) => (
              <li key={l.id} className="px-4 pt-4 sm:px-6">
                <p className="max-w-[65ch] text-ui-xs leading-relaxed text-ink">
                  <span className={`${tag} mr-2`}>{l.layer === "state" ? "State" : "Local"}</span>
                  {l.text}
                </p>
                <Words source={l.source} />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <p>
          <Link href={rulesHref} data-every-rule className="inline-flex min-h-[48px] items-center border border-primary px-5 text-ui-xs font-bold text-primary no-underline hover:border-primary-dark hover:text-primary-dark">
            See every rule for {asker.said}
          </Link>
        </p>
      </section>

      {ladder.research && (
        <section data-buy-research>
          <h2 className={h2}>What Agora&apos;s research on {ladder.state} says</h2>
          <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">Notes on state law, not yet read line by line.</p>
          <dl className="mt-3 space-y-3 border border-base-light bg-white px-4 py-4 text-ui-xs leading-relaxed text-ink sm:px-6">
            <div>
              <dt className="font-bold">Quotes</dt>
              <dd>{ladder.research.quotes}</dd>
            </div>
            <div>
              <dt className="font-bold">Formal bids</dt>
              <dd>{ladder.research.formal_bid}</dd>
            </div>
            <div>
              <dt className="font-bold">From</dt>
              <dd>{ladder.research.source}</dd>
            </div>
          </dl>
        </section>
      )}

      {missing.length > 0 && (
        <section data-buy-missing>
          <h2 className={h2}>What Agora hasn&apos;t read</h2>
          <ul className="mt-2 list-disc space-y-1.5 pl-5 text-ui-xs leading-relaxed text-ink">
            {missing.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          {!asker.read && (
            <p className="mt-3 text-ui-xs">
              <Link href="/rules/policy" className="font-bold text-primary underline underline-offset-2">
                Add this agency&apos;s policy
              </Link>
            </p>
          )}
        </section>
      )}
    </div>
  );
}

/** Can, can if, or can't on its own: the row in the plainest words. */
function canWord(r: Rung, read: boolean, coop: boolean): string {
  if (r.need === null) return `Can't tell yet. ${r.title}`;
  if (coop) return `Can. ${r.title}`;
  if (r.need === "formal") return "Can't without a formal bid, or a contract already bid";
  if (r.need === "quotes") return `Can, if it gets ${r.title.charAt(0).toLowerCase()}${r.title.slice(1)}`;
  return read ? `Can. ${r.title}` : `Can, if its own rules agree. ${r.title}`;
}
/** Things the law treats apart from everyday goods, whatever they cost. */
function namedOf(asker: Asker) {
  // The state's own words, not the agency's: a local rule on who may sign for design work says nothing of how it is chosen.
  const l = limitsFor({ state: asker.state, name: "Any local government", entity: asker.entity, population: null }, "architect")?.closed;
  return l && /qualif|never by price/i.test(`${l.text} ${l.quote}`) ? [{ word: "Can't", title: "Pick an architect or engineer on price", text: l.text, source: { label: `${l.label}, ${l.cite}`, url: l.url, quote: l.quote } }] : [];
}

/** The words behind one row, folded together: whose rule, then who approves. */
function Sources({ rung }: { rung: Ladder["rungs"][number] }) {
  const all = [...rung.sources.map((s) => s.source), ...(rung.approver?.source ? [rung.approver.source] : [])];
  if (!all.length) return null;
  return (
    <details className="text-ui-2xs">
      <summary className="flex min-h-[44px] cursor-pointer items-center font-bold text-primary">Read the words</summary>
      <ul className="space-y-3 pb-1">
        {all.map((s, i) => (
          <li key={i} className="border-l-4 border-base-lighter pl-3 text-base-darker">
            {s.quote && <blockquote className="max-w-[65ch] break-words">“{s.quote}”</blockquote>}
            {s.url ? (
              <a href={s.url} target={s.url.startsWith("/") ? undefined : "_blank"} rel="noreferrer" className="mt-1 inline-block font-bold text-primary underline underline-offset-2">
                {s.label}
              </a>
            ) : (
              <p className="mt-1">{s.label}</p>
            )}
          </li>
        ))}
      </ul>
    </details>
  );
}
