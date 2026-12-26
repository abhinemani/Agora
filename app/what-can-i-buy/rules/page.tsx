// The rules explorer: every specific rule Agora holds for one agency or one metro area, to look up, filter and read, with
// federal, state and local rules together (lib/rulebook.ts). A metro area also shows how its agencies differ on the same
// purchase, what the region itself adds, and what nobody has read (lib/region.ts). It decides nothing: /what-can-i-buy does.

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { MetroPicker } from "@/components/MetroPicker";
import { RegionCompare, RegionShares } from "@/components/RegionCompare";
import { Words } from "@/components/RuleStack";
import { WaitingRules } from "@/components/WaitingRules";
import { peopleIn } from "@/lib/directory";
import { foundFor } from "@/lib/found-rules";
import { agenciesIn, METROS, metroOf, readIn } from "@/lib/metros";
import { gapsOf, regionOf, rulesIn } from "@/lib/region";
import { theGov } from "@/lib/route-words";
import { askerFor, askerOf, askersIn } from "@/lib/rule-lanes";
import { READ_ONCE } from "@/lib/rule-map";
import { bearsOn, searchRules } from "@/lib/rule-search";
import { govSlug } from "@/lib/buy-routes";
import { amountText, rulesReaching, TOPICS, type Fit, type Layer, type StackedRule } from "@/lib/rulebook";
import { savedAgency } from "@/lib/session";
import { stateRule } from "@/lib/state-rules";
import { dollars } from "@/lib/state-words";
import type { EntityType } from "@/lib/types";

export const metadata: Metadata = {
  title: "Look up a rule · Agora",
  description: "Every federal, state and local buying rule Agora has read for one agency or one metro area, with who approves and the words it rests on.",
  alternates: { canonical: "/what-can-i-buy/rules" },
};

type Search = Promise<Record<string, string | string[] | undefined>>;
const PATH = "/what-can-i-buy/rules";
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const h2 = "font-heading text-heading-lg font-bold text-ink";
const label = "block text-ui-2xs font-bold text-ink";
const field = "mt-1 h-12 w-full bg-white text-body-md text-ink";
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
const pick = (on: boolean) => `flex min-h-[44px] items-center border px-3 py-1 text-ui-2xs font-bold no-underline ${on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`;
const tag = "bg-base-lighter px-1.5 py-0.5 text-ui-4xs font-bold text-ink";
const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;

const FIT: Partial<Record<Fit, string>> = { if_adopted: "Only if the agency adopted it", example: "Not a rule to rely on" };
const LAYERS: [Layer, string][] = [["federal", "Federal"], ["state", "State"], ["local", "Local"]];
const ONLY: Partial<Record<EntityType, string>> = { municipality: "Cities and towns", county: "Counties", school_district: "School districts" };

