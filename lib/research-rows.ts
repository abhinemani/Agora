// The 50-state research on buying rules, a row for each finding (seed/rules/research-rows.json). The rules explorer shows
// them beside the rules Agora read itself, marked as notes. They never decide a purchase. Server only.

import data from "@/seed/rules/research-rows.json";
import type { EntityType } from "./types";

export interface ResearchRow {
  id: string;
  state: string;
  entity: EntityType[] | null;
  /** Whom it is for, in the researcher's words. */
  for: string;
  topic: string;
  effect: string;
  text: string;
  amount: { from: number | null; above: boolean; to: number | null; through: boolean } | null;
  /** What the amount is a total of. */
  counts: string | null;
  quote: string | null;
  cite: string | null;
  since: string | null;
  effective: string | null;
  source: { label: string; url: string | null };
  /** How the researcher read it: in the law, in a summary of it, in a search result, or not at all. */
  read: "law" | "summary" | "search" | "not_found";
  twice: boolean;
  /** What a second reader warned about. */
  note: string | null;
  /** The saved document its quotation was found in. */
  kept: string | null;
  /** The records in routes.json that say the same. */
  twins: string[];
}
export const RESEARCH_ROWS = data.rows as unknown as ResearchRow[];

const READ: Record<ResearchRow["read"], string> = {
  law: "The researcher read it in the law, through a program that reads pages, so compare the words before relying on them.",
  summary: "The researcher read it in a summary, not in the law itself.",
  search: "The researcher saw it only in a search result.",
  not_found: "The researcher looked and found nothing.",
};
/** How far to trust a row, in a sentence or two. */
export const cautionOf = (r: ResearchRow): string =>
  [r.read === "law" && r.kept ? "Its words were found in the copy of the law Agora saved." : READ[r.read], r.note && `A second reader noted: ${r.note}`, r.effective && !r.since ? `Effective date as given: ${r.effective.replace(/\.$/, "")}.` : null].filter(Boolean).join(" ");
