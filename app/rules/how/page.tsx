// How federal, state and local rules add on to each other, on one purchase at a time: a lane for each on one dollar scale,
// which one decides, and what the purchase then takes. The answer is decide()'s and the lines are ruleMap()'s
// (lib/rule-lanes.ts). A plain form and plain links, so it works before any script loads and can be sent as an address.

import type { Metadata } from "next";
import Link from "next/link";
import { RuleStack } from "@/components/RuleStack";
import { askerOf, askersIn, stackOf } from "@/lib/rule-lanes";
import { allStateRules } from "@/lib/state-rules";
import { dollars } from "@/lib/state-words";

export const metadata: Metadata = {
  title: "How the rules add up · Agora",
  description: "Federal, state and local purchasing rules on one purchase, side by side: which one decides, why, and what it takes to buy.",
  alternates: { canonical: "/rules/how" },
};

type Search = Promise<Record<string, string | string[] | undefined>>;
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const START = { who: "tx.city-of-dallas", item: "office chairs", cost: 45_000 };
const h2 = "font-heading text-heading-lg font-bold text-ink";
const label = "block text-ui-2xs font-bold text-ink";
const field = "mt-1 h-12 w-full bg-white text-body-md text-ink";

/** Each one ends differently, so pressing through them teaches how the rules meet. */
const EXAMPLES: { title: string; text: string; q: Record<string, string> }[] = [
  { title: "The city is stricter", text: "Dallas, $45,000 of chairs", q: { who: "tx.city-of-dallas", item: "office chairs", cost: "45000" } },
  { title: "State and city agree", text: "Dallas, $150,000 of chairs", q: { who: "tx.city-of-dallas", item: "office chairs", cost: "150000" } },
  { title: "A grant changes it", text: "Aurora, $20,000 of chairs", q: { who: "co.city-of-aurora", item: "office chairs", cost: "20000", grant: "1" } },
  { title: "State law decides", text: "An Alabama city, $45,000 of chairs", q: { who: "al.city", item: "office chairs", cost: "45000" } },
];

export default async function HowPage({ searchParams }: { searchParams: Search }) {
  const q = await searchParams;
  const asker = askerOf(one(q.who)) ?? askerOf(START.who)!;
  const item = one(q.item).trim().slice(0, 80) || START.item;
  const typed = dollars(one(q.cost).slice(0, 14));
  const total = typed && typed > 0 ? typed : START.cost;
  const grant = one(q.grant) === "1";
  const coop = one(q.coop) === "1";
  const here = { who: asker.key, item, cost: String(total), ...(grant ? { grant: "1" } : {}), ...(coop ? { coop: "1" } : {}) };
  const href = (x: Record<string, string | undefined>) => `/rules/how?${new URLSearchParams(Object.entries(x).filter((e): e is [string, string] => Boolean(e[1])))}`;
  const stack = stackOf({ asker, item, total, grant, coop });
  const states = allStateRules().sort((x, y) => x.state.localeCompare(y.state));
  return (
    <div className="mx-auto max-w-4xl space-y-9 pb-12">
      <header>
        <h1 className="font-heading text-heading-xl font-bold leading-tight text-ink">How the rules add up</h1>
        <p className="mt-2 max-w-[58ch] text-body-md text-base-darker">Federal, state and local rules can all sit on one purchase. The strictest one that applies usually decides.</p>
        <ul className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4" aria-label="Examples">
          {EXAMPLES.map((e) => {
            const on = href(e.q) === href(here);
            return (
              <li key={e.title}>
                <Link href={href(e.q)} scroll={false} aria-current={on || undefined} className={`flex h-full min-h-[64px] flex-col border px-3 py-2 no-underline ${on ? "border-primary bg-primary-lighter" : "border-base-light bg-white hover:border-primary"}`}>
                  <span className="text-ui-xs font-bold text-ink">{e.title}</span>
                  <span className="mt-0.5 text-ui-3xs text-base-darker">{e.text}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </header>

      <RuleStack stack={stack} item={item} total={total} grant={grant} coop={coop} grantHref={href({ ...here, grant: grant ? undefined : "1" })} coopHref={href({ ...here, coop: coop ? undefined : "1" })} />

      <section>
        <h2 className={h2}>Try your own purchase</h2>
        <form action="/rules/how" data-how-form className="mt-3 grid gap-4 border border-base-light bg-white p-4 sm:grid-cols-2 sm:p-6">
          <div className="min-w-0 sm:col-span-2">
            <label htmlFor="how-who" className={label}>
              Who is buying?
            </label>
            <select id="how-who" name="who" defaultValue={asker.key} key={asker.key} className={field}>
              {states.map((s) => (
                <optgroup key={s.code} label={s.state}>
                  {askersIn(s.code).map((x) => (
                    <option key={x.key} value={x.key}>
                      {x.read ? `${x.name}, ${s.code}` : x.name.replace(/^an? /, "Any ")}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="how-item" className={label}>
              What is it?
            </label>
            <input id="how-item" name="item" defaultValue={item} key={item} maxLength={80} className={field} />
          </div>
          <div>
            <label htmlFor="how-cost" className={label}>
              About how much?
            </label>
            <input id="how-cost" name="cost" defaultValue={`$${total.toLocaleString("en-US")}`} key={total} inputMode="numeric" maxLength={14} className={`${field} tabular-nums`} />
          </div>
          <label className="flex min-h-[44px] items-center gap-3 text-body-sm text-ink">
            <input type="checkbox" name="grant" value="1" defaultChecked={grant} key={`g${grant}`} /> A federal grant pays for it
          </label>
          <label className="flex min-h-[44px] items-center gap-3 text-body-sm text-ink">
            <input type="checkbox" name="coop" value="1" defaultChecked={coop} key={`c${coop}`} /> It is on a co-op&apos;s contract
          </label>
          <button type="submit" className="min-h-[48px] bg-primary px-6 text-ui-xs font-bold text-white hover:bg-primary-dark sm:col-span-2 sm:justify-self-start">
            Show the rules
          </button>
        </form>
      </section>
      <p className="text-ui-3xs leading-relaxed text-base-darker">Agora&apos;s reading of public documents, to help a person ask the right questions. It isn&apos;t legal advice. The purchases are made up, and the governments named are examples, not customers.</p>
    </div>
  );
}
