"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { BriefView } from "@/components/BriefView";
import { dueDay } from "@/components/Quotes";
import { useStore } from "@/components/store";
import { Button, Card, ErrorNote, Loading } from "@/components/ui";
import type { Audience, Brief } from "@/lib/brief";
import type { Renewal } from "@/lib/renewals";
import type { Request } from "@/lib/types";

/** A contract that is ending: pick what replaces it, and get the email and the memo that ask for the decision. */
export default function RenewalPage() {
  const { db, act } = useStore();
  const router = useRouter();
  const { id: raw } = useParams<{ id: string }>();
  const id = decodeURIComponent(raw);
  const [renewal, setRenewal] = useState<Renewal | null>(null);
  const [brief, setBrief] = useState<Brief | null>(null);
  /** The replacement picked; "" is a new solicitation. */
  const [pick, setPick] = useState("");
  const [busy, setBusy] = useState<string | null>("Reading the contracts");
  const [error, setError] = useState<string | null>(null);
  const asked = useRef(0);
  const agency = db?.session.buyer?.name ?? null;

  const write = useCallback(
    async (optionId: string, audience: Audience) => {
      const mine = ++asked.current;
      setBusy("Writing");
      setError(null);
      setPick(optionId);
      try {
        const got = await act<{ renewal: Renewal; brief: Brief }>("renewalMemo", { contractId: id, optionId: optionId || null, audience });
        // A later pick wins over an earlier one that answers late.
        if (mine !== asked.current) return;
        setRenewal(got.renewal);
        setBrief(got.brief);
      } catch (e) {
        if (mine !== asked.current) return;
        // Not left showing a memo about the replacement picked before.
        setBrief(null);
        setError((e as Error).message);
      } finally {
        if (mine === asked.current) setBusy(null);
      }
    },
    [act, id],
  );
  useEffect(() => {
    if (!agency) return;
    setBrief(null);
    // Opens on the first contract the agency can use, or the first it could join, or a solicitation.
    act<Renewal[]>("renewals", {}).then(
      (all) => write(all.find((r) => r.id === id)?.options[0]?.id ?? "", "leadership"),
      (e: Error) => {
        setError(e.message);
        setBusy(null);
      },
    );
  }, [act, agency, id, write]);

  if (!db) return <Loading />;
  const start = async () => {
    try {
      const r = await act<Request>("startRenewal", { contractId: id });
      router.push(`/solicitations/new?request=${r.id}`);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const audience = brief?.audience ?? "leadership";
  const choices = renewal ? [...renewal.options.map((o) => ({ id: o.id, title: `${o.supplier}, ${o.label}`, text: `${o.title}${o.title.endsWith("…") ? "" : "."} ${o.end ? `Ends ${dueDay(o.end)}.` : "No end date on file."}${o.join ? " The agency would have to join first." : ""}` })), { id: "", title: "A new solicitation", text: "The agency sets its own scope and terms." }] : [];
  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link href="/procurement" className="inline-flex min-h-[44px] items-center text-ui-2xs font-bold text-primary hover:underline">
        Back to purchasing
      </Link>
      {!agency && <p className="text-sm text-ink">Select an agency to see its contracts that are ending.</p>}
      <ErrorNote message={error} />
      {renewal && (
        <Card className="p-5">
          <fieldset disabled={busy !== null}>
            <legend className="text-heading-md font-bold text-ink">What should replace {renewal.number}?</legend>
            <p className="mt-1 text-sm text-base-darker">
              {renewal.title}, held by {renewal.supplier}. {renewal.days < 0 ? "Ended" : "Ends"} {dueDay(renewal.end)}. Changing the answer rewrites both pieces below, and replaces any edits.
            </p>
            <div className="mt-3 divide-y divide-base-lighter border-y border-base-lighter">
              {choices.map((c) => (
                <label key={c.id || "new"} className="flex cursor-pointer items-start gap-3 py-3 text-sm text-ink">
                  <input type="radio" name="replacement" className="mt-0.5 shrink-0" checked={pick === c.id} onChange={() => write(c.id, audience)} />
                  <span>
                    <b className="block">{c.title}</b>
                    <span className="text-base-darker">{c.text}</span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2">
            {pick ? (
              <Link href={`/contracts/${pick}`} className="inline-flex min-h-[44px] items-center text-ui-2xs font-bold text-primary hover:underline">
                Open the replacement contract
              </Link>
            ) : (
              <Button onClick={start}>Start the solicitation</Button>
            )}
          </div>
        </Card>
      )}
      {busy && !brief && agency && <Loading label={busy} />}
      {brief && <BriefView brief={brief} busy={busy} setBrief={setBrief} onAudience={(a) => write(pick, a)} />}
    </div>
  );
}
