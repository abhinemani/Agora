"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { BuyerPicker } from "@/components/BuyerPicker";
import { Feedback } from "@/components/Feedback";
import { useStore } from "@/components/store";
import { Alert, Button, Card, ErrorNote, LinkButton, Loading, money, PageTitle } from "@/components/ui";
import { AUDIENCE_LABEL, AUDIENCES, EMAIL_WORDS, longDay, mailto, words, type Audience, type Brief, type BriefStart } from "@/lib/brief";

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
      {start && brief && <Result start={start} brief={brief} busy={busy} setBrief={setBrief} onAudience={(a) => run("Rewriting", () => write(start, a))} onAgain={again} />}
      {start && brief && brief.agency !== agency && <Alert type="warning" heading={`This brief was written for ${brief.agency}.`}>Start over to write one for {agency ?? "another agency"}.</Alert>}
    </div>
  );
}

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
function save(data: Blob, name: string) {
  const url = URL.createObjectURL(data);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function Result({ start, brief: b, busy, setBrief, onAudience, onAgain }: { start: BriefStart; brief: Brief; busy: string | null; setBrief: (b: Brief) => void; onAudience: (a: Audience) => void; onAgain: () => void }) {
  const { act } = useStore();
  const [copied, setCopied] = useState(false);
  const [making, setMaking] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const [linked, setLinked] = useState(false);
  const [shares, setShares] = useState(false);
  useEffect(() => {
    // The share sheet hands the email and the file to a mail app together. On a phone or a Mac it lists one; elsewhere a draft file does the job.
    const probe = new File(["x"], "x.docx", { type: DOCX });
    setShares((window.matchMedia("(pointer: coarse)").matches || /Mac/.test(navigator.platform)) && Boolean(navigator.canShare?.({ files: [probe] })));
    // Loaded ahead, so the share sheet opens while the press still counts as one.
    void import("@/lib/brief-docx");
  }, []);
  const setEmail = (email: Partial<Brief["email"]>) => setBrief({ ...b, email: { ...b.email, ...email } });
  const blanks = [...new Set(`${b.email.subject}\n${b.email.body}`.match(/\[[^\]]+\]/g) ?? [])];
  const length = words(b.email.body);
  const attempt = async (key: string, fn: () => Promise<void>) => {
    setMaking(key);
    setProblem(null);
    try {
      await fn();
    } catch (e) {
      setProblem((e as Error).message);
    } finally {
      setMaking(null);
    }
  };
  const download = () =>
    attempt("docx", async () => {
      const { briefBlob, briefFilename } = await import("@/lib/brief-docx");
      save(await briefBlob(b), briefFilename(b));
    });
  const send = () =>
    attempt("send", async () => {
      const { briefBlob, briefFilename } = await import("@/lib/brief-docx");
      const file = new File([await briefBlob(b)], briefFilename(b), { type: DOCX });
      if (shares) {
        await navigator.share({ files: [file], title: b.email.subject, text: b.email.body }).catch((e: Error) => {
          if (e.name !== "AbortError") throw new Error("The share menu didn't open. Press the button again, or download the document and attach it.");
        });
        return;
      }
      const { draftEml } = await import("@/lib/brief-eml");
      save(new Blob([draftEml(b.email, { name: file.name, data: new Uint8Array(await file.arrayBuffer()) })], { type: "message/rfc822" }), file.name.replace(/docx$/, "eml"));
    });
  const addLink = () =>
    attempt("link", async () => {
      const s = await act<{ token: string }>("sharePacket", { requestId: b.request_id });
      setEmail({ body: `${b.email.body.trimEnd()}\n\nThe full purchase packet: ${window.location.origin}/packet/${s.token}` });
      setLinked(true);
    });

  return (
    <div data-brief className="space-y-6">
      <header>
        <h1 className="font-heading text-heading-xl font-bold leading-tight text-ink">{b.decision}</h1>
        <p className="mt-2 max-w-[75ch] text-sm text-base-darker">
          Agora read the notes as: {start.need} Check both pieces before sending. Nothing leaves Agora until they are sent.
        </p>
      </header>

      {b.unread.length > 0 && <Alert type="warning" heading="Check before sending">{b.unread.join(" ")}</Alert>}

      <fieldset disabled={busy !== null} className="border-y border-base-lighter py-3">
        <legend className="sr-only">Who is it for?</legend>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-ui-2xs font-bold text-ink">Written for</span>
          {AUDIENCES.map((a) => (
            <button
              key={a}
              type="button"
              aria-pressed={a === b.audience}
              onClick={() => a !== b.audience && onAudience(a)}
              className={`min-h-[44px] rounded-full border px-4 text-ui-2xs font-bold disabled:opacity-60 ${a === b.audience ? "border-primary bg-primary text-white" : "border-base-light bg-white text-ink hover:border-primary"}`}
            >
              {AUDIENCE_LABEL[a]}
            </button>
          ))}
          <span role="status" className="text-ui-2xs text-base-darker">
            {busy ? "Rewriting" : "Changing this rewrites both, and replaces any edits."}
          </span>
        </div>
      </fieldset>

      <section aria-label="Email">
        <Card className="space-y-3 p-5">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="text-heading-lg font-bold text-ink">The email</h2>
            <span className={`text-ui-2xs tabular-nums ${length > EMAIL_WORDS + 10 ? "font-bold text-warning-darker" : "text-base-darker"}`}>{length} words</span>
          </div>
          <label className={field}>
            Subject
            <input value={b.email.subject} onChange={(e) => setEmail({ subject: e.target.value })} className="mt-1 w-full font-normal" />
          </label>
          <label className={field}>
            Message
            <GrowingText value={b.email.body} onText={(body) => setEmail({ body })} className="mt-1 text-body-sm font-normal" />
          </label>
          {blanks.length > 0 && <p className="text-ui-2xs text-ink">Fill in before sending: {blanks.join(", ")}</p>}
          <div className="flex flex-wrap items-center gap-3">
            <Button disabled={making !== null} onClick={send}>
              {making === "send" ? "Attaching the document" : shares ? "Send with the document" : "Get a draft with the document attached"}
            </Button>
            <LinkButton variant="secondary" href={mailto(b.email)}>
              Open in an email app
            </LinkButton>
            <Button
              variant="secondary"
              onClick={() =>
                attempt("copy", async () => {
                  await navigator.clipboard.writeText(`Subject: ${b.email.subject}\n\n${b.email.body}`);
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1800);
                })
              }
            >
              {copied ? "Copied" : "Copy the email"}
            </Button>
            {!linked && (
              <button type="button" className={link} disabled={making !== null} onClick={addLink}>
                {making === "link" ? "Making the link" : "Add a link to the full packet"}
              </button>
            )}
          </div>
          <p className="text-ui-2xs text-base-darker">{shares ? "Send with the document opens the share menu: pick a mail app there." : "The draft is a file that opens in Outlook for Windows, ready to address and send."} The other two carry the words only, so download the document below and attach it.</p>
        </Card>
      </section>

      <section aria-label="Document">
        <Card className="p-5 sm:p-8">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 border-b border-base-lighter pb-4">
            <h2 className="text-heading-lg font-bold text-ink">The document</h2>
            <Button disabled={making !== null} onClick={download}>
              {making === "docx" ? "Making the document" : "Download for Word"}
            </Button>
          </div>
          <h3 className="font-heading text-heading-lg font-bold text-ink">{b.title}</h3>
          <p className="mt-1 text-ui-2xs text-base-darker">{[b.agency, b.from && `Prepared by ${b.from}`, `For ${AUDIENCE_LABEL[b.audience].toLowerCase()}`, longDay(b.built_at)].filter(Boolean).join(" · ")}</p>
          <dl className="mt-4 text-sm">
            {b.facts.map((f) => (
              <div key={f.label} className="grid gap-x-4 border-t border-base-lighter py-2 sm:grid-cols-[8rem_1fr]">
                <dt className="font-bold text-ink">{f.label}</dt>
                <dd className="text-ink">{f.value}</dd>
              </div>
            ))}
          </dl>
          {(["situation", "recommendation"] as const).map((k) => (
            <Part key={k} title={k === "situation" ? "Situation" : "Recommendation"}>
              <GrowingText label={k === "situation" ? "Situation" : "Recommendation"} value={b.prose[k]} onText={(t) => setBrief({ ...b, prose: { ...b.prose, [k]: t } })} className="text-sm" />
            </Part>
          ))}
          {b.next.length > 0 && <List title="What happens next" items={b.next} />}
          <Part title="Cost">
            {b.lines.length ? (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm tabular-nums">
                    <thead>
                      <tr className="border-b border-base-light">
                        <th className="py-2 pr-3">Item</th>
                        <th className="hidden py-2 pr-3 text-right sm:table-cell">Quantity</th>
                        <th className="hidden py-2 pr-3 text-right sm:table-cell">Unit price</th>
                        <th className="py-2 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody>
                      {b.lines.map((l, i) => (
                        <tr key={i} className="border-b border-base-lighter">
                          <td className="py-2 pr-3">
                            {l.title}
                            <span className="block text-base-darker sm:hidden">
                              {l.quantity.toLocaleString("en-US")} at {money(l.unit_price)} / {l.unit}
                            </span>
                          </td>
                          <td className="hidden py-2 pr-3 text-right sm:table-cell">{l.quantity.toLocaleString("en-US")}</td>
                          <td className="hidden whitespace-nowrap py-2 pr-3 text-right sm:table-cell">
                            {money(l.unit_price)} / {l.unit}
                          </td>
                          <td className="py-2 text-right">{money(l.amount)}</td>
                        </tr>
                      ))}
                      {b.total !== null && (
                        <tr className="font-bold">
                          <td className="py-2 pr-3">Total</td>
                          <td className="hidden sm:table-cell" colSpan={2} />
                          <td className="py-2 text-right">{money(b.total)}</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
                <p className="mt-1 text-ui-2xs text-base-darker">Price basis: {b.price_basis}</p>
              </>
            ) : (
              <p className="text-sm text-ink">No price is on file. The cost will come from a quote.</p>
            )}
          </Part>
          {b.options.length > 0 && <List title="Other options considered" items={b.options.map((o) => `${o.label}. ${o.why}`)} />}
          {b.gaps.length > 0 && <List title="What is not known" items={b.gaps} />}
          {b.said.length > 0 && <List title="What the requester provided" note="Taken from the notes word for word. Agora has not checked these." items={b.said.map((s) => `“${s.quote}”`)} />}
          <List title="Sources" items={b.sources} />
        </Card>
      </section>

      <ErrorNote message={problem} />
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-ui-2xs text-base-darker">
        <span>{b.written_by === "llm" ? "The email, the situation and the recommendation were written by AI and checked against Agora's records." : "Filled in from Agora's records by rules."}</span>
        <Feedback key={b.log_id} id={b.log_id} />
        <Link href={`/request/${b.request_id}/packet`} className={`${link} inline-flex items-center`}>
          Open the full purchase packet
        </Link>
        <button type="button" className={link} onClick={onAgain}>
          Start another
        </button>
      </div>
    </div>
  );
}

/** A text box as tall as what is in it, so nothing is hidden on a phone. */
function GrowingText({ value, onText, label, className }: { value: string; onText: (t: string) => void; label?: string; className: string }) {
  const box = useRef<HTMLTextAreaElement>(null);
  useEffect(() => {
    const fit = () => {
      const el = box.current;
      if (!el) return;
      el.style.height = "auto";
      el.style.height = `${el.scrollHeight + 4}px`;
    };
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [value]);
  return <textarea ref={box} rows={2} aria-label={label} value={value} onChange={(e) => onText(e.target.value)} className={`w-full resize-none overflow-hidden leading-relaxed ${className}`} />;
}

function Part({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="mt-6">
      <h4 className="mb-2 text-heading-md font-bold text-ink">{title}</h4>
      {children}
    </section>
  );
}

function List({ title, items, note }: { title: string; items: string[]; note?: string }) {
  return (
    <Part title={title}>
      {note && <p className="mb-2 text-ui-2xs text-base-darker">{note}</p>}
      <ul className="list-disc space-y-1 pl-5 text-sm text-ink">
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </Part>
  );
}
