"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { AnswerForm, dueDay, QuotesTable } from "@/components/Quotes";
import { useStore } from "@/components/store";
import { Alert, Button, Card, Checkbox, ErrorNote, LinkButton, Loading, PageTitle } from "@/components/ui";
import { isOpen, mustExplain, pricedAsks } from "@/lib/quotes";
import type { QuoteAsk, QuoteRound } from "@/lib/types";

interface View {
  item: string;
  quantity: number;
  words: string;
  agency: string | null;
  round: QuoteRound | null;
  taken: boolean;
  required: number;
  /** Small enough that the rules ask for no quotes. */
  small: { limit: string } | null;
  on_contract: boolean;
  suggestions: { name: string; from: string }[];
  can_start: boolean;
  verdict: string;
}
interface Pick {
  name: string;
  from: string;
  on: boolean;
  isNew: boolean;
}

const inDays = (n: number) => new Date(Date.now() + n * 864e5).toLocaleDateString("en-CA");
const label = "block text-sm font-bold text-ink";
const heading = "font-heading text-heading-md font-bold text-ink";

/** One request's quotes: ask several suppliers, record what each answers, and choose one. */
export default function QuotesPage() {
  const { id } = useParams<{ id: string }>();
  const { db, act } = useStore();
  const [view, setView] = useState<View | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ready = Boolean(db);
  const buyer = db?.session.buyer?.name ?? "";
  const load = useCallback(async () => {
    try {
      setView(await act<View>("quoteRound", { requestId: id }));
    } catch (e) {
      setError((e as Error).message);
    }
  }, [act, id]);
  useEffect(() => {
    if (ready) void load();
  }, [ready, buyer, load]);

  if (!view) return error ? <ErrorNote message={error} /> : <Loading label="Opening the quotes" />;
  return (
    <div className="mx-auto max-w-4xl space-y-6 pb-10">
      <Link href={`/request/${id}`} className="text-sm text-base-darker hover:text-ink">
        ← Back to the request
      </Link>
      <PageTitle eyebrow="Quotes" title={`${view.quantity.toLocaleString("en-US")} × ${view.item}`}>
        {view.on_contract ? "The price comes from the contract's holder, so one quote is needed." : view.small ? `The rules ask for no quotes ${/^under/.test(view.small.limit) ? view.small.limit : `at ${view.small.limit}`}, so one price is enough. Asking more than one supplier is a choice.` : `The rules ask for ${view.required} quote${view.required === 1 ? "" : "s"}.`} Each supplier gets a link of its own to answer with, and sees no one else's price.
      </PageTitle>
      {view.taken ? (
        <Alert type="info" heading="Someone else asked for quotes on this request.">
          Only they can see the suppliers' links and choose a quote.
        </Alert>
      ) : view.round ? (
        <Round key={view.round.id} view={view} round={view.round} requestId={id} reload={load} />
      ) : view.can_start ? (
        <Start view={view} requestId={id} reload={load} />
      ) : (
        <Alert type="info" heading={`The verdict on this request is “${view.verdict}”, so it doesn't go out for quotes.`} />
      )}
    </div>
  );
}

/** Suppliers to ask: the ones Agora knows sell it, and any the buyer adds. */
function SupplierPicker({ picks, setPicks }: { picks: Pick[]; setPicks: (p: Pick[]) => void }) {
  const [name, setName] = useState("");
  const add = () => {
    const n = name.trim();
    if (!n) return;
    if (!picks.some((p) => p.name.toLowerCase() === n.toLowerCase())) setPicks([...picks, { name: n, from: "added here", on: true, isNew: true }]);
    setName("");
  };
  const set = (i: number, change: Partial<Pick>) => setPicks(picks.map((p, j) => (j === i ? { ...p, ...change } : p)));
  return (
    <div>
      <ul className="divide-y divide-base-lighter border-y border-base-lighter">
        {picks.map((p, i) => (
          <li key={p.name} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 py-1.5">
            <Checkbox
              checked={p.on}
              onChange={(on) => set(i, { on })}
              label={
                <>
                  <span className="font-bold">{p.name}</span> <span className="text-base-dark">{p.from}</span>
                </>
              }
            />
            {p.on && <Checkbox checked={p.isNew} onChange={(isNew) => set(i, { isNew })} label="New to the agency" />}
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-end gap-3">
        <label className={`${label} min-w-0 flex-[1_1_240px]`}>
          Add another supplier
          <input
            name="supplier"
            maxLength={160}
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                add();
              }
            }}
            className="mt-1 w-full font-normal"
          />
        </label>
        <Button variant="secondary" onClick={add} disabled={!name.trim()}>
          Add
        </Button>
      </div>
    </div>
  );
}
const chosenNames = (picks: Pick[]) => picks.filter((p) => p.on).map((p) => ({ name: p.name, isNew: p.isNew }));

