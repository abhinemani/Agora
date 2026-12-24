"use client";

// Everything under the home page's search: what the problem is, who is waiting, how Agora works, why to believe it, who is
// behind it and what to do next. Full-width bands, one picture each. Counts come from the data (useTotals); every person,
// question and record in the pictures is invented and says so.

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Db } from "@/lib/types";
import { Mark } from "./blueprint";
import { EXAMPLE_REQUEST, HeroPreview } from "./HeroPreview";
import { Arrow } from "./icons";
import { useTotals } from "./totals";
import { Button } from "./ui";

const BAND = "relative mx-[calc(50%-50vw)] px-5 py-16 sm:py-24";
const H2 = "text-balance font-heading text-heading-xl font-bold leading-[1.12] sm:text-heading-2xl";
const LEAD = "max-w-[34em] text-body-md leading-relaxed";
const INTRO =
  "Take a look at Agora: agora.ethoslabs.us. Type what your agency needs to buy, and it says who can buy it, under which contract and what happens next. Searching is free and needs no account. It is still early, so check its answers with purchasing.";

/** The homepage's six examples, each with someone who is waiting on it. The request is searched as written. */
const WAITING: { box: string; request: string; question: string; who: string }[] = [
  { box: "Folding tables", request: "40 folding tables for the rec center", question: "Where will everyone sit on Thursday?", who: "The senior lunch has outgrown the tables it has." },
  { box: "Desk fans", request: "400 desk fans for the cooling centers", question: "Will it be cool enough inside?", who: "A family is counting on the cooling center when the heat comes." },
  { box: "Elevator repair", request: "Elevator maintenance", question: "How do I get to the third floor?", who: "A resident who uses a wheelchair has a hearing upstairs." },
  { box: "Permit software", request: "Permitting software", question: "Do I really have to come in again?", who: "A café owner has taken two mornings off to ask about one permit." },
  { box: "Dam inspection", request: "A submersible drone for dam inspections", question: "Is the dam all right?", who: "People downstream would like somebody to look." },
  { box: "Pencils", request: "A box of pencils for the front desk", question: "Do you have something I can write with?", who: "Small purchases have rules too, and somebody has to know them." },
];

const CAREER = [
  { place: "Code for America", role: "Co-Executive Director", years: "2010 to 2014" },
  { place: "Los Angeles", role: "Chief Data Officer", years: "2014 to 2015" },
  { place: "Sacramento", role: "Chief Innovation Officer", years: "2016 to 2017" },
  { place: "EthosLabs", role: "Founder, backing civic startups", years: "2017 to 2023" },
  { place: "Euna Solutions", role: "SVP, Product Strategy", years: "2023 to 2025" },
  { place: "Agora", role: "Founder", years: "Now" },
];

export function HomeStory({ db, onSearch, onTop }: { db: Db; onSearch: (request: string) => void; onTop: () => void }) {
  return (
    <div data-story>
      <Contracts />
      <Waiting onSearch={onSearch} />
      <Works db={db} onSearch={onSearch} />
      <Proof />
      <Maker />
      <Next onTop={onTop} />
    </div>
  );
}

/** One mark per current contract, and one lit: the contract that fits. */
function Contracts() {
  const totals = useTotals();
  const canvas = useRef<HTMLCanvasElement>(null);
  const count = totals?.contracts ?? 0;
  useEffect(() => {
    const el = canvas.current;
    if (!el || !count) return;
    const draw = () => {
      const [w, h, r] = [el.clientWidth, el.clientHeight, window.devicePixelRatio || 1];
      const c = el.getContext("2d");
      if (!c || !w) return;
      el.width = w * r;
      el.height = h * r;
      c.scale(r, r);
      c.fillStyle = getComputedStyle(el).color;
      const cols = Math.ceil(Math.sqrt((count * w) / h));
      const [cw, ch] = [w / cols, h / Math.ceil(count / cols)];
      for (let i = 0; i < count; i++) c.fillRect((i % cols) * cw, Math.floor(i / cols) * ch, cw * 0.56, ch * 0.62);
    };
    const watch = new ResizeObserver(draw);
    watch.observe(el);
    return () => watch.disconnect();
  }, [count]);
  return (
    <section className={`${BAND} bg-brand-sky text-brand-deep`}>
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-6 md:grid-cols-2 md:gap-14">
          <h2 className={H2}>There&apos;s often a contract already. Finding it is the hard part.</h2>
          <p className={LEAD}>Governments share contracts, so one city can often buy on a deal another has already bid out. But those deals sit in separate programs, each with its own site and its own rules about who may use them.</p>
        </div>
        <div className="relative mt-12 sm:mt-16">
          <canvas ref={canvas} role="img" aria-label={count ? `A field of ${count.toLocaleString()} small marks, one for each current contract. One of them is lit.` : "A field of small marks, one for each current contract."} className="block h-64 w-full sm:h-80" />
          <span aria-hidden="true" className="absolute left-[64%] top-[38%] bg-brand-deep p-3 sm:p-4">
            <Mark onDark className="h-10 w-10 sm:h-14 sm:w-14" />
          </span>
        </div>
        <div className="mt-7 grid gap-8 md:grid-cols-2 md:gap-14">
          <p className="max-w-[30em] text-body-sm">
            <b className="block font-heading text-heading-3xl font-bold leading-none tabular-nums">{count ? count.toLocaleString() : "Thousands"}</b>
            <span className="mt-2 block">current contracts{totals ? `, from ${totals.programs} programs` : ""}. Every mark above is one. Some are open to a given agency, and many are not.</span>
          </p>
          <p className="max-w-[30em] text-body-sm">
            <b className="block font-heading text-heading-3xl font-bold leading-none">1</b>
            <span className="mt-2 block">is often all a purchase needs. Agora looks for it, and says so when there isn&apos;t one.</span>
          </p>
        </div>
      </div>
    </section>
  );
}

