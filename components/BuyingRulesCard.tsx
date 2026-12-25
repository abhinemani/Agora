"use client";

import { useState } from "react";
import { useStore } from "./store";
import { Button, Card, Checkbox, ErrorNote } from "./ui";
import { FEDERAL_MICRO_PURCHASE, rulesFor } from "@/lib/buying-rules";
import type { BuyingRules } from "@/lib/types";

const BASIS = {
  agency: "Set by this agency. They decide how every request its staff make is bought.",
  demo: "Demo rules for a fictional agency. Change them to see the verdict on a request change.",
  read: "Read by Agora from this agency's published documents. Correct anything that has changed.",
  typical: "Typical figures, not this agency's. Enter its own, so requests follow the right rules.",
};

/** The agency's buying rules: what staff can buy, when quotes and bids start, and who approves. */
export function BuyingRulesCard() {
  const { db, act } = useStore();
  const buyer = db?.session.buyer ?? null;
  const current = rulesFor(db ?? { agency_settings: [] }, buyer);
  const [form, setForm] = useState<Record<string, string> | null>(null);
  const [signoff, setSignoff] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!db || !buyer) return null;

  const flat: Record<string, string> = {
    quick_buy_limit: String(current.quick_buy_limit),
    quote_threshold: String(current.quote_threshold),
    quotes_required: String(current.quotes_required),
    bid_threshold: String(current.bid_threshold),
    federal_micro_purchase: current.federal_assumed || current.federal_micro_purchase === null ? "" : String(current.federal_micro_purchase),
    a_quick: current.approvers.quick_buy,
    a_quotes: current.approvers.quotes,
    a_formal: current.approvers.formal,
  };
  const v = form ?? flat;
  const field = (name: string, text: string, note?: string, money = true) => (
    <label className="block text-sm text-ink" key={name}>
      <span className="font-semibold">{text}</span>
      {note && <span className="block text-ui-3xs text-base-dark">{note}</span>}
      <span className="mt-1 flex items-center gap-1.5">
        {money && <span className="text-base-dark">$</span>}
        <input
          name={name}
          value={v[name]}
          inputMode={money || name === "quotes_required" ? "decimal" : "text"}
          onChange={(e) => (setSaved(false), setForm({ ...v, [name]: e.target.value }))}
          className="h-10 w-full border border-base-light px-2.5 text-sm"
        />
      </span>
    </label>
  );
  const save = async (rules: BuyingRules | null) => {
    setBusy(true);
    setError(null);
    try {
      await act("setBuyingRules", { rules });
      setForm(null);
      setSignoff(null);
      setSaved(true);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const num = (s: string) => (s.trim() === "" ? null : Number(s.replace(/[$,\s]/g, ""))) as number;

  return (
    <Card className="p-5">
      <form
        id="buying-rules"
        onSubmit={(e) => {
          e.preventDefault();
          void save({
            quick_buy_limit: num(v.quick_buy_limit),
            quote_threshold: num(v.quote_threshold),
            quotes_required: num(v.quotes_required),
            bid_threshold: num(v.bid_threshold),
            federal_micro_purchase: num(v.federal_micro_purchase),
            approvers: { quick_buy: v.a_quick, quotes: v.a_quotes, formal: v.a_formal },
            coop_signoff: signoff ?? current.coop_signoff,
          });
        }}
      >
        <h2 className="text-base font-semibold text-navy">Buying rules</h2>
        <p className="mt-1 max-w-2xl text-sm text-slate">{BASIS[current.basis]}</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {field("quick_buy_limit", "Quick-buy limit", "Staff buy under this on a P-card, no quotes.")}
          {field("quote_threshold", "Quotes start at", "Off-contract purchases from here need quotes.")}
          {field("quotes_required", "How many quotes", undefined, false)}
          {field("bid_threshold", "Formal bids start at", "From here the purchase goes to purchasing.")}
          {field("a_quick", "Who approves a quick buy", undefined, false)}
          {field("a_quotes", "Who approves above it", undefined, false)}
          {field("a_formal", "Who approves a formal bid", undefined, false)}
          {field("federal_micro_purchase", "Federal micro-purchase threshold", `For grant or federal money. Left blank, Agora uses $${FEDERAL_MICRO_PURCHASE.toLocaleString("en-US")}, the federal figure (FAR 2.101).`)}
        </div>
        <div className="mt-4">
          <Checkbox checked={signoff ?? current.coop_signoff} onChange={(on) => (setSaved(false), setSignoff(on))} label="Purchasing signs off before anyone buys on a co-op contract" />
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-4">
          <Button type="submit" disabled={busy}>
            Save the rules
          </Button>
          {current.basis === "agency" && (
            <button type="button" disabled={busy} onClick={() => save(null)} className="text-sm font-semibold text-slate hover:text-navy">
              Go back to the {buyer.name in { "City of Riverbend": 1, "Harmon Lake Township": 1, "City of Cedar Bend": 1 } ? "demo" : "typical"} rules
            </button>
          )}
          {saved && <span role="status" className="text-sm text-success-darker">Saved. Requests follow these rules now.</span>}
        </div>
        <ErrorNote message={error} />
      </form>
    </Card>
  );
}
