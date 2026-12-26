// One city's or county's buying rules, from its own code: what it can buy without a bid, how, and what rules each way out.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { AskRules } from "@/components/AskRules";
import { RouteList } from "@/components/RouteList";
import { Ladder } from "@/components/RulesExplorer";
import { Linked } from "@/components/StateRuleBits";
import { localGov, missingFor, ROUTES_READ_ON, routesOf } from "@/lib/buy-routes";
import { rulesFor } from "@/lib/buying-rules";
import { peopleIn } from "@/lib/directory";
import { EXAMPLES } from "@/lib/examples";
import { theGov } from "@/lib/route-words";
import { stateRule } from "@/lib/state-rules";
import { dollars } from "@/lib/state-words";

type Props = { params: Promise<{ state: string; gov: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { state, gov } = await params;
  const g = localGov(state, gov);
  return g ? { title: `What ${theGov(g.agency)} can buy without a bid · Agora`, description: `Every way ${theGov(g.agency)} can buy without its own bid, from its own code: what each covers, what it takes and what it can't be used for.`, alternates: { canonical: `/rules/${state.toLowerCase()}/${gov}` } } : {};
}

export default async function GovPage({ params, searchParams }: Props) {
  const { state, gov } = await params;
  const g = localGov(state, gov);
  const own = g ? routesOf(g.state, g.agency) : [];
  if (!g) notFound();
  // Its limits are read, but no way out of a bid by name: "What can I buy?" holds what Agora has.
  if (!own.length) redirect(`/what-can-i-buy?who=${g.state.toLowerCase()}.${gov}`);
  const who = theGov(g.agency);
  const st = stateRule(g.state)!;
  const q = await searchParams;
  const item = one(q.item).trim().slice(0, 120);
  const cost = one(q.cost).trim().slice(0, 14);
  const total = dollars(cost);
  // The state's routes stand beside the government's own, less the ways its own rules already cover.
  const paths = new Set(own.map((r) => r.path));
  const fromState = routesOf(g.state, null, g.entity).filter((r) => r.path === "exempt" || !paths.has(r.path));
  const missing = [...new Set([...g.missing, ...missingFor(g.state, g.agency)])];
  const sources = [...new Map([...own.map((r) => r.source), g.main].map((s) => [s.url, s])).values()];
  const example = EXAMPLES.find((e) => e.government === g.agency);
  return (
    <div className="mx-auto max-w-4xl space-y-9 pb-12">
      <header>
        <p className="text-ui-xs">
          <Link href="/rules" className={link}>
            All states
          </Link>{" "}
          ›{" "}
          <Link href={`/rules/${state.toLowerCase()}`} className={link}>
            {st.state}
          </Link>
        </p>
        <h1 className="mt-2 font-heading text-heading-xl font-bold leading-tight text-ink">What {who} can buy without a bid</h1>
      </header>
      <AskRules action={`/rules/${state.toLowerCase()}/${gov}`} who={who} item={item} cost={cost} />
      <RouteList routes={[...own, ...fromState]} item={item} total={total} who={who} gov={{ name: g.agency, state: g.state, entity: g.entity, population: peopleIn({ name: g.agency, state: g.state }) }} heading="Ways to buy without a bid" />
      {item && (
        <p className="text-body-sm text-ink">
          <Link href={`/?${new URLSearchParams({ q: item, for: g.agency, state: g.state })}`} className="inline-flex min-h-[52px] items-center bg-primary px-5 text-ui-xs font-bold text-white no-underline hover:bg-primary-dark">
            Find contracts that sell it
          </Link>
        </p>
      )}
      <Ladder rules={rulesFor({ agency_settings: [] }, { name: g.agency, state: g.state })} sum={total} coop={false} grant={false} />
      <p className="text-ui-xs">
        <Link href={`/what-can-i-buy?${new URLSearchParams({ who: `${state.toLowerCase()}.${gov}`, ...(item ? { item } : {}), ...(total !== null ? { cost: String(total) } : {}) })}`} className={link}>
          See how these add up with federal and state rules
        </Link>
      </p>
      <section className="space-y-3">
        <details className="border border-base-light bg-white px-4 sm:px-5">
          <summary className="flex min-h-[52px] cursor-pointer items-center text-body-sm font-bold text-ink">The documents Agora read ({sources.length})</summary>
          <ul className="space-y-2 pb-4 text-ui-xs text-ink">
            {sources.map((s) => (
              <li key={s.url}>
                {s.url ? (
                  <a href={s.url} target="_blank" rel="noreferrer" className={link}>
                    {s.label}
                  </a>
                ) : (
                  s.label
                )}
                {s.dated && `, ${s.dated}`}
              </li>
            ))}
          </ul>
        </details>
        {missing.length > 0 && (
          <details className="border border-base-light bg-white px-4 sm:px-5">
            <summary className="flex min-h-[52px] cursor-pointer items-center text-body-sm font-bold text-ink">What Agora hasn&apos;t read ({missing.length})</summary>
            <ul className="list-disc space-y-1.5 pb-4 pl-5 text-ui-xs text-ink">
              {missing.map((m) => (
                <li key={m}>
                  <Linked text={m} />
                </li>
              ))}
            </ul>
          </details>
        )}
        {example && (
          <p className="text-ui-xs">
            <Link href={`/examples/${example.slug}`} className={link}>
              See one purchase worked through for {who}
            </Link>
          </p>
        )}
        <p className="text-ui-3xs leading-relaxed text-base-darker">Read {day(ROUTES_READ_ON)}. Agora&apos;s reading of public documents, not legal advice. {who.replace(/^t/, "T")} is an example, not a customer.</p>
      </section>
    </div>
  );
}
