"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { post, useStore } from "./store";
import { Card } from "./ui";

/** Requests whose maker wasn't sure who pays: purchasing answers the grant question. Shown to signed-in people. */
export function FundingInbox() {
  const { db, user } = useStore();
  const [items, setItems] = useState<{ id: string; text: string; sent_at: string }[]>([]);
  const buyer = db?.session.buyer?.name ?? "";
  useEffect(() => {
    if (!user) return setItems([]);
    post<typeof items>("/api/act", { action: "purchasingInbox" })
      .then(setItems)
      .catch(() => setItems([]));
  }, [buyer, user]);
  if (!items.length) return null;
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-slate">Is this grant or federal money? ({items.length})</h2>
      <Card className="divide-y divide-navy/5">
        {items.map((r) => (
          <div key={r.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
            <div className="min-w-0">
              <div className="font-semibold text-navy">{r.text}</div>
              <div className="text-xs text-slate">The requester wasn't sure. Asked {new Date(r.sent_at).toLocaleDateString("en-US", { month: "long", day: "numeric" })}.</div>
            </div>
            <Link href={`/request/${r.id}/packet`} className="text-sm font-semibold text-primary">
              Open the packet →
            </Link>
          </div>
        ))}
      </Card>
    </section>
  );
}
