"use client";

// "What do you need?": one box for a request in the person's own words. The server reads it first (app/api/ask), then the
// page is drawn from that reading. If the reading fails, the page uses the words as typed, so the person always gets an answer.

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { post } from "./store";

const TRY = ["Our AC died at the rec center", "Something to track our trucks", "Someone to help with the budget"];

/** `keep` holds the agency being looked at, when it isn't the person's own. */
export function AskBox({ text, keep, examples }: { text: string; keep: Record<string, string>; examples: boolean }) {
  const router = useRouter();
  const [value, setValue] = useState(text);
  const [reading, setReading] = useState(false);
  const [drawing, start] = useTransition();
  const busy = reading || drawing;
  useEffect(() => setValue(text), [text]);
  const go = async (said: string) => {
    const ask = said.trim().slice(0, 300);
    if (!ask || busy) return;
    setValue(ask);
    setReading(true);
    await post("/api/ask", { text: ask }).catch(() => undefined);
    setReading(false);
    start(() => router.push(`/what-can-i-buy?${new URLSearchParams({ ...keep, ask })}`, { scroll: false }));
  };
  return (
    <form
      data-ask-box
      action="/what-can-i-buy"
      onSubmit={(e) => {
        e.preventDefault();
        void go(value);
      }}
    >
      {Object.entries(keep).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <label htmlFor="ask-text" className="block font-heading text-heading-lg font-bold text-ink">
        What do you need?
      </label>
      <p className="mt-1 text-body-sm text-base-darker">Say it the way you&apos;d say it to a colleague. Add the amount if you know it.</p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input id="ask-text" name="ask" required value={value} onChange={(e) => setValue(e.target.value)} maxLength={300} placeholder="Our AC died at the rec center" className="h-12 w-full min-w-0 bg-white text-body-md text-ink sm:flex-1" />
        <button type="submit" disabled={busy} className="min-h-[48px] bg-primary px-6 text-ui-xs font-bold text-white hover:bg-primary-dark disabled:opacity-70">
          {busy ? "Working it out…" : "Can I get it?"}
        </button>
      </div>
      <p role="status" className="sr-only">
        {busy ? "Working it out" : ""}
      </p>
      {examples && (
        <ul className="mt-3 flex flex-wrap gap-2" aria-label="Examples">
          {TRY.map((t) => (
            <li key={t}>
              <button type="button" disabled={busy} onClick={() => void go(t)} className="min-h-[44px] border border-base-light bg-white px-3 text-left text-ui-2xs font-bold text-ink hover:border-primary">
                {t}
              </button>
            </li>
          ))}
        </ul>
      )}
    </form>
  );
}

/** On a link somebody shared, whose reading isn't on file here: reads it once, then redraws the page. */
export function ReadOnce({ text }: { text: string }) {
  const router = useRouter();
  const done = useRef("");
  useEffect(() => {
    if (done.current === text) return;
    done.current = text;
    void post<{ read: boolean }>("/api/ask", { text })
      .then((r) => r.read && router.refresh())
      .catch(() => undefined);
  }, [text, router]);
  return null;
}
