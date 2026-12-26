"use client";

import Link from "next/link";
import { Mark } from "./blueprint";
import { useTotals } from "./totals";

const COLUMNS: { title: string; links: [href: string, label: string][] }[] = [
  { title: "Buying", links: [["/dive", "Shopper tools"], ["/browse", "Browse products"], ["/programs", "Programs"], ["/guide", "Guide"]] },
  { title: "For agencies", links: [["/marketplaces", "City marketplaces"], ["/marketplaces/riverbend", "Riverbend's marketplace (demo)"], ["/rules", "What you can buy without a bid"], ["/rules/how", "How the rules add up"], ["/examples", "Worked examples"], ["/procurement/setup", "Set buying rules"]] },
  { title: "For suppliers", links: [["/storefronts", "Storefronts"], ["/contracts/upload?as=supplier", "Add a contract"]] },
];

/** The site footer: the pages the main menu leaves out, what Agora holds, and where the prices come from.
 * Every number is computed from the data, never typed in, and matches the home page's (useTotals). */
export function SiteFooter() {
  const t = useTotals();
  return (
    <footer className="mt-10 border-t border-base-lighter bg-base-lightest py-10">
      <div className="mx-auto max-w-6xl px-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 md:grid-cols-[minmax(0,1.5fr)_repeat(3,minmax(0,1fr))]">
          <div className="col-span-2 md:col-span-1">
            <div className="flex items-center gap-2.5">
              <Mark className="h-8 w-8" />
              <span className="font-logo text-body-lg font-semibold leading-tight tracking-[-0.015em] text-ink">Agora</span>
            </div>
            <p className="mt-2 max-w-[34ch] text-ui-2xs text-base-darker">A cooperative purchasing concept. Searching is free.</p>
            {t && (
              <p className="mt-2 max-w-[34ch] text-ui-3xs tabular-nums text-base-dark">
                {t.contracts.toLocaleString()} current contracts, {t.suppliers.toLocaleString()} suppliers, {t.products.toLocaleString()} products and {t.programs} programs.
              </p>
            )}
          </div>
          {COLUMNS.map((c) => (
            <nav key={c.title} aria-label={c.title}>
              <h2 className="eyebrow text-ink">{c.title}</h2>
              <ul className="mt-1">
                {c.links.map(([href, label]) => (
                  <li key={href}>
                    <Link href={href} className="inline-flex min-h-[40px] items-center text-ui-2xs text-primary hover:underline">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>
        <p className="mt-6 border-t border-base-lighter pt-4 text-ui-3xs leading-relaxed text-base-dark">
          Tyler and Maximus prices from NASPO ValuePoint and NJSTART price files · NASPO awards from naspovaluepoint.org · Sourcewell prices require a vendor quote ·{" "}
          <Link href="/admin" className="text-primary hover:underline">
            Site admin
          </Link>
        </p>
      </div>
    </footer>
  );
}
