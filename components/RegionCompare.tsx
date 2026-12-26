// A metro area's agencies side by side (lib/region.ts): how the same purchase comes out in each, where each one starts
// asking for more, which layers are read, and what the region itself adds. Server components.

import Link from "next/link";
import { lineUp, outcomesIn, spread, stateLines, type Outcome, type Region, type RegionAgency } from "@/lib/region";

const h2 = "font-heading text-heading-lg font-bold text-ink";
const h3 = "text-ui-xs font-bold text-ink";
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
const tag = "px-1.5 py-0.5 text-ui-4xs font-bold text-ink";
const box = "border border-base-light bg-white";
const fold = "flex min-h-[52px] cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 py-2 text-body-sm font-bold text-ink";
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const pick = (on: boolean) => `flex min-h-[44px] items-center border px-3 py-1 text-ui-2xs font-bold tabular-nums no-underline ${on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`;
const AMOUNTS = [2_000, 20_000, 40_000, 75_000, 150_000, 400_000];
const MIDDLE = 75_000;

export function RegionCompare({ region: r, cost, hrefFor }: { region: Region; cost: number | null; hrefFor: (n: number) => string }) {
  const total = cost ?? MIDDLE;
  const rows = outcomesIn(r.metro, total, false);
  const steps = [...rows.reduce((by, o) => by.set(o.takes, [...(by.get(o.takes) ?? []), o]), new Map<string, Outcome[]>())].sort((a, b) => b[1].length - a[1].length);
  const votes = (list: Outcome[]) => {
    const n = list.filter((o) => o.vote).length;
    return !n ? "" : n === list.length ? (n === 1 ? ", by vote" : ", all by vote") : `, ${n} by vote`;
  };
  const starts = lineUp(r.metro);
  const cell = (n: number | null, above: boolean) => (n === null ? <span className="text-base-darker">Not found</span> : n === 0 ? "Any amount" : `${above ? "Over" : "From"} ${usd(n)}`);
  return (
    <section data-region-compare>
      <h2 className={h2}>How they differ</h2>
      <p data-region-spread className="mt-1 max-w-[62ch] text-body-sm text-ink">
        {spread(rows, usd(total))}
      </p>
      <ul className="mt-3 flex flex-wrap gap-2" aria-label="Amount">
        {AMOUNTS.map((n) => (
          <li key={n}>
            <Link href={hrefFor(n)} scroll={false} aria-current={n === total || undefined} className={pick(n === total)}>
              {usd(n)}
            </Link>
          </li>
        ))}
      </ul>
      <ul className="mt-3 space-y-2">
        {steps.map(([takes, list]) => (
          <li key={takes}>
            {/* A few agencies are easier to read in view; a long list is folded under its count. */}
            <details open={rows.length <= 4} data-outcome-step={takes} className={`${box} px-4 sm:px-6`}>
              <summary className="cursor-pointer py-3">
                <span className="text-body-md font-bold text-ink">{takes}</span>
                <span className="block text-ui-xs text-base-darker">
                  {list.length === 1 ? list[0].name : `${list.length} agencies`}
                  {votes(list)}
                </span>
              </summary>
              <ul className="divide-y divide-base-lighter border-t border-base-lighter">
                {list.map((o) => (
                  <li key={o.key} data-outcome={o.key} className="py-2 text-ui-xs text-ink">
                    <Link href={`/what-can-i-buy?who=${encodeURIComponent(o.key)}`} className={`${link} inline-flex min-h-[44px] items-center`}>
                      {o.name}
                    </Link>
                    <p>{o.who ? `Approval: ${o.who}${o.vote ? " (a vote)" : ""}` : "Who approves isn't on file"}</p>
                    <p className="max-w-[65ch] text-ui-2xs text-base-darker">{o.why}</p>
                  </li>
                ))}
              </ul>
            </details>
          </li>
        ))}
      </ul>
      <details className={`${box} mt-2 px-4 sm:px-6`}>
        <summary className={fold}>Where each one starts asking for more</summary>
        <div className="pb-4">
          <ul className="divide-y divide-base-lighter border-t border-base-lighter">
            {starts.map((s) => (
              <li key={s.key} className="py-3">
                <p className={h3}>{s.name}</p>
                <dl className="mt-1 grid grid-cols-3 gap-3 text-ui-xs tabular-nums text-ink">
                  {([["Quotes", s.quotes, s.above.quotes], ["A bid", s.bid, s.above.bid], ["A vote", s.vote, s.above.vote]] as const).map(([n, x, a]) => (
                    <div key={n}>
                      <dt className="text-ui-3xs text-base-darker">{n}</dt>
                      <dd>{cell(x, a)}</dd>
                    </div>
                  ))}
                </dl>
                {s.coop && <p className="mt-2 max-w-[65ch] text-ui-xs text-ink">{s.coop}</p>}
              </li>
            ))}
          </ul>
          {stateLines(r.metro).map((l) => (
            <p key={`${l.state}${l.who}`} className="mt-2 text-ui-xs text-ink">
              {r.metro.more ? `${l.state} law` : "State law"} asks {l.who} for a bid {l.above ? "over" : "from"} {usd(l.from)}.
            </p>
          ))}
        </div>
      </details>
    </section>
  );
}

