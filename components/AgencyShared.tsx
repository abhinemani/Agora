// Which co-ops one agency can use and how Agora knows (lib/memberships.ts), and the contracts it already holds
// (lib/agency-contracts.ts). Five facts stay apart, and none is read as proof of another. A server component, both parts
// folded: the page above them is about what the agency can buy.

import { contractsOf, hasEnded, type HeldContract } from "@/lib/agency-contracts";
import { FACTS, membershipsOf, shownToBelong, type Fact, type FactName, type FactStatus, type MembershipRow, type Who } from "@/lib/memberships";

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
  const ended = contracts.filter((c) => hasEnded(c));
  const current = contracts.filter((c) => !hasEnded(c));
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
              {coops.slice(0, FIRST_COOPS).map((r) => (
                <CoopRow key={r.coop.id} r={r} />
              ))}
            </ul>
            {coops.length > FIRST_COOPS && (
              <details className="border-t border-base-lighter">
                <summary className={summary}>Show {coops.length - FIRST_COOPS} more</summary>
                <ul className="divide-y divide-base-lighter border-t border-base-lighter">
                  {coops.slice(FIRST_COOPS).map((r) => (
                    <CoopRow key={r.coop.id} r={r} />
                  ))}
                </ul>
              </details>
            )}
          </details>
        )}
        <details data-agency-contracts className="border border-base-light bg-white px-4 sm:px-6">
          <summary className={summary}>Contracts on file ({current.length})</summary>
          <p className="max-w-[65ch] pb-3 text-ui-xs font-bold leading-relaxed text-ink">{caution}</p>
          <ContractRows contracts={current} />
          {ended.length > 0 && (
            <details data-ended-contracts className="border-t border-base-lighter">
              <summary className={summary}>Past the end date on file ({ended.length})</summary>
              <ContractRows contracts={ended} />
            </details>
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

/** The strongest proof comes first, so what folds is mostly leads and co-ops nobody has checked. */
const FIRST_COOPS = 10;
function CoopRow({ r }: { r: MembershipRow }) {
  const { text, status } = headline(r);
  return (
    <li data-coop={r.coop.id}>
      <details>
        <summary className={summary}>
          <span className="min-w-0 break-words">{r.coop.name}</span>
          <span className={`${tag} ${TONE[status]}`}>{text}</span>
        </summary>
        <dl className="space-y-2 pb-4 text-ui-xs leading-relaxed text-ink">
          {FACTS.map((f) => (
            <Row key={f} name={FACT[f]} fact={r[f]} />
          ))}
        </dl>
        {r.note && <p className="max-w-[65ch] pb-4 text-ui-xs leading-relaxed text-ink">{r.note}</p>}
      </details>
    </li>
  );
}

/** How many contracts show before the rest fold, so a long list doesn't bury what follows it on a phone. */
const FIRST = 20;
function ContractRows({ contracts }: { contracts: HeldContract[] }) {
  if (!contracts.length) return null;
  const rest = contracts.slice(FIRST);
  return (
    <>
      <ul className="divide-y divide-base-lighter border-t border-base-lighter">
        {contracts.slice(0, FIRST).map((c, i) => (
          <ContractRow key={i} c={c} />
        ))}
      </ul>
      {rest.length > 0 && (
        <details className="border-t border-base-lighter">
          <summary className={summary}>Show {rest.length} more</summary>
          <ul className="divide-y divide-base-lighter border-t border-base-lighter">
            {rest.map((c, i) => (
              <ContractRow key={i} c={c} />
            ))}
          </ul>
        </details>
      )}
    </>
  );
}

function ContractRow({ c }: { c: HeldContract }) {
  const ending = !c.end ? "no end date on file" : hasEnded(c) ? `ended ${day(c.end)}` : `ends ${day(c.end)}`;
  return (
    <li className="py-3 text-ui-xs leading-relaxed text-ink">
      <p className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="min-w-0 break-words font-bold">{c.covers_unknown ? (c.supplier ?? "Supplier not shown") : c.covers}</span>
        <span className={`${tag} ${c.status === "proposed" ? "bg-warning-lighter" : "bg-base-lighter"}`}>{CONTRACT[c.status]}</span>
      </p>
      {c.covers_unknown && <p>The list doesn&apos;t say what it is for.</p>}
      <p className="break-words">{[c.covers_unknown ? null : c.supplier, c.value === null ? null : `$${Math.round(c.value).toLocaleString("en-US")}`, ending, c.award === "not stated" ? null : c.award].filter(Boolean).join(" · ")}</p>
      <a href={c.url} target="_blank" rel="noreferrer" className={link}>
        Open the record
      </a>
    </li>
  );
}

/** The strongest thing known, in a few words. */
function headline(r: MembershipRow): { text: string; status: FactStatus } {
  if (r.pair) return { text: "An agreement with one agency, not a co-op", status: "not_checked" };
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
        {fact.proof.replace(/\.$/, "")}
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
