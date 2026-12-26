// Everything Agora has compiled, drawn: the rules, the agencies, the documents, the contracts and the co-ops. Every number
// is counted from the files when the site is built (lib/compiled.ts), so new research shows up by itself. The full account
// of the co-op and contract data is /data/coops.

import type { Metadata } from "next";
import Link from "next/link";
import { AgencySquares, LayerStacks, OldAnchors, StateGrid } from "@/components/DataMap";
import { compiled } from "@/lib/compiled";

export const dynamic = "force-static";
export const metadata: Metadata = {
  title: "All the data · Agora",
  description: "The buying rules, documents, contracts and co-op lists Agora has compiled, by state, metro area and agency, with what has been checked and what hasn't.",
  alternates: { canonical: "/data" },
};

const n = (x: number) => x.toLocaleString("en-US");
const usd = (x: number) => `$${n(x)}`;
const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";

function Section({ id, title, intro, children }: { id: string; title: string; intro: React.ReactNode; children: React.ReactNode }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-base-lighter pt-8">
      <h2 className="font-heading text-heading-lg font-bold text-ink">{title}</h2>
      <p className="mt-2 max-w-[68ex] text-body-sm text-base-darker">{intro}</p>
      <div className="mt-6">{children}</div>
    </section>
  );
}

/** One bar cut into its parts, with each part named and counted under it. */
function Parts({ parts, label }: { label: string; parts: { name: string; count: number; cls: string }[] }) {
  const total = parts.reduce((t, p) => t + p.count, 0);
  const shown = parts.filter((p) => p.count);
  return (
    <figure>
      <figcaption className="text-ui-xs font-bold text-ink">{label}</figcaption>
      <div aria-hidden className="mt-2 flex h-6 gap-0.5">
        {shown.map((p) => <span key={p.name} title={`${p.name}: ${n(p.count)}`} className={`h-full min-w-[3px] ${p.cls}`} style={{ width: `${(100 * p.count) / total}%` }} />)}
      </div>
      <ul className="mt-3 space-y-1.5 text-ui-2xs text-ink">
        {shown.map((p) => (
          <li key={p.name} className="flex items-start gap-2">
            <span aria-hidden className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${p.cls}`} />
            <span><b className="tabular-nums">{n(p.count)}</b> {p.name}</span>
          </li>
        ))}
      </ul>
    </figure>
  );
}

const Bar = ({ x, most }: { x: number; most: number }) => (
  <span className="flex items-center gap-2">
    {x > 0 && <span aria-hidden className="h-3 min-w-[2px] shrink-0 bg-primary" style={{ width: `calc((100% - 3.5rem) * ${x / most})` }} />}
    <span className={`text-ui-3xs tabular-nums ${x ? "text-ink" : "text-base-dark"}`}>{x ? n(x) : "None held"}</span>
  </span>
);

export default function DataPage() {
  const c = compiled();
  const other = { id: "elsewhere", name: "Other places", states: [], total: null, loaded: true, agencies: c.elsewhere };
  // Every loaded area, then the agencies outside them, then the areas still to load.
  const groups = [...c.metros.filter((m) => m.loaded), ...(c.elsewhere.length ? [other] : []), ...c.metros.filter((m) => !m.loaded)];
  const mostContracts = Math.max(...c.programs.map((p) => p.contracts)), mostMembers = Math.max(...c.programs.map((p) => p.governments));
  const bids = c.bids.steps.reduce((t, s) => t + s.agencies.length, 0);
  const common = [...c.bids.steps].sort((a, b) => b.agencies.length - a.agencies.length)[0];
  const facts: [number, string, string][] = [
    [c.rules.total, "buying rules on file", `${n(c.rules.federal)} federal, ${n(c.rules.state)} state, ${n(c.rules.local)} local`],
    [c.agencies.read, "agencies with their own rules read", `${n(c.agencies.read + c.agencies.waiting + c.agencies.nothing + c.agencies.received)} looked into, in ${n(c.metros.length)} metro areas and beyond`],
    [c.contracts.total, "shared contracts", `${n(c.contracts.suppliers)} suppliers, ${n(c.contracts.programs)} programs`],
    [c.governments.total, "governments on file", `${n(c.governments.listed)} named on a co-op's list`],
    [c.documents.held + c.documents.saved, "laws, policies and papers kept", `${n(c.documents.used)} read for a rule or a contract`],
  ];
  return (
    <div className="space-y-12">
      <OldAnchors />
      <div>
        <h1 className="font-heading text-heading-xl font-bold text-ink">Everything Agora has compiled</h1>
        <p className="mt-3 max-w-[62ex] text-body-md text-base-darker">
          What governments can buy, and how, is spread across thousands of laws, policies and contract lists. This is how much of it is here, and how much has been checked.
        </p>
        <dl className="mt-6 grid grid-cols-2 gap-x-5 gap-y-6 bg-brand p-5 text-onbrand sm:p-7 md:grid-cols-3 lg:grid-cols-5">
          {facts.map(([value, label, note], i) => (
            <div key={label} className={`flex flex-col ${i === 0 ? "col-span-2 md:col-span-1" : ""}`}>
              <dt className="order-2 mt-1 text-ui-2xs font-bold">{label}</dt>
              <dd className="order-1 font-heading text-heading-xl font-bold">{n(value)}</dd>
              <dd className="order-3 mt-1 text-ui-3xs text-onbrand-soft">{note}</dd>
            </div>
          ))}
        </dl>
      </div>

      <Section id="map" title="Every state, by how much is on file" intro="Tap a state to see what is held there, or change what the map counts.">
        <StateGrid states={c.states} />
        <details className="mt-4 text-ui-2xs">
          <summary className="flex min-h-[44px] cursor-pointer items-center font-bold text-primary">See it as a table</summary>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[34rem] text-left text-ink">
              <thead className="bg-base-lightest">
                <tr>{["State", "Rules", "Agencies read", "Documents", "Governments", "On a co-op list"].map((h, i) => <th key={h} scope="col" className={`px-2 py-2 ${i ? "text-right" : ""}`}>{h}</th>)}</tr>
              </thead>
              <tbody>
                {c.states.map((s) => (
                  <tr key={s.code} className="border-t border-base-lighter">
                    <th scope="row" className="px-2 py-1.5 font-normal">{s.name}</th>
                    {[s.rules, s.agencies, s.documents, s.governments, s.listed].map((x, i) => <td key={i} className="px-2 py-1.5 text-right tabular-nums">{n(x)}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </Section>

      <Section id="agencies" title="Agency by agency" intro="Each square is one city, county, school district or authority. Tap one to see what is held for it.">
        <AgencySquares metros={groups} />
      </Section>

      <Section id="layers" title="How the rules pile up" intro="Federal, state and local rules all reach the same agency, and none replaces another here. Each bar counts the rules that reach one agency or may.">
        <LayerStacks metros={groups} />
      </Section>

      <Section
        id="bids"
        title="Where formal bidding starts"
        intro={<>The same purchase can need a formal bid in one town and not in the next. Of the {n(bids)} agencies whose own rules name an amount, the largest group, {n(common.agencies.length)}, falls in the step marked &ldquo;{common.label}&rdquo;.</>}
      >
        <ol className="max-w-3xl space-y-3">
          {c.bids.steps.map((s) => (
            <li key={s.label} className="grid grid-cols-[1fr_auto] items-center gap-x-3 sm:grid-cols-[11rem_1fr_2.5rem]">
              <span className="text-ui-2xs font-bold text-ink">{s.label}</span>
              <span aria-hidden className="order-3 col-span-2 mt-1 sm:order-none sm:col-span-1 sm:mt-0">
                <span className="block h-5 min-w-[2px] bg-primary" style={{ width: `${(100 * s.agencies.length) / Math.max(1, common.agencies.length)}%` }} />
              </span>
              <span className="text-right text-ui-2xs tabular-nums text-ink">{s.agencies.length}</span>
            </li>
          ))}
        </ol>
        <details className="mt-3 text-ui-2xs">
          <summary className="flex min-h-[44px] cursor-pointer items-center font-bold text-primary">See which agencies</summary>
          <dl className="space-y-3 text-ink">
            {c.bids.steps.filter((s) => s.agencies.length).map((s) => (
              <div key={s.label}>
                <dt className="font-bold">{s.label}</dt>
                <dd className="mt-0.5 text-base-darker">{s.agencies.map((a) => `${a.name} (${a.above ? "above " : ""}${usd(a.from)})`).join(", ")}</dd>
              </div>
            ))}
          </dl>
        </details>
        <p className="mt-1 max-w-[68ex] text-ui-3xs text-base-dark">
          This is each agency&apos;s own general amount. State law can set a lower one. {n(c.bids.unnamed)} more agencies are read, and their rules on file name no amount.
        </p>
      </Section>

      <Section id="programs" title="Contracts and co-ops" intro="How many current contracts Agora holds from each program, and how many governments that program's member list names.">
        <div className="max-w-3xl">
          <div aria-hidden className="grid grid-cols-2 gap-x-4 text-ui-3xs font-bold text-base-dark sm:grid-cols-[13rem_1fr_1fr]">
            <span className="hidden sm:block">Program</span><span>Contracts</span><span>Governments listed</span>
          </div>
          <ul className="mt-2 divide-y divide-base-lighter border-y border-base-lighter">
            {c.programs.map((p) => (
              <li key={p.name} className="grid grid-cols-2 items-center gap-x-4 gap-y-1 py-2 sm:grid-cols-[13rem_1fr_1fr]">
                <span className="col-span-2 text-ui-2xs font-bold text-ink sm:col-span-1">{p.name}</span>
                <span><span className="sr-only">Contracts: </span><Bar x={p.contracts} most={mostContracts} /></span>
                <span><span className="sr-only">Governments listed: </span><Bar x={p.governments} most={mostMembers} /></span>
              </li>
            ))}
          </ul>
        </div>
        <p className="mt-3 max-w-[68ex] text-ui-3xs text-base-dark">
          Each column has its own scale. &ldquo;None held&rdquo; under governments means Agora has no member list for the program, not that nobody belongs. Being listed isn&apos;t proof of a signed agreement.
        </p>
        <div data-state-lists className="mt-10 max-w-3xl">
          <h3 className="font-heading text-heading-sm font-bold text-ink">Co-op lists from every state</h3>
          <p className="mb-4 mt-1 max-w-[68ex] text-ui-xs text-base-darker">
            Research on {n(c.stateLists.coops)} co-ops and programs names {n(c.stateLists.agencies)} agencies. Each pair below is one agency on one list, and the kind of list says what it shows. Some pairs are also counted above, so the two aren&apos;t added together.
          </p>
          <Parts
            label={`${n(c.stateLists.pairs)} pairs of an agency and a co-op`}
            parts={[
              { name: "on a member list the co-op publishes", count: c.stateLists.member, cls: "bg-primary-darker" },
              { name: "on a list of signed agreements", count: c.stateLists.signed, cls: "bg-primary" },
              { name: "with an agreement with one other government, which isn't a co-op", count: c.stateLists.two_way, cls: "bg-primary-light" },
              { name: "that took part in a bid, which doesn't show membership", count: c.stateLists.bidders, cls: "bg-warning-dark" },
              { name: "other leads, such as old lists and contacts, which don't show membership", count: c.stateLists.leads, cls: "bg-base-light" },
            ]}
          />
        </div>
      </Section>

      <Section id="checked" title="How much has been checked" intro="Finding a rule is the first step. It counts more once somebody has read the words in the document itself.">
        <div className="grid gap-10 md:grid-cols-2">
          <Parts
            label={`${n(c.rules.total)} rules in use, and ${n(c.rules.waiting)} passages waiting`}
            parts={[
              { name: "rules read in the document itself", count: c.rules.checked, cls: "bg-primary-darker" },
              { name: "rules read once, not opened a second time", count: c.rules.once, cls: "bg-primary-light" },
              { name: "rules seen only in part, or in a second-hand source", count: c.rules.excerpt, cls: "bg-warning-dark" },
              { name: "passages quoted by research, waiting for a person. Some repeat a rule already in use", count: c.rules.waiting, cls: "bg-base-light" },
            ]}
          />
          <Parts
            label={`${n(c.documents.held + c.documents.saved + c.documents.open + c.documents.person)} documents kept or found`}
            parts={[
              { name: "kept, and read for a rule or a contract", count: c.documents.used, cls: "bg-primary-darker" },
              { name: "kept, with nothing resting on them yet", count: c.documents.held - c.documents.used + c.documents.saved, cls: "bg-primary-light" },
              { name: "links found and not saved yet", count: c.documents.open, cls: "bg-base-light" },
              { name: "links that only a person can save", count: c.documents.person, cls: "bg-base-lighter" },
            ]}
          />
        </div>
        <ul className="mt-6 space-y-1 text-ui-xs">
          <li><a href="https://github.com/abhinemani/Agora/blob/main/DOCUMENTS.md" className={`${link} inline-flex min-h-[44px] items-center`}>Open the list of every document</a></li>
          <li><Link href="/data/coops" className={`${link} inline-flex min-h-[44px] items-center`}>Read where the co-op and contract data comes from</Link></li>
          <li><Link href="/what-can-i-buy" className={`${link} inline-flex min-h-[44px] items-center`}>Ask what an agency can buy</Link></li>
        </ul>
        <p className="mt-4 text-ui-3xs text-base-dark">
          Counted from Agora&apos;s files on {new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}. State and local rules are research findings, not legal advice. The governments here are examples, not customers.
        </p>
      </Section>
    </div>
  );
}
