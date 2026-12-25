// The ways a government can buy without a bid, as a rules page shows them: sorted by one request when there is one, or by
// kind when there isn't. Server only, through lib/buy-routes.ts.

import { fitRoutes, PATHS, type BuyRoute } from "@/lib/buy-routes";
import { capText } from "@/lib/route-words";
import { RouteCard } from "./RouteCard";

const box = "mt-3 border border-base-light bg-white";
const h2 = "font-heading text-heading-lg font-bold text-ink";

function Group({ title, note, routes }: { title: string; note: string; routes: BuyRoute[] }) {
  if (!routes.length) return null;
  return (
    <section>
      <h2 className={h2}>{title}</h2>
      <p className="mt-1 max-w-[65ch] text-body-sm text-base-darker">{note}</p>
      <div className={box}>
        {PATHS.flatMap(({ path }) => routes.filter((r) => r.path === path)).map((r) => (
          <RouteCard key={r.id} route={r} label={r.gov ?? "State law"} />
        ))}
      </div>
    </section>
  );
}

export function RouteList({ routes, item, total, who, heading }: { routes: BuyRoute[]; item: string; total: number | null; who: string; heading: string }) {
  const named = (r: BuyRoute) => r.path === "exempt" || r.path === "professional" || r.path === "preference";
  const rules = routes.filter((r) => r.use === "rule" || r.use === "money");
  const terms = <Group title="What every contract has to say" note="Terms the law puts in the contract, whichever way it was bought." routes={routes.filter((r) => r.use === "term")} />;
  if (!item && total === null)
    return (
      <>
        <Group title={heading} note="Each way in, what it takes, and what it can't be used for. Open one for the rule's own words." routes={rules.filter((r) => !named(r))} />
        <Group title="Bought without a bid by name" note="The rules name these themselves. Some have conditions, so read the entry before relying on it." routes={rules.filter(named)} />
        <Group title="How it has been done before" note="Real purchases made without a bid, from council papers. Each was approved on its own facts, so none is a promise." routes={routes.filter((r) => r.use === "precedent")} />
        {terms}
        <Group title="Only where a government has adopted it" note="The state's own buying code. It binds state agencies, and a city or county only if it chose to follow it." routes={routes.filter((r) => r.use === "adopted")} />
      </>
    );
  const { fits, other } = fitRoutes(routes, item, total);
  const open = fits.filter((f) => f.fit === "open");
  const exempt = open.find((f) => f.path === "exempt");
  const small = open.find((f) => f.path === "small");
  const lead = exempt ?? small ?? open[0];
  const thing = item || "this";
  // What is open, and what the rules name with conditions, stand in view. The rest is folded by why it isn't.
  const top = fits.filter((f) => f.fit === "open" || f.fit === "before" || /^Named/.test(f.why));
  const ifs = fits.filter((f) => f.fit === "if" && !top.includes(f));
  const closed = fits.filter((f) => f.fit === "closed");
  return (
    <>
      <section data-route-answer aria-live="polite">
        <h2 className={h2}>{exempt || (small && total !== null) ? "Yes, without a bid" : small?.max ? `Yes, ${capText(small.max).replace(/^U/, "u")}` : lead ? "Yes, on a contract someone else has bid" : fits.some((f) => f.fit === "if") ? "Only if the facts fit" : "Not without a bid, from what Agora has read"}</h2>
        <p className="mt-1 max-w-[65ch] text-body-sm text-ink">
          {exempt ? `The rules name it: ${exempt.covers}` : small ? `${small.covers}${total === null ? " Past that, one of the other ways has to fit." : ""}` : lead ? `At this amount ${who} needs a contract that is already in place for ${thing}, or facts that fit one of these.` : "Nothing is open on what is known. A person can still show the facts one of these needs."}
        </p>
        <div className={top.length ? box : "hidden"}>
          {top.map((f) => (
            <RouteCard key={f.id} route={f} fit={f.fit} why={f.why} watch={f.watch} label={f.gov ?? "State law"} />
          ))}
        </div>
        {(
          [
            ["Open if someone can show the facts", ifs],
            ["Closed at this amount or for this thing", closed],
          ] as const
        ).map(
          ([label, list]) =>
            list.length > 0 && (
              <details key={label} className="mt-3 text-ui-xs">
                <summary className="flex min-h-[44px] cursor-pointer items-center font-bold text-primary">
                  {label} ({list.length})
                </summary>
                <div className="border border-base-light bg-white">
                  {list.map((f) => (
                    <RouteCard key={f.id} route={f} fit={f.fit} why={f.why} watch={f.watch} label={f.gov ?? "State law"} />
                  ))}
                </div>
              </details>
            ),
        )}
        {other.length > 0 && (
          <details className="mt-3 text-ui-xs">
            <summary className="flex min-h-[44px] cursor-pointer items-center font-bold text-primary">Rules about other things ({other.length})</summary>
            <div className="border border-base-light bg-white">
              {other.map((r) => (
                <RouteCard key={r.id} route={r} label={r.gov ?? "State law"} />
              ))}
            </div>
          </details>
        )}
      </section>
      {terms}
    </>
  );
}
