"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { ShopperTabs } from "@/components/ShopperTabs";
import { useStore } from "@/components/store";
import { Alert, Button, Card, ErrorNote, money } from "@/components/ui";
import type { SpendGroup, SpendReport } from "@/lib/spend-check";

const GROUP: Record<SpendGroup, { title: string; text: string }> = {
  covered: { title: "Another supplier has a contract for this", text: "The file names no contract, and the agency can already use one that covers the same kind of thing. Compare before buying it again." },
  supplier: { title: "The supplier holds a contract the agency can use", text: "The file names no contract. Ask the supplier whether these were bought at its contract's prices." },
  join: { title: "A co-op the agency isn't on covers this", text: "Purchasing would have to join first." },
  none: { title: "Nothing on file covers this", text: "Agora found no contract by the words in the file. A short or coded description can hide one." },
  named: { title: "Bought on a contract", text: "The file gives a contract number. Agora takes it as given." },
};
const ORDER: SpendGroup[] = ["covered", "supplier", "join", "none", "named"];

export default function SpendCheck() {
  const { db } = useStore();
  const [report, setReport] = useState<SpendReport | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const agency = db?.session.buyer?.name;

  const run = async (init: RequestInit) => {
    setBusy(true);
    setError(null);
    setReport(null);
    try {
      const res = await fetch("/api/spend-check", { method: "POST", ...init });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong");
      setReport(json.result);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  // A report belongs to the agency it was run for.
  const r = report && report.agency === agency ? report : null;

  return (
    <div className="space-y-6">
      <ShopperTabs active="spend" title="Check past spending" working={busy} lead="Upload a year of purchase orders or a P-card export. Agora shows what was bought without a contract the agency could have used, and which co-ops would cover the rest." />
      <Card className="space-y-3 p-5">
        <p className="max-w-[75ch] text-sm text-ink">
          A CSV or XLSX with one purchase per row. It needs a vendor and an amount; a description, part number, quantity, unit price and contract number help. Agora reads only those columns, and doesn't keep the file.
        </p>
        {db && !agency && <Alert type="info" heading="Select an agency first.">Which contracts are open depends on who is buying.</Alert>}
        <div className="flex flex-wrap gap-3">
          <input
            ref={input}
            type="file"
            accept=".csv,.xlsx,.xls"
            aria-label="Upload purchases"
            className="sr-only"
            onChange={(e) => {
              const f = e.target.files?.[0];
              e.target.value = "";
              if (!f) return;
              const form = new FormData();
              form.append("file", f);
              void run({ body: form });
            }}
          />
          <Button disabled={busy || !agency} onClick={() => input.current?.click()}>
            {busy ? "Checking" : "Upload purchases"}
          </Button>
          <Button variant="secondary" disabled={busy || !agency} onClick={() => run({ headers: { "content-type": "application/json" }, body: JSON.stringify({ sample: true }) })}>
            Try sample purchases
          </Button>
        </div>
        <ErrorNote message={error} />
      </Card>
      {r && <Report r={r} />}
    </div>
  );
}

function Report({ r }: { r: SpendReport }) {
  const share = (n: number) => `${Math.round((n / r.total) * 100)}%`;
  const amount = (id: SpendGroup) => r.groups.find((g) => g.id === id)!.amount;
  const missed = amount("covered") + amount("supplier");
  return (
    <div data-spend className="space-y-6">
      <Card className="p-5">
        <h2 className="font-heading text-heading-lg font-bold text-ink">
          {missed ? `${money(missed)} went to things a usable contract may cover, with no contract named` : "No purchase was matched to an unused contract"}
        </h2>
        <p className="mt-1 text-sm text-ink">
          {r.lines.toLocaleString("en-US")} purchases by {r.agency}, {money(r.total)} in all.
          {r.skipped.length ? ` Left out: ${r.skipped.map((s) => `${s.rows} row${s.rows === 1 ? "" : "s"} (${s.reason})`).join(", ")}.` : ""}
        </p>
        <table className="mt-4 w-full text-left text-sm">
          <tbody>
            {r.groups.map((g) => (
              <tr key={g.id} className="border-t border-base-lighter">
                <th scope="row" className="py-2 pr-3 font-normal text-ink">{GROUP[g.id].title}</th>
                <td className="py-2 pr-3 text-right font-bold tabular-nums">{money(g.amount)}</td>
                <td className="py-2 text-right tabular-nums text-base-darker">{share(g.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 text-ui-2xs text-base-darker">Matched by words and supplier names, so check each contract's scope. These totals are what was spent, not what would have been saved.</p>
      </Card>

      {r.prices.length > 0 && (
        <Card className="p-5">
          <h2 className="font-heading text-heading-md font-bold text-ink">Paid more than a contract price on file</h2>
          <p className="mt-1 text-sm text-ink">Matched by part number, on contracts the agency can use. The difference is {money(r.prices.reduce((n, p) => n + p.difference, 0))} across these lines. Check the unit and the price's date.</p>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <thead>
                <tr className="border-b border-base-light text-ui-3xs text-base-dark">
                  <th className="py-1.5 pr-3 font-normal">Item</th>
                  <th className="py-1.5 pr-3 text-right font-normal">Quantity</th>
                  <th className="py-1.5 pr-3 text-right font-normal">Paid</th>
                  <th className="py-1.5 pr-3 text-right font-normal">On contract</th>
                  <th className="py-1.5 text-right font-normal">Difference</th>
                </tr>
              </thead>
              <tbody>
                {r.prices.map((p, i) => (
                  <tr key={i} className="border-b border-base-lighter align-top">
                    <td className="py-2 pr-3">
                      <span className="font-bold text-ink">{p.description}</span> ({p.part})
                      <div className="text-ui-3xs text-base-dark">
                        Bought from {p.vendor}. Contract price: {p.contract}, {p.vintage}.
                      </div>
                    </td>
                    <td className="py-2 pr-3 text-right tabular-nums">{p.quantity.toLocaleString("en-US")}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{money(p.paid)}</td>
                    <td className="py-2 pr-3 text-right tabular-nums">{money(p.price)}</td>
                    <td className="py-2 text-right font-bold tabular-nums">{money(p.difference)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {r.joins.length > 0 && (
        <Card className="p-5">
          <h2 className="font-heading text-heading-md font-bold text-ink">Co-ops worth a look</h2>
          <p className="mt-1 text-sm text-ink">Spending that nothing open to the agency covers, but a contract on one of these co-ops might. A purchase can count under more than one.</p>
          <ul className="mt-2 divide-y divide-base-lighter text-sm">
            {r.joins.map((j) => (
              <li key={j.program} className="flex justify-between gap-4 py-2">
                <span className="font-bold text-ink">{j.program}</span>
                <span className="tabular-nums">
                  {money(j.amount)} across {j.purchases} purchase{j.purchases === 1 ? "" : "s"}
                </span>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {ORDER.map((id) => {
        const items = r.items.filter((x) => x.group === id);
        if (!items.length) return null;
        return (
          <Card key={id} className="p-5">
            <h2 className="font-heading text-heading-md font-bold text-ink">{GROUP[id].title}</h2>
            <p className="mt-1 text-sm text-ink">{GROUP[id].text}{items.length === 25 ? " The 25 largest are shown." : ""}</p>
            <ul className="mt-2 divide-y divide-base-lighter text-sm">
              {items.map((x, i) => (
                <li key={i} className="flex justify-between gap-6 py-2">
                  <div className="min-w-0">
                    <span className="font-bold text-ink">{x.description || "No description"}</span> <span className="text-base-darker">from {x.vendor}{x.lines > 1 ? `, ${x.lines} purchases` : ""}</span>
                    {x.contract && (
                      <div>
                        <Link href={`/contracts/${x.contract.id}`} className="font-bold text-primary">
                          {x.contract.supplier}, {x.contract.label}
                        </Link>{" "}
                        <span className="text-base-darker">{x.contract.title}</span>
                      </div>
                    )}
                    {x.named && <div className="text-base-darker">Contract {x.named}</div>}
                  </div>
                  <span className="shrink-0 font-bold tabular-nums">{money(x.amount)}</span>
                </li>
              ))}
            </ul>
          </Card>
        );
      })}
    </div>
  );
}
