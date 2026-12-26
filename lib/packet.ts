// The purchase packet: what a department hands to purchasing, or keeps with the order. The memo (lib/memo.ts) leads it.
// It gathers what the results
// page already worked out (the verdict, the rule, the route, the sources, the contract check and the drafts) into one
// value, so the page, the printed copy and the shared link all show the same thing. Rules only; the wording of a draft
// can be tidied by the model from the page (lib/paperwork-ai.ts), and says so when it is. Server-only.

import type { Results } from "./assistant";
import { reliedOn, type FittedRoute } from "./buy-routes";
import { peopleIn } from "./directory";
import { countUnread, rulesAt, rulesFor } from "./buying-rules";
import { contractCheck } from "./contract-check";
import { plainFlags } from "./route-words";
import { memoOf, memoText } from "./memo";
import { packetKinds, paperworkTemplate, paperLabel, priceBasis, routesChecked, type Paperwork, type PaperworkAuthor } from "./paperwork";
import { ruleMap, type RuleMap, type RuleRoute } from "./rule-map";
import { stateRule } from "./state-rules";
import { shopperCandidates, type Plan } from "./shopper";
import { federalTerms } from "./federal-terms";
import type { ContractCheck, Db, FederalTerms, FundingAnswer, MembershipAgreement, PurchasingReview, QuoteAsk, QuoteRound, RequestDetails, RouteSnapshot, SimilarContract } from "./types";
import { catalogContract } from "./catalog";
import { membershipsFor } from "./coops";
import { withQuote } from "./quotes";
import { similarContracts } from "./similar";
import { decide, resultsFacts, resultsOthers, routeOf, sameRoute, type RankedOther, type Verdict } from "./verdict";

export interface Packet {
  request: { id: string; words: string; item: string; quantity: number; needed_by: string | null; department: string | null; made_at: string; funding: FundingAnswer | null; details?: RequestDetails };
  agency: { name: string; state: string } | null;
  /** The signed-in person who made the request, or null. */
  made_by: string | null;
  verdict: Verdict;
  route: { headline: string; title: string; why: string; needed: string; supplier: string | null; contract: string | null; total: number | null; lines: { title: string; sku: string; quantity: number; unit: string; unit_price: number; amount: number }[] };
  others: RankedOther[];
  /** Every rule on this purchase, layer by layer. The memo sets it out. */
  map: RuleMap;
  /** The rule that lets this be bought without the agency's own bid (lib/buy-routes.ts), from its code or its state's law. */
  relied?: FittedRoute | null;
  /** How many quotes the agency's rules ask for, or null when nobody has read a number. */
  quotes_needed: number | null;
  price_basis: string;
  /** Where Agora looked, and what it found there. */
  looked: string[];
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
  // The department only when the request names it: the offline reader also guesses one.
  const department = request.details?.department ? request.details.department : request.parsed.department && request.raw_text.toLowerCase().includes(request.parsed.department.toLowerCase()) ? request.parsed.department : null;
  const rules = rulesFor(db, buyer, results.limits);
  const facts = resultsFacts(results, found, rules, request.funding);
  const verdict = decide(facts);
  const plan = withQuote(found, request, facts.contract);
  const round = db.quote_rounds.find((r) => r.request_id === request.id);
  const route = routeOf(facts, verdict);
  const review = request.review ?? { sent_by: null, note: null, route: null, decision: null };
  // A price on a contract the agency isn't on is not a price it can buy at, and that contract's checks aren't this purchase's.
  const theirs = verdict.cover === "join" && (verdict.kind === "quotes" || verdict.small !== null);
  const contractId = theirs || verdict.small || verdict.cover === "none" || verdict.cover === "off_contract" ? null : leadContract(results, found);
  const check = contractId ? await contractCheck(db, contractId) : null;
  const coopId = contractId && (catalogContract(contractId)?.coop_id ?? db.contracts.find((c) => c.id === contractId)?.coop_id);
  const member = coopId && buyer ? membershipsFor(db, buyer.name).find((m) => m.coop_id === coopId) : null;
  const agreement = verdict.join ? { coop: verdict.join.coop, on_file: null } : member?.agreement ? { coop: db.coops.find((c) => c.id === coopId)?.name ?? "the co-op", on_file: member.agreement } : null;
  const starting = (!verdict.small && verdict.cover === "none") || (verdict.kind === "purchasing" && verdict.cover === "off_contract");
  const lead = plan.routes.find((r) => r.recommended) ?? plan.routes[0];
  // Bought from anyone: the contracts Agora found are something to compare with, not the route.
  const small = verdict.small;
  const bare = !small && (!lead || verdict.cover === "none");
  const listingHref = (key: string) => (key.startsWith("contract:") ? `/contracts/${key.slice(9)}` : null);
  const sources: Packet["sources"] = plan.refs.map((r) => ({ n: r.n, label: r.label, href: listingHref(r.key) }));
  if (check && !sources.some((s) => s.href === `/contracts/${check.contract_id}` || s.label.includes(check.contract))) sources.push({ n: null, label: `${check.contract} · ${check.supplier}`, href: `/contracts/${check.contract_id}` });
  for (const w of verdict.state_warnings) sources.push({ n: null, label: `State rule: ${plainFlags(w.source)}`, href: "/data/coops#states" });
  if (!sources.length) sources.push({ n: null, label: `Agora's contract records, searched ${new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}. Nothing in them covers this request.`, href: "/data/coops#catalog" });

