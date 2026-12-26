// The verdict on a request: exactly one of four answers to "how is this bought?", with the reason, the rule that
// decided it and what happens next. Rule-based and pure, so the home page, the results page and the purchase packet
// reach the same answer from the same facts. The model never touches it.
//
//   staff      Staff can buy this
//   quotes     Needs quotes
//   act_first  Purchasing needs to act first (join a co-op, sign off, confirm federal terms or the funding source)
//   purchasing Goes to purchasing (nothing covers it, or it is large enough for a formal bid)

import { isRealBuyer } from "./demo";
import { isComputed } from "./discounts";
import type { ResultOption, Results } from "./assistant";
import { FEDERAL_NOTE, bandFor, countUnread, countWord, federalMicro, offContractLimit, rulesAt, rulesOwner, stateCheck, type RuleSet, type StateText, type StateWarning } from "./buying-rules";
import type { DiveItem } from "./dive";
import { shopperCandidates, usd, type Plan } from "./shopper";
import { amountOfRequest, type StatedAmount } from "./stated-amount";
import { kindOfThing } from "./things";
import type { Buyer, FundingAnswer, QuoteSummary, RouteSnapshot } from "./types";
import { currentQuotes } from "./quotes";
import { theGov } from "./route-words";

export type VerdictKind = "staff" | "quotes" | "act_first" | "purchasing";
export const VERDICT_LABEL: Record<VerdictKind, string> = {
  staff: "Staff can buy this",
  quotes: "Needs quotes",
  act_first: "Purchasing needs to act first",
  purchasing: "Goes to purchasing",
};

/** How the leading route covers the request. */
export type Cover = "open" | "join" | "off_contract" | "none";

export interface VerdictFacts {
  /** The total rests on a price Agora computed (lib/discounts.ts), not one the contract prints. */
  computed?: boolean;
  rules: RuleSet;
  buyer: Buyer | null;
  /** What is being bought, for the sentences: "folding tables". */
  item: string;
  total: number | null;
  /** What the requester says it costs. It sets the size of the purchase wherever Agora has no price the agency would pay. */
  stated?: StatedAmount | null;
  cover: Cover;
  /** The contract behind the leading route, with its holder: "Riverside Office Supply's Riverbend RB-2024-117". */
  contract: string | null;
  /** The same contract without the holder, for a sentence that already names them. */
  contract_name?: string | null;
  supplier: string | null;
  /** Set when the contract belongs to a co-op, by its name. */
  coop: string | null;
  /** For a contract the agency isn't on: who can use it, as Agora's record puts it. */
  access?: string | null;
  funding?: FundingAnswer | null;
  /** The co-op the agency would sign up with to use the contract, when that is all it takes. */
  join?: { coop_id: string; coop: string } | null;
  state: StateText | null;
  /** The priced item, when it is only the closest thing on file to the request ("Work gloves" for "nitrile gloves"). */
  closest?: string | null;
  /** The quotes gathered so far. Once one is chosen, `total` and `supplier` are that quote's. */
  quotes?: QuoteSummary | null;
}

export interface Verdict {
  kind: VerdictKind;
  label: string;
  /** Can it be bought? "Yes", "Yes, if it costs under $25,000", "Not yet", "Not without a bid". */
  answer: string;
  cover: Cover;
  /** False when the answer rests on a figure nobody has read in this government's own rules, so a person checks first. */
  sure: boolean;
  /** The price Agora has for it, or null. */
  total: number | null;
  /** The size of purchase the answer was worked out for: that price, or the requester's own figure. Null when neither is known. */
  amount: number | null;
  /** Set when `amount` is the requester's figure, not a price on file. */
  amount_stated: boolean;
  /** Small enough to buy from anyone, by the limit named: no contract, no quotes, nothing sent to purchasing. */
  small: { limit: string; from: "any store" | "any supplier" } | null;
  /** Whose rule lets only some co-op contracts count, when the answer waits on whether this is one: "Alabama law". */
  gate: string | null;
  /** Why, in one or two sentences. */
  reason: string;
  /** The rule that decided it, named by whose it is. */
  rule: string;
  /** Whether that rule is the agency's own, a demo set, or a typical one. */
  rule_basis: string;
  /** Who approves. */
  approver: string;
  next: string[];
  /** Things to check that don't change the verdict. */
  notes: string[];
  state_warnings: StateWarning[];
  /** The co-op a participation agreement would be with. */
  join: { coop_id: string; coop: string } | null;
}

const SIMILAR = "The packet lists contracts other governments hold for the same thing, nearest first, where Agora has any on file.";

const basisOf = (r: RuleSet) =>
  r.basis === "typical" && r.limits?.steps.length ? `${r.limits.name} on file, read by Agora, with typical figures where it is silent. The agency's own rules haven't been read and can be stricter. Not legal advice.` : BASIS[r.basis];
const BASIS: Record<RuleSet["basis"], string> = {
  agency: "Set by the agency in Agency setup.",
  demo: "Demo rules for a fictional agency.",
  read: "Read by Agora from the agency's published documents on December 25, 2026. Not legal advice.",
  typical: "Typical figures, used until an agency sets its own.",
};

