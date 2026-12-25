"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BlueprintBackdrop, SearchFrame } from "@/components/BlueprintBackdrop";
import { BuyerPicker } from "@/components/BuyerPicker";
import { FrontDoor } from "@/components/FrontDoor";
import { HomeStory } from "@/components/HomeStory";
import { Arrow, Search } from "@/components/icons";
import { useStore } from "@/components/store";
import { useTotals, type Totals } from "@/components/totals";
import { ErrorNote, Loading } from "@/components/ui";
import type { Story } from "@/lib/story";
import type { Request } from "@/lib/types";
import { EXAMPLES, fromSearch, requestKind, toSearch, type FrontDoorUrl } from "@/lib/front-door";
import { BUYER_PRESETS } from "@/lib/vehicles";

const RIVERBEND = BUYER_PRESETS.find((p) => p.buyer.name === "City of Riverbend")!.buyer;
/** The examples a phone shows: a product, software and a service. */
const ON_PHONE = new Set([0, 3, 4]);

/** The home page. The server sends it whole, story and all, so it can be read before the store loads (app/page.tsx). `asked`
 * is true when the address already holds a request, which opens the guided search instead. */
export function Home({ asked, held, story }: { asked: boolean; held: Totals; story: Story }) {
  const { db, act, role, setRole } = useStore();
  const router = useRouter();
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [picking, setPicking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const totals = useTotals() ?? held;
  const input = useRef<HTMLInputElement>(null);
  // The guided search, when the address holds a request (/?q=…). Back and forward move between it and the hero.
  const [door, setDoor] = useState<{ url: FrontDoorUrl; key: number } | null>(null);
  const [ready, setReady] = useState(!asked);
  const submitRef = useRef<(q: string) => Promise<void>>(async () => {});
  useEffect(() => {
    const sync = () => setDoor((d) => {
      const url = fromSearch(window.location.search);
      return url ? { url, key: (d?.key ?? 0) + 1 } : null;
    });
    // A search sent before this page's script loaded arrives as an address (the form's own action). Software, services and
    // construction still go to the results page.
    const early = fromSearch(window.location.search);
    // A link from a rules page names the government: /?q=chairs&for=City+of+Aurora&state=CO.
    const asks = new URLSearchParams(window.location.search);
    if (early && asks.has("for")) {
      window.history.replaceState(null, "", "/");
      setText(early.need);
      void submitRef.current(`${early.need} for the ${asks.get("for")}, ${asks.get("state") ?? ""}`);
    } else if (early && !early.filters && requestKind(early.need) !== "product") {
      window.history.replaceState(null, "", "/");
      setText(early.need);
      void submitRef.current(early.need);
    } else sync();
    setReady(true);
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

  const submit = async (typed: string) => {
    if (!typed.trim()) {
      input.current?.focus();
      return;
    }
    // "A chair for the City of Aurora, Colorado" says who is buying, and that decides the answer.
    const q = await agencyFrom(typed);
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

  /** Sets the government a request names, and returns the request without it. */
  const agencyFrom = async (typed: string) => {
    if (!/\b(city|town|village|borough|county|township|parish|isd|cisd|school district|public schools)\b/i.test(typed)) return typed;
    setBusy(true);
    try {
      const got = await fetch(`/api/directory?${new URLSearchParams({ in: typed, state: db?.session.buyer?.state ?? "" })}`).then((r) => (r.ok ? r.json() : null));
      if (!got?.named) return typed;
      await act("setBuyer", { buyer: got.named.buyer });
      return (got.named.rest as string) || typed;
    } catch {
      return typed;
    } finally {
      setBusy(false);
    }
  };

  submitRef.current = submit;

  if (!ready || (door && !db)) return <Loading />;

  if (door)
    return (
      <FrontDoor
        key={door.key}
        initial={door.url}
        onNewSearch={(need) => {
          if (need) {
            if (requestKind(need) !== "product") {
              window.history.pushState(null, "", "/");
              setDoor(null);
            }
            return void submitRef.current(need);
          }
          window.history.pushState(null, "", "/");
          setDoor(null);
          setText("");
        }}
      />
    );

  const buyer = db?.session.buyer;

  return (
    <div className="pb-8">
      {/* Hero: who's buying, one box, one button. Full bleed, out of main's padding. */}
      <section className="relative -mt-8 mx-[calc(50%-50vw)] overflow-hidden bg-brand px-5 pb-10 pt-10 sm:pb-24 sm:pt-20">
        <BlueprintBackdrop />
        <div className="relative mx-auto max-w-3xl">
          <h1 className="text-balance text-center font-heading text-heading-2xl font-bold leading-[1.12] text-onbrand sm:text-heading-3xl">The easiest compliant way to buy it</h1>
          <p className="mx-auto mt-4 max-w-2xl text-balance text-center text-body-md leading-relaxed text-onbrand-soft sm:text-body-lg">
            Say what the agency needs. Agora finds the contract, writes the paperwork and sets up the order.
          </p>
          <div className="mt-6 sm:mt-10">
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
                action="/"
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
                    name="q"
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
                  {busy ? "Checking…" : "Get it bought"} <Arrow className="hidden h-4 w-4 sm:block" />
                </button>
              </form>
            </SearchFrame>
            <p className="mt-3 text-center text-ui-2xs text-onbrand-soft">
              Have a long email or files?{" "}
              <Link href="/brief" className="inline-flex min-h-[44px] items-center font-bold text-onbrand underline underline-offset-4 hover:no-underline">
                Turn them into an email and a document to send
              </Link>
            </p>
            <p className="mt-1 text-center text-ui-3xs tabular-nums text-onbrand-soft">Nothing is ordered until you say so.</p>
          </div>
          {picking && (
            <div className="mt-4 text-left">
              <BuyerPicker compact onDone={() => setPicking(false)} onClose={() => setPicking(false)} />
            </div>
          )}
          <div className="mt-6 flex flex-wrap justify-center gap-2.5">
            {/* A phone shows three, so the story starts on the first swipe. */}
            {EXAMPLES.map((e, i) => (
              <button
                key={e}
                onClick={() => submit(e)}
                disabled={busy}
                className={`${ON_PHONE.has(i) ? "inline-flex" : "hidden sm:inline-flex"} min-h-[44px] items-center rounded-full border border-onbrand/40 bg-onbrand/5 px-3.5 text-ui-2xs text-onbrand transition hover:border-onbrand/80 hover:bg-onbrand/15 disabled:opacity-60`}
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

      <HomeStory
        story={story}
        totals={totals}
        asCity={!db?.session.buyer}
        onSearch={(q) => {
          setText(q);
          void submit(q);
        }}
        onTry={async (q) => {
          setText(q);
          // With no agency set, an example runs as the city it comes from, so it gives the answer the page shows.
          if (!db?.session.buyer) await act("setBuyer", { buyer: RIVERBEND }).catch(() => undefined);
          void submit(q);
        }}
        onTop={() => {
          window.scrollTo(0, 0);
          input.current?.focus({ preventScroll: true });
        }}
      />
    </div>
  );
}
