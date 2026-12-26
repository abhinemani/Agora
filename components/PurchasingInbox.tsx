"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FundingAnswer, PurchasingReview } from "@/lib/types";
import { longDate } from "./PurchasingReview";
import { post, useStore } from "./store";
import { Badge, Card, money } from "./ui";

interface Item {
  id: string;
  text: string;
  sent_at: string;
  funding: FundingAnswer | null;
  review: PurchasingReview | null;
}

interface Inbox {
  /** Why this account can't read it, when it can't. */
  closed: string | null;
  items: Item[];
}
const EMPTY: Inbox = { closed: null, items: [] };

/** Requests departments sent to purchasing: the ones waiting, then the latest answered. Shown to the agency's own staff. */
export function PurchasingInbox() {
  const { db, user } = useStore();
  const [{ items, closed }, setInbox] = useState<Inbox>(EMPTY);
  const buyer = db?.session.buyer?.name ?? "";
  useEffect(() => {
    if (!user) return setInbox(EMPTY);
    post<Inbox>("/api/act", { action: "purchasingInbox" })
      .then(setInbox)
      .catch(() => setInbox(EMPTY));
  }, [buyer, user]);
  if (closed)
    return (
      <section aria-label="Requests from departments">
        <h2 className="mb-2 text-sm font-semibold text-slate">Requests from departments</h2>
        <Card className="p-5 text-sm text-navy">{closed}</Card>
      </section>
    );
  if (!items.length) return null;
  const waiting = items.filter((r) => !r.review?.decision);
  const answered = items.filter((r) => r.review?.decision).slice(0, 5);
  return (
    <section aria-label="Requests from departments" data-inbox>
      <h2 className="mb-2 text-sm font-semibold text-slate">Requests from departments ({waiting.length} waiting)</h2>
      <Card className="divide-y divide-navy/5">
        {[...waiting, ...answered].map((r) => {
          const d = r.review?.decision;
          const route = d?.route ?? r.review?.route;
          return (
            <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-navy">{r.text}</span>
                  {d && <Badge tone={d.answer === "approved" ? "green" : "amber"}>{d.answer === "approved" ? "Approved" : "Sent back"}</Badge>}
                  {!d && r.funding === "not_sure" && <Badge tone="amber">Is this grant or federal money?</Badge>}
                </div>
                {route && (
                  <div className="mt-1 text-sm text-navy">
                    {route.label}
                    {route.total !== null ? `: ${money(route.total)}` : ""}
                    {route.contract ? `, ${route.contract}` : route.supplier ? `, ${route.supplier}` : ""}
                  </div>
                )}
                {!d && r.review?.note && <div className="mt-1 text-sm text-navy">“{r.review.note}”</div>}
                <div className="mt-1 text-xs text-slate">
                  {d ? `Answered by ${d.by} ${longDate(d.at)}.` : `${r.review?.sent_by ? `Sent by ${r.review.sent_by}` : "The requester wasn't sure who pays. Sent"} ${longDate(r.sent_at)}.`}
                </div>
              </div>
              <Link href={`/request/${r.id}/packet`} className="inline-flex min-h-[44px] items-center text-sm font-semibold text-primary">
                {d ? "Open the packet" : "Review and answer"}
              </Link>
            </div>
          );
        })}
      </Card>
    </section>
  );
}