export default async function RulesExplorer({ searchParams }: { searchParams: Search }) {
  const q = await searchParams;
  const looked = askerOf(one(q.who));
  const region = looked ? null : (METROS.find((m) => m.id === one(q.region)) ?? null);
  const saved = looked || region ? null : await savedAgency();
  const asker = looked ?? (saved ? askerFor(saved) : null);
  // Nobody named and nothing saved: start from the first metro area.
  if (!asker && !region) redirect(`${PATH}?region=${METROS[0].id}`);
  const metro = region ?? metroOf(asker!.state, asker!.name);
  const code = region?.state ?? asker!.state;
  const state = stateRule(code)!.state;
  const who = looked?.key;
  const place: Record<string, string> = region ? { region: region.id } : who ? { who } : {};
  const mine = asker ? rulesReaching({ state: asker.state, name: asker.named ? asker.name : null, entity: asker.entity, population: asker.read ? peopleIn({ name: asker.name, state: asker.state }) : (asker.population ?? null) }) : null;
  const all = mine?.rules ?? rulesIn(region!);

  const text = one(q.q).trim().slice(0, 80);
  const cost = dollars(one(q.cost).slice(0, 14)) || null;
  const layer = LAYERS.find(([l]) => l === one(q.layer))?.[0] ?? null;
  const found = searchRules(all.filter((r) => (!layer || r.layer === layer) && (cost === null || bearsOn(r.amount ?? r.also[0]?.amount ?? null, cost))), text);
  const topics = TOPICS.map((t) => ({ ...t, count: found.rules.filter((r) => r.topic === t.id).length })).filter((t) => t.count);
  // A search looks through every subject; without one, a subject at a time is easier to read.
  const topic = topics.find((t) => t.id === one(q.about)) ?? (text ? null : (topics[0] ?? null));
  const shown = found.rules.filter((r) => !topic || r.topic === topic.id);
  const filters = { ...(text ? { q: text } : {}), ...(cost ? { cost: String(cost) } : {}), ...(layer ? { layer } : {}) };
  const href = (x: Record<string, string>) => `${PATH}?${new URLSearchParams(x)}`;
  const count = (l: Layer) => all.filter((r) => r.layer === l).length;
  const spot = region ? regionOf(region.id)! : null;
  const said = asker?.said ?? region!.name;
  const file = asker?.named ? foundFor(asker.state, asker.name) : null;
  const gaps = asker?.named ? gapsOf(asker.state, asker.name, asker.entity) : [];

  // Every agency in the metro area, those with rules of their own on file first, under the key that opens it.
  const metroAgencies = metro ? agenciesIn(metro).map((a) => ({ key: askersIn(a.state).find((x) => x.name === a.name)?.key ?? a.id, name: a.name, read: a.read })) : [];
  const options = asker && !metroAgencies.some((a) => a.key === asker.key) ? [{ key: asker.key, name: cap(asker.said), read: asker.read }, ...metroAgencies] : metroAgencies;

  const local = shown.filter((r) => r.layer === "local");
  const groups: { id: string; layer: Layer; title: string; note: string | null; list: StackedRule[]; unread?: boolean }[] = [
    { id: "federal", layer: "federal", title: "Federal rules", note: "They count only when federal money pays.", list: shown.filter((r) => r.layer === "federal") },
    { id: "state", layer: "state", title: region?.more ? "State law" : `${state} law`, note: topic?.id === "amount" ? (mine?.against ?? null) : null, list: shown.filter((r) => r.layer === "state") },
    ...(asker
      ? [{ id: "local", layer: "local" as const, title: asker.read ? `${asker.name}'s own rules` : `${cap(asker.said)}'s own rules`, note: null, list: local, unread: !asker.read && !local.length && (!layer || layer === "local") }]
      : []),
  ];

  // In a metro area each agency's own rules are folded under its name, so that thirty of them stay readable.
  const theirs = region ? readIn(region).map((p) => ({ key: `${p.state.toLowerCase()}.${govSlug(p.agency)}`, name: p.agency, list: local.filter((r) => r.reach.gov === p.agency) })).filter((g) => g.list.length) : [];
  // Whom a state rule is for: the state, where the area crosses a line, and the kind of agency, where it is for one.
  const whom = (r: StackedRule) => [region?.more ? r.reach.state : null, r.reach.entity?.length === 1 ? ONLY[r.reach.entity[0]] : null].filter(Boolean).join(", ") || null;
  const rows = (list: StackedRule[], of: Layer) => (
    <div className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
      {list.map((r) => (
        <Row key={r.key} rule={r} topic={topic ? null : TOPICS.find((t) => t.id === r.topic)!.label} whom={region && of === "state" ? whom(r) : null} />
      ))}
    </div>
  );
  const compare = spot ? <RegionCompare region={spot} cost={cost} hrefFor={(n) => href({ ...place, ...filters, cost: String(n), ...(topic ? { about: topic.id } : {}) })} /> : null;

  return (
    <div className="mx-auto max-w-4xl space-y-9 pb-12">
      <header>
        {asker && (
          <p className="text-ui-xs">
            <Link href={who ? `/what-can-i-buy?who=${encodeURIComponent(who)}` : "/what-can-i-buy"} className={link}>
              Back to what {asker.said} can buy
            </Link>
          </p>
        )}
        <h1 className="mt-2 font-heading text-heading-xl font-bold leading-tight text-ink">{region ? `Buying rules in ${region.name}` : `Every rule for ${said}`}</h1>
        <p data-rule-counts className="mt-2 max-w-[62ch] text-body-sm text-base-darker">
          {all.length} on file: {count("federal")} federal, {count("state")} state and {count("local") ? `${count("local")} local` : "no local ones read yet"}.
          {spot && ` Local rules are read for ${spot.read} of ${spot.total} agencies here.`}
        </p>
        <div className="mt-4">
          <MetroPicker metros={METROS} at={metro?.id ?? null} name="region" action={PATH} keep={filters} label={asker ? "Compare a metro area" : "Metro area"} />
        </div>
      </header>

      <form action={PATH} data-rule-search className="grid grid-cols-2 gap-x-3 gap-y-4 border border-base-light bg-white p-4 sm:p-6">
        <div className="col-span-2">
          <label htmlFor="rule-q" className={label}>
            Look up a rule
          </label>
          <input id="rule-q" name="q" type="search" defaultValue={text} key={text} placeholder="co-op vote, emergency, software" maxLength={80} className={field} />
        </div>
        {metro ? (
          <div className="col-span-2">
            {/* An agency picked here wins over the metro area. */}
            <input type="hidden" name="region" value={metro.id} />
            <label htmlFor="rule-who" className={label}>
              Whose rules
            </label>
            <select id="rule-who" name="who" defaultValue={asker?.key ?? ""} key={asker?.key} className={field}>
              <option value="">Everyone in {metro.name}</option>
              {([["Own rules read", true], ["Federal and state rules only", false]] as const).map(([n, read]) => (
                <optgroup key={n} label={n}>
                  {options.filter((a) => a.read === read).map((a) => (
                    <option key={a.key} value={a.key}>
                      {a.name}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
        ) : (
          who && <input type="hidden" name="who" value={who} />
        )}
        <div>
          <label htmlFor="rule-cost" className={label}>
            For a purchase of
          </label>
          <input id="rule-cost" name="cost" defaultValue={cost ? usd(cost) : ""} key={cost} placeholder="Any amount" inputMode="numeric" maxLength={14} className={`${field} tabular-nums`} />
        </div>
        <div>
          <label htmlFor="rule-layer" className={label}>
            Set by
          </label>
          <select id="rule-layer" name="layer" defaultValue={layer ?? ""} key={layer} className={field}>
            <option value="">Every layer</option>
            {LAYERS.map(([l, n]) => (
              <option key={l} value={l}>
                {n}
              </option>
            ))}
          </select>
        </div>
        <div className="col-span-2 flex flex-wrap items-center gap-x-5 gap-y-2">
          <button type="submit" className="min-h-[48px] bg-primary px-6 text-ui-xs font-bold text-white hover:bg-primary-dark">
            Show the rules
          </button>
          {Object.keys(filters).length > 0 && (
            <Link href={href(place)} className={`${link} inline-flex min-h-[44px] items-center text-ui-xs`}>
              Clear
            </Link>
          )}
        </div>
      </form>

      {!text && compare}

      <section id="rules" className="scroll-mt-20 space-y-6">
        <div>
          <h2 className={h2}>{text ? `Rules about “${text}”` : "The rules, by subject"}</h2>
          {Object.keys(filters).length > 0 && (
            <p data-rule-found className="mt-1 max-w-[62ch] text-body-sm text-base-darker">
              {found.rules.length === 0 ? "None of the rules on file match. That doesn't mean there is no such rule." : `${found.rules.length} of ${all.length} match${cost ? ` for a purchase of ${usd(cost)}` : ""}.`}
              {found.loose && " No rule has every word, so these are the closest."}
            </p>
          )}
          {topics.length > 0 && (
            <nav aria-label="Subjects" className="mt-3">
              <ul className="flex flex-wrap gap-2">
                {text && (
                  <li>
                    <Link href={`${href({ ...place, ...filters })}#rules`} scroll={false} aria-current={!topic || undefined} className={pick(!topic)}>
                      Every subject ({found.rules.length})
                    </Link>
                  </li>
                )}
                {topics.map((t) => (
                  <li key={t.id}>
                    <Link href={href({ ...place, ...filters, about: t.id })} scroll={false} data-topic={t.id} aria-current={t.id === topic?.id || undefined} className={pick(t.id === topic?.id)}>
                      {t.label} ({t.count})
                    </Link>
                  </li>
                ))}
              </ul>
              {topic && <p className="mt-3 max-w-[62ch] text-body-sm text-base-darker">{topic.note}</p>}
            </nav>
          )}
        </div>
        {groups.map((g) =>
          g.list.length || g.unread ? (
            <section key={g.id} data-layer={g.layer}>
              <h3 className="font-heading text-heading-md font-bold text-ink">{g.title}</h3>
              {g.note && g.list.length > 0 && <p className="mt-1 max-w-[65ch] text-body-sm text-base-darker">{g.note}</p>}
              {g.list.length ? rows(g.list, g.layer) : <p className="mt-1 max-w-[62ch] text-body-sm text-ink">Agora hasn&apos;t read these. They can be stricter than anything above.</p>}
            </section>
          ) : null,
        )}
        {theirs.length > 0 && (
          <section data-layer="local">
            <h3 className="font-heading text-heading-md font-bold text-ink">Each agency&apos;s own rules</h3>
            <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">On top of the federal and state rules above, not instead of them.</p>
            <div className="mt-3 space-y-2">
              {theirs.map((g) => (
                <details key={g.key} data-agency-rules={g.key} className="border border-base-light bg-white">
                  <summary className="flex min-h-[52px] cursor-pointer flex-wrap items-center gap-x-3 px-4 py-2 text-body-sm text-ink sm:px-6">
                    <span className="font-bold">{g.name}</span>
                    <span className="text-base-darker">
                      {g.list.length} rule{g.list.length === 1 ? "" : "s"}
                    </span>
                  </summary>
                  <div className="px-2 pb-2">
                    {rows(g.list, "local")}
                    <Link href={href({ who: g.key, ...filters, ...(topic ? { about: topic.id } : {}) })} className={`${link} inline-flex min-h-[44px] items-center px-2 text-ui-xs`}>
                      With the federal and state rules
                    </Link>
                  </div>
                </details>
              ))}
            </div>
          </section>
        )}
      </section>

      {text && compare}
      {file && <WaitingRules file={file} said={theGov(file.agency)} q={text} cost={cost} />}

      {mine && mine.differences.length > 0 && (
        <section data-rule-differences>
          <h2 className={h2}>Where two sources disagree</h2>
          <ul className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
            {mine.differences.map((d) => (
              <li key={d.says} className="max-w-[70ch] px-4 py-4 text-ui-xs leading-relaxed text-ink sm:px-6">
                {d.says} <span className="font-bold">{d.uses}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {gaps.length > 0 && (
        <section data-rule-gaps>
          <h2 className={h2}>Still to find</h2>
          <ul className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
            {gaps.map((x) => (
              <li key={x.name} className="max-w-[70ch] px-4 py-3 text-ui-xs leading-relaxed text-ink sm:px-6">
                {x.url ? (
                  <a href={x.url} className={link}>
                    {x.name}
                  </a>
                ) : (
                  x.name
                )}
                {x.holds && <span className="block text-base-darker">{x.holds}.</span>}
                {x.url && x.why && <span className="block text-base-darker">{x.why}</span>}
              </li>
            ))}
          </ul>
        </section>
      )}

      {spot && <RegionShares region={spot} />}
      <p className="text-ui-3xs leading-relaxed text-base-darker">Agora&apos;s reading of public documents, to help a person ask the right questions. It isn&apos;t legal advice, and the governments named are examples, not customers.</p>
    </div>
  );
}

function Row({ rule: r, topic, whom }: { rule: StackedRule; topic: string | null; whom: string | null }) {
  const amount = amountText(r.amount ?? r.also[0]?.amount ?? null);
  const notes = [whom, r.layer === "federal" || !r.money ? null : r.money === "federal" ? "Federal money only" : "One kind of money only", FIT[r.fit] ?? null, r.reaches === "check" ? "Check that it covers this agency" : null].filter(Boolean);
  const more = [
    ["What it takes", r.conditions],
    ["What it can't be used for", r.limits],
    ["For the file", r.papers],
  ] as const;
  const extra = r.also.filter((x) => x.quote !== r.quote || x.source.url !== r.source.url);
  return (
    <details data-rule={r.key} className="group px-4 sm:px-6">
      <summary className="flex min-h-[56px] cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 py-3 text-body-sm text-ink">
        <span className="font-bold">{r.name}</span>
        {amount && <span className="tabular-nums text-base-darker">{amount}</span>}
        {topic && <span className={tag}>{topic}</span>}
        {notes.map((n) => (
          <span key={n as string} className={tag}>
            {n}
          </span>
        ))}
        {/* The rule in plain words, cut to two lines until it is opened. */}
        <span className="line-clamp-2 basis-full text-ui-xs text-base-darker group-open:hidden">{r.text}</span>
      </summary>
      <div className="max-w-[65ch] space-y-3 pb-4 text-ui-xs leading-relaxed text-ink">
        <p>{r.text}</p>
        {r.reach.only && <p className="font-bold">{r.reach.only.replace(/\.$/, "")}.</p>}
        {r.approver && r.topic !== "approve" && (
          <p>
            <span className="font-bold">Who approves: </span>
            {r.approver.who}
          </p>
        )}
        {r.approver?.vote && <p>It takes a vote.</p>}
        {more.map(([title, rows]) =>
          rows.length ? (
            <div key={title}>
              <p className="font-bold">{title}</p>
              <ul className="list-disc pl-5">
                {rows.map((l) => (
                  <li key={l.text}>{l.text}</li>
                ))}
              </ul>
            </div>
          ) : null,
        )}
        {r.counts && (
          <p>
            <span className="font-bold">What the amount counts: </span>
            {r.counts}
          </p>
        )}
        {r.proof && (
          <p>
            <span className="font-bold">For the file: </span>
            {r.proof}
          </p>
        )}
        {r.since && <p>In effect since {day(r.since)}.</p>}
        {r.check && <p>{r.check}</p>}
        {r.how === "excerpt" && <p className="font-bold">{r.key.startsWith("extra:") ? "A lead: Agora couldn't open the document it comes from, so check it." : "Agora saw this only in a search result, so check it."}</p>}
        {r.how === "once" && <p>{READ_ONCE}</p>}
        <Words source={{ label: [r.cite, r.source.label, r.source.dated].filter((x, i, all) => x && all.indexOf(x) === i).join(", "), url: r.source.url, quote: r.quote }} />
        {extra.map((x) => (
          <div key={x.key}>
            <p>
              <span className={tag}>Also</span> {x.text}
            </p>
            <Words source={{ label: [x.cite, x.source.label, x.source.dated].filter(Boolean).join(", "), url: x.source.url, quote: x.quote }} />
          </div>
        ))}
      </div>
    </details>
  );
}
