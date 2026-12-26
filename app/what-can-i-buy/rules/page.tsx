// Every rule that reaches one agency, by subject, with federal, state and local rules together (lib/rulebook.ts). One subject
// shows at a time, and each rule opens to its conditions and its own words. It decides nothing: /what-can-i-buy does.

import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Words } from "@/components/RuleStack";
import { askerFor, askerOf } from "@/lib/rule-lanes";
import { READ_ONCE } from "@/lib/rule-map";
import { amountText, rulesReaching, TOPICS, type Fit, type Layer, type StackedRule } from "@/lib/rulebook";
import { peopleIn } from "@/lib/directory";
import { savedAgency } from "@/lib/session";
import { stateRule } from "@/lib/state-rules";

export const metadata: Metadata = {
  title: "Every rule by subject · Agora",
  description: "Every federal, state and local buying rule Agora has read for one agency, by subject, with who approves and the words it rests on.",
  alternates: { canonical: "/what-can-i-buy" },
};

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const h2 = "font-heading text-heading-lg font-bold text-ink";
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
const pick = (on: boolean) => `flex min-h-[44px] items-center border px-3 py-1 text-ui-2xs font-bold no-underline ${on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`;
const tag = "bg-base-lighter px-1.5 py-0.5 text-ui-4xs font-bold text-ink";
const day = (iso: string) => new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const FIT: Partial<Record<Fit, string>> = { if_adopted: "Only if the agency adopted it", example: "Not a rule to rely on" };

export default async function RulesBySubject({ searchParams }: { searchParams: Search }) {
  const q = await searchParams;
  const saved = await savedAgency();
  const looked = askerOf(one(q.who));
  const asker = looked ?? (saved ? askerFor(saved) : null);
  if (!asker) redirect("/what-can-i-buy");
  const who = looked ? looked.key : undefined;
  const back = who ? `/what-can-i-buy?who=${encodeURIComponent(who)}` : "/what-can-i-buy";
  const name = asker.named ? asker.name : null;
  const { rules, differences, against } = rulesReaching({ state: asker.state, name, entity: asker.entity, population: asker.read ? peopleIn({ name: asker.name, state: asker.state }) : (asker.population ?? null) });
  const topics = TOPICS.map((t) => ({ ...t, count: rules.filter((r) => r.topic === t.id).length })).filter((t) => t.count);
  const topic = topics.find((t) => t.id === one(q.about)) ?? topics[0];
  const state = stateRule(asker.state)!.state;
  const count = (l: Layer) => rules.filter((r) => r.layer === l).length;
  const shown = rules.filter((r) => r.topic === topic.id);
  const groups: { layer: Layer; title: string; note: string | null }[] = [
    { layer: "federal", title: "Federal rules", note: "They count only when federal money pays." },
    { layer: "state", title: `${state} law`, note: topic.id === "amount" ? against : null },
    { layer: "local", title: asker.read ? `${asker.name}'s own rules` : `${cap(asker.said)}'s own rules`, note: null },
  ];
  return (
    <div className="mx-auto max-w-4xl space-y-8 pb-12">
      <header>
        <p className="text-ui-xs">
          <Link href={back} className={link}>
            Back to what {asker.said} can buy
          </Link>
        </p>
        <h1 className="mt-2 font-heading text-heading-xl font-bold leading-tight text-ink">Every rule for {asker.said}</h1>
        <p data-rule-counts className="mt-2 max-w-[62ch] text-body-sm text-base-darker">
          {rules.length} on file: {count("federal")} federal, {count("state")} state and {asker.read ? `${count("local")} local` : "no local ones read yet"}.
        </p>
      </header>

      <nav aria-label="Subjects">
        <ul className="flex flex-wrap gap-2">
          {topics.map((t) => (
            <li key={t.id}>
              <Link href={`/what-can-i-buy/rules?${new URLSearchParams({ ...(who ? { who } : {}), about: t.id })}`} scroll={false} data-topic={t.id} aria-current={t.id === topic.id || undefined} className={pick(t.id === topic.id)}>
                {t.label} ({t.count})
              </Link>
            </li>
          ))}
        </ul>
        <p className="mt-3 max-w-[62ch] text-body-sm text-base-darker">{topic.note}</p>
      </nav>

      {groups.map((g) => {
        const list = shown.filter((r) => r.layer === g.layer);
        if (!list.length && !(g.layer === "local" && !asker.read)) return null;
        return (
          <section key={g.layer} data-layer={g.layer}>
            <h2 className={h2}>{g.title}</h2>
            {g.note && list.length > 0 && <p className="mt-1 max-w-[65ch] text-body-sm text-base-darker">{g.note}</p>}
            {list.length ? (
              <div className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
                {list.map((r) => (
                  <Row key={r.key} rule={r} />
                ))}
              </div>
            ) : (
              <p className="mt-1 max-w-[62ch] text-body-sm text-ink">Agora hasn&apos;t read these. They can be stricter than anything above.</p>
            )}
          </section>
        );
      })}

      {differences.length > 0 && (
        <section data-rule-differences>
          <h2 className={h2}>Where two sources disagree</h2>
          <ul className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
            {differences.map((d) => (
              <li key={d.says} className="max-w-[70ch] px-4 py-4 text-ui-xs leading-relaxed text-ink sm:px-6">
                {d.says} <span className="font-bold">{d.uses}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      <p className="text-ui-3xs leading-relaxed text-base-darker">Agora&apos;s reading of public documents, to help a person ask the right questions. It isn&apos;t legal advice.</p>
    </div>
  );
}

function Row({ rule: r }: { rule: StackedRule }) {
  const amount = amountText(r.amount ?? r.also[0]?.amount ?? null);
  const notes = [r.layer === "federal" || !r.money ? null : r.money === "federal" ? "Federal money only" : "One kind of money only", FIT[r.fit] ?? null, r.reaches === "check" ? "Check that it covers this agency" : null].filter(Boolean);
  const more = [
    ["What it takes", r.conditions],
    ["What it can't be used for", r.limits],
    ["For the file", r.papers],
  ] as const;
  const extra = r.also.filter((x) => x.quote !== r.quote || x.source.url !== r.source.url);
  return (
    <details data-rule={r.key} className="px-4 sm:px-6">
      <summary className="flex min-h-[56px] cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 py-3 text-body-sm text-ink">
        <span className="font-bold">{r.name}</span>
        {amount && <span className="tabular-nums text-base-darker">{amount}</span>}
        {notes.map((n) => (
          <span key={n as string} className={tag}>
            {n}
          </span>
        ))}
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
