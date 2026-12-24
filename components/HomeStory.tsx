"use client";

// Everything under the home page's search: what comes back, what is already under contract, why to believe it, who is behind it
// and what to do next. Designed at phone width first. It all arrives with the page (lib/story.ts): nothing here waits for the
// store or draws itself later. Counts come from the data; an invented record says so.

import Link from "next/link";
import { useRef, useState } from "react";
import type { Shelf, Story } from "@/lib/story";
import { HeroPreview } from "./HeroPreview";
import { Arrow } from "./icons";
import type { Totals } from "./totals";
import { Button } from "./ui";

const BAND = "relative mx-[calc(50%-50vw)] px-5 py-12 sm:py-24";
const H2 = "text-balance font-heading text-heading-xl font-bold leading-[1.12] sm:text-heading-2xl";
const LEAD = "max-w-[34em] text-body-md leading-relaxed";
/** NCPP RFP Tracking Project, August 16, 2024, page 8: "the average amount of personnel hours that it takes to complete a project
 * is 87.1 hours". Read December 24, 2026. */
const STUDY = "https://rothiams.com/wp-content/uploads/2024/10/Tracking-the-Cost-of-an-RFP_FINAL_08.2024-1-1.pdf";
const INTRO =
  "Type what your agency needs to buy, and Agora says who can buy it and under which contract. It's free, and still early, so check its answers with purchasing: agora.ethoslabs.us";

/** Signed by the product owner, who approved these words on December 24, 2026. Don't reword it without the owner's yes. */
const LETTER = [
  "When I started at Code for America, we were a staff of three with a simple idea: put good technologists inside city halls and see what they could fix. We built tools for permits, for benefits, and for public records.",
  "Then I went to work inside city hall myself. As Los Angeles’ first Chief Data Officer, I helped publish more than 400 datasets from over 20 departments, and the city was ranked first in the country for open data. I’m proud of that. But putting something online doesn’t make it easy to use.",
  "Cooperative contracts have the same problem. Someone has already run the competition, and a small city can often use the result. The hard part is finding the right contract and showing you’re allowed to buy from it.",
  "The places with the least help worry me most. At Euna Solutions, I started a sales team just for small cities and counties, because most vendors overlook them. They have purchasing rules to follow too, with far fewer people to work them out.",
  "For most of my career, software couldn’t read a thousand pages alongside a buyer. Now it can. It still shouldn’t make up a price, and a person should still make the call.",
  "That’s Agora. Tell it what you need to buy, and it shows you the contracts that cover it and what your rules ask for. When it doesn’t have a price, it says so. If it gets something wrong, I’d like to know.",
];

export function HomeStory({ story, totals, onSearch, onTop }: { story: Story; totals: Totals; onSearch: (request: string) => void; onTop: () => void }) {
  return (
    <div data-story>
      <Answer story={story} onSearch={onSearch} />
      <Contracts shelves={story.shelves} totals={totals} onSearch={onSearch} />
      <Proof />
      <Maker />
      <Next onTop={onTop} />
    </div>
  );
}

