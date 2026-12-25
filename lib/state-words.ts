// The 50-state research in plain words. The grade is the analyst's, on how plainly state law lets a local government buy on
// a cooperative's or another government's contract. Client-safe.

const WORDS: Record<number, { word: string; tone: string; line: (state: string) => string }> = {
  5: { word: "Yes", tone: "bg-success-lighter text-success-darker", line: (s) => `Yes. ${s} law says so directly, and asks little in return.` },
  4: { word: "Yes, with steps", tone: "bg-success-lighter text-success-darker", line: (s) => `Yes. ${s} law allows it, with steps to follow or limits to keep to.` },
  3: { word: "Partly", tone: "bg-warning-lighter text-ink", line: (s) => `Partly. ${s} law covers some kinds of government, or doesn't say how far it reaches.` },
  2: { word: "Local rules decide", tone: "bg-warning-lighter text-ink", line: (s) => `No ${s} law says so outright. It rests on agreements between governments and on each one's own rules.` },
  1: { word: "Narrow", tone: "bg-error-lighter text-error-darker", line: (s) => `Only in narrow cases, or once the state approves. ${s} is one of the strictest.` },
};
export const coopWord = (tier: number) => WORDS[tier] ?? WORDS[3];
/** The research marks a blank as a dash or "None found". */
export const blankFinding = (s: string) => !s || /^(—|-|none( found)?|not set)$/i.test(s.trim());
/** "$5,000", "5000" and "5k" as a number; null when it isn't one. */
export function dollars(s: string): number | null {
  const m = s.trim().toLowerCase().match(/^\$?\s*([\d,]+(?:\.\d+)?)\s*(k|m)?$/);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, "")) * (m[2] === "k" ? 1_000 : m[2] === "m" ? 1_000_000 : 1);
  return Number.isFinite(n) && n < 1e10 ? n : null;
}
