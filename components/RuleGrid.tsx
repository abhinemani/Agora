// The picture of how federal, state and local rules overlap for one agency (gridOf() in lib/rule-lanes.ts): amounts across,
// one layer to a row, who approves, and what they add up to. Neighbouring amounts with the same rule are one block, so each
// limit shows as the place where a block ends. A server component, drawn to be read at phone width.

import { holds, type Grid, type Need } from "@/lib/rule-lanes";

const FILL: Record<Need, string> = {
  none: "bg-success-lighter text-ink",
  quotes: "bg-primary-light text-ink",
  formal: "bg-brand text-onbrand",
};
const BLANK = "border border-dashed border-base-dark bg-white text-ink";
const LAYER: Partial<Record<Grid["rows"][number]["id"], string>> = { federal: "Federal", state: "State", local: "Local", approver: "Local" };

/** With `total`, the column that holds this purchase is picked out and the rest stay in view. */
export function RuleGrid({ grid, coop, total = null }: { grid: Grid; coop: boolean; total?: number | null }) {
  const { columns, rows, added, sum } = grid;
  const at = total === null ? -1 : columns.findIndex((c) => holds(c, total));
  /** Whether a cell that spans several columns covers this one. */
  const inIt = (cells: { span: number }[], i: number) => {
    const from = cells.slice(0, i).reduce((n, c) => n + c.span, 0);
    return at >= from && at < from + cells[i].span;
  };
  return (
    <section data-rule-grid className="border-b border-base-lighter px-3 py-5 sm:px-6">
      <h2 className="px-1 font-heading text-heading-lg font-bold text-ink">How the rules overlap</h2>
      <p className="mt-1 max-w-[62ch] px-1 text-body-sm text-base-darker">
        {coop ? "The rules pile up. Each one still applies: the contract's own bid is what meets the bidding rules, and nothing else." : at >= 0 ? "The dark column is this purchase. Read down it: everything there applies at once." : "The rules pile up. Pick an amount and read down: everything in that column applies at once."}
      </p>
      <table className="mt-3 w-full table-fixed border-separate border-spacing-x-0.5 border-spacing-y-0 text-ui-4xs leading-tight sm:text-ui-2xs">
        <thead>
          <tr>
            {columns.map((c, i) => (
              <th key={c.full} scope="col" data-this-one={i === at || undefined} className={`px-0.5 py-1 text-center align-bottom font-bold tabular-nums ${i === at ? "bg-ink text-white" : "text-ink"}`}>
                <span aria-hidden>{c.short}</span>
                <span className="sr-only">
                  {c.full}
                  {i === at && ", this purchase"}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        {rows.map((r) => (
          <tbody key={r.id} data-grid-row={r.id}>
            <tr>
              <th scope="rowgroup" colSpan={columns.length} className={`px-1 pb-1 text-left text-ink pt-3 text-ui-2xs`}>
                {LAYER[r.id] && <span className="mr-1.5 bg-base-lighter px-1.5 py-0.5 text-ui-4xs font-bold">{LAYER[r.id]}</span>}
                <span className="font-bold">{r.name}</span>
              </th>
            </tr>
            <tr>
              {r.cells.map((c, i) => (
                <td
                  key={i}
                  colSpan={c.span}
                  data-need={c.need ?? "unread"}
                  className={`h-11 hyphens-auto break-words px-1 py-1.5 text-center align-middle font-bold ${c.need ? FILL[c.need] : r.id === "approver" && !c.text.startsWith("Not ") ? "bg-base-lightest text-ink" : BLANK} ${at >= 0 ? (inIt(r.cells, i) ? "outline outline-2 -outline-offset-2 outline-ink" : "opacity-60") : ""}`}
                >
                  {c.text}
                  {c.met && <span className="mt-0.5 block font-normal">met by the contract</span>}
                </td>
              ))}
            </tr>
          </tbody>
        ))}
        {added.length > 0 && (
          <tbody data-grid-row="added">
            <tr>
              <th scope="rowgroup" colSpan={columns.length} className="px-1 pb-1 pt-3 text-left text-ui-2xs font-bold text-ink">
                Added on top
              </th>
            </tr>
            {added.map((a) => (
              <tr key={a.id} data-added={a.id}>
                <td colSpan={columns.length} className="border-b-2 border-white bg-base-lightest px-2 py-2 text-left text-ui-3xs leading-snug text-ink">
                  <span className="mr-1.5 bg-white px-1.5 py-0.5 text-ui-4xs font-bold">{a.layer}</span>
                  <span className="font-bold">{a.label}</span>
                  {a.amount && <span className="tabular-nums">, {a.amount}</span>}
                </td>
              </tr>
            ))}
          </tbody>
        )}
      </table>
      <h3 className="mt-5 px-1 text-body-sm font-bold text-ink">Added up, it takes all of this</h3>
      <dl data-grid-row="sum" className="mt-2 border-2 border-primary">
        {sum.map((c) => (
          <div key={c.amount} data-this-one={(total !== null && holds(c, total)) || undefined} className={`${total !== null && holds(c, total) ? "bg-primary-lighter" : ""} border-b border-base-lighter px-3 py-3 last:border-b-0 sm:grid sm:grid-cols-[12rem_1fr] sm:gap-4`}>
            <dt className="text-ui-2xs font-bold tabular-nums text-ink">{c.amount}</dt>
            <dd className="mt-1 text-ui-xs leading-relaxed text-ink sm:mt-0">
              <span className="font-bold">{c.title}</span> + {c.approver ?? "approval, which isn't on file"}
              {c.steps.length > 3 ? ` + the ${c.steps.length} added steps above` : c.steps.map((x) => ` + ${/^(Form \d|\w+'s |\S+[A-Z])/.test(x) ? x : x.charAt(0).toLowerCase() + x.slice(1)}`)}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
