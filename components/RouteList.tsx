// The ways a government can buy without a bid, as a rules page shows them: sorted by one request when there is one, or by
// kind when there isn't. Server only, through lib/buy-routes.ts.

import { BUILDING, fitRoutes, goodsLimit, PATHS, type BuyRoute } from "@/lib/buy-routes";
import type { Who } from "@/lib/route-facts";
import { UNPROVEN } from "@/lib/school-reach";
import { capText, whoFor } from "@/lib/route-words";
import { RouteCard } from "./RouteCard";

const box = "mt-3 border border-base-light bg-white";
const h2 = "font-heading text-heading-lg font-bold text-ink";

const lawOf = (r: BuyRoute) => r.gov ?? ["State law", whoFor(r)?.toLowerCase()].filter(Boolean).join(", ");

function Group({ title, note, routes }: { title: string; note: string; routes: BuyRoute[] }) {
  if (!routes.length) return null;
  return (
    <section>
      <h2 className={h2}>{title}</h2>
      <p className="mt-1 max-w-[65ch] text-body-sm text-base-darker">{note}</p>
      <div className={box}>
        {PATHS.flatMap(({ path }) => routes.filter((r) => r.path === path)).map((r) => (
          <RouteCard key={r.id} route={r} label={lawOf(r)} />
        ))}
      </div>
    </section>
  );
}

export function RouteList({ routes, item, total, who, gov = null, heading }: { routes: BuyRoute[]; item: string; total: number | null; who: string; gov?: Who | null; heading: string }) {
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
  const { fits, other } = fitRoutes(routes, item, total, [], gov);
  const open = fits.filter((f) => f.fit === "open");
  const exempt = open.find((f) => f.path === "exempt" || f.path === "professional");
  const small = open.find((f) => f.path === "small");
  const lead = exempt ?? small ?? open[0];
  // A shared contract the law allows, with something to confirm first.
  const shared = lead ? undefined : fits.find((f) => (f.path === "coop" || f.path === "state") && f.fit === "if" && f.only !== UNPROVEN);
  const thing = item || "this";
  // Some rules bind only some governments, such as those without their own buying code. That is a yes for them.
  const forSome = (path: string) => fits.find((f) => f.path === path && f.fit === "if" && /^(Only|Unless|Depends|Cit|Count|Villag|Borough|Third)/.test(f.only ?? ""));
  const some = exempt || small ? undefined : (forSome("exempt") ?? forSome("professional") ?? forSome("small"));
  // A thing the rules name, with conditions to meet: engineers chosen on qualifications, say.
  const strings = some || exempt || small ? undefined : fits.find((f) => (f.path === "exempt" || f.path === "professional") && f.fit === "if" && /^Named, with/.test(f.why));
  // Many states set no figure for goods, so the honest answer on a state's page is that the local rules decide.
  const local = !some && !strings && !exempt && !small && !BUILDING.test(item) && routes.every((r) => !r.gov) && !goodsLimit(routes);
  // What is open, and what the rules name with conditions, stand in view. The rest is folded by why it isn't.
  const top = fits.filter((f) => f.fit === "open" || f.fit === "before" || (named(f) && f.fit === "if") || /^Named/.test(f.why) || f === some || f === shared);
  const ifs = fits.filter((f) => f.fit === "if" && !top.includes(f));
  const closed = fits.filter((f) => f.fit === "closed");
  return (
    <>
      <section data-route-answer aria-live="polite">
        <h2 className={h2}>{some ? "Yes, for some of them" : strings ? "Yes, if it meets the conditions" : local ? "That depends on its own rules" : exempt || (small && total !== null) ? "Yes, without a bid" : small?.max ? `Yes, ${capText(small.max).replace(/^U/, "u")}` : lead ? "Only on an existing contract" : shared ? "Only on a shared contract that meets the conditions" : fits.some((f) => f.fit === "if") ? "Only if it meets a condition" : "Not without a bid, from what Agora has read"}</h2>
        <p className="mt-1 max-w-[65ch] text-body-sm text-ink">
          {some ? `${some.covers} ${some.only}.` : strings ? `The rules name it: ${strings.covers}` : local && gov?.entity === "school_district" ? `Agora hasn't found a dollar limit for ${who} in the state laws it has read, so the board's own policy says when a bid is needed. What wasn't read is listed at the end of this page.${lead || shared ? " State law also opens these." : ""}` : local ? `Agora found no dollar limit in state law for what ${who} buys, so its own code or policy says when a bid is needed.${lead || shared ? " State law also opens these." : ""}` : exempt ? `The rules name it: ${exempt.covers}` : small ? `${small.covers}${total === null ? " Past that, one of the other ways has to fit." : ""}` : lead || shared ? `From what Agora has read, ${who} needs at this amount a contract that is already in place for ${thing}, or one of these with its condition met.` : "Nothing is open on what is known. Each of these has a condition a person can still show is met."}
        </p>
        <div className={top.length ? box : "hidden"}>
          {top.map((f) => (
            <RouteCard key={f.id} route={f} fit={f.fit} why={f.why} watch={f.watch} label={lawOf(f)} />
          ))}
        </div>
        {(
          [
            ["Open if a condition is met", ifs],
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
                    <RouteCard key={f.id} route={f} fit={f.fit} why={f.why} watch={f.watch} label={lawOf(f)} />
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
                <RouteCard key={r.id} route={r} label={lawOf(r)} />
              ))}
            </div>
          </details>
        )}
      </section>
      {terms}
    </>
  );
}
