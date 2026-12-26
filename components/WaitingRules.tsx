// What the reader found in an agency's own documents that no person has checked (lib/found-rules.ts). It stays apart from
// the rules, folded, and counts toward no answer. A server component.

import { Words } from "@/components/RuleStack";
import type { FoundFile } from "@/lib/found-rules";
import { bearsOn, searchRules } from "@/lib/rule-search";
import { amountText } from "@/lib/rulebook";

const SHOWN = 40;
const tag = "px-1.5 py-0.5 text-ui-4xs font-bold text-ink";

export function WaitingRules({ file, said, q, cost }: { file: FoundFile; said: string; q: string; cost: number | null }) {
  const all = file.rules.filter((r) => !r.review);
  if (!all.length) return null;
  const list = searchRules(all.filter((r) => cost === null || bearsOn(r.amount, cost)).map((r) => ({ ...r, text: r.says ?? "", approver: r.approver ? { who: r.approver } : null })), q).rules;
  return (
    <section data-rules-waiting>
      <h2 className="font-heading text-heading-lg font-bold text-ink">Found, not checked</h2>
      <p className="mt-1 max-w-[62ch] text-body-sm text-base-darker">
        Agora read {file.docs.length === 1 ? `the ${file.docs[0].label}` : `${file.docs.length} of ${said}'s documents`} from end to end and marked {all.length} passages. Many repeat a rule above. None counts until a person checks it.
      </p>
      <details className="mt-3 border border-base-light bg-white px-4 sm:px-6">
        <summary className="flex min-h-[52px] cursor-pointer items-center py-2 text-body-sm font-bold text-ink">
          {list.length === all.length ? `See them (${all.length})` : `${list.length} match`}
        </summary>
        <ul className="divide-y divide-base-lighter border-t border-base-lighter">
          {list.slice(0, SHOWN).map((r) => (
            <li key={r.id} className="max-w-[65ch] space-y-1 py-4 text-ui-xs leading-relaxed text-ink">
              <p className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className="font-bold">{r.name}</span>
                {r.amount && <span className="tabular-nums text-base-darker">{amountText(r.amount)}</span>}
                {r.doubts.length > 0 && <span className={`${tag} bg-warning-lighter`}>Doubtful</span>}
              </p>
              {r.says && <p>{r.says}</p>}
              <Words source={{ label: [r.cite, file.docs.find((d) => d.id === r.doc)?.label].filter(Boolean).join(", "), url: file.docs.find((d) => d.id === r.doc)?.url ?? null, quote: r.lead ? `${r.lead} […] ${r.quote}` : r.quote }} />
            </li>
          ))}
        </ul>
        {list.length > SHOWN && <p className="border-t border-base-lighter py-4 text-ui-xs text-ink">The first {SHOWN} are here. Look up a word above to narrow them.</p>}
      </details>
    </section>
  );
}
