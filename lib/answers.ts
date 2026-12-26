// The answer to "can we buy this, this way?" in four words: Yes; Yes, if; No; Can't tell yet. It is read off the rule map
// (lib/rule-map.ts), which works out what a purchase needs, and adds no rule of its own. It sits beside the verdict: this
// says whether the purchase is allowed and what is still missing, and decide() (lib/verdict.ts) says who acts next.
// Research, not legal advice. Client-safe.

import { countWord, stepAt } from "./buying-rules";
import type { RuleFacts, RuleMap } from "./rule-map";

export type AnswerWord = "Yes" | "Yes, if" | "No" | "Can't tell yet";
/** A way around a bid that turns on facts somebody has to show, or a bid the agency already ran. */
export type Claim = "sole_source" | "emergency" | "qualifications" | "own_bid";
export interface Answer {
  word: AnswerWord;
  /** One sentence on what decided it. */
  why: string;
  /** What has to be done, in order. */
  needs: string[];
  /** What nobody has said yet, and who would know. */
  missing: { fact: string; who: string }[];
  /** Nothing read asks for quotes or a bid here, and the agency's own rules haven't been read: never show a typical figure as a step. */
  guess?: boolean;
}
export interface AnswerFacts {
  /** The agency, for a sentence: "the City of Dallas". */
  said: string;
  claim?: Claim | null;
  /** Who has to grant an exemption, where the law names somebody: a county's commissioners court. */
  grant?: string | null;
  /** Nobody has read the law this kind of agency buys under. */
  law_unread?: boolean;
  /** The state lets this agency use a co-op only as far as its own rules allow. */
  own_rules_decide?: boolean;
}

/** What has to be shown before a contract somebody else bid can be used. The third and fourth are easy to miss. */
export const CONTRACT_CHECKS = [
  "The agreement to join is signed and still in force.",
  "The contract is live now, and stays live for the whole purchase.",
  "The original bid told suppliers that other agencies might use it.",
  "The supplier agreed to give other agencies the same price.",
  "This exact item is in what was awarded.",
  "The order goes through the program, not straight to the supplier.",
  "The program's name and the contract number are on the quote and the order.",
  "The agency's own policy asks for nothing more.",
] as const;

const PROOF: Record<Claim, string> = {
  sole_source: "Show in writing that only one source sells it.",
  emergency: "Write down which kind of emergency it is, and the facts.",
  qualifications: "Choose on qualifications, then agree on a fair price.",
  own_bid: "Keep the bid file with the order.",
};

