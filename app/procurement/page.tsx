"use client";

import { lineListing, lineSupplier } from "@/lib/orders";
import Link from "next/link";
import { Upload } from "@/components/icons";
import { useEffect } from "react";
import { ActButton } from "@/components/ActButton";
import { useStore } from "@/components/store";
import { goHref } from "@/lib/coops";
import { RenewalRadar } from "@/components/RenewalRadar";
import { PurchasingInbox } from "@/components/PurchasingInbox";
import { CartSummary } from "@/components/CartParts";
import { Badge, Card, IconCircle, LinkButton, Loading, PageTitle, RevenueTags, SourcePill, money } from "@/components/ui";

export default function ProcurementHome() {
  const { db, role, setRole } = useStore();
  useEffect(() => {
    if (role !== "procurement") setRole("procurement");
  }, [role, setRole]);
  if (!db) return <Loading />;

  const pending = db.orders.filter((o) => o.status === "pending_approval");
  const recent = db.orders.filter((o) => o.status !== "pending_approval").slice(0, 5);
  const open = db.solicitations.filter((s) => s.status === "open");
  const awardedUnlisted = db.solicitations.filter((s) => s.status === "awarded" && !s.awarded_listing_id);

  return (
    <div className="space-y-6">
      <PageTitle eyebrow="Purchasing" title="Good morning, Marcus">
        Approvals waiting on you, contracts to bring into Riverbend's marketplace, and where Riverbend's money is going.
      </PageTitle>

      <PurchasingInbox />
      <RenewalRadar />

      <div className="grid gap-4 md:grid-cols-3">
        <Card accent="maroon" className="flex gap-4 p-6 md:col-span-2">
          <IconCircle size="lg">
            <Upload />
          </IconCircle>
          <div className="flex-1">
            <div className="text-lg font-semibold text-navy">
              Add a contract to the marketplace <RevenueTags options={[2]} />
            </div>
            <p className="mt-1 text-sm text-slate">
              Upload a contract and its price list. Items, prices and terms are extracted into listings in minutes, so departments can buy from it today.
            </p>
            <LinkButton href="/contracts/upload?as=procurement" className="mt-3">
              Upload a contract
            </LinkButton>
          </div>
        </Card>
        <Card className="p-5">
          <div className="text-xs font-semibold text-slate">Marketplace today</div>
          <div className="mt-2 text-4xl font-light text-navy">{db.listings.filter((l) => l.marketplace_ids.includes("mkt_riverbend")).length}</div>
          <div className="text-sm text-slate">listings from {db.contracts.filter((c) => c.marketplace_ids.includes("mkt_riverbend")).length} contracts</div>
          <Link href="/procurement/spend" className="mt-3 inline-block text-sm font-semibold text-maroon hover:underline">
            Spend intelligence →
          </Link>
        </Card>
      </div>

      {db.carts.some((c) => c.status === "pending") && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-slate">Carts waiting on you ({db.carts.filter((c) => c.status === "pending").length})</h2>
          <div className="space-y-3">
            {db.carts
              .filter((c) => c.status === "pending")
              .map((c) => (
                <CartSummary key={c.id} cart={c} approver />
              ))}
          </div>
        </section>
      )}

      {db.referrals.length > 0 && (
        <section>
          <h2 className="mb-2 text-sm font-semibold text-slate">Requests to join a co-op contract ({db.referrals.length})</h2>
          <Card className="divide-y divide-navy/5">
            {db.referrals.map((r) => {
              const c = db.contracts.find((x) => x.id === r.contract_id);
              const coop = db.coops.find((x) => x.id === r.coop_id);
              return (
                <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div className="min-w-0">
                    <div className="font-semibold text-navy">
                      {coop?.name} {c?.contract_number ?? r.contract_number}
                      {r.supplier && <span className="font-normal text-slate"> · {r.supplier}</span>}
                    </div>
                    <div className="mt-1 text-sm text-navy">
                      “{r.need}” · fit {r.fit}
                    </div>
                    <div className="text-xs text-slate">
                      {r.agency} isn't on {coop?.name} yet. {c?.eligibility?.requires ? `Needs: ${c.eligibility.requires}.` : ""}
                    </div>
                  </div>
                  {(c?.source_url || r.has_link) && (
                    <a href={goHref(r.contract_id)} target="_blank" rel="noreferrer" className="text-sm font-semibold text-maroon hover:underline">
                      How to join, on {coop?.name} ↗
                    </a>
                  )}
                </div>
              );
            })}
          </Card>
        </section>
      )}

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate">Pending approvals ({pending.length})</h2>
        <Card className="divide-y divide-navy/5">
          {pending.map((o) => {
            const l = lineListing(db, o)!;
            const s = lineSupplier(db, o)!;
            const req = db.requests.find((r) => r.id === o.request_id);
            return (
              <div key={o.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-navy">{o.id}</span>
                    <SourcePill source={l.source} contractId={l.contract_id} />
                  </div>
                  <div className="mt-1 text-sm text-navy">
                    {o.quantity} × {l.title} from {s.name}
                  </div>
                  <div className="text-xs text-slate">
                    {o.department} · Dana Whitfield{req ? ` · “${req.raw_text}”` : ""}
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-lg font-bold text-navy">{money(o.total)}</span>
                  <ActButton action="approveOrder" args={{ orderId: o.id }}>Approve PO</ActButton>
                </div>
              </div>
            );
          })}
          {!pending.length && <div className="p-5 text-sm text-slate">Nothing waiting. Purchases under $10K on contract don't need you.</div>}
        </Card>
      </section>

      <div className="grid gap-6 md:grid-cols-2">
        <section>
          <h2 className="mb-2 text-sm font-semibold text-slate">Solicitations</h2>
          <Card className="divide-y divide-navy/5">
            {awardedUnlisted.map((s) => (
              <Link key={s.id} href="/solicitations" className="flex items-center justify-between gap-3 p-4 hover:bg-tint/50">
                <span className="text-sm text-navy">{s.title}</span>
                <Badge tone="green">Awarded · ready to list</Badge>
              </Link>
            ))}
            {open.map((s) => (
              <Link key={s.id} href="/solicitations" className="flex items-center justify-between gap-3 p-4 hover:bg-tint/50">
                <span className="text-sm text-navy">{s.title}</span>
                <Badge tone="amber">Open</Badge>
              </Link>
            ))}
          </Card>
        </section>
        <section>
          <h2 className="mb-2 text-sm font-semibold text-slate">Recent orders</h2>
          <Card className="divide-y divide-navy/5">
            {recent.map((o) => {
              const l = lineListing(db, o)!;
              return (
                <div key={o.id} className="flex items-center justify-between gap-3 p-4 text-sm">
                  <span className="text-navy">
                    {o.id} · {l.title}
                  </span>
                  <span className="font-semibold">{money(o.total)}</span>
                </div>
              );
            })}
            {!recent.length && <div className="p-4 text-sm text-slate">No orders yet this session.</div>}
          </Card>
        </section>
      </div>
    </div>
  );
}