export function decide(f: VerdictFacts): Verdict {
  // The requester's figure stands in wherever there is no price the agency would pay, and where they gave it for the whole
  // purchase ("$45,000 of office furniture"), since one piece's price says nothing about that. A price on file under half of
  // what they said is for a piece of it, or for something else: "office furniture, about $45,000" isn't one $300 chair.
  const said = f.stated && !f.quotes?.chosen && (f.total === null || f.cover === "join" || f.cover === "none" || f.stated.whole || (!f.stated.ceiling && f.total < f.stated.total / 2)) ? f.stated : null;
  const total = said ? said.total : f.total;
  const rules = rulesAt(f.rules, total);
  const who = f.buyer?.name ?? "the agency";
  const onContract = f.cover === "open";
  const band = bandFor(total, rules, onContract);
  // How many quotes, when nobody has read a number: a typical count is planned on, and called that.
  const uncounted = countUnread(rules, total);
  const nQuotes = uncounted ? "quotes" : `${countWord(rules.quotes_required)} quote${rules.quotes_required === 1 ? "" : "s"}`;
  const cost = total == null ? null : said ? `${said.ceiling ? "up to" : "about"} ${usd(total)}` : usd(total);
  const Cost = cost && cap(cost);
  // Under the contract the leading route rests on, the price is still the supplier's to quote.
  const unpriced = f.total === null;
  const under = f.contract ? ` under ${f.contract_name ?? f.contract}` : "";
  const notes: string[] = [];
  const next: string[] = [];
  let kind: VerdictKind;
  let reason: string;
  let rule = band.text;
  let approver = band.approver;

  // No price and no contract to order from, but the rules let staff buy small: that is the answer until a price says
  // otherwise. A real government whose rules Agora hasn't read gets the typical limit, and is told that it is one.
  const known = rules.policy ? (rules.assumed ?? []) : [];
  const typical = rules.basis === "typical";
  // A price on a contract the agency can't use isn't its price, but it says which of its own limits the purchase falls in.
  const limit = (isRealBuyer(f.buyer) || said) && !known.includes("quotes") && offContractLimit(rules) > 0 ? offContractLimit(rules) : null;
  const law = typical && rules.limits?.steps.length ? rules.limits : null;
  const within = total == null || (limit != null && (rules.above?.quotes ? total <= limit : total < limit));
  // A contract that counts only on a condition nobody has confirmed doesn't come before what staff can buy on their own.
  const gate = f.cover === "open" && f.coop && rules.limits?.coop?.head ? rules.limits.coop : null;
  const staffLimit = limit != null && within && (f.cover === "none" || f.cover === "join" || (f.cover === "open" && unpriced && (said != null || gate != null))) ? limit : null;
  const micro0 = federalMicro(rules, f.item);
  const federal = f.funding === "yes" && staffLimit != null && micro0 != null && micro0 < staffLimit ? micro0 : null;
  const small = federal != null && total != null && total > federal ? null : (federal ?? staffLimit);
  const quoted = small == null && limit != null && (f.cover === "join" || f.cover === "none") && total != null && !known.includes("bid") && (rules.above?.bid ? total <= rules.bid_threshold : total < rules.bid_threshold);
  const upTo = small == null ? "" : federal != null || rules.above?.quotes ? `${usd(small)} or less` : `under ${usd(small)}`;

  // A rule that keeps this thing off a co-op's contract, whatever the contract says.
  const banned = f.coop && (f.cover === "open" || f.cover === "join") ? (rules.also?.find((x) => x.does === "forbids" && x.money !== "transit" && !x.lead && x.route?.includes("coop")) ?? null) : null;
  const goods = kindOfThing(f.item) === "goods";
  const anyone = goods ? "any store" : "any supplier";
  if (small != null) {
    kind = said ? "staff" : "quotes";
    reason = `${typical && law && limit !== 10_000 ? `${law.name} asks for quotes or a bid past this, and Agora hasn't read ${whose(theGov(who))} own rules. It lets` : typical ? `Agora hasn't read ${whose(theGov(who))} rules. A typical agency lets` : `${whose(rulesOwner(rules))} own rules let`} staff buy ${rules.above?.quotes ? "up to" : "under"} ${usd(staffLimit!)} from ${anyone}, with no quotes and no contract.${said ? ` ${Cost} is within that.` : ""}${federal != null ? ` Federal or grant money brings that down to ${usd(federal)}.` : ""} ${said ? "" : total != null ? `The ${cost} Agora found is on a contract the agency isn't on, so get a price of its own.` : `Agora has no price for this${f.cover === "join" ? " on a contract the agency can use" : ""}, so the price decides.`}`.trim();
    if (said) next.push(...(typical ? [`Check ${whose(theGov(who))} own limit first. Agora hasn't read it.`] : []), "Buy it, and keep the record with the receipt.");
    else next.push(`Get one price. ${typical ? `Check ${whose(theGov(who))} own limit, then staff` : cap(upTo).replace(/^\$/, "At $") + ", staff"} can buy it from any supplier.`);
    if (!typical && !known.includes("bid")) next.push(`Above that, collect ${nQuotes} up to ${usd(rules.bid_threshold)}. Past ${usd(rules.bid_threshold)} it takes a contract, an exemption or a bid.`);
    if (!said) next.push(f.cover === "join" ? `For a larger order, ${f.contract} is a contract purchasing could join.` : f.cover === "open" ? `For a larger order, ${f.contract} is on file${gate ? `. ${gate.head}` : ""}.` : SIMILAR);
  } else if (quoted) {
    kind = "quotes";
    reason = f.cover === "none" ? `No contract open to ${who} covers this, and ${cost} is in the range that needs ${nQuotes}.` : said ? `${Cost} is in the range that needs ${nQuotes}. ${cap(f.contract ?? "The contract that fits")} isn't open to ${who} yet.` : `The ${cost} Agora found is on ${f.contract}, which isn't open to ${who} yet. A purchase that size can still be made with ${nQuotes}.`;
    rule = bandFor(total, rules, false).text;
    next.push(`Collect ${nQuotes}. They can be asked and compared from here.`, `${approver} approves the one chosen.`, f.cover === "none" ? SIMILAR : `Or purchasing decides whether ${who} can use ${f.coop ?? "the program"}. The note asking is drafted in the packet.`);
  } else if (f.cover === "none" && total == null && rules.limits?.steps.some((s) => s.quotes !== 0) && offContractLimit(rules) === 0) {
    kind = "quotes";
    reason = `Agora has no price for this, and quotes set one. ${rules.limits.steps[0].text}`;
    rule = `${rules.limits.steps[0].text} (${rules.limits.steps[0].cite})`;
    next.push(`Collect ${nQuotes}. They can be asked and compared from here.`, SIMILAR);
  } else if (f.cover === "none") {
    kind = "purchasing";
    reason = total == null ? `No contract open to ${who} covers this request, and Agora holds no price the agency could buy at.` : `${Cost} is over the amount that can be bought without a formal bid, and no contract open to ${who} covers it.`;
    approver = rules.approvers.formal;
    next.push("Purchasing reviews the packet, which starts the scope for a solicitation.", ...(total == null ? [`If a supplier's price comes in under ${usd(rules.quick_buy_limit)}, staff can buy it without one.`] : []), SIMILAR);
  } else if (f.cover === "join") {
    kind = "act_first";
    reason = `The contract that fits is ${f.contract}, and it isn't open to ${who} yet.${said ? ` ${Cost} is more than staff can buy without one.` : ""}`;
    rule = `A shared contract can be used only by the agencies it is open to. ${f.access ? `Agora's record for this one: ${f.access.replace(/\.$/, "")}.` : ""}`.trim();
    approver = "Purchasing";
    next.push(`Purchasing decides whether ${who} can use ${f.coop ?? "the program"}. The note asking is drafted in the packet.`);
    if (f.join) next.push(`A participation agreement is drafted there too. Once ${f.join.coop} and the agency sign one, purchasing records it in the packet and the verdict updates.`);
  } else if (band.band === "formal") {
    kind = "purchasing";
    reason = onContract ? `${Cost} is over the amount staff can order on their own. ${cap(f.contract ?? "A contract")} covers it, so purchasing may not need a new bid.` : `${Cost} is over the amount that can be bought without a formal bid, and no contract covers it.`;
    next.push(onContract ? "Purchasing confirms the contract can carry an order this size, then places it." : "Purchasing reviews the packet and starts the solicitation.");
    if (!onContract) next.push(SIMILAR);
  } else if (f.quotes?.chosen && !onContract && band.band === "quotes") {
    const n = f.quotes.priced;
    const enough = n >= rules.quotes_required;
    const came = `${cap(countWord(n))} quote${n === 1 ? " is" : "s are"} in with a price`;
    kind = enough ? "staff" : "act_first";
    reason = enough ? `${came}, and ${whose(f.supplier ?? "the supplier")} comes to ${cost}.` : `${came}, and the agency's rules ask for ${countWord(rules.quotes_required)}. The one chosen is ${whose(f.supplier ?? "the supplier")}, at ${cost}.`;
    if (!enough) approver = "Purchasing";
    next.push(enough ? `The purchase order goes to ${article(band.approver)} for approval. The requisition is drafted in the packet.` : "Send the packet to purchasing, which decides whether fewer quotes are enough.", "Keep the packet with the order: it shows every quote and why this one was chosen.");
  } else if (f.quotes && !f.quotes.chosen && (band.band === "quotes" || band.band === "quote_first")) {
    const want = onContract ? 1 : rules.quotes_required;
    kind = "quotes";
    reason = `${cap(countWord(f.quotes.priced))} of the ${countWord(want)} quote${want === 1 ? "" : "s"} needed ${f.quotes.priced === 1 ? "is" : "are"} in with a price. ${f.quotes.asked} supplier${f.quotes.asked === 1 ? " was" : "s were"} asked.`;
    next.push(f.quotes.priced < want ? "Record the answers as they come in, or ask another supplier." : "Compare the quotes and choose one.", `${approver} approves the one chosen.`);
  } else if (band.band === "quote_first" || (onContract && unpriced)) {
    kind = "quotes";
    reason = onContract ? `${cap(f.contract ?? "A contract")} covers this with no price on file, so the price comes by quote under that contract.${said ? ` ${Cost} is within what staff can order on one.` : ""}` : `Nothing here has a price on file, so quotes set one.`;
    next.push(onContract ? `Send the quote request to ${f.supplier ?? "the supplier"}. It is drafted in the packet.` : "Send the drafted quote request to suppliers that sell it.", said && !said.ceiling && said.total >= rules.quick_buy_limit ? "With the price in hand, it goes on a purchase order." : `With the price in hand: a P-card under ${usd(rules.quick_buy_limit)}, a purchase order above.`);
  } else if (band.band === "quotes") {
    kind = "quotes";
    reason = `No contract covers this, and ${cost} is in the range that needs ${nQuotes}.${uncounted ? ` Agora hasn't read how many, so plan on ${countWord(rules.quotes_required)}, a typical number.` : ""}`;
    next.push(`Collect ${nQuotes}, with at least one supplier ${rules.basis === "typical" ? "the agency" : rulesOwner(rules)} hasn't used before. They can be asked and compared from here.`, `${approver} approves the one chosen.`);
  } else {
    kind = "staff";
    reason = band.band === "quick_buy" ? `${Cost} from ${f.supplier ?? "the supplier"}${under} is a quick buy.` : onContract ? `${Cost} from ${f.supplier ?? "the supplier"}${under} is already on contract, so no new quotes are needed.` : `${Cost} from ${f.supplier ?? "the supplier"} is under the amount that needs quotes.`;
    next.push(band.band === "quick_buy" ? "Buy it on a P-card, or put it in the cart." : `Put it in the cart. The purchase order goes to ${article(approver)} for approval.`, "Keep the packet with the order as the record of why.");
  }

  // The figure that decided it, when nobody has read it in this government's own rules. A state's limit is firm for a no,
  // since a local rule can only be stricter, unless the record leaves something open. It is never firm for a yes.
  const decided = band.band === "formal" ? "bid" : "quotes";
  const unread = isRealBuyer(f.buyer) && (typical || known.includes(decided));
  const sure = !unread || (band.band === "formal" && !onContract && Boolean(law?.sure));
  if (unread && kind === "staff" && small == null) next.unshift(`Check ${whose(theGov(who))} own limit first. Agora hasn't read it, so this ${law && !onContract ? "follows state law and a typical agency's figures" : "follows a typical agency's figures"}.`);
  else if (unread && kind === "quotes" && small == null && !onContract) next.push(`Check ${whose(theGov(who))} own rules too. Agora hasn't read them, and they can ask for more.`);
  if (rules.limits?.doubt && !onContract) notes.push(rules.limits.doubt);

  // What is being bought can decide it before the price does: a thing the rules name, one they keep out of small
  // purchases, or one they have chosen on qualifications.
  const { closed, exempt } = rules.limits ?? {};
  const byThing = closed && (kind === "staff" || kind === "quotes" || (kind === "purchasing" && !onContract && band.band === "formal" && /qualifications/.test(closed.why))) && !(f.quotes?.chosen && !/qualifications/.test(closed.why));
  if (byThing) {
    kind = "act_first";
    reason = `${closed.why}. ${closed.text.replace(/^Not [^.]+\. /, "")}`;
    rule = `${closed.text} (${closed.cite})`;
    approver = "Purchasing";
    next.splice(0, next.length, "Send the packet to purchasing, which decides how this is bought.", total == null ? "Then a quote sets the price." : `Then the order goes ahead at ${cost}, if purchasing agrees.`);
  } else if (exempt && kind === "purchasing" && total != null && f.cover === "off_contract") {
    kind = "act_first";
    reason = `${cost} would take a formal bid, but ${typical ? rules.limits!.name : `${whose(rulesOwner(rules))} own rules`} let${typical ? "s" : ""} this be bought without one, by name. ${exempt.text}`;
    rule = `${exempt.text} (${exempt.cite})`;
    approver = "Purchasing";
    next.splice(0, next.length, exempt.grant ?? "Purchasing confirms that the exemption fits this purchase.", "Then it can be bought without a bid.");
  } else if (exempt && (kind === "quotes" || kind === "purchasing") && !onContract) notes.push(`The rules name this as something that can be bought without a bid: ${exempt.text} (${exempt.cite}) ${exempt.grant ?? "Ask purchasing whether it fits."}`);

  // A co-op purchase the agency wants purchasing to look at first.
  if (!byThing && small == null && kind !== "purchasing" && f.cover === "open" && f.coop && rules.coop_signoff) {
    kind = "act_first";
    reason = `${cap(f.contract ?? "The contract")} belongs to ${f.coop}, a co-op.`;
    rule = rules.policy?.rules.find((r) => r.kind === "coop")?.text ?? `${rulesOwner(rules)} requires purchasing's sign-off before a co-op purchase.`;
    approver = "Purchasing";
    next.splice(0, next.length, "Purchasing signs off on using the co-op's contract. The packet has what it needs.", total == null ? "Then the supplier's quote sets the price." : `Then the order goes ahead at ${cost}.`);
  }

  // A state that lets its governments use only some co-op contracts: that is the answer, until someone shows this is one.
  if (!byThing && gate && small == null) {
    const big = kind === "purchasing";
    kind = "act_first";
    reason = `${cap(f.contract ?? "The contract")} covers this${big ? `, and ${cost} is too much to buy without a bid or a contract` : ""}. ${rules.limits!.name}'s condition: ${lowerFirst(gate.text)} Agora can't tell whether this contract meets it.`;
    rule = `${gate.text} (${gate.cite})`;
    approver = "Purchasing";
    next.splice(0, next.length, "Purchasing confirms that this contract meets the condition, before anyone asks for a price.", unpriced ? "Then the supplier's quote sets the price." : `Then the order goes ahead at ${cost}.`, "If it doesn't, the ways to buy without a co-op are under this answer.");
  } else if (f.cover === "open" && f.coop && small == null && rules.limits?.coop && !rules.policy) next.unshift(`Check what the rules ask before a co-op's contract is used: ${rules.limits.coop.text} (${rules.limits.coop.cite})`);

  // Nobody can say staff may order from a co-op while the agency's own rule on co-ops is unread.
  if (!gate && small == null && kind === "staff" && f.cover === "open" && f.coop && rules.policy && !rules.policy.rules.some((r) => r.kind === "coop")) {
    kind = "act_first";
    reason = `${cap(f.contract ?? "The contract")} covers this at ${cost}. Agora hasn't read what ${whose(rulesOwner(rules))} own rules say about co-ops.`;
    approver = "Purchasing";
    next.splice(0, next.length, "Purchasing confirms that a co-op contract can be used, and who approves the order.", `Then the order goes ahead at ${cost}.`);
  }

  if (banned) {
    kind = "act_first";
    reason = banned.text;
    rule = `${banned.text} (${banned.cite})`;
    approver = "Purchasing";
    next.splice(0, next.length, closed ? `Leave the co-op's contract aside. ${closed.text}` : "Leave the co-op's contract aside, and buy this another way.", "Send the packet to purchasing, which starts that.");
  }

  // Federal or grant money, and money nobody has traced yet.
  if (f.funding === "yes") {
    const micro = federalMicro(rules, f.item);
    const lower = micro != null && rules.federal_micro_purchase != null && micro < rules.federal_micro_purchase;
    if (lower) notes.push(`${usd(micro)} is the federal micro-purchase threshold for ${micro === 2_000 ? "construction under federal wage rules" : "services under federal labor standards"} (FAR 2.101).`);
    if (kind === "staff" && micro != null && total != null && total <= micro) {
      notes.push(`Federal or grant money pays for this. ${cost} is within the ${usd(micro)} federal micro-purchase threshold, so it can go ahead. Keep the grant's own terms with the packet.`);
    } else if (kind === "staff" || (kind === "quotes" && f.cover === "open") || kind === "act_first") {
      const joined = f.cover === "join";
      kind = "act_first";
      reason = `Federal or grant money pays for this. ${f.contract ? `Agora has not confirmed that ${f.contract} carries the federal procurement terms, so it doesn't count as ready.` : micro != null ? `${cost} is over the ${usd(micro)} federal micro-purchase threshold, so more than a price is needed.` : "The federal rules may ask for more than this route does."}${joined ? ` It also isn't open to ${who} yet.` : ""}`;
      rule = micro != null && total != null && total > micro ? `Federal money brings the federal procurement standard, above a ${usd(micro)} micro-purchase threshold.` : "Federal money brings the federal procurement standard: a contract counts only when its own text carries the federal terms.";
      approver = "Purchasing";
      next.splice(0, next.length, f.contract ? "Send the packet to purchasing. It lists which federal clauses the contract's own text carries." : "Send the packet to purchasing, which decides how the federal rules apply.", "Purchasing confirms the federal terms before anything is ordered.", ...(joined && f.join ? [`A participation agreement with ${f.join.coop} is drafted in the packet, to record once it is signed.`] : []));
    } else {
      notes.push("Federal or grant money pays for this, so the quotes or the bid have to meet the federal procurement standard as well as the agency's.");
    }
    if (micro != null && !lower && rules.federal_assumed && total != null && (kind === "staff" || total > micro)) notes.push(FEDERAL_NOTE);
  } else if (f.funding === "not_sure" && kind !== "purchasing") {
    if (kind !== "act_first") {
      reason = `Nobody has confirmed whether federal or grant money pays for this. ${reason}`;
      next.splice(0, next.length, "Purchasing answers the funding question, sent with this request.", kind === "staff" ? "If it isn't federal or grant money, staff can go ahead as shown." : "If it isn't federal or grant money, the quotes can go out as drafted.");
      kind = "act_first";
      rule = "Federal money brings rules of its own, so the funding source comes first.";
      approver = "Purchasing";
    } else next.push("Purchasing also answers whether federal or grant money pays for it.");
  } else if (f.funding === "not_sure") next.push("Purchasing also answers whether federal or grant money pays for it.");

  if (f.quotes?.chosen?.valid_until && f.quotes.chosen.valid_until < new Date().toISOString().slice(0, 10)) notes.push(`${whose(f.supplier ?? "The supplier")} quote was valid until ${f.quotes.chosen.valid_until}. Ask for a new one before ordering.`);
  if (f.computed && total != null) {
    if (kind === "staff") next.unshift(`Ask ${f.supplier ?? "the supplier"} to confirm the price before ordering.`);
    notes.push("The price is computed: the list price on file less the discount the contract states. The contract doesn't print it, and the list may have changed.");
  }
  if (f.closest) notes.push(`The closest item on file is “${f.closest}”. Confirm it is what is needed before buying.`);
  if (!f.buyer) notes.push("No agency is selected. These are typical limits, and which contracts are open depends on the agency.");
  const federalFirst = f.funding === "yes" || f.funding === "not_sure";
  const answer = banned
    ? "Not through a co-op"
    : gate && !byThing && small == null
    ? gate.head!
    : kind === "staff"
      ? small != null
        ? `${typical ? "Probably" : "Yes"}, from ${anyone}`
        : unread
        ? "Probably, if its own rules allow it"
        : "Yes"
      : kind === "quotes"
        ? small != null
          ? `${typical ? "Probably" : "Yes"}, if it costs ${upTo}`
          : total == null
            ? "Yes, once there's a price"
            // A contract already covers it, so one quote under that contract is enough, however many a purchase off contract needs.
              : onContract ? "Yes, with a quote" : `${unread ? "Probably" : "Yes"}, with ${nQuotes}`
        : f.cover === "join" || f.cover === "none" || kind === "act_first"
          ? kind === "act_first" && f.cover === "open"
            ? "Yes, once purchasing agrees"
            : kind === "act_first" && (byThing || (exempt && f.cover === "off_contract" && !federalFirst))
              ? byThing ? (/qualifications/.test(closed.why) ? "Not on price alone" : "Not as an ordinary purchase") : "Yes, once purchasing agrees"
            : kind === "act_first"
              ? "Not yet"
              : "Not without purchasing"
          : onContract
            ? "Yes, through purchasing"
            : sure
              ? "Not without a bid, unless an exemption fits"
              : "Probably not without a bid";
  return { kind, label: kind === "quotes" && small != null ? "The price decides" : kind === "staff" && unread ? "Staff can likely buy this" : VERDICT_LABEL[kind], answer, sure, join: (f.cover === "join" && f.join) || null, cover: f.cover, total: said ? null : f.total, amount: total, amount_stated: said != null, small: small != null && (kind === "quotes" || kind === "staff") ? { limit: upTo, from: anyone } : null, gate: gate && !byThing && small == null ? rules.limits!.name : null, reason, rule, rule_basis: basisOf(rules), approver, next, notes, state_warnings: stateCheck(rules, f.state, f.buyer?.entity_type ?? "municipality") };
}

