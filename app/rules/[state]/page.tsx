// One state's buying rules: whether it can be bought without a bid, what state law allows, and the cities and counties
// Agora has read closely, by region.

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AskRules } from "@/components/AskRules";
import { HomeRuleSection } from "@/components/HomeRuleSection";
import { RouteList } from "@/components/RouteList";
import { Flagged, Linked } from "@/components/StateRuleBits";
import { Prose } from "@/components/StateRulesTable";
import { govSlug, localGovs, missingFor, ROUTES_READ_ON, routesOf } from "@/lib/buy-routes";
import { programSummaries } from "@/lib/programs";
import { aGov, AS, asKind } from "@/lib/route-words";
import { STATE_RULES_RESEARCHED, stateRule } from "@/lib/state-rules";
import { blankFinding, coopWord, dollars } from "@/lib/state-words";

type Props = { params: Promise<{ state: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const h2 = "font-heading text-heading-lg font-bold text-ink";
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
const day = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const r = stateRule((await params).state);
  return r ? { title: `Buying without a bid in ${r.state} · Agora`, description: `What ${r.state} cities, counties and schools can buy without running their own bid, and the rules on each way in.`, alternates: { canonical: `/rules/${(await params).state.toLowerCase()}` } } : {};
}

export default async function StatePage({ params, searchParams }: Props) {
  const { state } = await params;
  const code = state.toUpperCase();
  const r = stateRule(code);
  if (!r) notFound();
  const q = await searchParams;
  const item = one(q.item).trim().slice(0, 120);
  const cost = one(q.cost).trim().slice(0, 14);
  const total = dollars(cost);
  const kind = asKind(one(q.as));
  const asked = Boolean(item) || total !== null;
  const all = routesOf(code, null);
  // State law often sets one figure for cities, another for counties and another for schools, so an answer is for one of them.
  const { entity, noun } = AS[kind];
  const routes = asked || kind === "school" ? routesOf(code, null, entity) : all;
  // A law that names only some school districts can't be settled without knowing which one is asking.
  const who = kind === "school" ? { state: code, name: null, entity } : null;
  const govs = localGovs(code).filter((g) => routesOf(code, g.agency).length);
  const metros = [...new Set(govs.map((g) => g.metro))];
  const programs = programSummaries().filter((p) => p.kind === "state" && p.state === code);
  const missing = missingFor(code, null);
  const ask = new URLSearchParams({ ...(item ? { item } : {}), ...(cost ? { cost } : {}) }).toString();
  const facts: [string, string][] = [
    ["Cities and counties", r.local],
    ["School districts", r.schools],
    ["The contract must be", r.lead_test],
    ["Before you buy", r.agreement],
    ["Not for", r.excluded],
    ["State approval", r.state_list],
  ];
  const amounts: [string, string][] = [["No quotes needed", r.no_competition], ["Quotes", r.quotes], ["Formal bid", r.formal_bid]];
  const ways = all.length > 0 ? (
        <RouteList routes={routes} item={item} total={total} who={aGov(r.state, kind === "city" ? "city" : noun)} gov={who} heading={kind === "school" ? `What ${r.state} law lets a school district buy without a bid` : `What ${r.state} law lets you buy without a bid`} />
      ) : (
        <p className="border-l-4 border-warning bg-warning-lighter px-4 py-3 text-ui-xs text-ink">Agora has read {r.state}&apos;s law on shared contracts and bid amounts. It hasn&apos;t yet read which purchases {r.state} exempts, such as sole source, emergencies and professional services.</p>
      );
  return (
    <div className="mx-auto max-w-4xl space-y-9 pb-12">
      <header>
        <p className="text-ui-xs">
          <Link href="/rules" className={link}>
            All states
          </Link>
        </p>
        <h1 className="mt-2 font-heading text-heading-xl font-bold leading-tight text-ink">Buying without a bid in {r.state}</h1>
      </header>
      {all.length > 0 && <AskRules action={`/rules/${state.toLowerCase()}`} who={aGov(r.state, "city, county or school district")} item={item} cost={cost} kind={kind} />}
      {asked && ways}

      {govs.length > 0 && (
        <section>
          <h2 className={h2}>Pick the city or county</h2>
          <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">Its own rules decide more than state law does. Each page says what Agora read and what it couldn't.</p>
          {metros.map((m) => (
            <div key={m ?? "elsewhere"} className="mt-4">
              <h3 className="eyebrow text-base-darker">{m ? `${m} area` : "Elsewhere in the state"}</h3>
              <ul className="mt-2 grid gap-3 sm:grid-cols-2">
                {govs
                  .filter((g) => g.metro === m)
                  .map((g) => (
                    <li key={g.agency}>
                      <Link href={`/rules/${state.toLowerCase()}/${govSlug(g.agency)}${ask ? `?${ask}` : ""}`} data-gov className="flex min-h-[64px] items-center justify-between gap-3 border border-base-light bg-white px-4 py-3 no-underline hover:border-primary">
                        <span className="text-body-sm font-bold text-ink">{g.agency}</span>
                        <span className="shrink-0 text-ui-3xs tabular-nums text-base-darker">{routesOf(code, g.agency).filter((r) => r.use === "rule").length} ways in</span>
                      </Link>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </section>
      )}

      <section>
        <h2 className={h2}>Can you use a contract someone else bid?</h2>
        <p className="mt-1 max-w-[62ch] text-body-md text-ink">{coopWord(r.tier).line(r.state)}</p>
        <dl className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
          {facts
            .filter(([, v]) => !blankFinding(v))
            .map(([k, v]) => (
              <div key={k} className="px-4 py-3 sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6 sm:px-5">
                <dt className="text-ui-xs font-bold text-ink">{k}</dt>
                <dd className="mt-0.5 text-ui-xs text-ink sm:mt-0">
                  <Flagged text={v} />
                </dd>
              </div>
            ))}
        </dl>
        {programs.length > 0 && (
          <p className="mt-3 text-ui-xs text-ink">
            {r.state}&apos;s own contracts are in Agora:{" "}
            {programs.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ", "}
                <Link href={`/programs/${p.slug}`} className={link}>
                  {p.name}
                </Link>
              </span>
            ))}
            .
          </p>
        )}
      </section>

      <section>
        <h2 className={h2}>What the amount decides</h2>
        <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">State law&apos;s figures, mostly for cities and counties. A government&apos;s own rules can set lower ones, and school districts often have limits of their own.</p>
        <dl className="mt-3 grid gap-px border border-base-light bg-base-lighter sm:grid-cols-3">
          {amounts.map(([k, v]) => (
            <div key={k} className="bg-white px-4 py-3">
              <dt className="text-ui-xs font-bold text-base-darker">{k}</dt>
              <dd className="mt-1 text-ui-xs text-ink">{blankFinding(v) ? "No state figure found" : <Flagged text={v} />}</dd>
            </div>
          ))}
        </dl>
      </section>

      <HomeRuleSection state={r.state} code={code} />

      <p className="text-ui-xs">
        <Link href={`/what-can-i-buy?${new URLSearchParams({ who: `${state.toLowerCase()}.${kind}`, ...(item ? { item } : {}), ...(total !== null ? { cost: String(total) } : {}) })}`} className={link}>
          See how {r.state}&apos;s law stacks up with federal and local rules
        </Link>
      </p>

      {!asked && ways}

      <section className="space-y-3">
        <details className="border border-base-light bg-white px-4 sm:px-5">
          <summary className="flex min-h-[52px] cursor-pointer items-center text-body-sm font-bold text-ink">The research, with links to the statutes</summary>
          <div className="space-y-2 pb-4 text-ui-xs leading-relaxed text-ink">
            {r.detail.split(/\n\s*\n/).map((t, i) => (
              <p key={i}>
                <Prose text={t} />
              </p>
            ))}
          </div>
        </details>
        {missing.length > 0 && <Missing items={missing} />}
        <p className="text-ui-3xs leading-relaxed text-base-darker">
          State law researched {STATE_RULES_RESEARCHED}
          {all.length > 0 && `; ways to buy without a bid read ${day(ROUTES_READ_ON)}`}. “Unofficial copy” means read on a site other than the official code, and “second-hand source” means taken from a league, firm or vendor. Not legal advice.
        </p>
      </section>
    </div>
  );
}

function Missing({ items }: { items: string[] }) {
  return (
    <details className="border border-base-light bg-white px-4 sm:px-5">
      <summary className="flex min-h-[52px] cursor-pointer items-center text-body-sm font-bold text-ink">What Agora hasn&apos;t read ({items.length})</summary>
      <ul className="list-disc space-y-1.5 pb-4 pl-5 text-ui-xs text-ink">
        {items.map((m) => (
          <li key={m}>
            <Linked text={m} />
          </li>
        ))}
      </ul>
    </details>
  );
}
