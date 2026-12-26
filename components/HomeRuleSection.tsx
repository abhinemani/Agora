// Whether a city's or county's own rules can replace this state's bidding law, on the state's page. A server component.

import { homeRuleIn, type HomeRule } from "@/lib/home-rule";

const link = "font-bold text-primary underline underline-offset-2 hover:text-primary-dark";
const ANSWER: Record<HomeRule["effect"], string> = { replaces: "Yes, some or all can", binds: "No, state law still holds", unsettled: "Not settled", unknown: "Not confirmed" };
const answerOf = (r: HomeRule) => (r.effect === "binds" && r.sources[0]?.how === "excerpt" ? "Probably not" : r.effect === "replaces" && r.has === "all" ? "Yes" : r.effect === "replaces" ? "Some can" : ANSWER[r.effect]);

export function HomeRuleSection({ state, code }: { state: string; code: string }) {
  const both = [["Cities", homeRuleIn(code, "municipality")] as const, ["Counties", homeRuleIn(code, "county")] as const];
  if (!both.some(([, r]) => r)) return null;
  return (
    <section data-home-rule>
      <h2 className="font-heading text-heading-lg font-bold text-ink">Can local rules replace state bidding law?</h2>
      <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">Home rule lets a place run its own affairs. It doesn&apos;t always reach how that place buys.</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-2">
        {both.map(([who, r]) => r && <Card key={who} who={who} r={r} state={state} />)}
      </div>
    </section>
  );
}

function Card({ who, r, state }: { who: string; r: HomeRule; state: string }) {
  return (
    <div className="border border-base-light bg-white px-4 py-4 sm:px-5">
      <h3 className="eyebrow text-base-darker">
        {state} {who.toLowerCase()}
      </h3>
      <p className="mt-1 text-body-md font-bold text-ink">{answerOf(r)}</p>
      <p className="mt-1 text-ui-xs leading-relaxed text-ink">{r.says}</p>
      {r.how && (
        <p className="mt-2 text-ui-xs leading-relaxed text-ink">
          <b>How they get it:</b> {r.how}
          {r.over && ` It takes more than ${r.over.toLocaleString("en-US")} people.`}
        </p>
      )}
      {r.inferred && (
        <p className="mt-2 text-ui-xs leading-relaxed text-ink">
          <b>Agora&apos;s reading:</b> {r.inferred}
        </p>
      )}
      {r.named && (
        <details className="mt-3 border-t border-base-lighter">
          <summary className="flex min-h-[48px] cursor-pointer items-center text-ui-xs font-bold text-ink">
            {r.named.complete ? "Which ones have it" : "Ones known to have it"} ({r.named.names.length})
          </summary>
          <p className="pb-2 text-ui-xs leading-relaxed text-ink">{r.named.names.join(", ")}</p>
          <p className="pb-2 text-ui-3xs leading-relaxed text-base-darker">
            {!r.named.complete && "Others may have it too. "}From{" "}
            <a href={r.named.url} target="_blank" rel="noreferrer" className={link}>
              {r.named.label.replace(/\.$/, "")}
            </a>
            {r.named.as_of && `, ${r.named.as_of}`}.
          </p>
        </details>
      )}
      {r.sources.length > 0 && (
        <details className="mt-3 border-t border-base-lighter">
          <summary className="flex min-h-[48px] cursor-pointer items-center text-ui-xs font-bold text-ink">The law&apos;s words ({r.sources.length})</summary>
          <ul className="space-y-3 pb-2 text-ui-xs leading-relaxed text-ink">
            {r.sources.map((s) => (
              <li key={s.cite} className="break-words">
                {s.quote && <span>&ldquo;{s.quote}&rdquo; </span>}
                <a href={s.url} target="_blank" rel="noreferrer" className={link}>
                  {s.cite}
                </a>
                {s.how === "excerpt" && <span className="text-base-darker">. Seen only in a search result, so check it.</span>}
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
