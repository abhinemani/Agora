"use client";

// "Can we use this?" and the fee on a contract: read from /api/act, which answers from text already on file
// (lib/contract-check.ts). Loaded after the page, so nothing waits for it.

import { useEffect, useState } from "react";
import { post, useStore } from "./store";
import type { CheckAnswer, CheckSource, ContractCheck as Check, ContractFee } from "@/lib/types";

const label = "font-mono text-[10.5px] uppercase tracking-[0.12em]";
const ANSWER: Record<CheckAnswer, { text: string; tone: string }> = {
  yes: { text: "Yes", tone: "bg-success-lighter text-success-darker" },
  no: { text: "No", tone: "bg-error-lighter text-error-darker" },
  unconfirmed: { text: "Not confirmed", tone: "bg-base-lighter text-base-darker" },
};

function Source({ s }: { s: CheckSource }) {
  return (
    <div className="mt-0.5 text-ui-3xs leading-relaxed text-base-dark">
      {s.quote && <span className="text-base-darker">“{s.quote}” </span>}
      Source:{" "}
      {s.url ? (
        <a href={s.url} target={s.url.startsWith("/") ? undefined : "_blank"} rel="noreferrer" className="underline underline-offset-2 hover:text-primary">
          {s.label}
        </a>
      ) : (
        s.label
      )}
      .
    </div>
  );
}

/** The five lines themselves. Also used by the packet, which already has them. */
export function CheckLines({ check }: { check: Check }) {
  return (
    <ul className="divide-y divide-base-lighter border-y border-base-lighter">
      {check.lines.map((l) => (
        <li key={l.id} data-check={l.id} data-answer={l.answer} className="grid gap-x-4 gap-y-1 py-2.5 sm:grid-cols-[7.5rem_minmax(0,1fr)]">
          <span>
            <span className={`inline-block px-1.5 py-1 text-ui-3xs font-bold leading-none ${ANSWER[l.answer].tone}`}>{ANSWER[l.answer].text}</span>
          </span>
          <div className="min-w-0">
            <span className="text-sm font-bold text-ink">{l.label}.</span> <span className="text-sm text-ink">{l.text}</span>
            {l.source && <Source s={l.source} />}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function FeeText({ fee }: { fee: ContractFee }) {
  return (
    <div className="text-sm text-ink">
      <strong>Fee on this contract:</strong> {fee.text}.{fee.detail ? ` ${fee.detail}` : ""}
      {fee.source && <Source s={fee.source} />}
    </div>
  );
}

export function ContractCheck({ contractId, heading = "h2", folded = false }: { contractId: string; heading?: "h2" | "h3"; folded?: boolean }) {
  const { db } = useStore();
  const buyer = db?.session.buyer;
  const key = `${contractId}|${buyer?.name ?? ""}|${buyer?.state ?? ""}|${db?.memberships.length ?? 0}`;
  const [check, setCheck] = useState<Check | null | undefined>(undefined);
  const [open, setOpen] = useState(!folded);
  const H = heading;
  useEffect(() => {
    if (!open) return;
    let live = true;
    setCheck(undefined);
    post<Check>("/api/act", { action: "checkContract", contractId })
      .then((c) => live && setCheck(c))
      .catch(() => live && setCheck(null));
    return () => {
      live = false;
    };
    // `key` stands for the contract and everything about the agency that changes the answer.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, open]);

  if (!open)
    return (
      <button type="button" onClick={() => setOpen(true)} className="inline-flex min-h-[44px] items-center text-ui-xs font-bold text-primary hover:text-primary-dark">
        Can we use this? Check the contract
      </button>
    );
  return (
    <section aria-label="Can we use this?">
      <H className={heading === "h2" ? "font-heading text-heading-md font-bold text-ink" : `${label} text-base-dark`}>Can we use this?</H>
      {check === undefined && <p className="mt-2 text-ui-2xs text-base-dark">Checking the contract record and its documents.</p>}
      {check === null && <p className="mt-2 text-ui-2xs text-base-dark">The check couldn't run. Reload the page to try again.</p>}
      {check && (
        <div className="mt-2 space-y-3">
          <CheckLines check={check} />
          <FeeText fee={check.fee} />
          <p className="text-ui-3xs text-base-dark">
            {check.documents ? `Read from the contract's record and ${check.documents} document${check.documents === 1 ? "" : "s"} on file.` : "Read from the contract's record. No document on file could be read."} Not legal advice.
          </p>
        </div>
      )}
    </section>
  );
}

// Fees asked for by several parts of one page: one call for all of them, kept while the page is open.
const known = new Map<string, ContractFee>();
export function useFees(ids: (string | null | undefined)[]): Record<string, ContractFee> {
  const want = [...new Set(ids.filter((x): x is string => Boolean(x)))];
  const key = want.join("|");
  const [, tick] = useState(0);
  useEffect(() => {
    const missing = want.filter((x) => !known.has(x)).slice(0, 60);
    if (!missing.length) return;
    let live = true;
    post<Record<string, ContractFee>>("/api/act", { action: "contractFees", contractIds: missing })
      .then((r) => {
        for (const [k, v] of Object.entries(r)) known.set(k, v);
        if (live) tick((n) => n + 1);
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return Object.fromEntries(want.flatMap((x) => (known.has(x) ? [[x, known.get(x)!]] : [])));
}

export function FeeLine({ contractId, className = "" }: { contractId: string | null | undefined; className?: string }) {
  const fee = useFees([contractId])[contractId ?? ""];
  if (!contractId) return null;
  return (
    <p className={`text-ui-2xs text-base-darker ${className}`} title={fee?.source?.quote ?? fee?.detail ?? undefined}>
      Fee on this contract: {fee ? `${fee.text}.` : "checking."}
    </p>
  );
}
