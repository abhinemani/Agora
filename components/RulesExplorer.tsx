"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { DirectorySearch } from "./DirectorySearch";
import { Feedback } from "./Feedback";
import { useStore } from "./store";
import { Alert, Button, Card, Checkbox, ErrorNote, Loading } from "./ui";
import { fromPhrase, reaches, ruleSetOf, rulesFor, rulesOwner, type ItemLimits } from "@/lib/buying-rules";
import { LOCAL_POLICIES, METRO_NAMES } from "@/lib/local-rules";
import { LAYER_LABEL, ruleMap, ruleSteps, type LayerId, type LineStatus, type RuleLine, type RuleMap, type StateRow, type Step } from "@/lib/rule-map";
import type { Buyer, Policy } from "@/lib/types";
import { stateName } from "@/lib/vehicles";

type Who = Pick<Buyer, "name" | "state" | "entity_type"> & Partial<Buyer>;
interface Reading {
  reading: string;
  policy: Policy;
  log_id: string | null;
}

const AMOUNTS = [5_000, 20_000, 75_000, 250_000, 1_000_000];
const ACCEPT = ".pdf,.docx,.doc,.rtf,.txt,.md,.xlsx,.xls,.jpg,.jpeg,.png";
const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const chip = (on: boolean) => `min-h-[44px] border px-3 text-ui-2xs font-bold ${on ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`;
const label = "block text-ui-2xs font-bold text-ink";
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
const START: Who = { name: "Dallas County", state: "TX", entity_type: "county" };