export function answerOf(f: RuleFacts, map: RuleMap, a: AnswerFacts): Answer {
  const { rules, total, shared = null } = f;
  const onContract = f.route !== "open_market";
  const borrowed = f.route === "coop" || f.route === "state";
  const needs: string[] = [];
  const missing: Answer["missing"] = [];
  const line = (id: string) => map.lines.find((l) => l.id === id);
  const extras = map.lines.filter((l) => l.id.startsWith("also-"));
  const barred = map.lines.find((l) => l.status === "blocked");
  if (barred) return { word: "No", why: barred.text, needs: rules.limits?.closed ? [rules.limits.closed.text] : ["Buy it another way."], missing };

  if (a.law_unread) missing.push({ fact: `Which law ${a.said} buys under, and what it asks. Agora hasn't read it`, who: "the agency's attorney or purchasing office" });
  // A private group ran its own bid, and no sharing law stands behind it, so an agency's freedom to write its rules doesn't settle it.
  else if (borrowed && shared?.legal.length === 1 && shared.legal[0] === "H") missing.push({ fact: `Whether ${a.said} may buy through a private buying group. No sharing law read so far covers one`, who: "the agency's attorney" });
  if (borrowed && shared && !shared.named) missing.push({ fact: "Whose contract it is", who: "whoever proposed the purchase" });
  const local = map.lines.filter((l) => l.layer === "agency" && l.label === "Using a co-op" && l.id !== "coop-unread");
  if (borrowed && a.own_rules_decide && !local.length) missing.push({ fact: `Whether ${whose(a.said)} own purchasing rules allow a co-op contract. State law leaves it to them, and Agora hasn't found the words`, who: "purchasing" });
  // A transit grant lets the parties add the federal terms to the order, so there it is a step and not an open question.
  if (borrowed && f.funding === "yes" && !line("also-fedx-transit-terms")) missing.push({ fact: "Whether this contract's own papers carry the federal terms", who: "the program, or whoever ran the bid" });
  if (line("also-fedx-transit")?.status === "confirm") missing.push({ fact: shared?.lead ? `Whether ${f.item ?? "this"} is something the vehicle needs to run. A transit grant can buy that from another state's contract, but not an accessory` : "Which state's agency ran the bid. A federal transit grant generally can't use another state's contract, except for vehicles", who: "the program" });
  const ban = extras.find((l) => l.id === "also-txx-design" && l.status === "confirm");
  if (ban) missing.push({ fact: "Whether the ban on buying design work through a co-op reaches this program", who: "the agency's attorney" });
  missing.push(...extras.flatMap((l) => l.turns_on ?? []));
  const gate = line("coop-condition");
  if (gate && rules.limits?.coop?.head) missing.push({ fact: gate.text.replace(/\.$/, ""), who: "purchasing" });
  if (total === null && !onContract && !a.claim) missing.push({ fact: "What it costs", who: "a supplier's quote" });

  // Where nobody has read the agency's own rules, a typical figure never becomes a step: only what the law asks for does.
  const step = stepAt(rules, total);
  const guess = rules.basis === "typical" && (step ? step.quotes === 0 : !map.lines.some((l) => l.status === "needed" && l.label === "Competitive bids"));
  const own = /^an? /.test(a.said) ? "the agency's" : whose(a.said);
  // What the map asks for, in the order a buyer meets it.
  if (a.claim) {
    needs.push(PROOF[a.claim]);
    if (a.grant && a.claim !== "own_bid") needs.push(a.grant);
  } else if (!onContract && rules.limits?.closed) needs.push(rules.limits.closed.text);
  else if (!onContract && total !== null && map.method !== "No quotes needed" && !guess) needs.push(map.method === "A formal bid" ? "Run a formal bid or another method the law lists, or find a contract or an exemption that fits." : `Get ${map.method.charAt(0).toLowerCase()}${map.method.slice(1)}.`);
  if (borrowed) {
    if (shared && shared.programs.length > 1) needs.push("Check each contract by itself. One answer doesn't cover them all.");
    if (!line("also-txx-agreement")) needs.push("Show that the agency has joined, with the agreement.");
    needs.push("Put the contract number on the quote and the order.");
    if (shared?.public_bid) needs.push("Show that the original bid said others could use it, and that the supplier agrees.");
    for (const l of local) if (l.status === "needed") needs.push(l.step ?? `Meet its own rule on co-ops: ${l.text}`);
  }
  for (const l of extras) if (l.status === "needed" || (l.status === "confirm" && l !== ban && !l.turns_on && l.id !== "also-fedx-transit" && (l.layer === "state" || l.source?.quote))) needs.push(`${l.status === "confirm" ? "Check whether this applies. " : ""}${l.label}` + (l.proof ? `: ${l.proof.charAt(0).toLowerCase()}${l.proof.slice(1)}.` : "."));
  if (f.funding === "yes" && total !== null && line("money-micro")?.status === "needed" && !borrowed) needs.push("Follow the federal grant's own buying rules.");
  if (f.funding !== "yes" && f.funding !== "no") needs.push("Say whether a grant or federal money pays for it.");
  if (borrowed && rules.basis === "typical") needs.push(`Check ${own} own rules on co-ops and who approves. Agora hasn't read them.`);
  else if (rules.basis === "typical") needs.push(`Check ${own} own rules${guess && !a.claim ? ", which may ask for quotes" : ""}. Agora hasn't read them.`);
  else if (needs.length || borrowed) needs.push(map.approver_known ? `${map.approver} ${map.vote ? "votes on it" : "approves it"}.` : "Ask purchasing who approves it.");
  for (const l of map.lines) if (l.layer === "paperwork") needs.push(`${l.label}.`);

  const word: AnswerWord = missing.length ? "Can't tell yet" : needs.length ? "Yes, if" : "Yes";
  const why =
    word === "Can't tell yet" ? `${missing[0].fact}.`
    : word === "Yes" ? `Every rule read is met. ${own.charAt(0).toUpperCase()}${own.slice(1)} own rules let staff buy this.`
    : borrowed ? "The contract can stand in for the state's bid. The steps below still apply." : `${countWord(needs.length).replace(/^./, (c) => c.toUpperCase())} step${needs.length === 1 ? " is" : "s are"} left.`;
  return { word, why, needs, missing, guess: guess && !onContract && !a.claim };
}
const whose = (s: string) => (/s$/i.test(s) ? `${s}'` : `${s}'s`);
