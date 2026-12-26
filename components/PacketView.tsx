"use client";

// The purchase packet, as a page and as a printed copy: the memo to purchasing (components/Memo.tsx), then what goes with it. The same view serves the requester (who can edit the drafts) and
// a shared link (read-only).

import Link from "next/link";
import type { ReactNode } from "react";
import { Source } from "./ContractCheck";
import { DraftBody, MemoSheet } from "./Memo";
import { longDate, PurchasingStatus } from "./PurchasingReview";
import { AgreementOnFile } from "./Agreement";
import { QuotesTable } from "./Quotes";
import { VerdictCard } from "./VerdictCard";
import type { Packet } from "@/lib/packet";
import type { FederalTerms, SimilarContract } from "@/lib/types";

export { longDate };

function Section({ title, children, className = "" }: { title: string; children: ReactNode; className?: string }) {
  return (
    <section aria-label={title} className={`packet-section ${className}`}>
      <h2 className="mb-2 font-heading text-heading-md font-bold text-ink">{title}</h2>
      {children}
    </section>
  );
}

export function PacketView({ packet: p, byline, tools, details, drafts, review }: { packet: Packet; byline: ReactNode; tools?: ReactNode; details?: ReactNode; drafts?: ReactNode; review?: ReactNode }) {
  const status = p.purchasing && <PurchasingStatus review={p.purchasing} sentAt={p.purchasing.sent_at} changed={p.purchasing.changed} />;
  const papers = p.drafts.filter((d) => d.kind !== "memo" || !p.map);
  return (
    <article className="packet space-y-6" aria-label="Purchase packet">
      <div className="space-y-3 print:hidden">
        {tools && <div className="flex flex-wrap items-center gap-3">{tools}</div>}
        <p className="text-ui-2xs text-base-dark">{byline}</p>
      </div>
      {/* A copy shared before the memo was built keeps what it had. */}
      {p.map ? <MemoSheet packet={p} status={status} details={details} /> : <VerdictCard verdict={p.verdict} funding={p.request.funding} others={p.others.map(({ label, why }) => ({ label, why }))} />}
      {!p.map && status}
      {!p.map && details}
      {p.agreement?.on_file && <AgreementOnFile coop={p.agreement.coop} agreement={p.agreement.on_file} />}
      {review}

      {(papers.length > 0 || p.quotes || p.similar || p.federal) && <h2 className="packet-attached font-heading text-heading-lg font-bold text-ink print:hidden">What goes with it</h2>}
      {p.quotes && (
        <Section title="Quotes">
          <QuotesTable round={p.quotes} />
        </Section>
      )}
      {p.similar && <SimilarSection contracts={p.similar} />}
      {p.federal && <FederalSection terms={p.federal} />}
      {papers.length > 0 && (
        <Section title="Drafts" className="packet-drafts">
          <p className="mb-3 text-ui-2xs text-base-darker print:hidden">Fill the marked blanks and read them before they go anywhere. Agora doesn&apos;t send them.</p>
          {drafts ?? papers.map((d) => <DraftText key={d.kind} title={d.label} text={d.text} />)}
        </Section>
      )}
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
    <div className="packet-draft mb-5 border border-base-light bg-white px-4 py-4 sm:px-8 sm:py-6">
      <h3 className="mb-3 border-b border-base-lighter pb-2 text-ui-2xs font-bold text-base-darker">{title}</h3>
      <DraftBody text={text} />
    </div>
  );
}
