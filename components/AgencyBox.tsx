"use client";

// Where the person works, for a page the server draws: one box to say it, kept on this device and on the account of anyone
// signed in, through the same setBuyer the rest of Agora uses. Only a claim: it picks which public rules to show.

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Buyer } from "@/lib/types";
import { DirectorySearch } from "./DirectorySearch";
import { useStore } from "./store";
import { ErrorNote } from "./ui";

/** `mine` is the agency the server drew the page with, so signing in or switching in the header redraws it. */
export function AgencyBox({ mine, label }: { mine: string | null; label: string }) {
  const { act, db } = useStore();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const now = db ? (db.session.buyer ? `${db.session.buyer.name}, ${db.session.buyer.state}` : null) : undefined;
  useEffect(() => {
    if (now !== undefined && now !== mine) router.refresh();
  }, [now]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div data-agency-box>
      <DirectorySearch
        label={label}
        placeholder="City, county or school district"
        empty="No match. Try fewer words, or pick a state below."
        onPick={async (g) => {
          setError(null);
          try {
            await act<Buyer>("setBuyer", { buyer: { name: g.name, state: g.state, entity_type: g.entity_type, population: null, domain: g.domain, directory_id: g.id } });
            router.push("/what-can-i-buy", { scroll: false });
            router.refresh();
          } catch (e) {
            setError((e as Error).message);
          }
        }}
      />
      <ErrorNote message={error} />
    </div>
  );
}

/** On an agency the person only looked up: makes it theirs. */
export function KeepAgency({ buyer }: { buyer: Buyer }) {
  const { act } = useStore();
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  return (
    <button
      type="button"
      data-keep-agency
      disabled={busy}
      onClick={async () => {
        setBusy(true);
        await act<Buyer>("setBuyer", { buyer }).catch(() => undefined);
        router.push("/what-can-i-buy", { scroll: false });
        router.refresh();
        setBusy(false);
      }}
      className="inline-flex min-h-[44px] items-center text-ui-2xs font-bold text-onbrand underline underline-offset-2"
    >
      This is my agency
    </button>
  );
}
