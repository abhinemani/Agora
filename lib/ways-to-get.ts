// "Can I get this thing, and how?" For one agency and one item: the contracts it already holds, contracts on co-ops it
// belongs to or could join, and ones other governments hold. Each comes with what it still needs. Whether a way is allowed
// comes from canBuy() (lib/can-buy.ts), and membership from membershipsOf(): this only puts them in order. Server only.

import type { Answer } from "./answers";
import { canOffer, contractsOf, HELD_CONTRACTS, type HeldContract } from "./agency-contracts";
import { limitsFor } from "./buy-routes";
import { canBuy } from "./can-buy";
import { catalogCoopHits, catalogContract } from "./catalog";
import { membershipsOf, shownToBelong, type MembershipRow } from "./memberships";
import { fitScore, requestTokens } from "./assistant";
import { runsTransit } from "./rolling-stock";
import { today } from "./route-facts";
import { programOf } from "./shared-routes";
import { similarContracts } from "./similar";
import { ladderOf, rungAmount, stackOf, type Asker, type Stack } from "./rule-lanes";
import type { Buyer, Db, SimilarContract } from "./types";

export type Standing = "member" | "lead" | "open" | "ask";
export interface SharedWay {
  id: string;
  title: string;
  supplier: string;
  coop: string;
  /** The program's id in the state's legal routes, when it has one there. */
  via: string | null;
  number: string | null;
  end: string | null;
  standing: Standing;
  /** How Agora knows the agency is or isn't in it. */
  proof: string;
  answer: Answer;
}
export interface OwnWay {
  contract: HeldContract;
  /** What is unsettled about it: a vote nobody checked, or no end date. */
  check: string | null;
}
export interface Ways {
  own: OwnWay[];
  caution: string;
  shared: SharedWay[];
  /** Contracts on file that fit, beyond the ones shown. */
  more: number;
  /** Other governments' contracts. Not open to this agency by themselves. */
  others: SimilarContract[];
  /** Other local agencies' contracts whose own record says others may use them. */
  neighbors: HeldContract[];
}

const MATCH = 60;
/** The few contracts an agency holds are matched with every word counting the same. */
const EVEN = new Map<string, number>();
const covers = (text: string, words: string[]) => Math.max(...words.map((w) => fitScore(requestTokens(w), text, "", EVEN)));
/** A supplier can match on one shared word: sun shades that keep people cool, for cooling. The contract's title has to name
 * the thing too, and renting it is another purchase unless that is what was asked. */
const RENTS = /\b(rent(al|als|ing)?|leas(e|es|ing))\b/i;
/** Words for the work, not the thing: a contract for auto glass replacement is no answer to a roof replacement. */
const WORK = /\b(replac\w*|repairs?|install\w*|maintenance|services?|removal|upgrades?)\b/gi;
const thingIn = (w: string) => w.replace(WORK, " ").trim() || w;
const titled = (title: string, words: string[]) => covers(title, words.map(thingIn)) >= 50 && (!RENTS.test(title) || words.some((w) => RENTS.test(w)));
const ORDER: Record<Standing, number> = { member: 0, lead: 1, open: 2, ask: 3 };

