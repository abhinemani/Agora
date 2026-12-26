// The picture of how rules add on to each other: the answer, a lane each for federal, state and local rules on one dollar
// scale with this purchase marked on all three, and what the purchase takes, each line tagged with whose rule it is.
// A server component, drawn from stackOf() (lib/rule-lanes.ts). Drawn for a phone first.

import Link from "next/link";
import type { ReactNode } from "react";
import { CONTRACT_CHECKS } from "@/lib/answers";
import { addedTitle, homeRuleLine, isAdded, type Grid, type Lane, type LaneId, type Need, type Span, type Stack } from "@/lib/rule-lanes";
import type { RuleLine } from "@/lib/rule-map";
import { RuleGrid } from "./RuleGrid";
import { stateRule } from "@/lib/state-rules";
import type { CheckSource } from "@/lib/types";

const usd = (n: number) => `$${n.toLocaleString("en-US", { maximumFractionDigits: 0 })}`;
const short = (n: number) => (n >= 1_000_000 ? `$${+(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `$${+(n / 1_000).toFixed(1)}K` : `$${n}`);
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
export const LEVEL: Record<LaneId, string> = { federal: "Federal", state: "State", local: "Local" };
const FILL: Record<Need, string> = { none: "bg-primary-lighter text-ink", quotes: "bg-primary-light text-ink", formal: "bg-primary text-white" };

/** $1,000 to $1 million, each tenfold step the same width: the limits crowd together on an even scale. */
const LOW = 1_000, HIGH = 1_000_000;
const x = (n: number) => Math.min(100, Math.max(0, (Math.log10(Math.max(n, 1) / LOW) / Math.log10(HIGH / LOW)) * 100));

export function RuleStack({ stack, item, total, grant, coop, grantHref, coopHref, viaHref, next, ways, grid, rulesHref }: { /** Every amount for this thing, for the picture. */ grid: Grid; rulesHref: string; /** What to do now, under the answer, and the ways to get it, before the steps. */ next?: ReactNode; ways?: ReactNode; stack: Stack; item: string; total: number; grant: boolean; coop: boolean; grantHref: string; coopHref: string; /** The same purchase through one program, or through none in particular. */ viaHref: (id: string | null) => string }) {
  const { asker, map, lanes, decides, winner } = stack;
  const state = stateRule(asker.state)!.state;
  const home = homeRuleLine(asker, state);
  const notes = [...map.overlaps, ...lanes.flatMap((l) => (l.doubt ? [`${l.name}: ${l.doubt}`] : [])), ...(home ? [home] : [])];
  const chip = "inline-flex min-h-[44px] items-center gap-2 border px-3 text-ui-2xs font-bold no-underline";
  const pill = (on: boolean) => `${chip} ${on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`;
  return (
    <div className="space-y-9">
      <section aria-label="The answer" className="border border-base-light bg-white">
        <div data-how-answer className="bg-brand px-4 py-5 text-onbrand sm:px-6 sm:py-6">
          <p className="text-ui-2xs text-onbrand-soft">
            {asker.said.charAt(0).toUpperCase() + asker.said.slice(1)} · {item} · {usd(total)}
            {grant && " · federal grant"}
            {coop && " · co-op contract"}
          </p>
          <h2 data-answer={stack.answer.word} className="mt-1 font-heading text-heading-xl font-bold leading-tight text-onbrand">
            {headline(stack, coop)}
          </h2>
          <p data-how-winner className="mt-2 max-w-[60ch] text-body-sm text-onbrand">
            {stack.answer.word === "No" ? stack.answer.why : winner}
          </p>
        </div>
        {next}
        <div className="flex flex-wrap gap-2 px-4 py-3 sm:px-6">
          <Link href={grantHref} scroll={false} aria-current={grant || undefined} className={pill(grant)}>
            {grant ? "Take the grant away" : "What if a grant pays?"}
          </Link>
          <Link href={coopHref} scroll={false} aria-current={coop || undefined} className={pill(coop)}>
            {coop ? "Take the contract away" : "What if it's on a co-op contract?"}
          </Link>
        </div>
      </section>

      {coop && <Shared stack={stack} viaHref={viaHref} />}
      {ways}
      <Takes stack={stack} coop={coop} />

      <section data-why>
        <h2 className="font-heading text-heading-lg font-bold text-ink">Why</h2>
        <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">Each level of government adds its own rules, and all of them count.</p>
        <ol className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
          {lanes.map((l) => (
            <LaneRow key={l.id} lane={l} total={total} decides={!coop && decides.includes(l.id)} />
          ))}
        </ol>
        <details data-overlap className="mt-2 border border-base-light bg-white">
          <summary className="flex min-h-[52px] cursor-pointer items-center px-4 text-body-sm font-bold text-ink sm:px-5">See how the rules overlap at every amount</summary>
          <RuleGrid grid={grid} coop={coop} total={total} />
        </details>
        {notes.length > 0 && (
          <details className="mt-2 border border-base-light bg-white px-4 sm:px-5">
            <summary className="flex min-h-[52px] cursor-pointer items-center text-body-sm font-bold text-ink">Where the rules disagree or need checking ({notes.length})</summary>
            <ul className="list-disc space-y-1.5 pb-4 pl-5 text-ui-xs leading-relaxed text-ink">
              {notes.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
          </details>
        )}
        <p className="mt-3 text-ui-xs text-ink">
          <Link href={rulesHref} data-every-rule className={link}>
            See every rule for {asker.said}
          </Link>
        </p>
      </section>
    </div>
  );
}

/** The answer in the four words, and what it hangs on. */
function headline({ answer, map, takes, shared_closed }: Stack, coop: boolean): string {
  if (answer.word === "Yes") return "Yes";
  if (answer.word === "No") return coop ? "No, not on a co-op contract" : "No, not this way";
  if (answer.word === "Can't tell yet") return "Can't tell yet";
  if (answer.guess) return "Yes, if the agency's own rules allow it";
  if (coop) return "Yes, if the contract checks out";
  if (/^Purchasing decides/.test(takes.title)) return "Yes, if it's chosen the way the law says";
  if (map.method === "A formal bid") return shared_closed ? "Yes, if it's put out to bid" : "Yes, if it's put out to bid or on a contract already bid";
  if (/quote/i.test(takes.title)) return `Yes, if it gets ${takes.title.charAt(0).toLowerCase()}${takes.title.slice(1)}`;
  return "Yes, if the steps below are done";
}

function LaneRow({ lane, total, decides }: { lane: Lane; total: number; decides: boolean }) {
  return (
    <li data-lane={lane.id} data-decides={decides || undefined} className={`relative px-4 py-4 sm:px-6 ${decides ? "bg-primary-lighter/40" : ""}`}>
      {decides && <span aria-hidden className="absolute inset-y-0 left-0 w-2 bg-primary" />}
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0">
          <span className="eyebrow block text-base-darker">{LEVEL[lane.id]}</span>
          <span className="block text-body-sm font-bold text-ink">{lane.name}</span>
        </h3>
        {decides && <span className="shrink-0 bg-primary px-2 py-0.5 text-ui-4xs font-bold text-white">Strictest</span>}
      </div>
      <Bar lane={lane} total={total} />
      <p className="max-w-[65ch] text-ui-xs leading-relaxed text-ink">{lane.why}</p>
      {lane.doubt && <p className="mt-1 max-w-[65ch] text-ui-2xs font-bold text-ink">Check this figure before relying on it.</p>}
      <Words source={lane.source} />
    </li>
  );
}

function Bar({ lane, total }: { lane: Lane; total: number | null }) {
  const { spans } = lane;
  if (!spans.length) {
    const text = lane.status === "off" ? "Only when a federal grant pays" : lane.status === "unread" ? "Not read yet. Ask purchasing." : lane.status === "silent" ? "No amount found in the law" : lane.asks;
    return <p className={`my-3 flex min-h-[36px] items-center px-3 text-ui-2xs font-bold text-ink ${lane.status === "applies" ? "bg-primary-light" : "border border-dashed border-base-dark"}`}>{text}</p>;
  }
  const parts = spans.map((s, i) => ({ ...s, left: i ? x(s.from) : 0, right: spans[i + 1] ? x(spans[i + 1].from) : 100 })).filter((s) => s.right > s.left);
  // The label moves to the far end of its stretch when the mark would cross it, or goes if there is no room there.
  const mark = total === null ? -1 : x(total);
  const wide = (s: Span) => s.label.length * 2.1 + 3;
  const near = (s: (typeof parts)[number]) => mark >= 0 && mark >= s.left - 1 && mark <= s.left + wide(s);
  const fits = (s: (typeof parts)[number]) => s.right - (near(s) ? mark + 2 : s.left) > wide(s);
  const ticks = parts.slice(1).filter((s, i, all) => i === 0 || s.left - all[i - 1].left > 11);
  return (
    <div className="my-3" role="img" aria-label={`${lane.name}: ${spans.map(sayOf).join("; ")}.${total === null ? "" : ` At ${usd(total)}: ${lane.asks}.`}`}>
      <div className="relative">
        <div className="flex h-9">
          {parts.map((s) => (
            <span key={s.from} className={`flex items-center ${near(s) ? "justify-end" : ""} overflow-hidden whitespace-nowrap border-r border-white px-1.5 text-ui-4xs font-bold last:border-r-0 ${FILL[s.need]}`} style={{ width: `${s.right - s.left}%` }}>
              {fits(s) ? s.label : ""}
            </span>
          ))}
        </div>
        {total !== null && <span className="absolute -bottom-1 -top-1 w-1 -translate-x-1/2 bg-ink ring-2 ring-white" style={{ left: `${Math.min(99, Math.max(1, mark))}%` }} />}
      </div>
      <div className="relative mt-1.5 h-4 text-ui-4xs tabular-nums text-base-darker">
        {ticks.map((s) => (
          <span key={s.from} className="absolute -translate-x-1/2" style={{ left: `${Math.min(94, Math.max(5, s.left))}%` }}>
            {short(s.from)}
          </span>
        ))}
      </div>
    </div>
  );
}
const sayOf = (s: Span) => (s.from === 0 ? s.label : `${s.label} ${s.above ? "above" : "from"} ${usd(s.from)}`);

/** What has to happen, with whose rule asks for it: the part where the rules add up. */
function Takes({ stack, coop }: { stack: Stack; coop: boolean }) {
  const { map, decides, lines, asker, answer } = stack;
  const barred = answer.word === "No";
  const known = map.approver_known;
  const rows: { tags: string[]; title: string; text: ReactNode; source?: CheckSource | null; proof?: string | null }[] = [];
  if (answer.guess) rows.push({ tags: ["Local"], title: "Ask whether quotes are needed", text: "Nothing Agora has read asks for quotes at this price. The agency's own rules might, and Agora hasn't read them." });
  else if (!barred) rows.push({ tags: coop ? ["Contract"] : decides.length ? decides.map((d) => LEVEL[d]) : asker.read ? ["Local"] : ["Typical"], title: stack.takes.title, text: stack.takes.text });
  const more = (tag: string, ls: RuleLine[]) => ls.filter(isAdded).forEach((l) => rows.push({ tags: [tag], title: addedTitle(l), text: l.text, source: l.source, proof: l.proof }));
  if (barred) rows.push(...[...lines.state, ...lines.federal].filter((l) => l.status === "blocked").map((l) => ({ tags: [l.layer === "money" ? "Federal" : "State"], title: l.label, text: l.text, source: l.source })), ...answer.needs.map((n) => ({ tags: ["Instead"], title: "Another way", text: n })));
  else {
    more("Local", lines.local.filter((l) => l.layer !== "approval"));
    more("State", lines.state);
    more("Contract", lines.contract);
    more("Federal", lines.federal);
    const sign = lines.local.find((l) => l.layer === "approval");
    rows.push({ tags: ["Local"], title: known ? `${map.vote ? "A vote" : "Approval"}: ${map.approver}` : "Approval", text: known ? sign?.text : "Agora hasn't found who approves this amount. Purchasing can say.", source: known ? sign?.source : null });
  }
  return (
    <section data-how-takes>
      <h2 className="font-heading text-heading-lg font-bold text-ink">
        {!coop && answer.word === "Yes, if" ? "What it takes without a shared contract" : TITLE[answer.word]}
      </h2>
      {answer.missing.length > 0 && (
        <ul data-missing className="mt-3 space-y-2 border-l-4 border-primary bg-white px-4 py-3 text-ui-xs leading-relaxed text-ink">
          {answer.missing.map((m) => (
            <li key={m.fact}>
              <span className="font-bold">{m.fact}.</span> Ask {m.who}.
            </li>
          ))}
        </ul>
      )}
      {answer.missing.length > 0 && <p className="mt-4 text-body-sm font-bold text-ink">What it takes either way</p>}
      <ol className="mt-3 divide-y divide-base-lighter border border-base-light bg-white">
        {rows.map((r, i) => (
          <li key={i} className="flex gap-3 px-4 py-4 sm:px-5">
            <span aria-hidden className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-ui-2xs font-bold text-white">
              {i + 1}
            </span>
            <div className="min-w-0">
              <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <span className="text-body-sm font-bold text-ink">{r.title}</span>
                {r.tags.map((t) => (
                  <span key={t} className="bg-base-lighter px-1.5 py-0.5 text-ui-4xs font-bold text-ink">
                    {t}
                  </span>
                ))}
              </p>
              <p className="mt-1 max-w-[65ch] text-ui-xs leading-relaxed text-ink">{r.text}</p>
              {r.proof && (
                <p className="mt-1 max-w-[65ch] text-ui-xs leading-relaxed text-ink">
                  <span className="font-bold">For the file: </span>
                  {r.proof}.
                </p>
              )}
              {r.source && <Words source={r.source} />}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
const TITLE: Record<Stack["answer"]["word"], string> = { Yes: "What to do", "Yes, if": "What it takes", No: "What the rules say", "Can't tell yet": "What isn't known yet" };

/** Which law lets the agency use a contract somebody else bid, and what to check on the contract itself. */
function Shared({ stack, viaHref }: { stack: Stack; viaHref: (id: string | null) => string }) {
  const { laws, programs, program } = stack;
  const fold = "border border-base-light bg-white px-4 sm:px-5";
  const summary = "flex min-h-[52px] cursor-pointer items-center text-body-sm font-bold text-ink";
  const pill = (on: boolean) => `inline-flex min-h-[44px] items-center border px-3 text-ui-2xs font-bold no-underline ${on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`;
  return (
    <section data-shared className="space-y-2">
      <h2 className="font-heading text-heading-lg font-bold text-ink">Whose contract is it?</h2>
      {programs.length > 0 && (
        <>
          <p className="max-w-[62ch] text-body-sm text-base-darker">The law behind the contract decides which steps apply, and it differs by program.</p>
          <details className={fold}>
            <summary className={summary}>{program ? `Through ${program.name}. Pick another` : `Pick the program (${programs.length})`}</summary>
            <ul className="flex flex-wrap gap-2 pb-4">
              {programs.map((p) => (
              <li key={p.id}>
                <Link href={viaHref(p === program ? null : p.id)} scroll={false} data-via={p.id} aria-current={p === program || undefined} className={pill(p === program)}>
                  {p.name}
                </Link>
              </li>
            ))}
            </ul>
          </details>
          {program?.note && <p className="max-w-[65ch] pb-2 text-ui-xs leading-relaxed text-ink">{program.note}</p>}
        </>
      )}
      {(laws.length > 0 || program) && (
        <details className={fold} open={Boolean(program)}>
          <summary className={summary}>{program ? `The law behind ${program.name}` : `The laws that can allow it (${laws.filter((l) => l.fit !== "no").length})`}</summary>
          {laws.length === 0 && <p className="pb-4 text-ui-xs text-ink">Agora hasn&apos;t found which law it rests on. Ask the program.</p>}
          <ul className="divide-y divide-base-lighter">
            {[...laws].sort((a, b) => FIT_RANK[a.fit] - FIT_RANK[b.fit]).map((l) => (
              <li key={l.id} data-law={l.id} data-fit={l.fit} className="py-4 text-ui-xs leading-relaxed text-ink">
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-body-sm font-bold">{l.name}</span>
                  <span className="bg-base-lighter px-1.5 py-0.5 text-ui-4xs font-bold">{l.why}</span>
                </p>
                {l.fit !== "no" && (
                  <>
                    <p className="mt-1 max-w-[65ch]">
                      {l.use}. <span className="font-bold">It needs:</span> {l.needs}.
                    </p>
                    <p className="mt-1 max-w-[65ch]">
                      <span className="font-bold">It stands in for: </span>
                      {l.satisfies}
                    </p>
                    {l.open && <p className="mt-1 max-w-[65ch] font-bold">{l.open}</p>}
                    {l.source && <Words source={{ label: `${l.source.label}, ${l.cite}`, url: l.source.url, quote: l.quote }} />}
                  </>
                )}
              </li>
            ))}
          </ul>
        </details>
      )}
      <details data-contract-checks className={fold}>
        <summary className={summary}>Eight things to check on the contract</summary>
        <ol className="list-decimal space-y-1.5 pb-4 pl-5 text-ui-xs leading-relaxed text-ink">
          {CONTRACT_CHECKS.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ol>
      </details>
    </section>
  );
}
const FIT_RANK = { yes: 0, check: 1, no: 2 };

/** The rule map's lines that add a step of their own. The others are the amounts, which the lanes already show. */
export function Words({ source }: { source: CheckSource | null }) {
  if (!source) return null;
  return (
    <details className="text-ui-2xs">
      <summary className="flex min-h-[44px] cursor-pointer items-center font-bold text-primary">{source.quote ? "Read the words" : "Source"}</summary>
      <div className="border-l-4 border-base-lighter pb-1 pl-3">
        {source.quote && <blockquote className="max-w-[65ch] break-words text-base-darker">“{source.quote}”</blockquote>}
        <p className="mt-1 text-base-darker">
          {source.url ? (
            <a href={source.url} target={source.url.startsWith("/") ? undefined : "_blank"} rel="noreferrer" className={link}>
              {source.label}
            </a>
          ) : (
            source.label
          )}
        </p>
      </div>
    </details>
  );
}