/** What comes back: the product, straight after the search. */
function Answer({ story, onSearch }: { story: Story; onSearch: (request: string) => void }) {
  return (
    <section className={`${BAND} bg-white text-ink`}>
      <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-x-20 lg:gap-y-0">
        <div className="lg:self-end">
          <h2 className={H2}>Ask in plain words. Get one answer.</h2>
        </div>
        {story.worked && (
          <div className="lg:col-start-2 lg:row-span-2 lg:row-start-1">
            <HeroPreview worked={story.worked} onRun={() => onSearch(story.worked!.request)} />
          </div>
        )}
        <div className="lg:mt-8 lg:self-start">
          <ul className="space-y-2 text-body-md font-bold">
            {["Follows the agency's rules", "Drafts the paperwork", "Leaves the decision to a person"].map((t) => (
              <li key={t} className="flex items-center gap-3">
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 bg-primary" />
                {t}
              </li>
            ))}
          </ul>
          <Link href="/guide#verdict" className="mt-4 inline-flex min-h-[44px] items-center gap-1.5 text-ui-xs font-bold text-primary hover:underline">
            See the four possible answers <Arrow className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

const SHOWN = 5;
const cap = (s: string) => s[0].toUpperCase() + s.slice(1);

/** What is already under contract for one thing, and how many separate programs a buyer would have to look through. */
function Contracts({ shelves, totals, onSearch }: { shelves: Shelf[]; totals: Totals; onSearch: (request: string) => void }) {
  const [at, setAt] = useState(0);
  const s = shelves[at];
  const most = s ? Math.max(...s.programs.map((p) => p.contracts)) : 1;
  const more = s ? s.programs.slice(SHOWN) : [];
  return (
    <section className={`${BAND} bg-brand-sky text-brand-deep`}>
      <div className="mx-auto max-w-6xl">
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-20">
          <div>
            <h2 className={H2}>
              <span className="block text-balance">There&apos;s often a contract already.</span> <span className="block text-balance">Finding it is the hard part.</span>
            </h2>
            <p className={`${LEAD} mt-4`}>
              Agora checks <b>{totals.programs} programs</b> in one search.
            </p>
          </div>
          {s && (
            <div>
              <div role="group" aria-label="Choose something to buy" className="flex flex-wrap gap-2">
                {shelves.map((x, i) => (
                  <button
                    key={x.item}
                    type="button"
                    aria-pressed={i === at}
                    onClick={() => setAt(i)}
                    className={`min-h-[44px] border-2 border-brand-deep px-3 text-ui-xs font-bold ${i === at ? "bg-brand-deep text-onbrand" : "bg-transparent text-brand-deep hover:bg-onbrand/40"}`}
                  >
                    {cap(x.item)}
                  </button>
                ))}
              </div>
              <div className="mt-4 bg-onbrand p-5 sm:p-7" aria-live="polite">
                <p className="font-heading text-heading-lg font-bold leading-snug">
                  {s.contracts} contracts, in {s.programs.length} separate places.
                </p>
                <ul className="mt-4 space-y-3">
                  {s.programs.slice(0, SHOWN).map((p) => (
                    <li key={p.name}>
                      <div className="flex items-baseline justify-between gap-3 text-ui-xs">
                        <span className="min-w-0">
                          <b>{p.name}</b>
                          {p.state && <span className="text-ui-2xs"> · {p.state}&apos;s own</span>}
                        </span>
                        <span className="shrink-0 font-bold tabular-nums">{p.contracts}</span>
                      </div>
                      <div aria-hidden="true" className="mt-1 h-2 bg-brand-sky/40">
                        <div className="h-full min-w-[4px] bg-brand-deep" style={{ width: `${(100 * p.contracts) / most}%` }} />
                      </div>
                    </li>
                  ))}
                </ul>
                {more.length > 0 && (
                  <p className="mt-4 text-ui-2xs">
                    And {more.length} more {more.length === 1 ? "program" : "programs"}.
                  </p>
                )}
                <Button className="mt-5 min-h-[48px] w-full" onClick={() => onSearch(s.item)}>
                  Search for {s.item}
                </Button>
                <p className="mt-3 text-ui-3xs">Current contracts named for it, one per supplier. Not all are open to every agency.</p>
              </div>
            </div>
          )}
        </div>
        <div className="mt-10 flex flex-wrap items-baseline gap-x-5 gap-y-1 border-t-2 border-brand-deep/25 pt-7 lg:mt-14">
          <p className="font-heading text-heading-3xl font-bold leading-none">87 hours</p>
          <p className="text-body-md">
            of staff time to run a new bid, on average.{" "}
            <a href={STUDY} className="inline-block text-ui-2xs font-bold underline underline-offset-4 hover:no-underline">
              From 39 bids, in a 2024 study sponsored by a co-op purchasing association
            </a>
          </p>
        </div>
      </div>
    </section>
  );
}

const CHECK: [string, "Yes" | "Not confirmed", string][] = [
  ["Open to the agency", "Yes", "The city is a member of the co-op."],
  ["Competitively awarded", "Yes", "Quoted from page 1 of the award."],
  ["Others may use it", "Yes", "Quoted from page 14, section 9."],
  ["In term", "Yes", "Runs to June 30, 2028."],
  ["The state's rule", "Not confirmed", "Allowed, with steps purchasing should check."],
];

function Proof() {
  return (
    <section className={`${BAND} bg-brand-sand text-brand-deep`}>
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-20">
        <div className="order-2 lg:order-1">
          <div className="mx-auto max-w-md bg-onbrand px-6 py-7 shadow-4 sm:px-8">
            <h3 className="font-heading text-heading-lg font-bold">Can we use this contract?</h3>
            <p className="mt-1 border-b-2 border-brand-deep pb-4 text-ui-2xs">An office furniture contract, five questions</p>
            <ul>
              {CHECK.map(([q, a, why]) => (
                <li key={q} className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-4 border-b border-brand-deep/20 py-3 text-ui-xs">
                  <span className="font-bold">{q}</span>
                  <span className={a === "Yes" ? "font-bold" : "bg-brand-box px-2 font-bold"}>{a}</span>
                  <span className="col-span-2 mt-0.5 text-ui-2xs">{why}</span>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-ui-2xs">An invented contract, checked the way Agora checks a real one.</p>
          </div>
        </div>
        <div className="order-1 lg:order-2">
          <h2 className={H2}>It shows its sources, and says when it isn&apos;t sure.</h2>
          <Link href="/data" className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-ui-xs font-bold underline underline-offset-4 hover:no-underline">
            See where the data comes from <Arrow className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function Maker() {
  return (
    <section className={`${BAND} bg-brand text-onbrand`}>
      <div className="mx-auto max-w-6xl">
        <h2 className={H2}>I&apos;ve worked on both sides of the counter.</h2>
        <p className="mt-5 max-w-[36em] text-body-md leading-relaxed">{LETTER[0]}</p>
        {/* The rest is one tap away: the letter is whole, and the page stays short. */}
        <details className="group mt-3">
          <summary className="inline-flex min-h-[48px] cursor-pointer list-none items-center font-bold underline underline-offset-4 hover:no-underline [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">Read the rest of the letter</span>
            <span className="hidden group-open:inline">Close the letter</span>
          </summary>
          <div className="mt-3 max-w-[36em] text-body-md leading-relaxed">
            {LETTER.slice(1).map((p) => (
              <p key={p} className="mb-5">
                {p}
              </p>
            ))}
          </div>
        </details>
        <p className="mt-3 font-heading text-heading-md font-bold">Abhi Nemani</p>
        <p className="mt-1 text-ui-2xs leading-relaxed text-onbrand-soft">Code for America, City of Los Angeles, City of Sacramento, Euna Solutions</p>
      </div>
    </section>
  );
}

function Next({ onTop }: { onTop: () => void }) {
  const [copied, setCopied] = useState<"yes" | "select" | null>(null);
  const intro = useRef<HTMLParagraphElement>(null);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(INTRO);
      setCopied("yes");
    } catch {
      if (intro.current) window.getSelection()?.selectAllChildren(intro.current);
      setCopied("select");
    }
    setTimeout(() => setCopied(null), 2500);
  };
  return (
    <section className={`${BAND} -mb-[6.5rem] bg-brand-sky text-brand-deep`}>
      <div className="mx-auto max-w-6xl">
        <div className="grid items-center gap-12 md:grid-cols-2 md:gap-14">
          <div>
            <h2 className={H2}>Start with the next thing on the list.</h2>
            <p className={`${LEAD} mt-3`}>Free, and no account needed.</p>
            <Button className="mt-6 min-h-[52px] px-7" onClick={onTop}>
              Find how to buy it
            </Button>
          </div>
          <div className="bg-onbrand p-6 sm:p-9">
            <h3 className="font-heading text-heading-md font-bold">Know someone who buys for a city?</h3>
            <p className="mt-1.5 text-body-sm">Send them this.</p>
            <p ref={intro} className="mt-4 bg-brand-sky/30 p-4 text-body-sm leading-relaxed">
              {INTRO}
            </p>
            <Button className="mt-5 min-h-[44px]" onClick={copy}>
              <span role="status">{copied === "yes" ? "Copied" : copied === "select" ? "Selected, now copy it" : "Copy the message"}</span>
            </Button>
            <p className="mt-5 text-body-sm">
              Found an answer that&apos;s wrong? Write to{" "}
              <a href="mailto:hello@ethoslabs.us?subject=Agora" className="font-bold underline underline-offset-4 hover:no-underline">
                hello@ethoslabs.us
              </a>
              .
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