/** The request's route in one value, kept with what was sent to purchasing so a later change shows. */
export function routeOf(f: VerdictFacts, v: Verdict): RouteSnapshot {
  return { kind: v.kind, label: v.label, total: v.total, contract: f.contract, supplier: f.supplier };
}
/** Whether a request would still buy the same thing the same way. */
export const sameRoute = (a: RouteSnapshot, b: RouteSnapshot) => a.kind === b.kind && a.total === b.total && a.contract === b.contract && a.supplier === b.supplier;

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
/** "Department head" as "the department head"; "Purchasing" stays as it is. */
const article = (s: string) => (/^purchasing\b(?! agent)/i.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : /^(any|the|a|an)\b/i.test(s) || /^[A-Z]{2}/.test(s) ? s : `the ${s.charAt(0).toLowerCase()}${s.slice(1)}`);

// ------------------------------------------------------------------ from the results page

const stateText = (r: Results): StateText | null => {
  const s = r.coops.state_rule;
  return s ? { state: s.state, quotes: s.quotes, formal_bid: s.formal_bid, source: s.threshold_source } : null;
};
/** "Staples'" and "Tyler Technologies'", but "Metro Mart's". */
const whose = (name: string) => (/s$/i.test(name) ? `${name}'` : `${name}'s`);

