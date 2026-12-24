"use client";

import { useEffect, useState } from "react";
import { rulesFor } from "@/lib/buying-rules";
import { packetKinds, PAPERWORK_LABEL } from "@/lib/paperwork";
import { usd } from "@/lib/shopper";
import type { Buyer, Db } from "@/lib/types";
import { decide } from "@/lib/verdict";
import { Mark, TickFrame } from "./blueprint";

export const EXAMPLE_REQUEST = "40 folding tables for the rec center";
const QUANTITY = 40;
const LISTING = "lst_001";
const RIVERBEND: Buyer = { name: "City of Riverbend", state: "OR", entity_type: "municipality", population: null };

/** The worked example's answer, from the listing, the contract and the rules Agora holds for Riverbend. The verdict is
 * decide()'s own, so the home page can't promise an answer the product doesn't give. Null if the listing is gone. */
function answer(db: Db) {
  const listing = db.listings.find((l) => l.id === LISTING);
  const contract = listing && db.contracts.find((c) => c.id === listing.contract_id);
  const supplier = listing && db.suppliers.find((s) => s.id === listing.supplier_id);
  if (!listing || !contract || !supplier) return null;
  const total = listing.unit_price * QUANTITY;
  const name = `Riverbend ${contract.contract_number}`;
  const verdict = decide({ rules: rulesFor({ agency_settings: [] }, RIVERBEND), buyer: RIVERBEND, item: "folding tables", total, cover: "open", contract: name, contract_name: name, supplier: supplier.name, coop: null, funding: null, state: null });
  const rows: [string, string][] = [
    ["Buy from", supplier.name],
    ["Under", `${name}, the city's own contract`],
    ["Total", `${QUANTITY} × ${usd(listing.unit_price)} = ${usd(total)}`],
    ["Approved by", verdict.approver],
    ["Drafted", packetKinds(verdict).map((k) => PAPERWORK_LABEL[k]).join(" and ").replace(/ and (.)/g, (_, c: string) => ` and ${c.toLowerCase()}`)],
  ];
  return { verdict, rows };
}

/** The one moving thing on the home page: a real request turning into its answer, line by line. Static under reduced motion. */
export function HeroPreview({ db, onRun }: { db: Db; onRun: () => void }) {
  const made = answer(db);
  const lines = made ? made.rows.length + 1 : 0;
  const [step, setStep] = useState(0);
  const [run, setRun] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setStep(lines);
    setStep(0);
    const timers = Array.from({ length: lines }, (_, i) => setTimeout(() => setStep(i + 1), 600 + i * 350));
    return () => timers.forEach(clearTimeout);
  }, [lines, run]);
  if (!made) return null;
  const show = (i: number) => `transition-opacity duration-300 motion-reduce:transition-none ${step > i ? "opacity-100" : "opacity-0"}`;
  return (
    <TickFrame>
      <div className="border border-base-lighter bg-white">
        <div className="flex items-start justify-between gap-3 px-5 pb-3 pt-4">
          <div>
            <div className="eyebrow text-base-dark">City of Riverbend staff ask for</div>
            <div className="mt-0.5 text-body-sm font-bold text-ink">“{EXAMPLE_REQUEST}”</div>
          </div>
          <Mark className="h-6 w-6" working={step < lines} />
        </div>
        <div className={`border-l-8 border-success-dark bg-success-lighter/50 px-4 py-3 ${show(0)}`}>
          <div className="eyebrow text-success-darker">Agora answers</div>
          <div className="mt-0.5 font-heading text-heading-lg font-bold leading-tight text-ink">{made.verdict.label}</div>
        </div>
        <dl className="divide-y divide-base-lighter px-5">
          {made.rows.map(([k, v], i) => (
            <div key={k} className={`grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2.5 text-ui-2xs ${show(i + 1)}`}>
              <dt className="text-base-dark">{k}</dt>
              <dd className="font-bold text-ink">{v}</dd>
            </div>
          ))}
        </dl>
        <div className="flex items-center gap-2 px-5 pb-3 pt-3">
          <button onClick={onRun} className="min-h-[44px] flex-1 bg-primary px-4 text-ui-xs font-bold text-white hover:bg-primary-dark active:bg-primary-darker">
            Try this request
          </button>
          <button onClick={() => setRun(run + 1)} className="min-h-[44px] border border-base-light px-4 text-ui-xs text-base-darker hover:border-base-dark hover:text-ink">
            Replay
          </button>
        </div>
        <p className="px-5 pb-4 text-ui-4xs text-base-dark">Demo data. Riverbend is a fictional city, and another agency&apos;s answer follows its own rules and contracts.</p>
      </div>
    </TickFrame>
  );
}
