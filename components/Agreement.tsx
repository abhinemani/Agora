"use client";

// The participation agreement with a co-op: recording the signed one, and showing that it is on file.

import { useState } from "react";
import type { MembershipAgreement } from "@/lib/types";
import { dueDay } from "./Quotes";
import { useStore } from "./store";
import { Button, ErrorNote } from "./ui";

export function AgreementOnFile({ coop, agreement: a }: { coop: string; agreement: MembershipAgreement }) {
  return (
    <p data-agreement className="border-l-4 border-success-dark bg-success-lighter px-4 py-3 text-sm text-ink">
      <strong>The agreement with {coop} is on file.</strong> Signed {dueDay(a.signed_on)}
      {a.reference ? `, reference ${a.reference}` : ""}. Recorded by {a.recorded_by}.
    </p>
  );
}

export function AgreementForm({ requestId, coop, onDone }: { requestId: string; coop: string; onDone: () => void }) {
  const { act } = useStore();
  const [signedOn, setSignedOn] = useState("");
  const [reference, setReference] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await act("recordAgreement", { requestId, signedOn, reference });
      onDone();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };
  return (
    <section aria-label="Record the signed agreement" className="space-y-3 border border-base-light bg-white px-4 py-4 print:hidden">
      <h2 className="font-heading text-heading-md font-bold text-ink">Record the signed agreement with {coop}</h2>
      <p className="max-w-[75ch] text-sm text-ink">For purchasing, once {coop} and the agency have both signed. It puts the whole agency on {coop}, so its contracts open for every request.</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="block text-sm font-bold text-ink">
          Date signed
          <input name="signedOn" type="date" max={new Date().toLocaleDateString("en-CA")} value={signedOn} onChange={(e) => setSignedOn(e.target.value)} className="mt-1 w-full font-normal" />
        </label>
        <label className="block text-sm font-bold text-ink">
          Member or agreement number <span className="font-normal text-base-dark">(optional)</span>
          <input name="reference" maxLength={120} value={reference} onChange={(e) => setReference(e.target.value)} className="mt-1 w-full font-normal" />
        </label>
      </div>
      <Button disabled={busy || !signedOn} onClick={save}>
        Record the agreement
      </Button>
      <ErrorNote message={error} />
    </section>
  );
}