/** What the region itself brings: contracts to share, bodies with rules of their own, and which layers are read for whom. */
export function RegionShares({ region: r }: { region: Region }) {
  return (
    <>
      <section data-region-shares>
        <h2 className={h2}>What the region adds</h2>
        <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">A regional body rarely sets a city&apos;s buying rules. It shares contracts, and the city&apos;s own rules say what it takes to use one.</p>
        <ul className={`${box} mt-3 divide-y divide-base-lighter px-4 sm:px-6`}>
          {r.groups.map((g) => (
            <li key={g.name}>
              <details>
                <summary className="cursor-pointer py-3 text-body-sm text-ink">
                  <span className="font-bold">{g.name}</span>
                  <span className="block text-ui-xs text-base-darker">{g.members?.partial ? `At least ${g.members.listed} agencies here. The whole list hasn’t been read.` : g.members ? `On its lists: ${g.members.listed} of ${g.members.of} agencies here` : "Member list not loaded yet"}</span>
                </summary>
                <div className="max-w-[65ch] pb-4 text-ui-xs leading-relaxed text-ink">
                  <p>
                    {g.says} Run by: {g.run_by}.
                  </p>
                  {g.source ? (
                    <a href={g.source.url} className={`${link} inline-flex min-h-[44px] items-center`}>
                      {g.source.label}
                    </a>
                  ) : (
                    <p className="font-bold">No source on file for how it works.</p>
                  )}
                  {g.source?.how === "excerpt" && <p className="text-base-darker">Agora saw this only in a search result, so check it.</p>}
                </div>
              </details>
            </li>
          ))}
        </ul>
        <p className="mt-3 max-w-[62ch] text-body-sm text-ink">
          The wider co-ops with the most agencies here on a member list: {r.wide.map((w) => `${w.name} (${w.listed} of ${w.of})`).join(", ")}. Being on a list isn&apos;t proof of a signed agreement.
        </p>
      </section>
      <section data-region-layers>
        <h2 className={h2}>What is read, and what is missing</h2>
        <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">Each layer, agency by agency: ✓ is on file, – isn&apos;t. Regional means a local co-op names it. Open one to see which documents to find.</p>
        {([
          ["The largest whose own rules aren't read yet", r.agencies.filter((a) => a.local !== "read"), null],
          ["Own rules read", r.agencies.filter((a) => a.local === "read"), null],
          ["Regional bodies", r.bodies, "Councils of governments, transit, water, colleges and other districts. Each one buys under rules of its own."],
        ] as const).map(([name, list, note]) => (
          <details key={name} className={`${box} mt-2 px-4 sm:px-6`}>
            <summary className={fold}>
              {name} ({list.length})
            </summary>
            {note && <p className="max-w-[62ch] pb-3 text-ui-xs text-base-darker">{note}</p>}
            <Layers list={list} />
          </details>
        ))}
      </section>
    </>
  );
}

function Layers({ list }: { list: readonly RegionAgency[] }) {
  return (
    <div className="divide-y divide-base-lighter border-t border-base-lighter">
      {list.map((a) => {
        const layers: [string, boolean][] = [["Federal", true], ["State", a.state], ["Regional", a.regional.length > 0], ["Local", a.local === "read"]];
        return (
          <details key={`${a.in}${a.name}`} data-agency-layers={a.name}>
            <summary className="cursor-pointer py-3">
              <span className="text-body-sm font-bold text-ink">{a.name}</span>
              <span className="mt-1 flex flex-wrap gap-1">
                {layers.map(([n, on]) => (
                  <span key={n} className={`${tag} ${on ? "bg-success-lighter" : "bg-base-lighter"}`}>
                    <span aria-hidden="true">{on ? "✓" : "–"} </span>
                    {n}
                    <span className="sr-only">{on ? " on file" : " not on file"}</span>
                  </span>
                ))}
              </span>
            </summary>
            <div className="max-w-[65ch] space-y-2 pb-4 text-ui-xs leading-relaxed text-ink">
              {a.regional.length > 0 && <p>A list or an agreement names it in {a.regional.join(" and ")}.</p>}
              {a.local === "check" && <p>{a.waiting} rules were found in its own documents and wait for a person to check them.</p>}
              {!a.state && <p>Which parts of {a.in} law this kind of body buys under hasn&apos;t been settled here.</p>}
              {a.gaps.length > 0 ? (
                <>
                  <p className="font-bold">Still to find</p>
                  <ul className="list-disc space-y-1 pl-5">
                    {a.gaps.map((g) => (
                      <li key={g.name}>
                        {g.url ? (
                          <a href={g.url} className={link}>
                            {g.name}
                          </a>
                        ) : (
                          g.name
                        )}
                        {g.holds && <span className="block text-base-darker">{g.holds}.</span>}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>Nothing is known to be missing.</p>
              )}
              {a.key && (
                <Link href={`/what-can-i-buy/rules?who=${encodeURIComponent(a.key)}`} className={`${link} inline-flex min-h-[44px] items-center`}>
                  See every rule for it
                </Link>
              )}
            </div>
          </details>
        );
      })}
    </div>
  );
}
