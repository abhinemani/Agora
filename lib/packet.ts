// The purchase packet: one page a department can hand to purchasing, or keep with the order. It gathers what the results
// page already worked out (the verdict, the rule, the route, the sources, the contract check and the drafts) into one
// value, so the page, the printed copy and the shared link all show the same thing. Rules only; the wording of a draft
// can be tidied by the model from the page (lib/paperwork-ai.ts), and says so when it is. Server-only.

import type { Results } from "./assistant";
import { countWord, rulesFor } from "./buying-rules";
import { contractCheck } from "./contract-check";
import { packetKinds, paperworkTemplate, PAPERWORK_LABEL, type Paperwork, type PaperworkAuthor } from "./paperwork";
import { shopperCandidates, usd, type Plan } from "./shopper";
import { federalTerms } from "./federal-terms";
import type { ContractCheck, Db, FederalTerms, FundingAnswer, MembershipAgreement, PurchasingReview, QuoteAsk, QuoteRound, RouteSnapshot, SimilarContract } from "./types";
import { catalogContract } from "./catalog";
import { membershipsFor } from "./coops";
import { withQuote } from "./quotes";
import { similarContracts } from "./similar";
import { decide, resultsFacts, resultsOthers, routeOf, sameRoute, type RankedOther, type Verdict } from "./verdict";

export interface Packet {
  request: { id: string; words: string; item: string; quantity: number; needed_by: string | null; department: string | null; made_at: string; funding: FundingAnswer | null };
  agency: { name: string; state: string } | null;
  /** The signed-in person who made the request, or null. */
  made_by: string | null;
  verdict: Verdict;
  route: { headline: string; title: string; why: string; needed: string; supplier: string | null; contract: string | null; total: number | null; lines: { title: string; sku: string; quantity: number; unit: string; unit_price: number; amount: number }[] };
  others: RankedOther[];
  /** The agency's bands, one line each. */
  rules: { label: string; text: string }[];
  rules_basis: string;
  sources: { n: number | null; label: string; href: string | null }[];
  unknowns: string[];
  check: ContractCheck | null;
  /** The provisions federal money asks for, looked for in the contract's text. Null when no grant or federal money is in question. */
  federal: FederalTerms | null;
  /** Contracts other governments hold for the same thing, nearest first. Null when the request doesn't need them. */
  similar: SimilarContract[] | null;
  /** The co-op agreement the route waits on, or the one on file for its contract. */
  agreement: { coop: string; on_file: MembershipAgreement | null } | null;
  /** Every quote gathered, without the suppliers' links. Null when none were asked for. */
  quotes: PublicRound | null;
  /** What was sent to purchasing and what it said. Null until sent. */
  purchasing: PacketReview | null;
  drafts: (Paperwork & { label: string })[];
  /** Agora's records are dated: when this copy was put together. */
  built_at: string;
}

export type PublicRound = Omit<QuoteRound, "asks" | "created_by"> & { asks: Omit<QuoteAsk, "token">[] };
export const publicRound = ({ created_by: _who, asks, ...r }: QuoteRound): PublicRound => ({ ...r, asks: asks.map(({ token: _token, ...a }) => a) });

export interface PacketReview extends PurchasingReview {
  sent_at: string;
  /** The route now, when it is no longer the one purchasing decided on. */
  changed: RouteSnapshot | null;
}

/** The contract the leading route rests on, for the check: a contract in Agora's store or the co-op catalog. */
export function leadContract(results: Results, plan: Plan): string | null {
  const o = shopperCandidates(results).find((x) => x.listing.id === plan.lines[0]?.listing_id);
  if (o) return o.listing.contract_id ?? null;
  if (results.request.pick) return results.request.pick.contract_id;
  if (results.own_contracts[0]) return results.own_contracts[0].contract_id;
  const lead = plan.routes.find((r) => r.recommended && r.hits.length);
  return lead?.hits[0].contract_id ?? results.contract_leads.find((c) => c.eligible)?.contract_id ?? null;
}

