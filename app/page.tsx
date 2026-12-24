"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BlueprintBackdrop, SearchFrame } from "@/components/BlueprintBackdrop";
import { BuyerPicker } from "@/components/BuyerPicker";
import { FrontDoor } from "@/components/FrontDoor";
import { EXAMPLE_REQUEST, HeroPreview } from "@/components/HeroPreview";
import { Arrow, Search } from "@/components/icons";
import { useStore } from "@/components/store";
import { useTotals } from "@/components/totals";
import { ErrorNote, Loading } from "@/components/ui";
import type { Request } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { EXAMPLES, fromSearch, requestKind, toSearch, type FrontDoorUrl } from "@/lib/front-door";

export default function Home() {
  const { db, act, role, setRole } = useStore();
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const totals = useTotals();
  const input = useRef<HTMLInputElement>(null);
  // The guided search, when the address holds a request (/?q=…). Back and forward move between it and the hero.
  const [door, setDoor] = useState<{ url: FrontDoorUrl; key: number } | null>(null);
  useEffect(() => {
    const sync = () => setDoor((d) => {
      const url = fromSearch(window.location.search);
      return url ? { url, key: (d?.key ?? 0) + 1 } : null;
    });
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const openDoor = (need: string) => {
    window.history.pushState(null, "", `/${toSearch({ need })}`);
    setDoor((d) => ({ url: { need }, key: (d?.key ?? 0) + 1 }));
    window.scrollTo(0, 0);
  };

  useEffect(() => {
    if (role !== "buyer") setRole("buyer");
  }, [role, setRole]);

  if (!db) return <Loading />;

  const submit = async (q: string) => {
    if (!q.trim()) {
      input.current?.focus();
      return;
    }
    // Products are narrowed here first; software, services and construction go to the results page and its contracts.
    if (requestKind(q) === "product") return openDoor(q.trim());
    setBusy(true);
    setError(null);
    try {
      const { request, needsPreference } = await act<{ request: Request; needsPreference: boolean }>("createRequest", { text: q });
      router.push(`/request/${request.id}${needsPreference ? "?ask=1" : ""}`);
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  };

  if (door)
    return (
      <FrontDoor
        key={door.key}
        initial={door.url}
        onNewSearch={(need) => {
          if (need) {
            if (requestKind(need) === "product") return openDoor(need);
            window.history.pushState(null, "", "/");
            setDoor(null);
            return void submit(need);
          }
          window.history.pushState(null, "", "/");
          setDoor(null);
          setText("");
        }}
      />
    );

  const categories = CATEGORIES.map((c) => ({ c, count: new Set(db.listings.filter((l) => l.category === c).map((l) => l.family ?? l.id)).size + (totals?.categories.find((x) => x.name === c)?.products ?? 0) }))
    .filter((x) => x.count > 0 && x.c !== "Other")
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);
  const buyer = db.session.buyer;

  return (
    <div className="pb-8">
      {/* Hero: who's buying, one box, one button. Full bleed, out of main's padding. */}
      <section className="relative -mt-8 mx-[calc(50%-50vw)] overflow-hidden bg-brand px-5 pb-16 pt-14 sm:pb-24 sm:pt-20">
        <BlueprintBackdrop />
        <div className="relative mx-auto max-w-3xl">
          <h1 className="text-balance text-center font-heading text-heading-2xl font-bold leading-[1.12] text-onbrand sm:text-heading-3xl">The easiest compliant way to buy it</h1>
          <p className="mx-auto mt-4 max-w-2xl text-balance text-center text-body-md leading-relaxed text-onbrand-soft sm:text-body-lg">
            Say what the agency needs. Agora says who can buy it, under which contract, and what happens next.
          </p>
          <div className="mt-10">
            {/* The agency decides the answer, so it sits with the question. Optional, and kept in this browser. */}
            <div className="mb-3 flex flex-wrap items-center gap-x-2 text-ui-2xs text-onbrand-soft">
              <span>
                Buying for <strong className="font-bold text-onbrand">{buyer ? `${buyer.name}, ${buyer.state}` : "any agency"}</strong>
              </span>
              <button type="button" onClick={() => setPicking(!picking)} aria-expanded={picking} className="inline-flex min-h-[44px] items-center px-1 font-bold text-onbrand underline underline-offset-4 hover:no-underline">
                {picking ? "Close" : buyer ? "Change" : "Select your agency"}
              </button>
            </div>
            <SearchFrame working={busy}>
              <form
                className="flex flex-col gap-2 bg-white p-1.5 focus-within:outline focus-within:outline-4 focus-within:outline-focus sm:flex-row sm:items-center sm:pl-4"
                onSubmit={(e) => {
                  e.preventDefault();
                  submit(text);
                }}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2 pl-2.5 sm:pl-0">
                  <Search className="h-5 w-5 shrink-0 text-base-dark" />
                  <input
                    ref={input}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="What do you need to buy?"
                    className="min-w-0 flex-1 !border-0 !bg-white !px-1 !py-3.5 !text-body-sm !text-ink !shadow-none !outline-none !ring-0 placeholder:!text-base-dark"
                    aria-label="What are you looking to buy?"
                  />
                </div>
                <button
                  type="submit"
                  disabled={busy}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 self-stretch bg-primary px-5 py-3.5 text-ui-xs font-bold text-white transition hover:bg-primary-dark active:bg-primary-darker disabled:opacity-70 sm:px-6 sm:py-0"
                >
                  {busy ? "Checking…" : "Find how to buy it"} <Arrow className="hidden h-4 w-4 sm:block" />
                </button>
              </form>
            </SearchFrame>
            <p className="mt-3 text-center text-ui-2xs text-onbrand-soft">
              Have a long email or files?{" "}
              <Link href="/brief" className="inline-flex min-h-[44px] items-center font-bold text-onbrand underline underline-offset-4 hover:no-underline">
                Turn them into an email and a document to send
              </Link>
            </p>
            {totals && <p className="mt-1 text-center text-ui-3xs tabular-nums text-onbrand-soft">Checks {totals.contracts.toLocaleString()} current contracts from {totals.suppliers.toLocaleString()} suppliers</p>}
          </div>
          {picking && (
            <div className="mt-4 text-left">
              <BuyerPicker compact onDone={() => setPicking(false)} onClose={() => setPicking(false)} />
            </div>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {EXAMPLES.map((e) => (
              <button
                key={e}
                onClick={() => submit(e)}
                disabled={busy}
                className="inline-flex min-h-[40px] items-center rounded-full border border-onbrand/40 bg-onbrand/5 px-3.5 text-ui-2xs text-onbrand transition hover:border-onbrand/80 hover:bg-onbrand/15 disabled:opacity-60"
              >
                {e}
              </button>
            ))}
          </div>
          <div className="mx-auto mt-3 max-w-xl">
            <ErrorNote message={error} />
          </div>
        </div>
      </section>

      {/* What comes back, shown rather than told. */}
      <section className="mt-14 grid grid-cols-1 items-center gap-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] md:gap-14">
        <div>
          <h2 className="text-heading-xl font-bold leading-tight text-ink">One request in. The answer and the paperwork out.</h2>
          <p className="mt-3 text-body-sm leading-relaxed text-base-darker">
            Agora reads the request, checks the agency&apos;s buying rules and the contracts it can use, and drafts what the purchase needs.
          </p>
          <p className="mt-3 text-body-sm leading-relaxed text-base-darker">When purchasing has to step in, the request reaches them with the details already filled in.</p>
          <Link href="/guide#verdict" className="mt-3 inline-flex min-h-[44px] items-center gap-1 text-ui-xs font-bold text-primary hover:underline">
            See the four possible answers <Arrow className="h-4 w-4" />
          </Link>
        </div>
        <HeroPreview db={db} onRun={() => submit(EXAMPLE_REQUEST)} />
      </section>

      {/* For anyone who would rather look around: one row. */}
      <section className="mt-14">
        <div className="flex items-end justify-between gap-4">
          <h2 className="text-heading-lg font-bold text-ink">Browse by category</h2>
          <Link href="/browse" className="text-ui-xs font-bold text-primary hover:underline">
            See everything
          </Link>
        </div>
        <div className="mt-4 grid grid-cols-2 border-l border-t border-base-lighter sm:grid-cols-3 lg:grid-cols-6">
          {categories.map(({ c, count }) => (
            <Link key={c} href={`/browse?cat=${encodeURIComponent(c)}`} className="group border-b border-r border-base-lighter bg-white px-4 py-3.5 no-underline hover:bg-primary-lighter/40">
              <span className="block text-ui-2xs font-bold text-ink group-hover:text-primary">{c}</span>
              <span className="block text-ui-3xs tabular-nums text-base-dark">{count.toLocaleString()} products</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
