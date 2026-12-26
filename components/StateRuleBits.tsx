// Pieces shared by the state rule note (client) and the /data state table (server). No hooks, so both can use them.

import { plainFlags } from "@/lib/route-words";

const FLAG = /(\((?:unofficial copy|second-hand source|not confirmed|may have changed since)[^)]*\))/g;
/** The research flags in words ("unofficial copy"), set in small grey type so the finding reads first. */
export function Flagged({ text }: { text: string }) {
  const parts = plainFlags(text).split(FLAG);
  return (
    <>
      {parts.map((p, i) =>
        i % 2 ? (
          <span key={i} className="eyebrow text-slate" title={FLAG_HELP[p.slice(1, -1).split(/[;,:]/)[0].trim()] ?? "A note from the research"}>
            {p}
          </span>
        ) : (
          <span key={i}>{p}</span>
        ),
      )}
    </>
  );
}

/** A note with its [words](https://address) links made pressable. */
export function Linked({ text }: { text: string }) {
  return (
    <>
      {text.split(/(\[[^\]]+\]\(https:\/\/[^\s)]+\))/g).map((p, i) => {
        const m = p.match(/^\[([^\]]+)\]\((.+)\)$/);
        return m ? (
          <a key={i} href={m[2]} target="_blank" rel="noreferrer" className="font-bold text-primary underline underline-offset-2">
            {m[1]}
          </a>
        ) : (
          <span key={i}>{p}</span>
        );
      })}
    </>
  );
}

const FLAG_HELP: Record<string, string> = {
  "unofficial copy": "Read on a third-party site (Justia, FindLaw and similar), not the official code",
  "second-hand source": "Rests on a league, law-firm, association or vendor source, not checked against statute text",
  "not confirmed": "Could not be confirmed in any source read",
  "may have changed since": "The text read may have been amended since",
};

export function tierTone(tier: number) {
  return tier >= 4 ? "bg-emerald-50 text-emerald-800" : tier === 3 ? "bg-amber-50 text-amber-800" : "bg-error-lighter text-error-dark";
}