export function RulesExplorer() {
  const { db } = useStore();
  const [picked, setPicked] = useState<Who | null>(null);
  const [amount, setAmount] = useState("75000");
  const [coop, setCoop] = useState(true);
  const [grant, setGrant] = useState(false);
  const [row, setRow] = useState<StateRow | null>(null);
  const [limits, setLimits] = useState<ItemLimits | null>(null);
  const [reading, setReading] = useState<Reading | null>(null);
  const [keep, setKeep] = useState<Set<string>>(new Set());
  const [ready, setReady] = useState(false);
  const [choosing, setChoosing] = useState(false);

  // The address holds the question, so a page can be sent to someone.
  useEffect(() => {
    const q = new URLSearchParams(window.location.search);
    const held = LOCAL_POLICIES.find((p) => p.agency === q.get("for") && p.state === q.get("state"));
    if (held) setPicked({ name: held.agency, state: held.state, entity_type: held.entity });
    if (/^\d{1,9}$/.test(q.get("amount") ?? "")) setAmount(q.get("amount")!);
    if (q.has("coop")) setCoop(q.get("coop") === "1");
    if (q.has("grant")) setGrant(q.get("grant") === "1");
    setReady(true);
  }, []);
  const buyer = db?.session.buyer ?? null;
  const who: Who = picked ?? buyer ?? START;
  const total = amount.trim() ? Number(amount.replace(/[$,\s]/g, "")) : NaN;
  const sum = Number.isFinite(total) && total >= 0 ? total : null;
  useEffect(() => {
    if (!ready) return;
    const q = new URLSearchParams({ for: who.name, state: who.state, amount: String(sum ?? ""), coop: coop ? "1" : "0", grant: grant ? "1" : "0" });
    window.history.replaceState(window.history.state, "", `?${q}`);
  }, [ready, who.name, who.state, sum, coop, grant]);
  useEffect(() => {
    let live = true;
    setRow(null);
    setLimits(null);
    fetch(`/api/rules?${new URLSearchParams({ state: who.state, entity: who.entity_type, name: who.name })}`)
      .then((r) => r.json())
      .then((j) => live && (setRow(j.row ?? null), setLimits(j.limits ?? null)))
      .catch(() => {});
    return () => void (live = false);
  }, [who.state, who.entity_type, who.name]);

  const mine = reading && reading.policy.agency === who.name && reading.policy.state === who.state ? reading : null;
  const rules = useMemo(() => {
    if (mine) return ruleSetOf({ ...mine.policy, rules: mine.policy.rules.filter((r) => keep.has(r.id)) }, "agency");
    return rulesFor(db ?? { agency_settings: [] }, who, limits);
  }, [mine, keep, db, who.name, who.state, limits]); // eslint-disable-line react-hooks/exhaustive-deps
  const map = ruleMap({ rules, state: who.state, entity: who.entity_type, row, total: sum, route: coop ? "coop" : "open_market", funding: grant ? "yes" : "no" });
  const pick = (w: Who) => (setPicked(w), setReading(null), setChoosing(false));
  const typical = rules.basis === "typical";

  return (
    <div className="space-y-8">
      <Card className="p-4 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <p>
            <span className={label}>Who is buying</span>
            <span className="font-heading text-heading-md font-bold text-ink">
              {who.name}, {stateName(who.state)}
            </span>
          </p>
          <button type="button" aria-expanded={choosing} aria-controls="rules-who" className={`min-h-[44px] text-ui-xs ${link}`} onClick={() => setChoosing(!choosing)}>
            {choosing ? "Close" : "Pick another"}
          </button>
        </div>
        <div id="rules-who" hidden={!choosing} className="mt-3 border-t border-base-lighter pt-4">
        <DirectorySearch label="Which government is buying?" placeholder="Type a city, county or school district" onPick={(g) => pick({ name: g.name, state: g.state, entity_type: g.entity_type, population: null, domain: g.domain, directory_id: g.id })} />
        <div className="mt-4 space-y-2">
          <p className={label}>Or one Agora has already read</p>
          {METRO_NAMES.filter((m) => LOCAL_POLICIES.some((p) => p.metro === m)).map((m) => (
            <details key={m}>
              <summary className="flex min-h-[44px] cursor-pointer items-center text-ui-xs font-bold text-ink">{m} area</summary>
              <div className="flex flex-wrap items-center gap-2 pb-2">
              {LOCAL_POLICIES.filter((p) => p.metro === m).map((p) => {
                const on = p.agency === who.name && p.state === who.state;
                return (
                  <button key={p.agency} type="button" aria-pressed={on} className={chip(on)} onClick={() => pick({ name: p.agency, state: p.state, entity_type: p.entity })}>
                    {p.agency.replace(/^(City and County|City) of /, "")}
                  </button>
                );
              })}
              </div>
            </details>
          ))}
        </div>
        </div>
        <div className="mt-4 grid gap-4 border-t border-base-lighter pt-4 md:grid-cols-[minmax(0,1.4fr)_auto_auto] md:gap-8">
          <div>
            <label className={label} htmlFor="rules-amount">
              How much is the purchase?
            </label>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-body-md text-base-dark">$</span>
              <input id="rules-amount" inputMode="numeric" value={amount && sum !== null ? sum.toLocaleString("en-US") : amount} onChange={(e) => setAmount(e.target.value.replace(/[^\d]/g, "").slice(0, 9))} className="h-11 w-full max-w-[220px] text-body-md font-bold tabular-nums" />
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              {AMOUNTS.map((a) => (
                <button key={a} type="button" aria-pressed={sum === a} className={chip(sum === a)} onClick={() => setAmount(String(a))}>
                  {a >= 1_000_000 ? "$1M" : `$${a / 1000}K`}
                </button>
              ))}
            </div>
          </div>
          <YesNo id="coop" title="On a co-op contract?" value={coop} onChange={setCoop} />
          <YesNo id="grant" title="Grant or federal money?" value={grant} onChange={setGrant} />
        </div>
      </Card>

      <Answer who={who} map={map} sum={sum} typical={typical} />
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Ladder rules={rules} sum={sum} coop={coop} grant={grant} />
        {map.overlaps.length > 0 && (
          <section>
            <h2 className="font-heading text-heading-md font-bold text-ink">Where the rules overlap</h2>
            <ul className="mt-3 space-y-3">
              {map.overlaps.map((o) => (
                <li key={o} className="border-l-4 border-warning bg-warning-lighter px-4 py-3 text-ui-xs text-ink">
                  {o}
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
      <Layers lines={map.lines} />
      <Reader who={who} typical={typical} mine={mine} missing={map.missing} keep={keep} setKeep={setKeep} onRead={(r) => (setReading(r), setKeep(new Set(r.policy.rules.map((x) => x.id))))} onSaved={() => setReading(null)} />
      <p className="text-ui-3xs leading-relaxed text-base-dark">Agora&apos;s reading of public documents, to help a person ask the right questions. It isn&apos;t legal advice. The governments named here are examples, not customers.</p>
      <p className="mt-3 text-ui-xs"><Link href="/examples" className="inline-flex min-h-[44px] items-center font-bold text-primary underline underline-offset-2">See six purchases worked through under these rules</Link></p>
    </div>
  );
}

function YesNo({ id, title, value, onChange }: { id: string; title: string; value: boolean; onChange: (on: boolean) => void }) {
  return (
    <div role="group" aria-labelledby={`rules-${id}`}>
      <p id={`rules-${id}`} className={label}>
        {title}
      </p>
      <div className="mt-1 flex">
        {[true, false].map((v) => (
          <button key={String(v)} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`${chip(value === v)} min-w-[72px] ${v ? "" : "border-l-0"}`}>
            {v ? "Yes" : "No"}
          </button>
        ))}
      </div>
    </div>
  );
}

function Answer({ who, map, sum, typical }: { who: Who; map: RuleMap; sum: number | null; typical: boolean }) {
  return (
    <section aria-live="polite" data-rules-answer className="bg-brand px-5 py-6 text-onbrand sm:px-8 sm:py-8">
      <p className="text-ui-2xs text-onbrand-soft">
        {who.name}, {stateName(who.state)}
        {sum !== null && ` · ${usd(sum)}`}
      </p>
      <h2 className="mt-1 font-heading text-heading-xl font-bold leading-tight text-onbrand">{map.method}</h2>
      <p className="mt-2 max-w-[60ch] text-body-sm text-onbrand-soft">{map.why}</p>
      <dl className="mt-5 border-t border-brand-line pt-4">
        <dt className="text-ui-2xs text-onbrand-soft">{map.vote ? "Takes a vote of" : "Who approves"}</dt>
        <dd className="text-body-md font-bold text-onbrand">{map.approver_known ? map.approver : "Not found yet. Ask purchasing."}</dd>
      </dl>
      {typical && <p className="mt-4 text-ui-2xs text-onbrand">{map.lines.some((l) => l.id === "state-limit") ? "State law sets the bid limit here, and typical amounts fill in the rest. " : "These are typical amounts. "}Agora hasn&apos;t read {who.name}&apos;s policy yet.</p>}
    </section>
  );
}

const FILL = { none: "bg-primary-lighter", quotes: "bg-primary-light", formal: "bg-primary" };

/** The agency's amounts as rungs, with the one this purchase lands on marked. */
export function Ladder({ rules, sum, coop, grant }: { rules: Parameters<typeof ruleSteps>[0]; sum: number | null; coop: boolean; grant: boolean }) {
  const { steps, vote } = ruleSteps(rules);
  const at = sum === null ? -1 : steps.reduce((i, s, n) => (reaches(sum, s.from, s.above) ? n : i), 0);
  const range = (s: Step, next?: Step) => (s.from === 0 ? `${next!.above ? "Up to" : "Under"} ${usd(next!.from)}` : fromPhrase(s.from, s.above).replace(/^over/, "Over"));
  return (
    <section>
      <h2 className="font-heading text-heading-md font-bold text-ink">{rulesOwner(rules) === "The agency" ? "Typical" : `${rulesOwner(rules)}'s`} amounts</h2>
      <p className="mt-1 text-ui-2xs text-base-dark">{coop ? "What a purchase needs without a contract." : "What a purchase needs as it grows."}
        {grant && " Grant money can bring these down."}</p>
      <ol className="mt-3 border border-base-light bg-white">
        {steps.map((s, i) => (
          <li key={i} aria-current={i === at || undefined} className={`flex min-h-[60px] items-stretch border-b border-base-lighter last:border-b-0 ${i === at ? "bg-primary-lighter" : ""}`}>
            <span aria-hidden className={`${FILL[s.kind]} shrink-0 ${["w-2", "w-4", "w-6", "w-8", "w-10"][i]}`} />
            <span className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-x-3 px-3 py-2">
              <span>
                <span className="block text-body-sm font-bold text-ink">{s.label}</span>
                <span className="block text-ui-2xs tabular-nums text-base-darker">
                  {range(s, steps[i + 1])}
                  {s.assumed && ", typical"}
                  {s.check && ", to confirm"}
                </span>
              </span>
              {i === at && <span className="text-ui-2xs font-bold tabular-nums text-primary-darker">{usd(sum!)} lands here</span>}
            </span>
          </li>
        ))}
      </ol>
      {vote && (
        <p className="mt-2 text-ui-2xs text-ink">
          <strong>{vote.who}</strong> votes on purchases of {vote.above ? `more than ${usd(vote.from)}` : `${usd(vote.from)} or more`}
          {vote.coop ? " through a co-op" : ""}.
        </p>
      )}
    </section>
  );
}

const STATUS: Record<LineStatus, { mark: string; word: string; tone: string }> = {
  met: { mark: "✓", word: "Met", tone: "bg-success-lighter text-success-darker" },
  needed: { mark: "→", word: "Needed", tone: "bg-primary-lighter text-primary-darker" },
  confirm: { mark: "?", word: "Check", tone: "bg-warning-lighter text-ink" },
  info: { mark: "i", word: "Note", tone: "bg-base-lightest text-base-darker" },
  blocked: { mark: "✕", word: "Not allowed", tone: "bg-error-lighter text-error-darker" },
};
const ORDER: LayerId[] = ["agency", "state", "contract", "money", "approval", "paperwork"];

function Layers({ lines }: { lines: RuleLine[] }) {
  return (
    <section>
      <h2 className="font-heading text-heading-md font-bold text-ink">Every rule on this purchase</h2>
      <div className="mt-3 border border-base-light bg-white">
        {ORDER.filter((l) => lines.some((x) => x.layer === l)).map((layer) => (
          <div key={layer} className="border-b border-base-lighter px-4 py-4 last:border-b-0 sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-6 sm:px-5">
            <h3 className="eyebrow text-base-darker">{LAYER_LABEL[layer]}</h3>
            <ul className="mt-2 space-y-4 sm:mt-0">
              {lines
                .filter((x) => x.layer === layer)
                .map((l) => (
                  <li key={l.id}>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className={`inline-flex items-center gap-1 px-1.5 py-0.5 text-ui-4xs font-bold ${STATUS[l.status].tone}`}>
                        <span aria-hidden>{STATUS[l.status].mark}</span> {STATUS[l.status].word}
                      </span>
                      <span className="text-ui-xs font-bold text-ink">{l.label}</span>
                    </div>
                    <p className="mt-1 max-w-[65ch] text-ui-xs text-base-darker">{l.text}</p>
                    <SourceLine line={l} />
                  </li>
                ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}

function SourceLine({ line }: { line: Pick<RuleLine, "source"> }) {
  const s = line.source;
  if (!s) return null;
  return (
    <details className="text-ui-2xs">
      <summary className="flex min-h-[44px] cursor-pointer items-center font-bold text-primary">{s.quote ? "Read the words" : "Source"}</summary>
      <div className="border-l-4 border-base-lighter pb-1 pl-3">
        {s.quote && <blockquote className="max-w-[65ch] text-base-darker">“{s.quote}”</blockquote>}
        <p className="mt-1 text-base-dark">
          {s.url ? (
            <a href={s.url} target={s.url.startsWith("/") ? undefined : "_blank"} rel="noreferrer" className={link}>
              {s.label}
            </a>
          ) : (
            s.label
          )}
        </p>
      </div>
    </details>
  );
}

/** Finding a policy, reading one handed over, and looking the reading over before it decides anything. */
function Reader({ who, typical, mine, missing, keep, setKeep, onRead, onSaved }: { who: Who; typical: boolean; mine: Reading | null; missing: string[]; keep: Set<string>; setKeep: (k: Set<string>) => void; onRead: (r: Reading) => void; onSaved: () => void }) {
  const { db, user, act, signInFirst, llm } = useStore();
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [handing, setHanding] = useState(false);
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [saved, setSaved] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const turn = useRef(0);
  const box = useRef<HTMLElement>(null);

  // Another government: whatever was being read was for the last one.
  useEffect(() => {
    turn.current++;
    setBusy(null);
    setError(null);
    setSaved(false);
    setText("");
    setFiles([]);
  }, [who.name, who.state]);

  const start = async (what: string, send: () => Promise<Response>) => {
    const n = ++turn.current;
    setBusy(what);
    setError(null);
    setSaved(false);
    try {
      const res = await send();
      const j = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(j.error ?? "Something went wrong. Try again.");
      for (let i = 0; i < 120; i++) {
        await new Promise((r) => setTimeout(r, i < 5 ? 1000 : 2500));
        if (n !== turn.current) return;
        const got = await fetch(`/api/rules?job=${j.job}`);
        const out = await got.json().catch(() => ({}));
        if (!got.ok) throw new Error(out.error ?? "Something went wrong. Try again.");
        if (out.status === "done") {
          onRead(out.result as Reading);
          setHanding(false);
          box.current?.scrollIntoView({ block: "start", behavior: "smooth" });
          return;
        }
      }
      throw new Error("That is taking too long. Try again, or attach the policy.");
    } catch (e) {
      if (n === turn.current) setError((e as Error).message);
    } finally {
      if (n === turn.current) setBusy(null);
    }
  };
  const find = async () => {
    if (!user && !(await signInFirst("have Agora search for the policy"))) return;
    await start(`Searching for ${who.name}'s policy. This can take two minutes`, () => fetch("/api/rules", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ find: true, agency: who.name, state: who.state, domain: who.domain }) }));
  };
  const hand = () =>
    start("Reading the policy. A long one can take two minutes", () => {
      const form = new FormData();
      form.append("agency", who.name);
      form.append("state", who.state);
      form.append("text", text);
      for (const f of files) form.append("file", f);
      return fetch("/api/rules", { method: "POST", body: form });
    });
  const save = async () => {
    if (!mine) return;
    setError(null);
    setBusy("Saving");
    try {
      const b = db?.session.buyer;
      if (b?.name !== who.name || b.state !== who.state) await act("setBuyer", { buyer: { name: who.name, state: who.state, entity_type: who.entity_type, population: who.population ?? null, ...(who.domain ? { domain: who.domain } : {}), ...(who.directory_id ? { directory_id: who.directory_id } : {}) } });
      await act("savePolicy", { reading: mine.reading, keep: [...keep] });
      onSaved();
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <section ref={box} id="read" className="scroll-mt-24">
      <h2 className="font-heading text-heading-md font-bold text-ink">{mine ? `What Agora read for ${who.name}` : typical ? `Agora hasn't read ${who.name}'s policy` : missing.length ? "What Agora hasn't found" : "Is there a newer policy?"}</h2>
      {mine ? (
        <Card className="mt-3 p-4 sm:p-6">
          <p className="text-ui-xs text-base-darker">Untick anything that is wrong. The answer above already uses the ticked lines.</p>
          <ul className="mt-4 space-y-4">
            {mine.policy.rules.map((r) => (
              <li key={r.id} className="border-t border-base-lighter pt-3">
                <Checkbox
                  checked={keep.has(r.id)}
                  onChange={(on) => {
                    const next = new Set(keep);
                    if (on) next.add(r.id);
                    else next.delete(r.id);
                    setKeep(next);
                  }}
                  label={<strong>{r.text}</strong>}
                />
                <blockquote className="ml-8 mt-1 max-w-[65ch] text-ui-2xs text-base-darker">“{r.quote}”</blockquote>
                <p className="ml-8 text-ui-3xs text-base-dark">
                  {r.source.url ? (
                    <a href={r.source.url} target="_blank" rel="noreferrer" className={link}>
                      {r.source.label}
                    </a>
                  ) : (
                    r.source.label
                  )}
                  {r.source.dated ? `, ${r.source.dated}` : ""}
                </p>
              </li>
            ))}
          </ul>
          {mine.policy.notes.length > 0 && (
            <Alert type="warning" className="mt-4">
              {mine.policy.notes.join(" ")}
            </Alert>
          )}
          <Feedback id={mine.log_id} className="mt-3" />
          <div className="mt-5 flex flex-wrap items-center gap-4">
            <Button onClick={() => void save()} disabled={Boolean(busy)}>
              Use these rules
            </Button>
            <button type="button" className={`min-h-[44px] text-ui-xs ${link}`} onClick={onSaved}>
              Discard
            </button>
          </div>
          <ErrorNote message={error} />
        </Card>
      ) : (
        <div className="mt-2">
          {saved && (
            <Alert type="success" className="mb-3">
              Saved. Every request {who.name} makes follows these rules now.
            </Alert>
          )}
          {!typical && missing.length > 0 && (
            <ul className="ml-5 list-disc space-y-1 text-ui-xs text-base-darker">
              {missing.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          )}
          <p className="mt-2 max-w-[62ch] text-ui-xs text-base-darker">{typical ? "Agora can search for the one it publishes, or read one you attach. It quotes every rule it finds, and you confirm them." : "Agora can search again, or read a newer policy. You confirm what it finds."}</p>
          {busy ? (
            <Loading label={busy} />
          ) : llm ? (
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
              <Button onClick={() => void find()}>Find the policy</Button>
              <button type="button" aria-expanded={handing} className={`min-h-[44px] text-ui-xs ${link}`} onClick={() => setHanding(!handing)}>
                Attach or paste one
              </button>
            </div>
          ) : (
            <p className="mt-3 text-ui-xs text-base-darker">Agora can&apos;t read a policy right now. The amounts can be typed in under Setup.</p>
          )}
          {handing && !busy && (
            <Card className="mt-4 p-4 sm:p-6">
              <label className={label} htmlFor="policy-text">
                Paste the part with the dollar amounts
              </label>
              <textarea id="policy-text" rows={6} value={text} onChange={(e) => setText(e.target.value)} className="mt-1 w-full" />
              <input ref={input} type="file" multiple accept={ACCEPT} className="sr-only" aria-label="Policy files" onChange={(e) => (setFiles([...files, ...(e.target.files ?? [])].slice(0, 3)), (e.target.value = ""))} />
              <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                <Button variant="secondary" onClick={() => input.current?.click()}>
                  Attach a file
                </Button>
                <span className="text-ui-2xs text-base-darker">{files.length ? files.map((f) => f.name).join(", ") : "PDF, Word or a photo. Up to three."}</span>
              </div>
              <div className="mt-5">
                <Button disabled={!text.trim() && !files.length} onClick={() => void hand()}>
                  Read it
                </Button>
              </div>
            </Card>
          )}
          <ErrorNote message={error} />
        </div>
      )}
    </section>
  );
}
