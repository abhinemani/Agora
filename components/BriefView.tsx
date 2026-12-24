"use client";

// A finished brief on the page: the email and the document, both editable, and the ways to send them. Used for a purchase
// (/brief) and for a contract that is ending (/procurement/renewals/[id]).

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ANSWER, AUDIENCE_LABEL, AUDIENCES, EMAIL_WORDS, longDay, mailto, words, type Audience, type Brief } from "@/lib/brief";
import { Feedback } from "./Feedback";
import { useStore } from "./store";
import { Alert, Button, Card, ErrorNote, LinkButton, money } from "./ui";

const field = "block text-ui-2xs font-bold text-ink";
const link = "min-h-[44px] text-ui-2xs font-bold text-primary hover:underline disabled:opacity-60";

const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
function save(data: Blob, name: string) {
  const url = URL.createObjectURL(data);
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function BriefView({ brief: b, busy, setBrief, onAudience, onAgain, intro }: { brief: Brief; busy: string | null; setBrief: (b: Brief) => void; onAudience: (a: Audience) => void; onAgain?: () => void; intro?: string }) {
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
          {intro ? `${intro} ` : ""}Check both pieces before sending. Nothing leaves Agora until they are sent.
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
            {!linked && b.request_id && (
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
          {b.checks && b.checks.length > 0 && (
            <Part title="Can the agency use the replacement?">
              <dl className="text-sm text-ink">
                {b.checks.map((c) => (
                  <div key={c.label} className="grid gap-x-4 border-t border-base-lighter py-2 sm:grid-cols-[13rem_7rem_1fr]">
                    <dt className="font-bold">{c.label}</dt>
                    <dd className={c.answer === "yes" ? "" : "font-bold"}>{c.answer ? ANSWER[c.answer] : ""}</dd>
                    <dd>{c.text}</dd>
                  </div>
                ))}
              </dl>
            </Part>
          )}
          <Part title="Cost">
            {b.cost_note ? (
              <p className="text-sm text-ink">{b.cost_note}</p>
            ) : b.lines.length ? (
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
        {b.request_id && (
          <Link href={`/request/${b.request_id}/packet`} className={`${link} inline-flex items-center`}>
            Open the full purchase packet
          </Link>
        )}
        {onAgain && (
          <button type="button" className={link} onClick={onAgain}>
            Start another
          </button>
        )}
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
