// Which co-ops one agency can use and how Agora knows (lib/memberships.ts), and the contracts it already holds
// (lib/agency-contracts.ts). Five facts stay apart, and none is read as proof of another. A server component, both parts
// folded: the page above them is about what the agency can buy.

import { contractsOf } from "@/lib/agency-contracts";
import { FACTS, membershipsOf, shownToBelong, type Fact, type FactName, type FactStatus, type Who } from "@/lib/memberships";

const FACT: Record<FactName, string> = { eligible: "Can it join?", listed: "Is it on a member list?", agreed: "Is there a signed agreement?", bought: "Has it bought this way?", ordered: "Was an order placed correctly?" };
const WORD: Record<FactStatus, string> = { yes: "Yes", no: "No", not_found: "Looked, not found", not_checked: "Not checked yet", lead: "A lead, not confirmed" };
const TONE: Record<FactStatus, string> = { yes: "bg-success-lighter", no: "bg-error-lighter", not_found: "bg-warning-lighter", not_checked: "bg-base-lighter", lead: "bg-warning-lighter" };
const CONTRACT = { approved: "Approved", listed: "On its list", proposed: "Proposed, vote not checked" } as const;
const tag = "px-1.5 py-0.5 text-ui-4xs font-bold text-ink";
const link = "inline-flex min-h-[44px] items-center font-bold text-primary underline underline-offset-2";
const summary = "flex min-h-[52px] cursor-pointer flex-wrap items-center gap-x-3 gap-y-1 py-2 text-body-sm font-bold text-ink";
const day = (iso: string) => (/^\d{4}-\d\d-\d\d$/.test(iso) ? new Date(`${iso}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }) : iso);

export function AgencyShared({ who, said }: { who: Who; said: string }) {
  const coops = membershipsOf(who);
  const { contracts, lists, caution } = contractsOf(who);
  const shown = coops.filter(shownToBelong).length;
  return (
    <section data-agency-shared>
      <h2 className="font-heading text-heading-lg font-bold text-ink">Co-ops and contracts</h2>
      <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">
        A list or a signed agreement names {said} in {shown === 0 ? "none of the co-ops checked so far" : `${shown} co-op${shown === 1 ? "" : "s"}`}. Being allowed to join isn&apos;t the same as being a member.
      </p>
      <div className="mt-3 space-y-2">
        {coops.length > 0 && (
          <details className="border border-base-light bg-white px-4 sm:px-6">
            <summary className={summary}>Which co-ops, and how Agora knows ({coops.length})</summary>
            <ul className="divide-y divide-base-lighter border-t border-base-lighter">
              {coops.map((r) => (
                <li key={r.coop.id} data-coop={r.coop.id}>
                  <details>
                    <summary className={summary}>
                      {r.coop.name}
                      <span className={`${tag} ${TONE[headline(r).status]}`}>{headline(r).text}</span>
                    </summary>
                    <dl className="space-y-2 pb-4 text-ui-xs leading-relaxed text-ink">
                      {FACTS.map((f) => (
                        <Row key={f} name={FACT[f]} fact={r[f]} />
                      ))}
                    </dl>
                    {r.note && <p className="max-w-[65ch] pb-4 text-ui-xs leading-relaxed text-ink">{r.note}</p>}
                  </details>
                </li>
              ))}
            </ul>
          </details>
        )}
        <details data-agency-contracts className="border border-base-light bg-white px-4 sm:px-6">
          <summary className={summary}>Contracts on file ({contracts.length})</summary>
          <p className="max-w-[65ch] pb-3 text-ui-xs font-bold leading-relaxed text-ink">{caution}</p>
          {contracts.length > 0 && (
            <ul className="divide-y divide-base-lighter border-t border-base-lighter">
              {contracts.map((c, i) => (
                <li key={i} className="py-3 text-ui-xs leading-relaxed text-ink">
                  <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <span className="font-bold">{c.covers}</span>
                    <span className={`${tag} ${c.status === "proposed" ? "bg-warning-lighter" : "bg-base-lighter"}`}>{CONTRACT[c.status]}</span>
                  </p>
                  <p>{[c.supplier, c.value === null ? null : `$${Math.round(c.value).toLocaleString("en-US")}`, c.end ? `ends ${day(c.end)}` : null, c.award].filter(Boolean).join(" · ")}</p>
                  <a href={c.url} target="_blank" rel="noreferrer" className={link}>
                    Open the record
                  </a>
                </li>
              ))}
            </ul>
          )}
          {lists.map((l) => (
            <p key={l.url} className="border-t border-base-lighter py-3 text-ui-xs leading-relaxed text-ink">
              <a href={l.url} target="_blank" rel="noreferrer" className={link}>
                {l.name}
              </a>
              <span className="block max-w-[65ch]">
                {l.covers}. It leaves out: {l.leaves_out.charAt(0).toLowerCase()}
                {l.leaves_out.slice(1)}.
              </span>
            </p>
          ))}
        </details>
      </div>
    </section>
  );
}

/** The strongest thing known, in a few words. */
function headline(r: Record<FactName, Fact>): { text: string; status: FactStatus } {
  if (r.agreed.status === "yes") return { text: "Agreement on record", status: "yes" };
  if (r.listed.status === "yes") return { text: "On the member list", status: "yes" };
  if (r.bought.status === "yes") return { text: "Has bought through it", status: "not_checked" };
  const lead = [r.agreed, r.listed, r.bought].some((f) => f.status === "lead");
  if (lead) return { text: "A lead, not confirmed", status: "lead" };
  return r.listed.status === "not_found" ? { text: "Not found on the list", status: "not_found" } : { text: "Not checked yet", status: "not_checked" };
}

function Row({ name, fact }: { name: string; fact: Fact }) {
  return (
    <div>
      <dt className="flex flex-wrap items-center gap-x-2 gap-y-1 font-bold">
        {name} <span className={`${tag} ${TONE[fact.status]}`}>{WORD[fact.status]}</span>
      </dt>
      <dd className="max-w-[65ch] break-words">
        {fact.proof}
        {fact.as_of && `, as of ${day(fact.as_of)}`}.
        {fact.url && (
          <>
            {" "}
            <a href={fact.url} target="_blank" rel="noreferrer" className="font-bold text-primary underline underline-offset-2">
              See the source
            </a>
          </>
        )}
      </dd>
    </div>
  );
}
