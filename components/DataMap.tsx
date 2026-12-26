"use client";

// The parts of /data that answer a tap: the state map, the squares (one for each agency) and how the layers stack. Every
// number arrives worked out (lib/compiled.ts).

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import type { AgencyMark, MetroMark, Stage, StateMark } from "@/lib/compiled";

const n = (x: number) => x.toLocaleString("en-US");
const some = (x: number, one: string, many = `${one}s`) => `${n(x)} ${x === 1 ? one : many}`;
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
const pick = (on: boolean) => `min-h-[44px] border px-3 py-1 text-ui-2xs font-bold ${on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`;

/** Old links to a part of the co-op page (/data#catalog) still land on it. The server never sees what follows the #. */
export function OldAnchors() {
  useEffect(() => {
    const at = window.location.hash;
    if (at.length > 1 && !document.getElementById(at.slice(1))) window.location.replace(`/data/coops${at}`);
  }, []);
  return null;
}

// ------------------------------------------------------------------ the states

/** Each state's place on the grid: column, then row. */
const AT: Record<string, [number, number]> = {
  AK: [1, 1], ME: [11, 1], VT: [10, 2], NH: [11, 2],
  WA: [1, 3], ID: [2, 3], MT: [3, 3], ND: [4, 3], MN: [5, 3], IL: [6, 3], WI: [7, 3], MI: [8, 3], NY: [9, 3], RI: [10, 3], MA: [11, 3],
  OR: [1, 4], NV: [2, 4], WY: [3, 4], SD: [4, 4], IA: [5, 4], IN: [6, 4], OH: [7, 4], PA: [8, 4], NJ: [9, 4], CT: [10, 4],
  CA: [1, 5], UT: [2, 5], CO: [3, 5], NE: [4, 5], MO: [5, 5], KY: [6, 5], WV: [7, 5], VA: [8, 5], MD: [9, 5], DE: [10, 5],
  AZ: [2, 6], NM: [3, 6], KS: [4, 6], AR: [5, 6], TN: [6, 6], NC: [7, 6], SC: [8, 6], DC: [9, 6],
  OK: [4, 7], LA: [5, 7], MS: [6, 7], AL: [7, 7], GA: [8, 7],
  HI: [1, 8], TX: [4, 8], FL: [9, 8], PR: [11, 8],
};
type Measure = "rules" | "agencies" | "documents" | "listed";
const MEASURES: { id: Measure; label: string; unit: string }[] = [
  { id: "rules", label: "Rules", unit: "state and local rules on file" },
  { id: "agencies", label: "Agencies read", unit: "agencies with their own rules on file" },
  { id: "documents", label: "Documents", unit: "laws, codes and policies kept" },
  { id: "listed", label: "On a co-op list", unit: "governments named on a co-op's member list" },
];
const SHADE = ["bg-base-lightest text-ink", "bg-primary-lighter text-ink", "bg-primary-light text-ink", "bg-primary text-white", "bg-primary-darker text-white"];

