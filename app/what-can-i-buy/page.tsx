// "What can I buy?": what one government can buy, up to what amount, who approves and why, on federal, state and local
// rules together (lib/rule-lanes.ts). It opens on the agency this browser or account already named, and otherwise asks once.
// Naming a thing and a price turns it into the answer for that purchase. Metro areas are a way to browse.

import type { Metadata } from "next";
import Link from "next/link";
import { MetroPicker } from "@/components/MetroPicker";
import { AgencyShared } from "@/components/AgencyShared";
import { AgencyBox, KeepAgency } from "@/components/AgencyBox";
import { AskBox, ReadOnce } from "@/components/AskBox";
import { BuyLadder } from "@/components/BuyLadder";
import { RuleStack } from "@/components/RuleStack";
import { ByAmount, NextStep, Understood, WaysToGet, type Choice } from "@/components/WaysToGet";
import { askOnFile, asTyped, canRead, itemFor } from "@/lib/ask-read";
import { govSlug, routesOf, waysFor } from "@/lib/buy-routes";
import { canBuy } from "@/lib/can-buy";
import { getDb } from "@/lib/db";
import { agenciesIn, METROS, metroOf, readIn } from "@/lib/metros";
import { askerFor, askerOf, askersIn, ladderOf, stackOf, type Asker } from "@/lib/rule-lanes";
import { savedAgency } from "@/lib/session";
import { allStateRules, stateRule } from "@/lib/state-rules";
import { dollars } from "@/lib/state-words";
import { bracketsOf, nextStep, waysToGet, type Bracket } from "@/lib/ways-to-get";

export const metadata: Metadata = {
  title: "What can I buy? · Agora",
  description: "What a city, county or school district can buy, up to what amount, who approves it, and which federal, state or local rule says so.",
  alternates: { canonical: "/what-can-i-buy" },
};

type Search = Promise<Record<string, string | string[] | undefined>>;
const PATH = "/what-can-i-buy";
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const href = (x: Record<string, string | undefined>) => {
  const q = new URLSearchParams(Object.entries(x).filter((e): e is [string, string] => Boolean(e[1]))).toString();
  return q ? `${PATH}?${q}` : PATH;
};
const h2 = "font-heading text-heading-lg font-bold text-ink";
const label = "block text-ui-2xs font-bold text-ink";
const field = "mt-1 h-12 w-full bg-white text-body-md text-ink";
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
const pick = (on: boolean) => `flex min-h-[44px] items-center border px-3 py-1 text-ui-2xs font-bold no-underline ${on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`;
const submit = "min-h-[48px] bg-primary px-6 text-ui-xs font-bold text-white hover:bg-primary-dark";
const short = (n: string) => n.replace(/^(City and County|City|Town) of /, "").replace(/ Independent School District$/, " ISD");
const KINDS = [["county", "Counties"], ["municipality", "Cities and towns"], ["school_district", "School districts"], ["higher_education", "Colleges"], ["special_district", "Water, transit, health and other districts"]] as const;

/** Each one ends differently, so pressing through them teaches how the rules meet. */
const EXAMPLES: { title: string; text: string; q: Record<string, string> }[] = [
  { title: "The city is stricter", text: "Dallas, $45,000 of chairs", q: { who: "tx.city-of-dallas", item: "office chairs", cost: "45000" } },
  { title: "State and city agree", text: "Dallas, $150,000 of chairs", q: { who: "tx.city-of-dallas", item: "office chairs", cost: "150000" } },
  { title: "A grant changes it", text: "Aurora, $20,000 of chairs", q: { who: "co.city-of-aurora", item: "office chairs", cost: "20000", grant: "1" } },
  { title: "The city isn't read yet", text: "Fort Worth, $150,000 of chairs", q: { who: "gov_tx_ft-worth", item: "office chairs", cost: "150000" } },
];

