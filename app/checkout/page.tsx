"use client";

import { offContractLimit, rulesFor } from "@/lib/buying-rules";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { CoopLink } from "@/components/CoopLink";
import { useStore } from "@/components/store";
import { coopOf, isContractLevelUrl, linksOut } from "@/lib/coops";
import { Button, Card, ErrorNote, Loading, RevenueTags, SourcePill, SupplierBadges, money } from "@/components/ui";
import { TRANSACTION_FEE_SOURCES } from "@/lib/revenue_rules";
import type { Order } from "@/lib/types";

export default function CheckoutPage() {
  return (
    <Suspense fallback={<Loading />}>
      <Checkout />
    </Suspense>
  );
}

function Checkout() {
  const params = useSearchParams();
  const router = useRouter();
  const { db, act } = useStore();
  const [qty, setQty] = useState(Number(params.get("qty") ?? 1));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  if (!db) return <Loading />;

  const listing = db.listings.find((l) => l.id === params.get("listing"));
  if (!listing) return <ErrorNote message="That listing isn't in Agora." />;
  const request = db.requests.find((r) => r.id === params.get("request"));
  const supplier = db.suppliers.find((s) => s.id === listing.supplier_id)!;
  const contract = db.contracts.find((c) => c.id === listing.contract_id);
  if (linksOut(db, contract)) {
    const coop = coopOf(db, contract)!;
    return (
      <Card className="mx-auto max-w-xl space-y-3 p-6">
        <h1 className="text-xl font-semibold text-navy">Buy this on {coop.name}</h1>
        <p className="text-sm text-slate">
          {listing.title} is on {contract!.vehicle} {contract!.contract_number}. Agora sends you to the contract on {coop.name}'s site to order, so the purchase stays between your agency, the supplier and the co-op.
        </p>
        <CoopLink contractId={contract!.id} coop={coop.name} hasLink={isContractLevelUrl(contract!.source_url)} listingId={listing.id} requestId={request?.id} size="md" />
      </Card>
    );
  }
  const deptName = request?.parsed.department ?? "Parks and Recreation";
  const dept = db.agency.departments.find((d) => d.name === deptName) ?? db.agency.departments[0];

  const tiers = db.extracted.find((e) => e.id === listing.extracted_item_id)?.tier_pricing ?? [];
  const tier = [...tiers].sort((a, b) => b.min_qty - a.min_qty).find((t) => qty >= t.min_qty);
  const unit = tier?.unit_price ?? listing.unit_price;
  const total = Math.round(unit * qty * 100) / 100;
  const rules = rulesFor(db, db.session.buyer);
  const limit = rules.quick_buy_limit;
  const po = total >= limit;
  const blocked = listing.source === "no_approval" && total >= offContractLimit(rules);

  const place = async () => {
    setBusy(true);
    setError(null);
    try {
      const { order } = await act<{ order: Order }>("placeOrder", { listingId: listing.id, quantity: qty, requestId: request?.id ?? null, department: dept.name });
      router.push(`/orders/${order.id}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <Link href={request ? `/request/${request.id}` : "/"} className="text-xs font-semibold text-slate hover:text-navy">
          ← Back to options
        </Link>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-navy">Checkout</h1>
      </div>

      <Card className="p-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link href={`/product/${listing.id}?qty=${qty}`} className="font-semibold text-navy hover:text-maroon hover:underline">
              {listing.title}
            </Link>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate">
              {supplier.name} <SupplierBadges supplier={supplier} />
            </div>
            <div className="mt-2 flex items-center gap-2 text-xs text-slate">
              <SourcePill source={listing.source} contractId={listing.contract_id} /> {contract?.contract_number} {listing.sku && `· SKU ${listing.sku}`}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-slate" htmlFor="qty">
              Qty
            </label>
            <input id="qty" type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, Number(e.target.value) || 1))} className="w-24 text-right" />
          </div>
        </div>
        <table className="mt-5 w-full text-sm">
          <tbody>
            <tr className="border-t border-navy/5">
              <td className="py-2 text-slate">Unit price{tier && tiers.length > 1 ? ` (${tier.min_qty}+ tier)` : ""}</td>
              <td className="py-2 text-right">
                {money(unit)} / {listing.unit}
              </td>
            </tr>
            <tr className="border-t border-navy/5">
              <td className="py-2 text-slate">Quantity</td>
              <td className="py-2 text-right">{qty}</td>
            </tr>
            <tr className="border-t border-navy/5">
              <td className="py-2 text-slate">Delivery</td>
              <td className="py-2 text-right">{contract?.delivery_terms ?? "Included"}</td>
            </tr>
            <tr className="border-t border-navy/10 text-base font-bold text-navy">
              <td className="py-3">Total</td>
              <td className="py-3 text-right">{money(total)}</td>
            </tr>
          </tbody>
        </table>
      </Card>

      <div className="grid gap-4 md:grid-cols-2">
        <Card className="p-5">
          <div className="text-xs font-semibold text-slate">Deliver to</div>
          {!db.session.buyer ? (
            <>
              <div className="mt-2 text-sm font-semibold text-navy">Your agency</div>
              <div className="text-sm text-slate">Set your agency in the menu to fill in the address</div>
            </>
          ) : db.session.buyer.name !== db.agency.name ? (
            <>
              <div className="mt-2 text-sm font-semibold text-navy">{db.session.buyer.name}</div>
              <div className="text-sm text-slate">Address on file, {db.session.buyer.state}</div>
              <div className="mt-1 text-xs text-steel">Prefilled from your agency profile</div>
            </>
          ) : (
            <>
              <div className="mt-2 text-sm font-semibold text-navy">{dept.name}</div>
              <div className="text-sm text-slate">{dept.address}</div>
              <div className="mt-1 text-xs text-steel">Prefilled from your department</div>
            </>
          )}
        </Card>
        <Card className="p-5">
          <div className="text-xs font-semibold text-slate">Payment</div>
          {po ? (
            <>
              <div className="mt-2 text-sm font-semibold text-navy">Purchase order</div>
              <div className="text-sm text-slate">
                Over your {money(limit, false)} quick-buy limit, so this needs a PO approved by Marcus Reyes, Purchasing Manager.
              </div>
            </>
          ) : (
            <>
              <div className="mt-2 text-sm font-semibold text-navy">P-card ending 4417</div>
              <div className="text-sm text-slate">Under your {money(limit, false)} quick-buy limit. No approval needed.</div>
            </>
          )}
        </Card>
      </div>

      <ErrorNote message={blocked ? `Off-contract purchases of ${money(offContractLimit(rules), false)} or more need quotes first. Choose a contract option, or get the quotes.` : error} />
      <div className="flex flex-wrap items-center justify-end gap-4">
        <span className="flex items-center gap-2 text-xs text-slate">
          <RevenueTags
            options={[...(TRANSACTION_FEE_SOURCES.includes(listing.source) ? [3] : []), ...(!po ? [9] : []), ...(TRANSACTION_FEE_SOURCES.includes(listing.source) || !po ? [1] : [])]}
          />
        </span>
        <Button onClick={place} disabled={busy || blocked} variant={po ? "maroon" : "primary"} className="!px-6 !py-2.5">
          {busy ? "Placing…" : po ? "Send for approval" : `Place order · ${money(total)}`}
        </Button>
      </div>
    </div>
  );
}