/** Every way on file to get one item. `words` are the item and other names for it, best first. */
export async function waysToGet(db: Db, q: { asker: Asker; item: string; words?: string[]; total: number | null; grant: boolean }): Promise<Ways> {
  const { asker, item, total, grant } = q;
  const words = [...new Set([item, ...(q.words ?? [])])].filter(Boolean).slice(0, 5);
  const who = { state: asker.state, name: asker.name, entity: asker.entity, population: asker.population ?? null };
  const buyer = asker.named ? ({ name: asker.name, state: asker.state, entity_type: asker.entity, population: who.population } as Buyer) : null;
  const held = asker.named ? contractsOf(who) : { contracts: [], lists: [], caution: "" };
  const live = (end: string | null) => !end || end >= today();

  const own = held.contracts
    .filter((c) => canOffer(c) && covers(c.covers, words) >= MATCH)
    .slice(0, 4)
    .map((contract) => ({ contract, check: contract.status === "proposed" ? "It was on an agenda, and nobody has checked the vote. Ask purchasing whether it passed." : contract.end ? null : "Its end date isn't on file. Ask purchasing whether it is still in force." }));

  const rows = new Map<string, MembershipRow>((asker.named ? membershipsOf(who) : []).map((r) => [r.coop.id, r]));
  const standing = (coop: string): { standing: Standing; proof: string } => {
    const r = rows.get(coop) ?? (coop === "coop_buyboard" ? rows.get("coop_buyboard_national") : undefined);
    if (!r) return { standing: asker.named ? "ask" : "open", proof: asker.named ? "Agora hasn't checked whether the agency is in this program." : "Open to agencies that join." };
    if (shownToBelong(r)) return { standing: "member", proof: r.agreed.status === "yes" ? r.agreed.proof : r.listed.proof };
    if (r.bought.status === "yes") return { standing: "lead", proof: `It has bought this way before. ${r.bought.proof}` };
    const lead = [r.agreed, r.listed, r.bought].find((f) => f.status === "lead");
    if (lead) return { standing: "lead", proof: `Not confirmed. ${lead.proof}` };
    if (r.eligible.status === "yes") return { standing: "open", proof: `It may join. ${r.listed.status === "not_found" ? "Agora looked for it on the member list and didn't find it." : "Agora hasn't seen a list or an agreement that names it."}` };
    return { standing: "ask", proof: "Agora hasn't checked whether the agency may join." };
  };

  // Matched by each name for the thing in turn, so a contract that calls it something else is still found.
  const seen = new Set<string>();
  const hits = words.flatMap((w, n) => catalogCoopHits(db, w, buyer, { perSide: 12 }).hits.map((h) => ({ h, fit: h.fit - n * 3 }))).filter(({ h }) => h.eligible && live(h.end ?? null) && titled(h.title, words) && !seen.has(h.contract_id) && seen.add(h.contract_id));
  const ranked = hits
    .map(({ h, fit }) => ({ h, fit, ...standing(h.coop_id) }))
    .sort((a, b) => ORDER[a.standing] - ORDER[b.standing] || b.fit - a.fit);
  // The best few, no more than two from one program, so one large co-op doesn't crowd out the rest.
  const count = new Map<string, number>();
  const shown = ranked.filter((x) => (count.set(x.h.coop_id, (count.get(x.h.coop_id) ?? 0) + 1), count.get(x.h.coop_id)! <= 2)).slice(0, 5);
  const shared = shown.map(({ h, standing: s, proof }): SharedWay => {
    const program = programOf(asker.state, h.coop_id);
    const c = catalogContract(h.contract_id);
    const { answer } = canBuy({ who, item, amount: total === null ? null : { amount: total }, money: !grant ? "local" : runsTransit(asker) ? "transit" : "federal", by: { programs: [program?.id ?? h.coop_id] } });
    return { id: h.contract_id, title: h.title, supplier: h.supplier, coop: h.coop, via: program?.id ?? null, number: h.contract_number ?? c?.number ?? null, end: h.end ?? null, standing: s, proof, answer };
  });

  const others = buyer ? await similarContracts(db, buyer, item, null, 3) : [];
  const neighbors = HELD_CONTRACTS.filter((c) => c.others_may_use === "yes" && c.agency.startsWith(`${asker.state.toLowerCase()}-`) && canOffer(c) && !held.contracts.includes(c) && covers(c.covers, words) >= MATCH).slice(0, 3);
  return { own, caution: held.caution, shared, more: Math.max(0, ranked.length - shown.length), others, neighbors };
}

