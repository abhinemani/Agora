import type { ReactNode } from "react";
import type { Metro } from "@/lib/metros";

const field = "mt-1 h-12 w-full bg-white text-body-md text-ink";

/** One list to pick a metro area from. With forty of them, a row of buttons fills a phone's screen before the page starts. */
export function MetroPicker({ metros, at, name, action, keep = {}, label = "Metro area" }: { metros: Metro[]; at: string | null; name: string; action: string; keep?: Record<string, string>; label?: ReactNode }) {
  const where = (m: Metro) => [m.state, ...(m.more ?? []).map((a) => a.state)].join(", ");
  return (
    <form action={action} data-metro-pick className="flex max-w-xl items-end gap-3">
      {Object.entries(keep).map(([k, v]) => (
        <input key={k} type="hidden" name={k} value={v} />
      ))}
      <div className="min-w-0 flex-1">
        <label htmlFor={`pick-${name}`} className="block text-ui-2xs font-bold text-ink">
          {label}
        </label>
        <select id={`pick-${name}`} name={name} defaultValue={at ?? metros[0].id} key={at} className={field}>
          {[...metros]
            .sort((a, b) => a.name.localeCompare(b.name))
            .map((m) => (
              <option key={m.id} value={m.id}>
                {m.name} ({where(m)})
              </option>
            ))}
        </select>
      </div>
      <button type="submit" className="min-h-[48px] shrink-0 bg-primary px-6 text-ui-xs font-bold text-white hover:bg-primary-dark">
        Show
      </button>
    </form>
  );
}