const optionContract = (o: ResultOption) => (o.contract_number ? `${whose(o.supplier.name)} ${o.vehicle ?? "contract"} ${o.contract_number}` : null);

export function resultsVerdict(results: Results, plan: Plan, rules: RuleSet, funding?: FundingAnswer | null): Verdict {
  return decide(resultsFacts(results, plan, rules, funding));
}

export function resultsFacts(results: Results, plan: Plan, rules: RuleSet, funding?: FundingAnswer | null): VerdictFacts {
  const facts = { ...routeFacts(results, plan, rules, funding), stated: amountOfRequest(results.request) };
  const quotes = currentQuotes(results.request);
  if (!quotes?.chosen) return { ...facts, quotes };
  const { supplier, total } = quotes.chosen;
  return quotes.on_contract ? { ...facts, quotes, supplier, total, closest: null, computed: false } : { ...facts, quotes, supplier, total, closest: null, computed: false, cover: "off_contract", contract: null, contract_name: null, coop: null };
}

function routeFacts(results: Results, plan: Plan, rules: RuleSet, funding?: FundingAnswer | null): VerdictFacts {
  const base = { rules, buyer: results.buyer, item: results.request.parsed.item, funding: funding ?? null, state: stateText(results) };
  const none: VerdictFacts = { ...base, total: null, cover: "none", contract: null, supplier: null, coop: null };
  const first = plan.lines[0];
  if (first?.listing_id) {
    const o = shopperCandidates(results).find((x) => x.listing.id === first.listing_id);
    if (o) return { ...base, closest: o.fit < 80 ? o.listing.title : null, total: plan.total, cover: o.contract_number ? "open" : "off_contract", contract: optionContract(o), contract_name: o.contract_number ? `${o.vehicle ?? "contract"} ${o.contract_number}` : null, supplier: o.supplier.name, coop: o.group === "coop_contract" ? (o.vehicle ?? "a co-op") : null };
  }
  const pick = results.request.pick;
  if (pick && plan.routes.some((r) => r.kind === "priced"))
    return { ...base, computed: isComputed(pick.vintage), total: plan.total, cover: pick.usable === false ? "join" : "open", contract: `${whose(pick.supplier)} ${pick.program} ${pick.contract_number}`, contract_name: `${pick.program} ${pick.contract_number}`, supplier: pick.supplier, coop: pick.program, access: pick.access ?? null, join: pick.join ? { coop_id: pick.join, coop: pick.program } : null };
  // The agency's own contract, priced by its own terms, comes before anyone else's.
  const own = results.own_contracts[0];
  if (own) return { ...none, cover: "open", contract: `${own.vendor}'s contract ${own.contract_number}`, supplier: own.vendor };
  const lead = plan.routes.find((r) => r.recommended && r.hits.length);
  if (lead) {
    const h = lead.hits[0];
    return { ...none, cover: lead.kind === "join" ? "join" : "open", contract: `${whose(h.supplier)} ${[h.coop, h.contract_number].filter(Boolean).join(" ")}${h.contract_number ? "" : " contract"}`, supplier: h.supplier, coop: h.program === "state" ? null : h.coop, access: h.reason, join: lead.kind === "join" && h.program !== "state" && h.coop_id !== "coop_naspo" ? { coop_id: h.coop_id, coop: h.coop } : null };
  }
  const open = results.contract_leads.find((c) => c.eligible);
  if (open) return { ...none, cover: "open", contract: `${whose(open.supplier)} ${open.vehicle} ${open.contract_number}`, supplier: open.supplier };
  if (results.local_suppliers?.hits.length) return { ...none, cover: "off_contract", supplier: results.local_suppliers.hits[0].name };
  return none;
}

