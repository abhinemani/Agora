"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BriefView } from "@/components/BriefView";
import { BuyerPicker } from "@/components/BuyerPicker";
import { useStore } from "@/components/store";
import { Alert, Button, Card, ErrorNote, Loading, PageTitle } from "@/components/ui";
import type { Audience, Brief, BriefStart } from "@/lib/brief";

const ACCEPT = ".pdf,.docx,.doc,.pptx,.xlsx,.xls,.csv,.rtf,.txt,.md,.eml,.msg,.jpg,.jpeg,.png";
/** Files whose pages may have to be transcribed, which takes longer. */
const SLOW = /\.(pdf|jpe?g|png|eml|msg)$/i;
const MAX_FILES = 6;
/** This tab's brief, so a reload doesn't lose it. The pasted text isn't part of it. */
const KEPT = "agora-brief";
const field = "block text-ui-2xs font-bold text-ink";
const link = "min-h-[44px] text-ui-2xs font-bold text-primary hover:underline disabled:opacity-60";

export default function BriefPage() {
  const { db, act } = useStore();
  const [text, setText] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [start, setStart] = useState<BriefStart | null>(null);
  const [brief, setBrief] = useState<Brief | null>(null);
  const [asking, setAsking] = useState(false);
  const [howMany, setHowMany] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const top = useRef<HTMLDivElement>(null);
  const agency = db?.session.buyer?.name ?? null;

  useEffect(() => {
    try {
      const was = JSON.parse(sessionStorage.getItem(KEPT) ?? "null") as { start: BriefStart; brief: Brief } | null;
      if (was?.start && was.brief) {
        setStart(was.start);
        setBrief(was.brief);
      }
    } catch {
      sessionStorage.removeItem(KEPT);
    }
  }, []);
  useEffect(() => {
    if (start && brief) sessionStorage.setItem(KEPT, JSON.stringify({ start, brief }));
  }, [start, brief]);

  if (!db) return <Loading />;

  const run = async (label: string, fn: () => Promise<void>) => {
    setBusy(label);
    setError(null);
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  };
  const write = async (s: BriefStart, audience: Audience, answer: { quantity?: number; funding?: "yes" | "no" } = {}) => {
    const b = await act<Brief>("writeUp", { requestId: s.request_id, audience, said: s.said, also: s.also, notes: s.notes, ...answer });
    // Once a quantity is given, the note that one was assumed no longer holds for later rewrites.
    setStart({ ...s, audience, question: null, ...(answer.quantity ? { quantity: answer.quantity, notes: s.notes.filter((n) => [...b.gaps, ...b.unread].includes(n)) } : {}) });
    setAsking(false);
    setBrief(b);
    top.current?.scrollIntoView({ block: "start" });
  };
  const read = () =>
    run(files.some((f) => SLOW.test(f.name)) ? "Reading the files. Scans and photos can take a minute" : "Reading the notes", async () => {
      const form = new FormData();
      form.append("text", text);
      for (const f of files) form.append("file", f);
      const res = await fetch("/api/brief", { method: "POST", body: form });
      const json = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(json.error ?? "Something went wrong. Try again.");
      const s = json.result as BriefStart;
      setStart(s);
      if (s.question) return setAsking(true);
      setBusy("Writing the email and the document");
      await write(s, s.audience);
    });
  const add = (list: FileList | null) => {
    if (!list) return;
    const next = [...files, ...list].filter((f, i, all) => all.findIndex((x) => x.name === f.name && x.size === f.size) === i);
    setError(next.length > MAX_FILES ? `Attach up to ${MAX_FILES} files.` : null);
    setFiles(next.slice(0, MAX_FILES));
  };
  const again = () => {
    sessionStorage.removeItem(KEPT);
    setStart(null);
    setBrief(null);
    setAsking(false);
    setText("");
    setFiles([]);
    setHowMany("");
    setError(null);
  };
  const count = Number(howMany.replace(/,/g, ""));

  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      <div ref={top} className="scroll-mt-24" />
      {!brief && (
        <PageTitle title="Notes in, an email and a document out">Paste an email thread, type what is known, or attach files. Agora finds the route, the cost and the rule, then writes an email and a short document to send.</PageTitle>
      )}

      {!start && (
        <Card className="p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-x-2 text-ui-2xs text-base-darker">
            <span>
              Buying for <strong className="text-ink">{agency ?? "no agency yet"}</strong>
            </span>
            <button type="button" className={link} aria-expanded={picking} onClick={() => setPicking(!picking)}>
              {picking ? "Close" : agency ? "Change" : "Select your agency"}
            </button>
          </div>
          {picking && <BuyerPicker compact onDone={() => setPicking(false)} onClose={() => setPicking(false)} />}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void read();
            }}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              if (!busy) add(e.dataTransfer.files);
            }}
          >
            <label htmlFor="brief-notes" className={`${field} mt-2`}>
              What is needed, and anything that bears on it
            </label>
            <textarea
              id="brief-notes"
              rows={12}
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="The rec center needs 40 folding tables before the June camps. The old ones are cracked and two residents complained…"
              className="mt-2 w-full text-body-sm leading-relaxed"
            />
            <input ref={input} type="file" multiple accept={ACCEPT} aria-label="Attach files" className="sr-only" tabIndex={-1} onChange={(e) => (add(e.target.files), (e.target.value = ""))} />
            {files.length > 0 && (
              <ul className="mt-3 divide-y divide-base-lighter border-y border-base-lighter text-sm text-ink">
                {files.map((f) => (
                  <li key={`${f.name}${f.size}`} className="flex items-center justify-between gap-3">
                    <span className="min-w-0 truncate">{f.name}</span>
                    <button type="button" className={link} disabled={busy !== null} onClick={() => setFiles(files.filter((x) => x !== f))} aria-label={`Remove ${f.name}`}>
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <div className="mt-4 flex flex-wrap items-center gap-3">
              <Button type="submit" disabled={busy !== null || !agency || (!text.trim() && !files.length)}>
                {busy ?? "Write the email and document"}
              </Button>
              <Button type="button" variant="secondary" disabled={busy !== null} onClick={() => input.current?.click()}>
                Attach files
              </Button>
              <span className="text-ui-2xs text-base-darker">Saved emails, PDFs, scans, photos, and Word, Excel or PowerPoint files. Agora reads them and doesn&apos;t keep them.</span>
            </div>
          </form>
        </Card>
      )}

      {start && !brief && (
        <Card className="space-y-4 p-5 sm:p-6">
          <p className="text-body-sm text-ink">
            <span className="eyebrow block text-base-darker">Agora read this as</span>
            {start.need}
          </p>
          {asking && start.question ? (
            <form
              data-question={start.question.about}
              className="border-t border-base-lighter pt-4"
              onSubmit={(e) => {
                e.preventDefault();
                if (count >= 1) void run("Writing", () => write(start, start.audience, { quantity: count }));
              }}
            >
              <h2 className="text-heading-md font-bold text-ink">{start.question.text}</h2>
              <p className="mt-1 text-sm text-base-darker">{start.question.about === "quantity" ? "The notes don't say, and the cost depends on it." : "The notes don't say, and the answer changes who has to approve this."}</p>
              <div className="mt-3 flex flex-wrap items-center gap-3">
                {start.question.about === "quantity" ? (
                  <>
                    <input aria-label="How many are needed" inputMode="numeric" value={howMany} onChange={(e) => setHowMany(e.target.value)} className="w-28" />
                    <Button type="submit" disabled={busy !== null || !Number.isInteger(count) || count < 1}>
                      Continue
                    </Button>
                  </>
                ) : (
                  (["yes", "no"] as const).map((a) => (
                    <Button key={a} type="button" variant={a === "yes" ? "primary" : "secondary"} disabled={busy !== null} onClick={() => run("Writing", () => write(start, start.audience, { funding: a }))}>
                      {a === "yes" ? "Yes" : "No"}
                    </Button>
                  ))
                )}
                <button type="button" className={link} disabled={busy !== null} onClick={() => run("Writing", () => write(start, start.audience))}>
                  Skip, and list it as an open point
                </button>
              </div>
              {busy && <Loading label="Writing the email and the document" />}
            </form>
          ) : busy ? (
            <Loading label={busy} />
          ) : (
            <Button onClick={() => run("Writing", () => write(start, start.audience))}>Try again</Button>
          )}
          {!busy && (
            <button type="button" className={link} onClick={again}>
              Start over
            </button>
          )}
        </Card>
      )}

      <ErrorNote message={error} />
      {start && brief && <BriefView brief={brief} busy={busy} setBrief={setBrief} onAudience={(a) => run("Rewriting", () => write(start, a))} onAgain={again} intro={`Agora read the notes as: ${start.need}`} />}
      {start && brief && brief.agency !== agency && <Alert type="warning" heading={`This brief was written for ${brief.agency}.`}>Start over to write one for {agency ?? "another agency"}.</Alert>}
    </div>
  );
}
