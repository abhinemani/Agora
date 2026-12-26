// "Can we buy it?" on a rules page: the thing and what it costs, answered on the same page. A plain form, so it works
// before any script loads and the answer can be sent to someone as an address.

import type { AsKind } from "@/lib/route-words";

const label = "block text-ui-2xs font-bold text-onbrand";

export function AskRules({ action, who, item, cost, kind, states }: { action: string; who: string; item: string; cost: string; kind?: AsKind; states?: { code: string; state: string }[] }) {
  return (
    <form action={action} className="bg-brand px-5 py-6 text-onbrand sm:px-8" data-ask-rules>
      <h2 className="font-heading text-heading-lg font-bold text-onbrand">Can {who} buy it without a bid?</h2>
      <div className={`mt-4 grid gap-4 sm:items-end ${states && kind ? "sm:grid-cols-2 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_auto]" : states || kind ? "sm:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto]" : "sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_auto]"}`}>
        <div>
          <label htmlFor="ask-item" className={label}>
            What do you want to buy?
          </label>
          <input id="ask-item" name="item" defaultValue={item} placeholder="Office chairs" maxLength={120} className="mt-1 h-12 w-full bg-white text-body-md text-ink" />
        </div>
        {states && (
          <div>
            <label htmlFor="ask-state" className={label}>
              Where?
            </label>
            <select id="ask-state" name="state" defaultValue="" required className="mt-1 h-12 w-full bg-white text-body-sm text-ink">
              <option value="" disabled>
                Pick a state
              </option>
              {states.map((s) => (
                <option key={s.code} value={s.code.toLowerCase()}>
                  {s.state}
                </option>
              ))}
            </select>
          </div>
        )}
        {kind && (
          <div>
            <label htmlFor="ask-kind" className={label}>
              Who is buying?
            </label>
            <select id="ask-kind" name="as" defaultValue={kind} className="mt-1 h-12 w-full bg-white text-body-sm text-ink">
              <option value="city">City or town</option>
              <option value="county">County</option>
              <option value="school">School district</option>
            </select>
          </div>
        )}
        <div>
          <label htmlFor="ask-cost" className={label}>
            About how much?
          </label>
          <input id="ask-cost" name="cost" defaultValue={cost} inputMode="numeric" placeholder="$5,000" maxLength={14} className="mt-1 h-12 w-full bg-white text-body-md tabular-nums text-ink" />
        </div>
        <button type="submit" className="min-h-[48px] bg-onbrand px-6 text-ui-xs font-bold text-brand">
          Check
        </button>
      </div>
    </form>
  );
}