function Start({ view, requestId, reload }: { view: View; requestId: string; reload: () => Promise<void> }) {
  const { act } = useStore();
  const [picks, setPicks] = useState<Pick[]>(view.suggestions.map((s, i) => ({ ...s, on: i < (view.small ? 1 : Math.max(3, view.required)), isNew: false })));
  const [due, setDue] = useState(inDays(14));
  const [details, setDetails] = useState(view.words);
  const [deliverTo, setDeliverTo] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const names = chosenNames(picks);
  const start = async () => {
    setBusy(true);
    setError(null);
    try {
      await act("startQuotes", { requestId, suppliers: names, due, details, deliverTo });
      await reload();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <Card className="space-y-5 p-5">
      <div>
        <h2 className={`${heading} mb-2`}>Who to ask</h2>
        {view.on_contract && view.suggestions.length > 0 ? (
          <p className="text-sm text-ink">
            <strong>{view.suggestions[0].name}</strong> {view.suggestions[0].from}.
          </p>
        ) : (
          <>
            <SupplierPicker picks={picks} setPicks={setPicks} />
            {names.length < view.required && <p className="mt-2 text-sm text-ink">{names.length} chosen. The rules ask for {view.required} quotes, so ask at least that many.</p>}
            {!view.small && names.length > 0 && !names.some((n) => n.isNew) && <p className="mt-2 text-ui-2xs text-base-darker">None is marked as new to the agency. Asking at least one keeps the list from being the usual names.</p>}
          </>
        )}
      </div>
      <label className={label}>
        What suppliers will read
        <textarea name="details" rows={4} maxLength={2000} value={details} onChange={(e) => setDetails(e.target.value)} className="mt-1 w-full font-normal" />
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className={label}>
          Last day to answer
          <input name="due" type="date" min={inDays(0)} value={due} onChange={(e) => setDue(e.target.value)} className="mt-1 w-full font-normal" />
        </label>
        <label className={label}>
          Deliver to <span className="font-normal text-base-dark">(optional)</span>
          <input name="deliverTo" maxLength={300} value={deliverTo} onChange={(e) => setDeliverTo(e.target.value)} className="mt-1 w-full font-normal" />
        </label>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={busy || !(names.length || view.on_contract)} onClick={start}>
          {busy ? "Making the links" : "Make the suppliers' links"}
        </Button>
        <span className="text-ui-2xs text-base-darker">Nothing is sent yet. The next step has a link and an email to send for each supplier.</span>
      </div>
      <ErrorNote message={error} />
    </Card>
  );
}

function Round({ view, round, requestId, reload }: { view: View; round: QuoteRound; requestId: string; reload: () => Promise<void> }) {
  const { act } = useStore();
  const [recording, setRecording] = useState<string | null>(null);
  const [choosing, setChoosing] = useState<string | null>(null);
  const [reason, setReason] = useState("");
  const [adding, setAdding] = useState(false);
  const [picks, setPicks] = useState<Pick[]>(view.suggestions.filter((s) => !round.asks.some((a) => a.supplier.toLowerCase() === s.name.toLowerCase())).map((s) => ({ ...s, on: false, isNew: false })));
  const [due, setDue] = useState(round.due);
  const [copied, setCopied] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const priced = pricedAsks(round);
  const waiting = round.asks.filter((a) => !a.answer);
  const explain = choosing ? mustExplain(round, choosing, view.required) : null;
  const ask = (askId: string) => round.asks.find((a) => a.id === askId)!;

  const run = async (action: string, args: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    try {
      await act(action, { requestId, ...args });
      setChoosing(null);
      setReason("");
      setAdding(false);
      await reload();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const url = (a: QuoteAsk) => `${window.location.origin}/quote/${a.token}`;
  const mail = (a: QuoteAsk) =>
    `mailto:?subject=${encodeURIComponent(`Quote request from ${round.agency}: ${round.quantity} × ${round.item}`)}&body=${encodeURIComponent(
      [`Hello,`, ``, `${round.agency} would like a quote from ${a.supplier} for ${round.quantity} × ${round.item}.`, ``, `The details, and a short form to answer with, are here. No account is needed:`, url(a), ``, `Please answer by ${dueDay(round.due)}.`, ``, `Thank you,`, round.created_by.name].join("\n"),
    )}`;
  const link = "min-h-[40px] text-ui-2xs font-bold text-primary";

  return (
    <>
      {round.quantity !== view.quantity && (
        <Alert type="warning" heading={`These quotes are for ${round.quantity.toLocaleString("en-US")}, and the request is now for ${view.quantity.toLocaleString("en-US")}.`}>
          They don't count toward the request while the quantity differs.
        </Alert>
      )}
      <Card className="p-5">
        <h2 className={`${heading} mb-2`}>{round.chosen ? "The quotes, and the one chosen" : `${priced.length} of ${view.required} quote${view.required === 1 ? "" : "s"} in`}</h2>
        <QuotesTable
          round={round}
          action={
            round.chosen
              ? undefined
              : (askId) => (
                  <span className="flex flex-col items-start whitespace-nowrap">
                    {priced.some((p) => p.ask.id === askId) && (
                      <button type="button" className={link} onClick={() => { setChoosing(askId); setReason(""); setRecording(null); }}>
                        Choose
                      </button>
                    )}
                    {ask(askId).answer?.via !== "link" && (
                      <button type="button" className={link} onClick={() => { setRecording(askId); setChoosing(null); }}>
                        {ask(askId).answer ? "Correct it" : "Write down a quote"}
                      </button>
                    )}
                  </span>
                )
          }
        />
        {round.chosen && (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <LinkButton href={`/request/${requestId}/packet`}>Open the purchase packet</LinkButton>
            <Button variant="secondary" disabled={busy} onClick={() => run("chooseQuote", { askId: null })}>
              Undo the choice
            </Button>
          </div>
        )}
        <ErrorNote message={error} />
      </Card>

      {choosing && (
        <Card className="space-y-3 p-5">
          <h2 className={heading}>Choose {ask(choosing).supplier}</h2>
          <label className={label}>
            {explain ? `Why this one? A reason is needed, because ${explain}.` : "Reason (optional)"}
            <textarea name="reason" rows={2} maxLength={1000} value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 w-full font-normal" />
          </label>
          <div className="flex flex-wrap gap-3">
            <Button disabled={busy || Boolean(explain && !reason.trim())} onClick={() => run("chooseQuote", { askId: choosing, reason })}>
              Choose this quote
            </Button>
            <button type="button" className={link} onClick={() => setChoosing(null)}>
              Cancel
            </button>
          </div>
        </Card>
      )}

      {recording && (
        <Card className="p-5">
          <h2 className={`${heading} mb-3`}>A quote from {ask(recording).supplier}, by email or phone</h2>
          <AnswerForm
            key={recording}
            who={false}
            quantity={round.quantity}
            before={ask(recording).answer}
            submit="Save the quote"
            onCancel={() => setRecording(null)}
            onSubmit={async (answer) => {
              await act("recordQuote", { requestId, askId: recording, ...answer });
              setRecording(null);
              await reload();
            }}
          />
        </Card>
      )}

      {!round.chosen && waiting.length > 0 && (
        <Card className="p-5">
          <h2 className={heading}>{isOpen(round) ? "Links to send" : "The last day to answer has passed"}</h2>
          <p className="mb-2 mt-1 text-sm text-ink">{isOpen(round) ? "Send each supplier its own link. Agora doesn't email suppliers, so nothing has gone out from here." : "The links below no longer take answers. Set a later day to open them again."}</p>
          <ul className="divide-y divide-base-lighter border-y border-base-lighter">
            {waiting.map((a) => (
              <li key={a.id} className="flex flex-wrap items-center justify-between gap-x-5 py-1.5">
                <span className="text-sm font-bold text-ink">{a.supplier}</span>
                <span className="flex flex-wrap items-center gap-x-5">
                  <a href={mail(a)} className={`${link} inline-flex items-center`}>
                    Write the email
                  </a>
                  <button
                    type="button"
                    className={link}
                    data-link={url(a)}
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(url(a));
                        setCopied(a.id);
                        setTimeout(() => setCopied(null), 1800);
                      } catch {
                        setError(`The link couldn't be copied. It is ${url(a)}`);
                      }
                    }}
                  >
                    {copied === a.id ? "Copied" : "Copy the link"}
                  </button>
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {!round.chosen &&
        (adding ? (
          <Card className="space-y-4 p-5">
            <h2 className={heading}>Change the round</h2>
            {!round.on_contract && <SupplierPicker picks={picks} setPicks={setPicks} />}
            <label className={label}>
              Last day to answer
              <input name="due" type="date" min={inDays(0)} value={due} onChange={(e) => setDue(e.target.value)} className="mt-1 block font-normal" />
            </label>
            <div className="flex flex-wrap gap-3">
              <Button disabled={busy} onClick={() => run("updateQuotes", { suppliers: chosenNames(picks), due: due === round.due ? null : due })}>
                Save
              </Button>
              <button type="button" className={link} onClick={() => setAdding(false)}>
                Cancel
              </button>
            </div>
          </Card>
        ) : (
          <Button variant="secondary" onClick={() => setAdding(true)}>
            {round.on_contract ? "Change the last day to answer" : "Ask another supplier, or change the last day"}
          </Button>
        ))}
    </>
  );
}
