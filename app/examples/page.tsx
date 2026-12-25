import type { Metadata } from "next";
import Link from "next/link";
import { EXAMPLES } from "@/lib/examples";
import { memoOf } from "@/lib/memo";

export const metadata: Metadata = { title: "Six purchases, worked through", description: "Real buying rules around Dallas, Denver and Phoenix, and the memo each purchase would send to purchasing.", alternates: { canonical: "/examples" } };

export default function ExamplesPage() {
  const metros = [...new Set(EXAMPLES.map((e) => e.metro))];
  return (
    <div className="mx-auto max-w-4xl space-y-9 pb-12">
      <header>
        <h1 className="font-heading text-heading-xl font-bold leading-tight text-ink">Six purchases, worked through</h1>
        <p className="mt-2 max-w-[65ch] text-body-sm text-base-darker">Real governments&apos; rules, real contracts, and the memo purchasing would get. The purchases are made up, and none of these governments is a customer.</p>
      </header>
      {metros.map((metro) => (
        <section key={metro} aria-label={metro}>
          <h2 className="eyebrow text-primary">{metro} area</h2>
          <ul className="mt-2 grid gap-4 md:grid-cols-2">
            {EXAMPLES.filter((e) => e.metro === metro).map((e) => {
              const m = memoOf(e.packet);
              return (
                <li key={e.slug}>
                  <Link href={`/examples/${e.slug}`} data-example={e.slug} className="flex h-full flex-col border border-base-light bg-white p-5 no-underline hover:border-primary">
                    <span className="text-ui-xs font-bold text-base-darker">{e.government}</span>
                    <span className="mt-1 font-heading text-heading-md font-bold leading-snug text-ink">
                      {m.title}
                      {m.cost ? `, ${m.cost}` : ""}
                    </span>
                    <span className="mt-2 text-ui-xs text-ink">{e.teaches}</span>
                    <span className="mt-auto pt-3 text-ui-xs font-bold text-primary">Read the memo</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className="text-ui-xs text-base-darker">
        Another government?{" "}
        <Link href="/rules" className="font-bold text-primary underline underline-offset-2">
          See which rules apply to a purchase
        </Link>
      </p>
    </div>
  );
}