export default async function BuyPage({ searchParams }: { searchParams: Search }) {
  const q = await searchParams;
  const saved = await savedAgency();
  const mine = saved ? askerFor(saved) : null;
  const looked = askerOf(one(q.who));
  const asker = looked ?? mine;
  const own = Boolean(asker && (!looked || looked.key === mine?.key));
  // A request in the person's own words, or an item named outright. The reading comes from file: this page never calls the model.
  const said = one(q.ask).trim().slice(0, 300);
  const ask = said ? ((await askOnFile(said)) ?? asTyped(said)) : null;
  const at = Math.min(Math.max(Math.trunc(Number(one(q.pick))) || 0, 0), Math.max(0, (ask?.readings.length ?? 1) - 1));
  const reading = ask?.readings[at] ?? null;
  const item = reading ? itemFor(reading) : one(q.item).trim().slice(0, 80);
  const total = dollars(one(q.cost).slice(0, 14)) || (ask?.amount ?? null);
  const grant = q.grant === undefined ? Boolean(ask?.grant) : one(q.grant) === "1";
  const coop = one(q.coop) === "1";
  const via = coop ? one(q.via).slice(0, 40) : "";
  const who = own ? undefined : asker?.key;
  // Said to be a grant in the request itself, so taking it away has to be said too.
  const flags = { ...(grant ? { grant: "1" } : ask?.grant ? { grant: "0" } : {}), ...(coop ? { coop: "1" } : {}) };
  const what: Record<string, string> = ask ? { ask: said, ...(at ? { pick: String(at) } : {}) } : item ? { item } : {};
  const here = { who, ...(item && total ? { ...what, cost: String(total) } : {}), ...flags };
  const viaHref = (id: string | null) => href({ ...here, via: id ?? undefined });
  const swap = { grantHref: href({ ...here, grant: grant ? (ask?.grant ? "0" : undefined) : "1" }), coopHref: href({ ...here, coop: coop ? undefined : "1" }) };
  const metro = METROS.find((m) => m.id === one(q.metro)) ?? (asker ? metroOf(asker.state, asker.name) : null) ?? METROS[0];
  const savedAs = saved ? `${saved.name}, ${saved.state}` : null;
  const one_purchase = asker && item && total ? { item, total } : null;
  const open = asker && item ? asker : null;
  const ways = open ? await waysToGet(getDb(), { asker: open, item, words: reading ? [reading.item, ...reading.words] : [], total, grant }) : null;
  const stack = open && total ? stackOf({ asker: open, item, total, grant, coop, via }) : null;
  const emergency = open && ask?.urgent ? canBuy({ who: { state: open.state, name: open.name, entity: open.entity, population: open.population ?? null }, item, amount: total ? { amount: total } : null, money: grant ? "federal" : "local", by: "open", claim: "emergency" }).answer : null;
  const law = open && emergency ? (waysFor({ state: open.state, name: open.name, entity: open.entity, population: open.population ?? null }, item, total).fits.find((f) => f.path === "emergency" && f.quote) ?? null) : null;
  const rulesHref = `${PATH}/rules${who ? `?who=${encodeURIComponent(who)}` : ""}`;
  // Each reading worked out by the same rules. The page asks which one is meant only when they end differently.
  const seen = open && ask ? ask.readings.map((r) => ({ r, ends: total ? endsAt(open, itemFor(r), total, grant) : bracketsOf(open, itemFor(r), grant) })) : [];
  const differ = new Set(seen.map((s) => JSON.stringify(s.ends.map((b) => [b.amount, b.word, b.title])))).size > 1;
  const choices: Choice[] = seen.map(({ r, ends }, i) => ({ label: r.label, href: href({ who, ask: said, pick: i ? String(i) : undefined, cost: one(q.cost) || undefined, ...flags }), on: i === at, ends: inShort(ends) }));

  return (
    <div className="mx-auto max-w-4xl space-y-9 pb-12">
      <header>
        <h1 className="font-heading text-heading-xl font-bold leading-tight text-ink">What can I buy?</h1>
        {!asker && <p className="mt-2 max-w-[58ch] text-body-md text-base-darker">What an agency can buy, up to what amount, who approves, and which federal, state or local rule says so.</p>}
        {saved && !mine && !looked && <p className="mt-2 max-w-[58ch] text-body-sm text-ink">Agora covers cities, counties and school districts so far, not {saved.name}.</p>}
        {asker ? (
          <details className="mt-2" data-change-agency>
            <summary className="flex min-h-[44px] cursor-pointer items-center text-ui-xs font-bold text-primary">{asker.named ? asker.name : asker.said.charAt(0).toUpperCase() + asker.said.slice(1)}. Change agency</summary>
            <div className="max-w-xl pb-2">
              <AgencyBox mine={savedAs} label="Where do you work?" />
              {!own && mine && (
                <p className="mt-2 text-ui-xs">
                  <Link href={PATH} className={link}>
                    Back to {mine.name}
                  </Link>
                </p>
              )}
            </div>
          </details>
        ) : (
          <div className="mt-5 max-w-xl">
            <AgencyBox mine={savedAs} label="Where do you work?" />
            <p className="mt-2 text-ui-2xs text-base-darker">No account needed. Agora remembers it on this device.</p>
          </div>
        )}
      </header>

      {asker && <AskBox text={said} keep={{ ...(who ? { who } : {}) }} examples={!item} />}
      {ask && canRead() && !ask.read && <ReadOnce text={said} />}
      {ask && open && <Understood ask={ask} choices={choices} differ={differ} />}

      {open && ways && !total && (
        <>
          {emergency && emergency.word !== "No" && (
            <section data-urgent className="border-l-4 border-primary bg-white px-4 py-4 sm:px-5">
              <h2 className="text-body-md font-bold text-ink">If it can&apos;t wait, call purchasing today</h2>
              <p className="mt-1 max-w-[62ch] text-body-sm text-ink">The law has a route for real emergencies. It takes these steps:</p>
              <ol className="mt-2 max-w-[62ch] list-decimal space-y-1 pl-5 text-ui-xs leading-relaxed text-ink">
                {emergency.needs.map((n) => (
                  <li key={n}>{n}</li>
                ))}
              </ol>
              {law && (
                <p className="mt-3 max-w-[62ch] text-ui-xs leading-relaxed text-ink">
                  The law&apos;s words: &ldquo;{law.quote}&rdquo;{" "}
                  <a href={law.source.url} target="_blank" rel="noreferrer" className={link}>
                    {law.cite}
                  </a>
                </p>
              )}
            </section>
          )}
          <ByAmount said={open.said} item={reading ? reading.item : item} keep={Object.fromEntries(Object.entries({ who, ...what, ...flags }).filter((e): e is [string, string] => Boolean(e[1])))} rows={bracketsOf(open, item, grant).map((b) => ({ ...b, href: href({ who, ...what, cost: String(b.at), ...flags }) }))} />
          <WaysToGet ways={ways} said={open.said} named={open.named} />
        </>
      )}

      {asker && one_purchase && stack && ways && (
        <>
          <p className="text-ui-xs">
            <Link href={href({ who, ...flags })} className={link}>
              See everything {asker.said} can buy
            </Link>
          </p>
          <RuleStack stack={stack} grid={ladderOf({ asker, item, grant, coop }).grid} rulesHref={rulesHref} next={coop ? undefined : <NextStep step={nextStep(stack, ways, { urgent: ask?.urgent, emergency })} />} ways={<WaysToGet ways={ways} said={asker.said} named={asker.named} />} {...one_purchase} grant={grant} coop={coop} {...swap} viaHref={viaHref} />
        </>
      )}
      {asker && !item && (
        <BuyLadder ladder={ladderOf({ asker, grant, coop })} grant={grant} coop={coop} {...swap} rulesHref={rulesHref} keep={!own && asker.named ? <KeepAgency buyer={{ name: asker.name, state: asker.state, entity_type: asker.entity, population: null, ...(asker.key.startsWith("gov_") ? { directory_id: asker.key } : {}) }} /> : undefined} />
      )}

      {asker?.named && !item && <AgencyShared who={{ name: asker.name, state: asker.state, entity: asker.entity }} said={asker.said} />}

      {asker && (
        <details id="check" className="scroll-mt-20 border border-base-light bg-white px-4 sm:px-5">
          <summary className="flex min-h-[52px] cursor-pointer items-center text-body-sm font-bold text-ink">Enter the item, the amount and who pays yourself</summary>
          <form action={PATH} data-buy-form className="grid gap-4 pb-5 sm:grid-cols-2">
            {who && <input type="hidden" name="who" value={who} />}
            <div>
              <label htmlFor="buy-item" className={label}>
                What is it?
              </label>
              <input id="buy-item" name="item" required defaultValue={item} key={item} placeholder="office chairs" maxLength={80} className={field} />
            </div>
            <div>
              <label htmlFor="buy-cost" className={label}>
                About how much?
              </label>
              <input id="buy-cost" name="cost" required defaultValue={total ? `$${total.toLocaleString("en-US")}` : ""} key={total} placeholder="$20,000" inputMode="numeric" maxLength={14} className={`${field} tabular-nums`} />
            </div>
            <label className="flex min-h-[44px] items-center gap-3 text-body-sm text-ink">
              <input type="checkbox" name="grant" value="1" defaultChecked={grant} key={`g${grant}`} /> A federal grant pays for it
            </label>
            <label className="flex min-h-[44px] items-center gap-3 text-body-sm text-ink">
              <input type="checkbox" name="coop" value="1" defaultChecked={coop} key={`c${coop}`} /> It is on a co-op&apos;s contract
            </label>
            <button type="submit" className={`${submit} sm:col-span-2 sm:justify-self-start`}>
              Can we buy it?
            </button>
          </form>
        </details>
      )}

      {asker && !item && <ByName asker={asker} />}

      <section id="browse" className="scroll-mt-20">
        <h2 className={h2}>{asker ? "Other agencies" : "Or look around"}</h2>
        <div className="mt-3">
          <MetroPicker metros={METROS} at={metro.id} name="metro" action={`${PATH}#browse`} keep={{ ...(who ? { who } : {}), ...flags }} />
        </div>
        <Metro id={metro.id} at={asker?.key ?? ""} />
        <p className="mt-3">
          <Link href={`/what-can-i-buy/rules?region=${metro.id}`} data-region-link className="inline-flex min-h-[44px] items-center text-ui-sm font-bold text-primary underline">
            Compare the rules across {metro.name}
          </Link>
        </p>
        <details className="mt-4 border border-base-light bg-white px-4 sm:px-5">
          <summary className="flex min-h-[52px] cursor-pointer items-center text-body-sm font-bold text-ink">Any other state</summary>
          <form action={PATH} data-state-form className="flex flex-wrap items-end gap-3 pb-4">
            <div className="min-w-0 flex-1 basis-56">
              <label htmlFor="buy-state" className={label}>
                By state law
              </label>
              <select id="buy-state" name="who" className={field}>
                {allStateRules()
                  .sort((x, y) => x.state.localeCompare(y.state))
                  .map((s) => (
                    <optgroup key={s.code} label={s.state}>
                      {askersIn(s.code)
                        .filter((x) => !x.named)
                        .map((x) => (
                          <option key={x.key} value={x.key}>
                            {x.name.replace(/^an? /, "Any ")}
                          </option>
                        ))}
                    </optgroup>
                  ))}
              </select>
            </div>
            <button type="submit" className={submit}>
              Show
            </button>
          </form>
        </details>
      </section>

      {one_purchase && (
        <section>
          <h2 className={h2}>See it turn out differently</h2>
          <ul className="mt-3 grid grid-cols-2 gap-2 lg:grid-cols-4" aria-label="Examples">
            {EXAMPLES.map((e) => (
              <li key={e.title}>
                <Link href={href(e.q)} className="flex h-full min-h-[64px] flex-col border border-base-light bg-white px-3 py-2 no-underline hover:border-primary">
                  <span className="text-ui-xs font-bold text-ink">{e.title}</span>
                  <span className="mt-0.5 text-ui-3xs text-base-darker">{e.text}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-ui-3xs leading-relaxed text-base-darker">
        Agora&apos;s reading of public documents, to help a person ask the right questions. It isn&apos;t legal advice, and the governments named are examples, not customers.{" "}
        <Link href="/rules" className={link}>
          Every state&apos;s rules
        </Link>
      </p>
    </div>
  );
}

/** "Three quotes", or with no price yet "One fair price up to $3,000, then three quotes, then a formal bid". */
function inShort(ends: Bracket[]): string {
  const titles = ends.map((b) => b.title).filter((t, i, all) => t !== all[i - 1]);
  if (ends.length === 1) return `${ends[0].word}. ${titles[0]}`;
  const [first, ...rest] = titles;
  return [`${first} ${ends[titles.length === ends.length ? 0 : ends.findLastIndex((b, i) => ends.slice(0, i + 1).every((x) => x.title === first))].amount.replace(/^U/, "u")}`, ...rest.map((t) => t.charAt(0).toLowerCase() + t.slice(1))].join(", then ");
}

/** One amount, in the same shape as bracketsOf(). */
function endsAt(asker: Asker, item: string, total: number, grant: boolean): Bracket[] {
  const s = stackOf({ asker, item, total, grant, coop: false });
  return [{ amount: "", at: total, title: s.answer.guess ? "Ask whether quotes are needed" : s.takes.title, word: s.answer.word, approver: s.map.approver }];
}

/** A metro's agencies: the ones whose own rules are read, the largest that aren't, and all of them in a list. */
function Metro({ id, at }: { id: string; at: string }) {
  const m = METROS.find((x) => x.id === id)!;
  const all = agenciesIn(m);
  const read = readIn(m);
  const top = all.filter((g) => !g.read && g.entity !== "school_district").slice(0, 6);
  return (
    <div className="mt-4">
      <h3 className="text-ui-xs font-bold text-ink">Local rules read</h3>
      {read.length === 0 && <p className="text-ui-2xs text-base-darker">None yet. Agora looked for the largest agencies' rules here and didn't find limits it could use.</p>}
      <ul className="mt-2 flex flex-wrap gap-2">
        {read.map((p) => {
          const key = `${p.state.toLowerCase()}.${govSlug(p.agency)}`;
          return (
            <li key={key}>
              <Link href={href({ who: key })} aria-current={key === at || undefined} className={pick(key === at)}>
                {short(p.agency)}
              </Link>
            </li>
          );
        })}
      </ul>
      <h3 className="mt-4 text-ui-xs font-bold text-ink">Not read yet</h3>
      <p className="text-ui-2xs text-base-darker">
        Federal and state law only. Agora has read {read.length} of the {all.length} cities, counties, school districts and other agencies here.
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {top.map((g) => (
          <li key={g.id}>
            <Link href={href({ who: g.id })} aria-current={g.id === at || undefined} className={`${pick(g.id === at)} ${g.id === at ? "" : "border-dashed border-base-dark"}`}>
              {short(g.name)}
            </Link>
          </li>
        ))}
      </ul>
      <form action={PATH} data-metro-form className="mt-3 flex flex-wrap items-end gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <label htmlFor="buy-metro" className={label}>
            All {all.length} in {m.name}
          </label>
          <select id="buy-metro" name="who" key={m.id} className={field}>
            {KINDS.filter(([kind]) => all.some((g) => g.entity === kind)).map(([kind, name]) => (
              <optgroup key={kind} label={name}>
                {all
                  .filter((g) => g.entity === kind)
                  .map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                      {g.read ? " (rules read)" : ""}
                    </option>
                  ))}
              </optgroup>
            ))}
          </select>
        </div>
        <button type="submit" className={submit}>
          Show
        </button>
      </form>
    </div>
  );
}

/** What the rules let through without a bid by name, whatever it costs: the agency's own list, then its state's. */
function ByName({ asker }: { asker: Asker }) {
  const st = asker.state.toLowerCase();
  const exempt = (gov: string | null) => routesOf(asker.state, gov, gov ? null : asker.entity).filter((r) => r.path === "exempt" && r.use === "rule");
  const lists = [
    ...(asker.read ? [{ title: `${short(asker.name)}'s own list`, rows: exempt(asker.name), href: `/rules/${st}/${govSlug(asker.name)}` }] : []),
    { title: `${stateRule(asker.state)!.state} law's list`, rows: exempt(null), href: `/rules/${st}?as=${asker.entity === "county" ? "county" : asker.entity === "school_district" ? "school" : "city"}` },
  ].filter((l) => l.rows.length);
  if (!lists.length) return null;
  return (
    <section data-buy-names>
      <h2 className={h2}>Named as not needing a bid</h2>
      <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">The rules let some things through by name. Each has conditions, so read them first.</p>
      <div className="mt-3 space-y-2">
        {lists.map((l) => (
          <details key={l.title} className="border border-base-light bg-white px-4 sm:px-5">
            <summary className="flex min-h-[52px] cursor-pointer items-center text-body-sm font-bold text-ink">
              {l.title} ({l.rows.length})
            </summary>
            <ul className="list-disc space-y-1 pl-5 text-ui-xs text-ink">
              {l.rows.map((r) => (
                <li key={r.id}>
                  {r.name}
                  {r.only ? ` (${r.only.charAt(0).toLowerCase() + r.only.slice(1)})` : ""}
                </li>
              ))}
            </ul>
            <p className="py-4 text-ui-xs">
              <Link href={l.href} className={link}>
                Read the conditions on each
              </Link>
            </p>
          </details>
        ))}
      </div>
    </section>
  );
}