/** An option that lost, with the one line on why. */
export interface RankedOther {
  label: string;
  why: string;
  href?: string;
}

const GROUP_ORDER: Record<string, { n: number; name: string }> = {
  own_contract: { n: 0, name: "the agency's own contract" },
  state_contract: { n: 1, name: "a state contract" },
  coop_contract: { n: 2, name: "a co-op contract" },
  gsa: { n: 3, name: "a federal schedule" },
  reseller: { n: 3, name: "a reseller contract" },
  no_approval: { n: 4, name: "an off-contract price" },
};

const priceGap = (total: number, lead: number | null) => (lead == null || total === lead ? "" : total > lead ? `${usd(round(total - lead))} more` : `${usd(round(lead - total))} less`);
const round = (n: number) => Math.round(n * 100) / 100;

/** The second and third options on the results page, each with why it ranks lower. */
export function resultsOthers(results: Results, plan: Plan, verdict: Pick<Verdict, "kind" | "cover">): RankedOther[] {
  // Once a quote is chosen the comparison is between quotes, and the packet shows them all.
  if (currentQuotes(results.request)?.chosen) return [];
  const chosen = shopperCandidates(results).find((o) => o.listing.id === plan.lines[0]?.listing_id);
  const out: RankedOther[] = [];
  for (const o of results.groups.flatMap((g) => g.options)) {
    if (o.listing.id === chosen?.listing.id || out.length >= 2) continue;
    const why: string[] = [];
    if (o.member === false) why.push(`on ${o.vehicle ?? "a co-op"}, which isn't open to the agency yet`);
    else if (o.quote_route) why.push("the price comes by quote");
    else {
      const gap = priceGap(o.total, chosen ? chosen.total : null);
      const a = GROUP_ORDER[o.group];
      const b = chosen ? GROUP_ORDER[chosen.group] : null;
      if (gap) why.push(gap);
      if (b && a.n > b.n) why.push(`${gap.endsWith("less") ? "but " : ""}on ${a.name}, which ranks after ${b.name}`);
      else if (chosen && o.fit < chosen.fit) why.push("a looser match to the request");
      const later = chosen ? o.listing.lead_time_days - chosen.listing.lead_time_days : 0;
      if (later > 0) why.push(`${later} more day${later === 1 ? "" : "s"} to deliver`);
    }
    out.push({ label: `${o.supplier.name}, ${o.listing.title}`, why: sentence(why.length ? why : ["ranked lower on fit and source"]), href: "#options" });
  }
  for (const r of plan.routes) {
    if (r.recommended || r.kind === "priced" || out.length >= 2) continue;
    out.push({ label: r.title, why: r.kind === "join" ? "The agency isn't on that program yet." : "No price on file, so it starts with a quote.", href: "#coops" });
  }
  // The slower ways to buy it, unless one of them is already the verdict.
  const solicits = verdict.cover === "none" || (verdict.kind === "purchasing" && verdict.cover === "off_contract");
  if (out.length < 2 && verdict.kind !== "quotes") {
    const n = results.local_suppliers?.hits.length ?? 0;
    out.push(n ? { label: `Quotes from local suppliers (${n})`, why: "No contract stands behind them, so quotes are needed." } : { label: "Quotes from suppliers that sell it", why: "Works only if the total stays under the formal-bid threshold." });
  }
  if (out.length < 2 && !solicits) out.push({ label: "A new solicitation", why: "The slowest route: for when nothing already in place fits.", href: `/solicitations/new?request=${results.request.id}` });
  return out.slice(0, 2);
}

