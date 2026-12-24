"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { Renewal } from "@/lib/renewals";
import type { Request } from "@/lib/types";
import { dueDay } from "./Quotes";
import { useStore } from "./store";
import { Card, ErrorNote } from "./ui";

/** The agency's contracts coming up for renewal, with what already covers the same thing. */
export function RenewalRadar() {
  const { db, act } = useStore();
  const router = useRouter();
  const [list, setList] = useState<Renewal[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const agency = db?.session.buyer?.name ?? "";
  // The register or a co-op membership changing changes the list.
  const key = `${agency}|${db?.contracts.length ?? 0}|${db?.memberships.length ?? 0}`;
  useEffect(() => {
    if (agency) act<Renewal[]>("renewals", {}).then(setList, () => setList([]));
  }, [act, agency, key]);
  if (!list?.length) return null;
  const start = async (contractId: string) => {
    try {
      const r = await act<Request>("startRenewal", { contractId });
      router.push(`/solicitations/new?request=${r.id}`);
    } catch (e) {
      setError((e as Error).message);
    }
  };
  const link = "text-sm font-bold text-primary";
  return (
    <section data-renewals>
      <h2 className="mb-2 font-heading text-heading-md font-bold text-ink">Contracts ending within a year ({list.length})</h2>
      <Card className="divide-y divide-base-lighter">
        {list.map((r) => (
          <div key={r.id} className="p-5 text-sm text-ink">
            <div className="flex flex-wrap items-baseline justify-between gap-x-6">
              <Link href={`/contracts/${r.id}`} className="font-bold text-ink underline decoration-base-light underline-offset-2">
                {r.title}
              </Link>
              <span className={r.days < 0 ? "font-bold" : ""}>{r.days < 0 ? `Ended ${dueDay(r.end)}` : `Ends ${dueDay(r.end)}, in ${r.days} day${r.days === 1 ? "" : "s"}`}</span>
            </div>
            <div className="text-base-darker">
              {r.supplier}, {r.number}
            </div>
            {r.options.length ? (
              <>
                <p className="mt-2">Already in place for the same kind of thing. Check that the scope matches before relying on one:</p>
                <ul className="mt-1 space-y-1">
                  {r.options.map((o) => (
                    <li key={o.id}>
                      <Link href={`/contracts/${o.id}`} className={link}>
                        {o.supplier}, {o.label}
                      </Link>{" "}
                      <span className="text-base-darker">
                        {o.title}{o.title.endsWith("…") ? "" : "."} {o.end ? `Ends ${dueDay(o.end)}.` : "No end date on file."}
                        {o.join ? " The agency would have to join first." : ""}
                      </span>
                    </li>
                  ))}
                </ul>
              </>
            ) : (
              <p className="mt-2 text-base-darker">No contract on file for this agency covers the same thing and outlasts it.</p>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-x-5">
              <Link href={`/procurement/renewals/${encodeURIComponent(r.id)}`} className={`${link} inline-flex min-h-[44px] items-center`}>
                Write the email and the memo
              </Link>
              <button type="button" onClick={() => start(r.id)} className={`${link} min-h-[44px]`}>
                Start a solicitation
              </button>
            </div>
          </div>
        ))}
      </Card>
      <ErrorNote message={error} />
    </section>
  );
}