export function StateGrid({ states }: { states: StateMark[] }) {
  const [measure, setMeasure] = useState<Measure>("rules");
  const [code, setCode] = useState("TX");
  const m = MEASURES.find((x) => x.id === measure)!;
  // Four shades with about as many states in each, so one big state doesn't wash out the rest.
  const cuts = useMemo(() => {
    const xs = states.map((s) => s[measure]).filter(Boolean).sort((a, b) => a - b);
    return [...new Set([0.25, 0.5, 0.75].map((q) => xs[Math.floor(q * xs.length)]))].filter((x) => x > xs[0]);
  }, [states, measure]);
  const top = Math.max(...states.map((s) => s[measure]));
  const least = Math.min(...states.map((s) => s[measure]).filter(Boolean));
  const shadeOf = (x: number) => (x === 0 ? 0 : 1 + cuts.filter((c) => x >= c).length + (3 - cuts.length));
  const starts = [least, ...cuts];
  const at = states.find((s) => s.code === code)!;
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="What the map shows">
        {MEASURES.map((x) => (
          <button key={x.id} type="button" aria-pressed={x.id === measure} onClick={() => setMeasure(x.id)} className={pick(x.id === measure)}>
            {x.label}
          </button>
        ))}
      </div>
      <div className="mt-5 grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <div>
          <div className="grid grid-cols-11 gap-0.5 sm:gap-1">
            {states.filter((s) => AT[s.code]).map((s) => (
              <button
                key={s.code} type="button" aria-pressed={s.code === code} onClick={() => setCode(s.code)} title={`${s.name}: ${n(s[measure])}`} aria-label={`${s.name}: ${n(s[measure])} ${m.unit}`}
                style={{ gridColumn: AT[s.code][0], gridRow: AT[s.code][1] }}
                className={`flex aspect-square flex-col items-center justify-center text-ui-4xs font-bold leading-none ${SHADE[shadeOf(s[measure])]} ${s.code === code ? "relative z-10 outline outline-[3px] outline-offset-1 outline-accent-warm-dark" : "hover:outline hover:outline-2 hover:outline-base-dark"}`}
              >
                {s.code}
                <span className="mt-1 hidden font-normal tabular-nums md:block">{n(s[measure])}</span>
              </button>
            ))}
          </div>
          <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-ui-4xs text-base-darker" aria-label={`Shades: ${m.unit}`}>
            {states.some((s) => s[measure] === 0) && <li className="flex items-center gap-1.5"><span aria-hidden className={`h-3.5 w-3.5 border border-base-light ${SHADE[0]}`} />None</li>}
            {starts.map((from, i) => {
              const to = i + 1 < starts.length ? starts[i + 1] - 1 : top;
              return (
                <li key={from} className="flex items-center gap-1.5 tabular-nums">
                  <span aria-hidden className={`h-3.5 w-3.5 ${SHADE[shadeOf(from)]}`} />
                  {from >= to ? n(from) : `${n(from)} to ${n(to)}`}
                </li>
              );
            })}
          </ul>
        </div>
        <div aria-live="polite" data-state-detail className="self-start border-t-4 border-primary bg-base-lightest p-4">
          <h3 className="font-heading text-heading-sm font-bold text-ink">{at.name}</h3>
          <dl className="mt-3 space-y-2 text-ui-xs text-ink">
            {([["State and local rules", at.rules], ["Agencies with their own rules", at.agencies], ["Laws and policies kept", at.documents], ["Governments on file", at.governments], ["Named on a co-op list", at.listed]] as const).map(([k, v]) => (
              <div key={k} className="flex items-baseline justify-between gap-3">
                <dt>{k}</dt>
                <dd className="font-bold tabular-nums">{n(v)}</dd>
              </div>
            ))}
          </dl>
          {at.metros.length > 0 && <p className="mt-3 text-ui-2xs text-base-darker">Metro areas: {at.metros.join(", ")}</p>}
          <Link href={`/rules/${at.code.toLowerCase()}`} className={`${link} mt-2 inline-flex min-h-[44px] items-center text-ui-xs`}>
            See {at.name}&apos;s rules
          </Link>
        </div>
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ one square for each agency

const STAGES: { id: Stage; label: string; cls: string }[] = [
  { id: "checked", label: "Its own rules in use, each checked in the document", cls: "bg-primary-darker" },
  { id: "once", label: "Its own rules in use, some read only once", cls: "bg-primary-light" },
  { id: "waiting", label: "Its rules quoted, waiting for a person to check", cls: "border-2 border-primary bg-white" },
  { id: "nothing", label: "Looked for, and no rule could be read yet", cls: "bg-base-lighter" },
  { id: "received", label: "Research received, not loaded yet", cls: "border-2 border-dashed border-base-dark bg-white" },
];
const stageOf = (s: Stage) => STAGES.find((x) => x.id === s)!;

export function AgencySquares({ metros }: { metros: MetroMark[] }) {
  const [open, setOpen] = useState<string | null>(null);
  const used = STAGES.map((s) => ({ ...s, count: metros.reduce((t, m) => t + m.agencies.filter((a) => a.stage === s.id).length, 0) })).filter((s) => s.count);
  const loaded = metros.filter((m) => m.loaded), waiting = metros.filter((m) => !m.loaded);
  return (
    <div>
      <ul className="space-y-1.5 text-ui-2xs text-ink">
        {used.map((s) => (
          <li key={s.id} className="flex items-start gap-2">
            <span aria-hidden className={`mt-0.5 h-4 w-4 shrink-0 ${s.cls}`} />
            <span><b className="tabular-nums">{n(s.count)}</b> {s.label}</span>
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-x-8 gap-y-7 md:grid-cols-2">
        {loaded.filter(wide).map((m) => <Metro key={m.id} m={m} open={open} setOpen={setOpen} />)}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
        {loaded.filter((m) => !wide(m)).map((m) => <Metro key={m.id} m={m} open={open} setOpen={setOpen} />)}
      </div>
      {waiting.length > 0 && (
        <>
          <h3 className="mt-9 font-heading text-heading-sm font-bold text-ink">Next to load</h3>
          <p className="mt-1 max-w-[68ex] text-body-sm text-base-darker">
            Research on {some(waiting.reduce((t, m) => t + m.agencies.length, 0), "agency", "agencies")} in {waiting.length === 1 ? "one more metro area" : `${n(waiting.length)} more metro areas`} has arrived and is stored. No answer rests on it yet.
          </p>
          <div className="mt-5 grid grid-cols-2 gap-x-5 gap-y-6 sm:grid-cols-3 lg:grid-cols-4">
            {waiting.map((m) => <Metro key={m.id} m={m} open={open} setOpen={setOpen} />)}
          </div>
        </>
      )}
    </div>
  );
}

/** An area with this many agencies or fewer shares its row with others. */
const SMALL = 10;
const wide = (m: MetroMark) => m.agencies.length > SMALL && m.total !== null;

function Metro({ m, open, setOpen }: { m: MetroMark; open: string | null; setOpen: (k: string | null) => void }) {
  const keyOf = (i: number) => `${m.id}:${i}`;
  const at = m.agencies.findIndex((_, i) => keyOf(i) === open);
  const a = at < 0 ? null : m.agencies[at];
  return (
    <section data-metro={m.id} className={a && !wide(m) ? "col-span-2" : ""}>
      <h3 className="text-ui-sm font-bold text-ink">{m.name}{m.states.length ? <span className="font-normal text-base-dark">, {m.states.join(", ")}</span> : null}</h3>
      <p className="mt-0.5 text-ui-3xs text-base-dark">
        {some(m.agencies.length, "agency", "agencies")}{m.total && m.agencies.length > SMALL ? ` read or looked for. The area has ${n(m.total)} cities, counties and school districts.` : ""}
      </p>
      <div className="mt-2 flex flex-wrap gap-1">
        {m.agencies.map((x, i) => (
          <button
            key={keyOf(i)} type="button" aria-expanded={i === at} title={x.name} aria-label={`${x.name}: ${stageOf(x.stage).label}`} onClick={() => setOpen(i === at ? null : keyOf(i))}
            className={`h-6 w-6 ${stageOf(x.stage).cls} ${i === at ? "outline outline-[3px] outline-offset-1 outline-accent-warm-dark" : "hover:outline hover:outline-2 hover:outline-base-dark"}`}
          />
        ))}
      </div>
      {a && <Agency a={a} />}
    </section>
  );
}

function Agency({ a }: { a: AgencyMark }) {
  return (
    <div data-agency-detail aria-live="polite" className="mt-3 border-l-4 border-accent-warm-dark bg-base-lightest p-3 text-ui-2xs text-ink">
      <p className="text-ui-xs font-bold">{a.name}</p>
      <p className="text-base-dark">{a.kind}. {stageOf(a.stage).label}.</p>
      {a.stage === "received" ? (
        <p className="mt-2">{a.waiting || a.documents ? `${some(a.waiting, "passage")} quoted, ${some(a.documents, "document link")}.` : "The research found no document it could open."}</p>
      ) : (
        <>
          <Layers a={a} most={a.federal + a.state + a.local} />
          <p className="mt-2">
            {[`${n(a.local)} of its own rules`, `${n(a.state)} from the state`, `${n(a.federal)} federal`].join(", ")}.
            {a.waiting > 0 && ` ${some(a.waiting, "quoted passage")} still to check.`} {some(a.documents, "document")}. {a.coops ? `On ${some(a.coops, "co-op")}.` : "No co-op list names it."}
          </p>
          {a.key && <Link href={`/what-can-i-buy/rules?who=${a.key}`} className={`${link} inline-flex min-h-[44px] items-center`}>Read its rules</Link>}
        </>
      )}
    </div>
  );
}

// ------------------------------------------------------------------ how the layers stack

const LAYERS = [
  { id: "federal", label: "Federal, when grant money pays", cls: "bg-layer-federal" },
  { id: "state", label: "State", cls: "bg-layer-state" },
  { id: "local", label: "The agency's own", cls: "bg-layer-local" },
] as const;

function Layers({ a, most }: { a: AgencyMark; most: number }) {
  return (
    <div aria-hidden className="mt-1.5 flex h-4 gap-0.5">
      {LAYERS.filter((l) => a[l.id] > 0).map((l) => (
        <span key={l.id} title={`${l.label}: ${n(a[l.id])}`} className={`h-full ${l.cls}`} style={{ width: `${(100 * a[l.id]) / most}%` }} />
      ))}
    </div>
  );
}

const FIRST = 8;
export function LayerStacks({ metros }: { metros: MetroMark[] }) {
  const read = useMemo(() => metros.map((m) => ({ ...m, agencies: m.agencies.filter((a) => a.local).sort((a, b) => b.local + b.state + b.federal - (a.local + a.state + a.federal)) })).filter((m) => m.agencies.length), [metros]);
  const [id, setId] = useState(() => read.find((m) => m.id === "dallas-fort-worth")?.id ?? read[0]?.id);
  const [all, setAll] = useState(false);
  const m = read.find((x) => x.id === id);
  if (!m) return null;
  // One scale for every area, so two of them can be compared.
  const most = Math.max(...read.flatMap((x) => x.agencies.map((a) => a.federal + a.state + a.local)));
  const shown = all ? m.agencies : m.agencies.slice(0, FIRST);
  return (
    <div>
      <label className="block text-ui-2xs font-bold text-ink">
        Metro area
        <select value={id} onChange={(e) => { setId(e.target.value); setAll(false); }} className="mt-1 block h-12 w-full max-w-sm bg-white text-body-md text-ink">
          {read.map((x) => <option key={x.id} value={x.id}>{x.name} ({x.agencies.length})</option>)}
        </select>
      </label>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-ui-3xs text-ink">
        {LAYERS.map((l) => <li key={l.id} className="flex items-center gap-1.5"><span aria-hidden className={`h-3 w-3 ${l.cls}`} />{l.label}</li>)}
      </ul>
      <ol className="mt-4 grid gap-x-8 gap-y-3 md:grid-cols-2">
        {shown.map((a) => (
          <li key={a.name}>
            <div className="flex items-baseline justify-between gap-3 text-ui-2xs">
              {a.key ? <Link href={`/what-can-i-buy/rules?who=${a.key}`} className="font-bold text-ink underline decoration-base-light underline-offset-2 hover:text-primary">{a.name}</Link> : <span className="font-bold text-ink">{a.name}</span>}
              <span className="shrink-0 tabular-nums text-base-darker" aria-label={`${a.federal} federal, ${a.state} state, ${a.local} its own`}>{n(a.federal + a.state + a.local)}</span>
            </div>
            <Layers a={a} most={most} />
          </li>
        ))}
      </ol>
      {m.agencies.length > FIRST && (
        <button type="button" onClick={() => setAll(!all)} className={`${link} mt-3 min-h-[44px] text-ui-xs`}>
          {all ? "Show fewer" : `Show all ${m.agencies.length} agencies in ${m.name}`}
        </button>
      )}
    </div>
  );
}