const sentence = (parts: string[]) => `${cap(parts.join(", "))}.`;

// ------------------------------------------------------------------ from the home page's shortlist

export function itemFacts(item: DiveItem | null, ctx: { rules: RuleSet; buyer: Buyer | null; query: string; quantity: number; funding?: FundingAnswer | null; state: StateText | null; stated?: StatedAmount | null; open?: { supplier: string; program: string; contract_number: string | null; coop?: string | null } | null }): VerdictFacts {
  const base = { stated: ctx.stated ?? null, rules: ctx.rules, buyer: ctx.buyer, item: ctx.query, funding: ctx.funding ?? null, state: ctx.state };
  // A contract the agency is already on comes before a product it can't buy yet, even when that one has the price.
  if (!item?.usable && ctx.open) return { ...base, total: null, cover: "open", contract: `${whose(ctx.open.supplier)} ${ctx.open.program} ${ctx.open.contract_number ?? "contract"}`, contract_name: `${ctx.open.program} ${ctx.open.contract_number ?? "contract"}`, supplier: ctx.open.supplier, coop: ctx.open.coop ?? null };
  if (!item) return { ...base, total: null, cover: "none", contract: null, supplier: null, coop: null };
  const contract = item.contract_id ? `${whose(item.supplier)} ${item.program} ${item.contract_number ?? "contract"}` : null;
  return {
    ...base,
    computed: item.price != null && isComputed(item.vintage),
    total: item.price == null ? null : round(item.price * ctx.quantity),
    closest: item.fit < 80 && item.usable ? item.name : null,
    // With no agency set nothing is known to be closed, except a state program's contract.
    cover: !contract ? "off_contract" : item.usable || !ctx.buyer ? "open" : "join",
    contract,
    contract_name: contract && `${item.program} ${item.contract_number ?? "contract"}`,
    supplier: item.supplier,
    coop: item.coop ? item.program : null,
    access: item.access,
  };
}