function Waiting({ onSearch }: { onSearch: (request: string) => void }) {
  const [open, setOpen] = useState(0);
  return (
    <section className={`${BAND} bg-brand-deep text-onbrand`}>
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-6 md:grid-cols-2 md:gap-14">
          <h2 className={H2}>Behind every purchase, somebody is waiting.</h2>
          <p className={`${LEAD} text-onbrand-soft`}>From the outside it looks like paperwork. Open a box and see who it&apos;s for.</p>
        </div>
        <div className="mt-12 grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3">
          {WAITING.map((w, i) => {
            const on = open === i;
            return (
              <div key={w.box} className="flex flex-col">
                <button
                  type="button"
                  aria-expanded={on}
                  aria-controls={`box-${i}`}
                  onClick={() => setOpen(on ? -1 : i)}
                  className={`relative flex w-full items-center justify-center bg-brand-box px-5 text-brand-deep hover:bg-brand-box/90 ${on ? "min-h-[92px]" : "min-h-[148px] flex-1"}`}
                >
                  {/* Packing tape across the lid, which is gone once the box is open. */}
                  {!on && <span aria-hidden="true" className="absolute inset-y-0 left-1/2 w-9 -translate-x-1/2 bg-brand-sand/50" />}
                  <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1.5 bg-brand-deep/20" />
                  <span className="relative border-2 border-brand-deep bg-brand-sand px-4 py-2 font-heading text-body-md font-bold">{w.box}</span>
                </button>
                <div id={`box-${i}`} hidden={!on} className="mx-2 flex-1 bg-brand-sand p-5 text-brand-deep">
                  <p className="font-heading text-heading-md font-bold leading-snug">“{w.question}”</p>
                  <p className="mt-2 text-body-sm">{w.who}</p>
                  <button type="button" onClick={() => onSearch(w.request)} className="mt-2 inline-flex min-h-[44px] items-center gap-1.5 text-ui-xs font-bold underline underline-offset-4 hover:no-underline">
                    See how to buy it <Arrow className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
        <p className="mt-7 text-ui-2xs text-onbrand-soft">The people and questions are examples. The searches are real.</p>
      </div>
    </section>
  );
}

function Points({ items }: { items: [string, string][] }) {
  return (
    <dl className="mt-7 space-y-5">
      {items.map(([t, d]) => (
        <div key={t}>
          <dt className="font-heading text-body-md font-bold">{t}</dt>
          <dd className="mt-1 max-w-[36em] text-body-sm leading-relaxed">{d}</dd>
        </div>
      ))}
    </dl>
  );
}

function Works({ db, onSearch }: { db: Db; onSearch: (request: string) => void }) {
  return (
    <section className={`${BAND} bg-white text-ink`}>
      <div className="mx-auto grid max-w-6xl items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-20">
        <div>
          <h2 className={H2}>Let Agora do the looking. Let a person decide.</h2>
          <p className={`${LEAD} mt-5 text-base-darker`}>Ask in plain words. Agora takes on the searching and the forms, and leaves the decision where it belongs.</p>
          <Points
            items={[
              ["It starts with the agency", "The answer follows the agency's own spending limits, the contracts it holds and the co-ops it belongs to."],
              ["It gives one answer", "Staff can buy this, it needs quotes, purchasing acts first, or it goes to purchasing. One of the four, with the reason."],
              ["It drafts the paperwork", "The requisition, the memo and the quote requests start filled in. So does the email to whoever has to say yes."],
              ["It never buys on its own", "A person places every order and approves every purchase that needs approving."],
            ]}
          />
          <Link href="/guide#verdict" className="mt-5 inline-flex min-h-[44px] items-center gap-1.5 text-ui-xs font-bold text-primary hover:underline">
            See the four possible answers <Arrow className="h-4 w-4" />
          </Link>
        </div>
        <HeroPreview db={db} onRun={() => onSearch(EXAMPLE_REQUEST)} />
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
          <p className={`${LEAD} mt-5`}>A buyer answers for every purchase. So Agora shows what each answer rests on, and doesn&apos;t fill a gap with a guess.</p>
          <Points
            items={[
              ["Prices come from the contract", "Each one is matched to the line it was read from. A list price is called a list price."],
              ["A yes needs a source", "On the contract check, a yes comes with the record or the passage behind it."],
              ["No answer is an answer", "When the documents don't say, Agora says “Not confirmed” and leaves it for purchasing."],
              ["The state's rule comes along", "Research on all 50 states is built in, with its sources. It is research, not legal advice."],
            ]}
          />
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
        <div className="grid items-end gap-6 md:grid-cols-2 md:gap-14">
          <h2 className={H2}>Built by someone who has worked inside city hall.</h2>
          <p className={`${LEAD} text-onbrand-soft`}>Abhi Nemani has worked with local governments since 2010, from a city&apos;s own offices and from the companies that sell to them.</p>
        </div>
        <ol className="mt-12 grid gap-y-7 border-l-2 border-onbrand-soft/50 pl-6 lg:mt-16 lg:grid-cols-6 lg:gap-x-5 lg:border-l-0 lg:border-t-2 lg:pl-0">
          {CAREER.map((s, i) => (
            <li key={s.place} className="relative lg:pt-6">
              <span aria-hidden="true" className={`absolute -left-[31px] top-1 h-3 w-3 lg:-top-[7px] lg:left-0 ${i === CAREER.length - 1 ? "bg-onbrand outline outline-4 outline-onbrand/30" : "bg-onbrand-soft"}`} />
              <b className="block font-heading text-body-md font-bold">{s.place}</b>
              <span className="mt-1 block text-ui-2xs leading-relaxed text-onbrand-soft">
                {s.role}
                <br />
                {s.years}
              </span>
            </li>
          ))}
        </ol>
        <div className="mt-12 grid gap-6 text-body-md leading-relaxed md:grid-cols-2 md:gap-14 lg:mt-16">
          <p>A big city has a purchasing department to ask. In a small town, the person who needs the tables may also be the person who has to work out the rules for buying them.</p>
          <p>Those places are easy for vendors to overlook, and they follow purchasing rules like everyone else. Agora is meant to give them the same answer a big city&apos;s buyer would, in the time it takes to ask.</p>
        </div>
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
  const ways: { title: string; text: string; href: string; link: string }[] = [
    { title: "In a department", text: "Paste the email thread or attach the files. Agora writes the message and the document that ask for a decision.", href: "/brief", link: "Turn notes into a request" },
    { title: "In purchasing", text: "Set the agency's limits once, and every answer follows them. Or upload past spending and see what a contract would have covered.", href: "/spend-check", link: "Check past spending" },
    { title: "Selling to governments", text: "See the contracts and prices Agora holds for a company, and correct what's out of date.", href: "/storefronts", link: "Find a storefront" },
  ];
  return (
    <section className={`${BAND} -mb-[6.5rem] bg-brand-sky text-brand-deep`}>
      <div className="mx-auto max-w-6xl">
        <div className="grid items-end gap-6 md:grid-cols-2 md:gap-14">
          <h2 className={H2}>Start with the next thing on the list.</h2>
          <div>
            <p className={LEAD}>Searching is free and needs no account.</p>
            <Button className="mt-4 min-h-[48px]" onClick={onTop}>
              Find how to buy it
            </Button>
          </div>
        </div>
        <div className="mt-12 grid items-start gap-10 md:grid-cols-2 md:gap-14">
          <div className="space-y-7">
            {ways.map((w) => (
              <div key={w.title}>
                <h3 className="font-heading text-heading-md font-bold">{w.title}</h3>
                <p className="mt-1.5 max-w-[32em] text-body-sm leading-relaxed">{w.text}</p>
                <Link href={w.href} className="inline-flex min-h-[44px] items-center gap-1.5 text-ui-xs font-bold underline underline-offset-4 hover:no-underline">
                  {w.link} <Arrow className="h-4 w-4" />
                </Link>
              </div>
            ))}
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
