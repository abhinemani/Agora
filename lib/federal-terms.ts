// The contract provisions federal money asks for, looked for in a contract's own text. The list is Appendix II to 2 CFR
// Part 200, items (A) to (L), read at ecfr.gov on December 24, 2026. Rules over text already on file: each line is either
// found, with the sentence that shows it, or not found in the text on file. Neither settles whether the contract may be
// used with a grant: which provisions apply depends on the purchase, and purchasing decides. Server-only.

import { pagesOnFile } from "./docs";
import { findPassage } from "./contract-check";
import type { Db, FederalTerms } from "./types";

type Pages = Awaited<ReturnType<typeof pagesOnFile>>;

interface Clause {
  id: string;
  label: string;
  /** When Appendix II asks for it. */
  when: string;
  /** Every one of these has to be said somewhere in the text; the first is the passage shown. */
  says: RegExp[];
  /** The words to show, where `says` reads the whole sentence. */
  show?: RegExp;
}

const TERMINATE = String.raw`\b(?:terminat\w*|cancel\w*)\b`;
export const CLAUSES: Clause[] = [
  { id: "remedies", label: "Remedies for breach", when: "Contracts over the simplified acquisition threshold", says: [/\bremed(?:y|ies)\b[^.]{0,160}\b(?:breach|default|violat\w*)\b|\b(?:breach|default|violat\w*)\b[^.]{0,160}\bremed(?:y|ies)\b/i] },
  { id: "termination", label: "Termination for cause and for convenience", when: "Contracts over $10,000", says: [new RegExp(`${TERMINATE}[^.]{0,200}\\bconvenience\\b|\\bconvenience\\b[^.]{0,80}${TERMINATE}`, "i"), new RegExp(`${TERMINATE}[^.]{0,200}\\b(?:for cause|default|breach|fail\\w* to)\\b|\\b(?:default|breach|fail\\w* to)\\b[^.]{0,200}${TERMINATE}`, "i")] },
  { id: "eeo", label: "Equal employment opportunity (41 CFR 60-1.4)", when: "Federally assisted construction", says: [/\b11246\b|\b60-1\.4\b/] },
  { id: "davis-bacon", label: "Davis-Bacon Act", when: "Construction over $2,000, where the federal program requires it", says: [/\bDavis[-–— ]+Bacon\b/i] },
  { id: "work-hours", label: "Contract Work Hours and Safety Standards Act", when: "Over $100,000 with mechanics or laborers; not ordinary supplies", says: [/\bContract Work Hours\b/i] },
  { id: "inventions", label: "Rights to inventions (37 CFR 401)", when: "Research and development", says: [/\b37 C\.?F\.?R\.?[^.]{0,20}\b401\b|\brights to inventions\b/i] },
  { id: "clean-air-water", label: "Clean Air Act and Federal Water Pollution Control Act", when: "Over $150,000", says: [/\bClean Air Act\b/i, /\b(?:Federal )?Water Pollution Control Act\b|\bClean Water Act\b/i] },
  // A state's own debarment clause is common and isn't this one, so the sentence has to speak of the federal list. Suspending the
  // contract isn't suspending the contractor, so "suspension" alone doesn't count.
  { id: "debarment", label: "Debarment and suspension (federal)", when: "Every contract", says: [/^(?=.*\b(?:debar\w*|excluded parties|exclusions)\b)(?=.*(?:\bfederal(?:ly)?\b|\b12549\b|\b12689\b|\bSAM\.gov\b|\bSystem for Award Management\b|\b2 C\.?F\.?R\.?|\bUnited States government\b)).*$/i], show: /\b(?:debar\w*|excluded parties|exclusions)\b/i },
  { id: "lobbying", label: "Byrd Anti-Lobbying Amendment", when: "Over $100,000", says: [/\bByrd Anti[- ]?Lobbying\b|\b31 U\.?\s?S\.?\s?C\.?[^.]{0,12}\b1352\b/i] },
  { id: "recovered-materials", label: "Recovered materials (2 CFR 200.323)", when: "Items the EPA designates, over $10,000", says: [/\b200\.323\b|\bprocurement of recovered materials\b/i] },
  { id: "telecom", label: "Barred telecommunications equipment (2 CFR 200.216)", when: "Telecommunications and video surveillance", says: [/\b200\.216\b|\bcovered telecommunications equipment\b/i] },
  { id: "domestic", label: "Domestic preference (2 CFR 200.322)", when: "As practicable, for goods and materials", says: [/\b200\.322\b|\bdomestic preferences? for procurements?\b/i] },
];

/** A sentence that sets the provision aside isn't the provision. */
const SET_ASIDE = /\b(?:not applicable|does not apply|do not apply|shall not apply|is (?:hereby )?deleted|intentionally omitted|reserved\.)/i;
const REFERS = /\b2 C\.?\s?F\.?\s?R\.?[^.]{0,20}\b200\b|\bUniform (?:Administrative Requirements|Guidance)\b/i;
const at =
  (re: RegExp, show = re) =>
  (s: string) =>
    SET_ASIDE.test(s) || !re.test(s) ? null : (show.exec(s)?.index ?? 0);

/** What to pull from stored documents, a few provisions to a query. */
const ABOUT = [
  "remedies breach default",
  "termination convenience cause",
  "Davis-Bacon Contract Work Hours equal employment 11246",
  "Clean Air Act Water Pollution Control",
  "debarment suspension federal excluded",
  "Byrd Anti-Lobbying",
  "recovered materials domestic preferences telecommunications",
  "federal funds 2 CFR 200 Appendix II Uniform Guidance",
];

export function federalTermsIn(pages: Pages): FederalTerms {
  const clauses = CLAUSES.map(({ id, label, when, says, show }) => {
    const found = says.map((re) => findPassage(pages, at(re, show)));
    return { id, label, when, source: found.every(Boolean) ? found[0] : null };
  });
  return { documents: new Set(pages.map((p) => p.label)).size, refers: findPassage(pages, at(REFERS)), clauses };
}

export const federalTerms = async (db: Db, contractId: string): Promise<FederalTerms> => federalTermsIn(await pagesOnFile(db, contractId, ABOUT));