  const stored = db.contracts.find((c) => c.id === contractId);
  const row = buyer ? stateRule(buyer.state) : null;
  const held = contractId ? catalogContract(contractId) : null;
  const ways: RuleRoute = theirs || verdict.small || verdict.cover === "none" || verdict.cover === "off_contract" ? "open_market" : held?.state_contract || stored?.source === "state_contract" ? "state" : held || (stored && stored.source !== "own_contract") || facts.coop || verdict.cover === "join" ? "coop" : "own";
  const map = ruleMap({
    rules,
    state: buyer?.state ?? null,
    entity: buyer?.entity_type ?? "municipality",
    row: row ? { state: row.state, authority: buyer!.entity_type === "school_district" ? row.schools : row.local, quotes: row.quotes, formal_bid: row.formal_bid, source: row.threshold_source } : null,
    total: verdict.amount,
    item: request.parsed.item,
    route: ways,
    program: held?.coop ?? facts.coop,
    funding: request.funding ?? null,
    check,
  });
  const details = request.details ?? {};

  const packet: Packet = {
    request: { id: request.id, words: request.raw_text, item: request.parsed.item, quantity: request.parsed.quantity, needed_by: request.parsed.deadline ?? null, department, made_at: request.created_at, funding: request.funding ?? null, details },
    agency: buyer ? { name: buyer.name, state: buyer.state } : null,
    made_by: author?.name ?? null,
    verdict,
    route: {
      headline: small ? `Buy it from ${small.from}, ${small.limit}` : bare ? "No route in Agora covers this yet" : plan.headline,
      title: small ? `Buy it from ${small.from}` : bare ? "A new solicitation" : (lead.title ?? plan.file.route),
      why: small || bare ? verdict.reason : plan.file.why,
      needed: small ? "One price. No quotes, contract or purchasing review." : bare ? "Purchasing's go-ahead, and a scope for the solicitation." : plan.file.needed,
      supplier: theirs || small ? null : (check?.supplier ?? plan.supplier),
      contract: check?.contract ?? null,
      total: theirs || small ? null : plan.total,
      lines: (theirs || small ? [] : plan.lines).map((l) => ({ title: l.title, sku: l.sku, quantity: l.quantity, unit: l.unit, unit_price: l.unit_price, amount: l.amount })),
    },
    others: [...(theirs && facts.contract ? [{ label: facts.contract, why: `Not open to ${buyer?.name ?? "the agency"} yet. Purchasing decides whether to join${facts.total !== null ? `. Its price there is $${facts.total.toLocaleString("en-US")}` : ""}.` }] : []), ...resultsOthers(results, plan, verdict)],
    map,
    relied: buyer ? reliedOn({ state: buyer.state, name: buyer.name, entity: buyer.entity_type, population: peopleIn(buyer) }, request.parsed.item, verdict.amount, ways) : null,
    quotes_needed: verdict.small ? 1 : countUnread(rules, verdict.amount) ? null : rulesAt(rules, verdict.amount).quotes_required,
    price_basis: priceBasis(results, plan),
    looked: routesChecked(results).map((s) => s.replace(/^\s*- /, "")),
    rules_basis: verdict.rule_basis,
    sources,
    unknowns: plan.unknowns,
    check,
    federal: contractId && (request.funding === "yes" || request.funding === "not_sure") ? await federalTerms(db, contractId) : null,
    purchasing: request.sent_to_purchasing ? { ...review, sent_at: request.sent_to_purchasing, changed: review.decision && !sameRoute(review.decision.route, route) ? route : null } : null,
    similar: starting && buyer ? await similarContracts(db, buyer, request.parsed.item, request.parsed.category) : null,
    agreement,
    quotes: round ? publicRound(round) : null,
    drafts: packetKinds(verdict).map((k) => ({ ...paperworkTemplate(results, plan, k, author ? { ...author, department } : (details.from ? { name: details.from, department } : null), verdict), label: paperLabel(k, verdict) })),
    built_at: new Date().toISOString(),
  };
  for (const d of packet.drafts) {
    if (d.kind === "memo") d.text = memoText(memoOf(packet));
    // On a contract, the requisition names the rule that allows it before the one it stands in for.
    else if (packet.relied && ways !== "open_market") d.text = d.text.replace(/^Rule: (.*)$/m, (_, rule) => `Allowed by: ${packet.relied!.name} (${packet.relied!.gov ?? "state law"}, ${packet.relied!.cite})\nWithout the contract: ${rule}`);
  }
  return packet;
}