/** The one thing to do now, in a sentence or two, from the answer and the ways above. It never calls a lead a yes. */
export function nextStep(stack: Stack, ways: Ways, q: { urgent?: boolean; emergency?: Answer | null }): { title: string; text: string } {
  const { answer, map, asker } = stack;
  const own = ways.own.find((o) => !o.check) ?? ways.own[0];
  const best = ways.shared.find((w) => w.answer.word !== "No");
  if (q.urgent && q.emergency && q.emergency.word !== "No") return { title: "Call purchasing today and say it's urgent", text: `The law has a route for real emergencies. ${q.emergency.needs[0] ?? ""} If it isn't one, the steps below apply.` };
  if (own) return { title: `Ask to order from the contract with ${own.contract.supplier ?? "the supplier on file"}`, text: `${asker.said.charAt(0).toUpperCase()}${asker.said.slice(1)} has a contract for "${own.contract.covers}". ${own.check ?? "Ask purchasing whether it covers this and has room left."}` };
  if (answer.word === "Yes") return { title: "Buy it, and keep the receipt", text: "No rule on file asks for quotes or a bid at this amount." };
  const bid = map.method === "A formal bid";
  if (best && (bid || best.standing === "member")) {
    const name = best.supplier || best.title;
    if (best.standing === "member") return { title: `Ask ${name} for a quote on its ${best.coop} contract`, text: `The agency is on record with ${best.coop}. Check that the contract covers this exact thing. It can take the place of ${bid ? "the agency's own bid" : "the quotes"} once its steps are done.` };
    return { title: `Ask purchasing whether the agency is in ${best.coop}`, text: `${best.coop} has a contract that fits, with ${name}. If the agency is in it, that can take the place of the agency's own bid.` };
  }
  if (answer.word === "No") return { title: "Ask purchasing for another way", text: answer.needs[0] ?? answer.why };
  if (answer.guess) return { title: "Ask purchasing whether quotes are needed", text: "Nothing Agora has read asks for them at this amount, and the agency's own rules haven't been read." };
  if (map.method.includes("quote") && map.method !== "No quotes needed") return { title: `Get ${map.method.charAt(0).toLowerCase()}${map.method.slice(1)}`, text: "Ask each supplier for the same thing in writing, and keep every answer." };
  if (bid) return { title: "Ask purchasing to start a bid", text: "No contract on file fits, so this goes out for bids unless an exemption applies." };
  return { title: "Take this page to purchasing", text: answer.missing[0] ? `The open question is this: ${answer.missing[0].fact.charAt(0).toLowerCase()}${answer.missing[0].fact.slice(1)}.` : "They can confirm the steps below." };
}

/** One stretch of amounts for a thing nobody has priced yet. */
export interface Bracket {
  amount: string;
  /** An amount inside it, for the link that opens the full answer. */
  at: number;
  title: string;
  word: Answer["word"];
  approver: string | null;
}
/** What one item takes at every amount, by asking stackOf() between each pair of limits the rules name for it. */
export function bracketsOf(asker: Asker, item: string, grant: boolean): Bracket[] {
  const limits = limitsFor({ state: asker.state, name: asker.name, entity: asker.entity, population: asker.population ?? null }, item);
  const cuts = [
    { from: 0, above: false },
    ...ladderOf({ asker, grant, coop: false }).rungs.map((r) => ({ from: r.from, above: r.above })),
    ...(limits?.steps ?? []).map((s) => (s.max % 1 ? { from: Math.ceil(s.max), above: false } : { from: s.max, above: true })),
  ].sort((a, b) => a.from - b.from || Number(a.above) - Number(b.above)).filter((c, i, all) => !i || c.from !== all[i - 1].from || c.above !== all[i - 1].above);
  const out: (Bracket & { from: number; above: boolean; to: number | null; through: boolean })[] = [];
  cuts.forEach((c, i) => {
    const next = cuts[i + 1] ?? null;
    const at = Math.round(!next ? c.from * 1.5 || 1_000 : next.from === c.from ? c.from : (c.from + next.from) / 2);
    const s = stackOf({ asker, item, total: at, grant, coop: false });
    const title = s.answer.guess ? "Ask whether quotes are needed" : s.answer.word === "No" ? "Not this way" : s.takes.title;
    const approver = s.map.approver_known ? s.map.approver : null;
    const last = out.at(-1);
    const end = { to: next?.from ?? null, through: next?.above ?? false };
    if (last && last.title === title && last.word === s.answer.word && last.approver === approver) Object.assign(last, end);
    else out.push({ ...c, ...end, amount: "", at, title, word: s.answer.word, approver });
  });
  return out.map((b) => ({ amount: rungAmount(b), at: b.at, title: b.title, word: b.word, approver: b.approver }));
}
