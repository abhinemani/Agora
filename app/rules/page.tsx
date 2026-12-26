// Every state's buying rules, and the way into them: a thing, a state and a price.

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AskRules } from "@/components/AskRules";
import { deepStates, localGovs, routesOf } from "@/lib/buy-routes";
import { allStateRules } from "@/lib/state-rules";
import { asKind } from "@/lib/route-words";
import { coopWord } from "@/lib/state-words";

export const metadata: Metadata = {
  title: "Can we buy it? Buying rules by state · Agora",
  description: "What a city, county or school district can buy without running its own bid, state by state, and what each way in can and can't be used for.",
  alternates: { canonical: "/rules" },
};

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function RulesPage({ searchParams }: { searchParams: Search }) {
  const q = await searchParams;
  const states = allStateRules().sort((a, b) => a.state.localeCompare(b.state));
  const to = states.find((s) => s.code.toLowerCase() === one(q.state).toLowerCase());
  if (to) redirect(`/rules/${to.code.toLowerCase()}?${new URLSearchParams({ item: one(q.item), cost: one(q.cost), as: asKind(one(q.as)) })}`);
  const read = deepStates();
  const deep = read.filter((s) => localGovs(s).some((g) => routesOf(s, g.agency).length));
  return (
    <div className="mx-auto max-w-5xl space-y-9 pb-12">
      <header>
        <h1 className="font-heading text-heading-xl font-bold leading-tight text-ink">Can we buy it?</h1>
        <p className="mt-2 max-w-[62ch] text-body-md text-base-darker">Most things a government needs can be bought without running a bid. The rules say which, and how. Pick a state, then who is buying: school districts often have a law of their own.</p>
      </header>
      <AskRules action="/rules" who="we" item="" cost="" kind="city" states={states} />
      <p>
        <Link href="/what-can-i-buy" data-how-link className="flex min-h-[64px] items-center justify-between gap-3 border border-base-light bg-white px-4 py-3 no-underline hover:border-primary sm:px-5">
          <span>
            <span className="block text-body-sm font-bold text-ink">What can I buy?</span>
            <span className="block text-ui-xs text-base-darker">Pick your agency. See what it can buy, up to what amount, who approves and which rule says so.</span>
          </span>
          <span aria-hidden className="shrink-0 text-body-md font-bold text-primary">→</span>
        </Link>
      </p>
      {deep.length > 0 && (
        <section>
          <h2 className="font-heading text-heading-lg font-bold text-ink">Read down to the city and county</h2>
          <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">In these states Agora has read local buying rules line by line, and lists each way to buy without a bid.</p>
          <ul className="mt-3 grid gap-4 md:grid-cols-3">
            {states
              .filter((s) => deep.includes(s.code))
              .map((s) => (
                <li key={s.code}>
                  <Link href={`/rules/${s.code.toLowerCase()}`} className="flex h-full flex-col border border-base-light bg-white p-5 no-underline hover:border-primary">
                    <span className="font-heading text-heading-md font-bold text-ink">{s.state}</span>
                    <span className="mt-1 text-ui-xs text-base-darker">{localGovs(s.code).map((g) => g.agency.replace(/^(City and County|City) of /, "")).join(", ")}</span>
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      )}
      <section>
        <h2 className="font-heading text-heading-lg font-bold text-ink">Every state</h2>
        <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">What Agora has read in state law, and whether that law lets a local government use a contract someone else has already bid.</p>
        <ul className="mt-3 grid border-l border-t border-base-lighter bg-white sm:grid-cols-2 lg:grid-cols-3">
          {states.map((s) => (
            <li key={s.code} className="border-b border-r border-base-lighter">
              <Link href={`/rules/${s.code.toLowerCase()}`} className="flex min-h-[60px] items-center justify-between gap-3 px-4 py-2 no-underline hover:bg-base-lightest">
                <span>
                  <span className="block text-body-sm font-bold text-ink">{s.state}</span>
                  <span className="block text-ui-3xs tabular-nums text-base-darker">{read.includes(s.code) ? `${routesOf(s.code, null).filter((r) => r.use === "rule").length} ways to buy without a bid` : "Exemptions not read yet"}</span>
                </span>
                <span className={`shrink-0 px-1.5 py-0.5 text-ui-4xs font-bold ${coopWord(s.tier).tone}`}>{coopWord(s.tier).word}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
      <p className="text-ui-xs text-base-darker">
        Buying for a government Agora hasn&apos;t read?{" "}
        <Link href="/rules/policy" className="font-bold text-primary underline underline-offset-2">
          Add its policy
        </Link>
        . These are research findings, not legal advice.
      </p>
    </div>
  );
}
