"use client";

// The purchase packet, as a page and as a printed copy. The same view serves the requester (who can edit the drafts) and
// a shared link (read-only).

import Link from "next/link";
import type { ReactNode } from "react";
import { CheckLines, FeeText, Source } from "./ContractCheck";
import { longDate, PurchasingStatus } from "./PurchasingReview";
import { AgreementOnFile } from "./Agreement";
import { QuotesTable } from "./Quotes";
import { VerdictCard } from "./VerdictCard";
import { money } from "./ui";
import type { Packet } from "@/lib/packet";
import type { FederalTerms, SimilarContract } from "@/lib/types";

const label = "eyebrow";
export { longDate };

function Section({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={`packet-section ${className}`}>
      <h2 className="mb-2 font-heading text-heading-md font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function PacketView({ packet: p, byline, tools, drafts, review }: { packet: Packet; byline: ReactNode; tools?: ReactNode; drafts?: ReactNode; review?: ReactNode }) {
  const r = p.route;
  return (
    <article className="packet space-y-7" aria-label="Purchase packet">
      <header className="border-b-2 border-primary-darker pb-4">
        <div className={`${label} text-primary`}>Purchase packet</div>
        <h1 className="mt-1 font-heading text-heading-xl font-bold leading-tight text-ink">
          {p.request.quantity.toLocaleString("en-US")} × {p.request.item}
        </h1>
        <p className="mt-1 text-sm text-base-darker">
          {p.agency ? `${p.agency.name}, ${p.agency.state}. ` : ""}Entered as “{p.request.words}”
          {p.request.needed_by ? `, needed ${p.request.needed_by}` : ""}
          {p.request.department ? `, for ${p.request.department}` : ""}.
        </p>
        <p className="mt-1 text-ui-2xs text-base-dark">{byline}</p>
        {tools && <div className="mt-3 flex flex-wrap items-center gap-3 print:hidden">{tools}</div>}
      </header>

      <VerdictCard verdict={p.verdict} funding={p.request.funding} others={p.others.map(({ label, why }) => ({ label, why }))} />

      {p.purchasing && <PurchasingStatus review={p.purchasing} sentAt={p.purchasing.sent_at} changed={p.purchasing.changed} />}
      {p.agreement?.on_file && <AgreementOnFile coop={p.agreement.coop} agreement={p.agreement.on_file} />}
      {review}

      <Section title="The route">
        <p className="text-body-sm font-bold text-ink">{r.title}</p>
        <p className="mt-1 max-w-[75ch] text-sm text-ink">{r.why}</p>
        {r.lines.length > 0 && (
          <table className="mt-3 w-full text-left text-sm">
            <thead>
              <tr className="border-b border-base-light text-ui-3xs text-base-dark">
                <th className="py-1.5 pr-3 font-normal">Item</th>
                <th className="py-1.5 pr-3 text-right font-normal">Quantity</th>
                <th className="py-1.5 pr-3 text-right font-normal">Price</th>
                <th className="py-1.5 text-right font-normal">Amount</th>
              </tr>
            </thead>
            <tbody>
              {r.lines.map((l) => (
                <tr key={l.sku + l.title} className="border-b border-base-lighter">
                  <td className="py-1.5 pr-3">
                    {l.title} <span className="font-mono text-ui-3xs text-base-dark">{l.sku}</span>
                  </td>
                  <td className="py-1.5 pr-3 text-right tabular-nums">{l.quantity}</td>
                  <td className="py-1.5 pr-3 text-right tabular-nums">
                    {money(l.unit_price)} / {l.unit}
                  </td>
                  <td className="py-1.5 text-right tabular-nums">{money(l.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        <dl className="mt-3 grid gap-x-8 gap-y-1.5 text-sm sm:grid-cols-2">
          <div>
            <dt className="inline text-base-dark">Total: </dt>
            <dd className="inline font-bold text-ink">{r.total === null ? "Not known until quoted" : money(r.total)}</dd>
          </div>
          <div>
            <dt className="inline text-base-dark">Supplier: </dt>
            <dd className="inline font-bold text-ink">{r.supplier ?? "None yet"}</dd>
          </div>
          <div>
            <dt className="inline text-base-dark">Contract: </dt>
            <dd className="inline font-bold text-ink">{r.contract ?? "None"}</dd>
          </div>
          <div>
            <dt className="inline text-base-dark">Still needed: </dt>
            <dd className="inline text-ink">{r.needed}</dd>
          </div>
        </dl>
      </Section>

      {p.check ? (
        <Section title="Can we use this contract?">
          <CheckLines check={p.check} />
          <div className="mt-2">
            <FeeText fee={p.check.fee} />
          </div>
        </Section>
      ) : (
        <Section title="Can we use a contract?">
          <p className="text-sm text-ink">This route doesn't rest on a contract, so there is none to check.</p>
        </Section>
      )}

      {p.similar && <SimilarSection contracts={p.similar} />}

      {p.quotes && (
        <Section title="Quotes">
          <QuotesTable round={p.quotes} />
        </Section>
      )}

      {p.federal && <FederalSection terms={p.federal} />}

      <div className="grid gap-7 md:grid-cols-2 print:grid-cols-2 print:gap-4">
        <Section title={p.agency ? `${p.agency.name}'s rules` : "Buying rules"}>
          <dl className="space-y-1 text-ui-2xs">
            {p.rules.map((x) => (
              <div key={x.label}>
                <dt className="inline font-bold text-ink">{x.label}: </dt>
                <dd className="inline text-base-darker">{x.text}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-1.5 text-ui-3xs text-base-dark">{p.rules_basis}</p>
        </Section>
        <Section title="Not known">
          <ul className="list-disc space-y-1 pl-4 text-ui-2xs text-base-darker">
            {p.unknowns.map((u) => (
              <li key={u}>{u}</li>
            ))}
          </ul>
        </Section>
      </div>

      <Section title="Sources">
        <ul className="grid gap-x-8 gap-y-1 text-ui-2xs text-ink sm:grid-cols-2 print:grid-cols-2">
          {p.sources.map((s) => (
            <li key={`${s.n}-${s.label}`}>
              {s.n !== null && <span className="font-mono font-bold">Ref {s.n}. </span>}
              {s.href ? (
                <Link href={s.href} className="text-ink underline decoration-base-light underline-offset-2 hover:text-primary">
                  {s.label}
                </Link>
              ) : (
                s.label
              )}
            </li>
          ))}
        </ul>
      </Section>

      <Section title="Drafts" className="packet-drafts">
        <p className="mb-3 text-ui-2xs text-base-darker">These are drafts. Fill the [bracketed] blanks and read them before they go anywhere. Agora doesn't send them.</p>
        {drafts ?? p.drafts.map((d) => <DraftText key={d.kind} title={`Draft: ${d.label}`} text={d.text} />)}
      </Section>

      <p className="text-ui-3xs text-base-dark">
        Put together by Agora on {longDate(p.built_at)} from its contract records. Prices and eligibility are as of that date. State rules are research findings, not legal advice.
      </p>
    </article>
  );
}

const WHERE = { same_state: "Same state", next_state: "Next state over", farther: "Farther away" } as const;

/** Contracts held elsewhere. None is open to the agency as it stands, and the section says so. */
function SimilarSection({ contracts }: { contracts: SimilarContract[] }) {
  return (
    <Section title="Contracts other governments hold for this">
      <p className="max-w-[75ch] text-sm text-ink">
        {contracts.length
          ? "None of these is open to the agency as it stands. Purchasing can ask the holder and the supplier whether the agency may use one, or read it before writing a solicitation. State law has to allow it."
          : "No state or county contract on file covers the same thing."}
      </p>
      {contracts.length > 0 && (
        <ul className="mt-2 divide-y divide-base-lighter border-y border-base-lighter">
          {contracts.map((c) => (
            <li key={c.id} data-similar={c.state} className="py-2 text-sm text-ink">
              <Link href={`/contracts/${c.id}`} className="font-bold text-ink underline decoration-base-light underline-offset-2 hover:text-primary">
                {c.title}
              </Link>
              <div className="text-base-darker">
                {WHERE[c.where]}: {c.holder}, {c.program} {c.number}, {c.supplier}
                {c.others_on_award > 0 ? ` and ${c.others_on_award} other supplier${c.others_on_award === 1 ? "" : "s"}` : ""}. {c.end ? `Ends ${longDate(`${c.end}T12:00:00`)}.` : "No end date on file."}
              </div>
              {c.shared ? <Source s={c.shared} /> : <div className="text-ui-3xs text-base-dark">Its text on file doesn't say whether other agencies may use it.</div>}
            </li>
          ))}
        </ul>
      )}
    </Section>
  );
}

/** The federal provisions, found and not found. A provision that isn't in the text on file may be in a document Agora doesn't hold. */
function FederalSection({ terms: t }: { terms: FederalTerms }) {
  const found = t.clauses.filter((c) => c.source);
  const missing = t.clauses.filter((c) => !c.source);
  const items = (list: FederalTerms["clauses"]) =>
    list.map((c) => (
      <li key={c.id} data-clause={c.id} className="py-2 text-sm text-ink">
        <span className="font-bold">{c.label}.</span> <span className="text-base-darker">Asked for: {c.when.charAt(0).toLowerCase() + c.when.slice(1)}.</span>
        {c.source && <Source s={c.source} />}
      </li>
    ));
  return (
    <Section title="Federal clauses in the contract">
      <p className="max-w-[75ch] text-sm text-ink">
        {t.documents
          ? `Federal money asks for up to ${t.clauses.length} provisions in a contract, depending on the purchase. ${found.length ? `${found.length} of them turned up` : "None of them turned up"} in the ${t.documents} document${t.documents === 1 ? "" : "s"} on file.`
          : "No document on file for this contract could be read, so none of the federal provisions could be looked for."}{" "}
        {t.documents ? "Purchasing decides which ones apply, and can ask the supplier to sign the missing ones as an addendum." : "Purchasing has to read the contract itself."}
      </p>
      {t.refers && (
        <div className="mt-2 text-sm text-ink">
          The contract refers to the federal rules (2 CFR Part 200).
          <Source s={t.refers} />
        </div>
      )}
      {found.length > 0 && <ul className="mt-2 divide-y divide-base-lighter border-y border-base-lighter">{items(found)}</ul>}
      {t.documents > 0 && missing.length > 0 && (
        <>
          <h3 className="mt-3 text-sm font-bold text-ink">Not found in the text on file</h3>
          <ul className="divide-y divide-base-lighter">{items(missing)}</ul>
        </>
      )}
      <p className="mt-1.5 text-ui-3xs text-base-dark">
        The list is{" "}
        <a href="https://www.ecfr.gov/current/title-2/part-200/appendix-Appendix%20II%20to%20Part%20200" target="_blank" rel="noreferrer" className="underline underline-offset-2 hover:text-primary">
          Appendix II to 2 CFR Part 200
        </a>
        . A mention isn't a finding that the clause is complete. Not legal advice.
      </p>
    </Section>
  );
}

export function DraftText({ title, text }: { title: string; text: string }) {
  return (
    <div className="packet-draft mb-5 border border-base-light bg-white px-4 py-3">
      <h3 className="mb-2 text-sm font-bold text-ink">{title}</h3>
      <pre className="whitespace-pre-wrap font-mono text-ui-4xs leading-relaxed text-ink">{text}</pre>
    </div>
  );
}