/** The second and third products on the shortlist, each with why it ranks lower. */
/** Why a kind of contract ranks after a better one, in the order of SOURCE_ORDER (lib/assistant.ts). */
const TIER_WHY = ["", "on a state contract, which ranks after the agency's own", "on a co-op contract, which ranks after the agency's own and the state's", "through a reseller", "on a federal schedule", "with no contract behind it"];

/** The product to recommend from a shortlist, among close fits with a price that weren't judged wrong for the request:
 * one judged a full fit, then one the agency can use (with no agency, one not limited to a single state's buyers), then
 * one that is squarely the thing asked for, then the preferred kind of contract, as on the results page, so both pages give one answer, then the lowest price. */
export function leadItem(items: DiveItem[], agency: boolean): DiveItem | null {
  const topFit = Math.max(0, ...items.map((i) => i.fit));
  const judged = (i: DiveItem) => (i.fit_verdict === "fits" ? 0 : i.fit_verdict ? 2 : 1);
  const open = (i: DiveItem) => (agency ? (i.usable ? 0 : 1) : i.state ? 1 : 0);
  const kind = (i: DiveItem) => (i.kind_match === 1 ? 0 : 1);
  const priced = items.filter((i) => i.price != null && i.fit_verdict !== "no");
  const close = priced.filter((i) => i.fit >= topFit - 10);
  // Nothing close can be bought today: a looser match that can be leads, and is called that, unless the thing itself is on file.
  const near = close.some((i) => i.usable) || items.some((i) => i.kind_match === 1 && i.fit >= 90) ? [] : priced.filter((i) => i.usable);
  return (
    (near.length ? near : close)
      .sort((x, y) => judged(x) - judged(y) || open(x) - open(y) || kind(x) - kind(y) || (agency ? x.tier - y.tier : 0) || x.price! - y.price!)[0] ?? null
  );
}

export function itemOthers(items: DiveItem[], lead: DiveItem | null, quantity: number): (RankedOther & { id: string })[] {
  return items
    .filter((i) => i !== lead && i.fit_verdict !== "no")
    .slice(0, 2)
    .map((i) => {
      const why: string[] = [];
      if (lead?.usable && !i.usable) why.push(lowerFirst(i.access));
      if (i.price == null) why.push("no price on file, so it starts with a quote");
      else {
        const gap = priceGap(round(i.price * quantity), lead?.price == null ? null : round(lead.price * quantity));
        if (gap) why.push(gap);
        if (lead && i.tier > lead.tier) why.push(TIER_WHY[i.tier] ?? "a less preferred route");
      }
      if (i.fit_verdict === "partly" && i.fit_reason) why.push(lowerFirst(i.fit_reason.replace(/\.$/, "")));
      else if (lead && i.fit < lead.fit - 10) why.push("a looser match to the request");
      return { id: i.id, label: `${i.name}, ${i.supplier}`, why: sentence(why.length ? why : ["the same price from another supplier"]) };
    });
}
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);
