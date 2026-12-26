"use client";

// Under the answer on a request: every way this government could buy this thing without running a bid, what each takes and
// what rules it out (lib/buy-routes.ts). Shown on the guided search and the results page alike.

import Link from "next/link";
import { useEffect, useState } from "react";
import type { FittedRoute } from "@/lib/buy-routes";
import { theGov } from "@/lib/route-words";
import type { Buyer } from "@/lib/types";
import { RouteCard } from "./RouteCard";

interface Answer {
  fits: FittedRoute[];
  read: boolean;
  state: string;
  page: string;
}

export function WaysToBuy({ buyer, item, total }: { buyer: Buyer | null; item: string; total: number | null }) {
  const [got, setGot] = useState<Answer | null>(null);
  const [all, setAll] = useState(false);
  const { name, state, entity_type: entity } = buyer ?? {};
  useEffect(() => {
    if (!name || !state) return void setGot(null);
    let live = true;
    const q = new URLSearchParams({ name, state, entity: entity ?? "", item, total: total === null ? "" : String(total) });
    fetch(`/api/ways?${q}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => live && setGot(j))
      .catch(() => {});
    return () => void (live = false);
  }, [name, state, entity, item, total]);
  if (!got || !name) return null;
  const link = "inline-flex min-h-[44px] items-center text-ui-xs font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
  if (!got.fits.length)
    return (
      <p className="border border-base-light bg-white px-5 py-3 text-ui-xs text-ink">
        Agora hasn&apos;t read {theGov(name)}&apos;s own code yet.{" "}
        <Link href={got.page} className={link}>
          See what {got.state} law allows
        </Link>
      </p>
    );
  const open = got.fits.filter((f) => f.fit !== "closed");
  const count = (fit: FittedRoute["fit"], word: string) => {
    const n = got.fits.filter((f) => f.fit === fit).length;
    return n ? `${n} ${word}` : null;
  };
  const shown = all ? got.fits : open.slice(0, 4);
  return (
    <details data-ways className="group/ways border border-base-light bg-white">
      <summary className="flex min-h-[52px] cursor-pointer list-none items-center gap-4 px-5 py-3 hover:bg-base-lightest [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block text-body-sm font-bold text-ink">Every way to buy it without a bid</span>
          <span className="block text-ui-2xs text-base-dark">
            {[count("open", "open"), count("if", "with a condition")].filter(Boolean).join(", ") || "None open"}
          </span>
        </span>
        <span aria-hidden className="shrink-0 text-ui-xs font-bold text-primary group-open/ways:hidden">Show</span>
        <span aria-hidden className="hidden shrink-0 text-ui-xs font-bold text-primary group-open/ways:inline">Hide</span>
      </summary>
      <div className="px-4 pb-3 sm:px-5">
        <p className="text-ui-xs text-base-darker">{got.read ? `From ${theGov(name)}'s own rules, with ${got.state} law where they are silent.` : `From ${got.state} law. Agora hasn't read ${theGov(name)}'s own rules, which can be stricter.`}</p>
      </div>
      <div className="border-t border-base-lighter">
        {shown.map((f) => (
          <RouteCard key={f.id} route={f} fit={f.fit} why={f.why} watch={f.watch} label={f.gov ?? `${got.state} law`} />
        ))}
      </div>
      <div className="flex flex-wrap gap-x-6 border-t border-base-lighter px-4 sm:px-5">
        {shown.length < got.fits.length && (
          <button type="button" className={link} onClick={() => setAll(true)}>
            Show all {got.fits.length}, with what is closed
          </button>
        )}
        <Link href={got.page} className={link}>
          {got.read ? `All of ${theGov(name)}'s rules` : `All of ${got.state}'s rules`}
        </Link>
      </div>
    </details>
  );
}