export async function buildPacket(db: Db, results: Results, found: Plan, author: PaperworkAuthor | null): Promise<Packet> {
  const { request, buyer } = results;
  const rules = rulesFor(db, buyer);
  const facts = resultsFacts(results, found, rules, request.funding);
  const verdict = decide(facts);
  const plan = withQuote(found, request, facts.contract);
  const round = db.quote_rounds.find((r) => r.request_id === request.id);
  const route = routeOf(facts, verdict);
  const review = request.review ?? { sent_by: null, note: null, route: null, decision: null };
  const contractId = verdict.cover === "none" || verdict.cover === "off_contract" ? null : leadContract(results, found);
  const check = contractId ? await contractCheck(db, contractId) : null;
  const coopId = contractId && (catalogContract(contractId)?.coop_id ?? db.contracts.find((c) => c.id === contractId)?.coop_id);
  const member = coopId && buyer ? membershipsFor(db, buyer.name).find((m) => m.coop_id === coopId) : null;
  const agreement = verdict.join ? { coop: verdict.join.coop, on_file: null } : member?.agreement ? { coop: db.coops.find((c) => c.id === coopId)?.name ?? "the co-op", on_file: member.agreement } : null;
  const starting = verdict.cover === "none" || (verdict.kind === "purchasing" && verdict.cover === "off_contract");
  const lead = plan.routes.find((r) => r.recommended) ?? plan.routes[0];
  const bare = !lead || verdict.cover === "none";
  const n = rules.quotes_required;
  const band = (from: number, to: number) => `${usd(from)} to ${usd(to)}`;
  const start = Math.max(rules.quote_threshold, rules.quick_buy_limit);
  const listingHref = (key: string) => (key.startsWith("contract:") ? `/contracts/${key.slice(9)}` : null);
  const sources: Packet["sources"] = plan.refs.map((r) => ({ n: r.n, label: r.label, href: listingHref(r.key) }));
  if (check && !sources.some((s) => s.href === `/contracts/${check.contract_id}` || s.label.includes(check.contract))) sources.push({ n: null, label: `${check.contract} · ${check.supplier}`, href: `/contracts/${check.contract_id}` });
  for (const w of verdict.state_warnings) sources.push({ n: null, label: `State rule: ${w.source}`, href: "/data" });
  if (!sources.length) sources.push({ n: null, label: `Agora's contract records, searched ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}. Nothing in them covers this request.`, href: "/data" });

  return {
    request: { id: request.id, words: request.raw_text, item: request.parsed.item, quantity: request.parsed.quantity, needed_by: request.parsed.deadline ?? null, department: request.parsed.department ?? null, made_at: request.created_at, funding: request.funding ?? null },
    agency: buyer ? { name: buyer.name, state: buyer.state } : null,
    made_by: author?.name ?? null,
    verdict,
    route: {
      headline: bare ? "No route in Agora covers this yet" : plan.headline,
      title: bare ? "A new solicitation" : (lead.title ?? plan.file.route),
      why: bare ? verdict.reason : plan.file.why,
      needed: bare ? "Purchasing's go-ahead, and a scope for the solicitation." : plan.file.needed,
      supplier: check?.supplier ?? plan.supplier,
      contract: check?.contract ?? null,
      total: plan.total,
      lines: plan.lines.map((l) => ({ title: l.title, sku: l.sku, quantity: l.quantity, unit: l.unit, unit_price: l.unit_price, amount: l.amount })),
    },
    others: resultsOthers(results, plan, verdict),
    rules: [
      { label: `Under ${usd(rules.quick_buy_limit)}`, text: `Quick buy, no quotes. ${rules.approvers.quick_buy}.` },
      ...(rules.quote_threshold > rules.quick_buy_limit ? [{ label: band(rules.quick_buy_limit, rules.quote_threshold), text: `Purchase order, no quotes. ${rules.approvers.quotes}.` }] : []),
      ...(rules.bid_threshold > start ? [{ label: band(start, rules.bid_threshold), text: `${countWord(n).replace(/^./, (c) => c.toUpperCase())} quote${n === 1 ? "" : "s"}, or a purchase order on a contract in place. ${rules.approvers.quotes}.` }] : []),
      { label: `${usd(rules.bid_threshold)} and up`, text: `Formal bid. ${rules.approvers.formal}.` },
      ...(rules.coop_signoff ? [{ label: "Co-op contracts", text: "Purchasing signs off first." }] : []),
    ],
    rules_basis: verdict.rule_basis,
    sources,
    unknowns: plan.unknowns.length ? plan.unknowns : ["Nothing flagged."],
    check,
    federal: contractId && (request.funding === "yes" || request.funding === "not_sure") ? await federalTerms(db, contractId) : null,
    purchasing: request.sent_to_purchasing ? { ...review, sent_at: request.sent_to_purchasing, changed: review.decision && !sameRoute(review.decision.route, route) ? route : null } : null,
    similar: starting && buyer ? await similarContracts(db, buyer, request.parsed.item, request.parsed.category) : null,
    agreement,
    quotes: round ? publicRound(round) : null,
    drafts: packetKinds(verdict).map((k) => ({ ...paperworkTemplate(results, plan, k, author, verdict), label: PAPERWORK_LABEL[k] })),
    built_at: new Date().toISOString(),
  };
}
