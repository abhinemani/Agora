// "Your personal shopper": the buying plan for a request. Everything here is
// rule-based and pure, so the browser can redraw the plan as the buyer changes
// the order, and the server can hand the same facts to the model. The model
// only words the plan (lib/shopper-ai.ts); it never decides eligibility,
// prices or routes.

import { isComputed } from "./discounts";
import type { CoopHit, ResultOption, Results } from "./assistant";
import { bandFor, countWord, offContractLimit, type RuleSet } from "./buying-rules";
import type { CatalogPick, Listing, Request } from "./types";
import { verificationSummary } from "./verification";
import { stateLabel, TRX_PROGRAM } from "./trx";

export interface ShopperSelection {
  /** The catalog item being bought, or null for "something else, by quote". */
  listing_id: string | null;
  quantity: number;
  add_ons: { listing_id: string; quantity: number }[];
  /** A co-op or state contract product picked on the homepage, used when no Agora item is chosen. */
  pick?: CatalogPick | null;
}

/** A numbered source. The same number is shown on the result it points at. */
export interface PlanRef {
  n: number;
  /** "listing:<id>" for a priced product, "contract:<id>" for a co-op contract. */
  key: string;
  label: string;
}

export interface PlanLine {
  /** Empty for a catalog product picked on the homepage, which carries `offering_id` instead. */
  listing_id: string;
  offering_id?: string;
  contract_id?: string;
  title: string;
  sku: string;
  quantity: number;
  unit_price: number;
  unit: string;
  amount: number;
}

/** "three_quotes": off contract, over the quote threshold and under the bid threshold. */
export type PlanPayment = "pcard" | "po" | "three_quotes" | "needs_contract" | "coop_site" | "quote";

export interface PlanRoute {
  kind: "priced" | "member" | "join" | "coops";
  recommended: boolean;
  title: string;
  body: string;
  refs: number[];
  /** Co-op contracts behind a member or join route. */
  hits: CoopHit[];
}

export interface Plan {
  lines: PlanLine[];
  total: number | null;
  limit: number;
  /** "your" when the limit is this agency's own, "a typical" when it's a stand-in. */
  limit_phrase: string;
  payment: PlanPayment;
  /** Dollars under (pcard) or over (po) the limit. */
  gap: number;
  /** Most units of this order that stay under the limit, when it's over. */
  max_units: number;
  supplier: string | null;
  headline: string;
  summary: string;
  routes: PlanRoute[];
  unknowns: string[];
  refs: PlanRef[];
  file: { items: string; route: string; why: string; needed: string };
  /** Set when the route is a chosen quote (lib/quotes.ts), with the contract it was asked for under, if any. */
  quoted?: { contract: string | null; at: string };
}

const round2 = (n: number) => Math.round(n * 100) / 100;
export const usd = (n: number) => `$${n.toLocaleString("en-US", { minimumFractionDigits: Number.isInteger(n) ? 0 : 2, maximumFractionDigits: 2 })}`;
const possessive = (name: string) => (/s$/i.test(name) ? `${name}'` : `${name}'s`);
const COUNT = ["No", "One", "Two", "Three"];
const list = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);

/** Catalog items with a published price that this buyer can act on now: no quote, no co-op to join first. */
export function shopperCandidates(results: Results): ResultOption[] {
  return results.groups
    .flatMap((g) => g.options)
    .filter((o) => !o.quote_route && o.member !== false)
    .slice(0, 3);
}

/** A match this close needs no confirmation step: the recommended route is shown straight away, with the item open to change. */
export const CLEAR_MATCH_FIT = 80;
export function clearMatch(results: Results) {
  const top = shopperCandidates(results)[0];
  // A catalog product the server put forward (getResults) is squarely the thing asked for.
  return Boolean(top ? top.fit >= CLEAR_MATCH_FIT : results.request.pick);
}

const NOT_A_COOP = "gsa_mas";
const memberHits = (r: Results) => (r.buyer ? r.coops.hits.filter((h) => h.member && h.eligible).slice(0, 2) : []);
const joinHits = (r: Results) => (r.buyer ? r.coops.hits.filter((h) => !h.member && h.coop_id !== NOT_A_COOP).slice(0, 2) : []);
// With no agency set, a state's contracts are open to that state only, so they aren't offered as a route yet.
const anyHits = (r: Results) => (r.buyer ? [] : r.coops.hits.filter((h) => h.coop_id !== NOT_A_COOP && !h.program).slice(0, 3));

/** Whether the shopper has anything to plan with for this request. */
export function shopperApplies(results: Results) {
  return shopperCandidates(results).length > 0 || Boolean(results.request.pick) || memberHits(results).length > 0 || joinHits(results).length > 0 || anyHits(results).length > 0;
}

/** Reference numbers for the results the plan can cite. They don't depend on the buyer's selection. */
export function shopperRefs(results: Results): PlanRef[] {
  const refs: PlanRef[] = [];
  const add = (key: string, label: string) => refs.push({ n: refs.length + 1, key, label });
  for (const o of shopperCandidates(results)) add(`listing:${o.listing.id}`, o.contract_number ? `${o.supplier.name} · ${o.vehicle ?? ""} ${o.contract_number}`.replace(/\s+/g, " ") : `${o.supplier.name} price list`);
  for (const h of [...memberHits(results), ...joinHits(results), ...anyHits(results)]) add(`contract:${h.contract_id}`, `${h.coop} ${h.contract_number} · ${h.supplier}`);
  return refs;
}

/** Other products on the same contract, offered alongside the chosen item. */
export function shopperAddOns(listings: Listing[], results: Results, chosen: ResultOption | undefined): Listing[] {
  if (!chosen || chosen.link_out || !chosen.listing.contract_id) return [];
  const taken = new Set(shopperCandidates(results).flatMap((o) => [o.listing.id, ...o.variants.map((v) => v.id)]));
  const seen = new Set<string>();
  return listings
    .filter((l) => l.contract_id === chosen.listing.contract_id && l.supplier_id === chosen.listing.supplier_id && l.category === chosen.listing.category && !taken.has(l.id))
    .filter((l) => {
      const key = l.family ?? l.id;
      if (seen.has(key) || (chosen.listing.family && key === chosen.listing.family)) return false;
      seen.add(key);
      return true;
    })
    .slice(0, 3);
}

export function defaultSelection(results: Results, request: Request): ShopperSelection {
  if (request.shopper) return { listing_id: request.shopper.listing_id, quantity: request.parsed.quantity, add_ons: request.shopper.add_ons, pick: request.shopper.listing_id ? null : (request.pick ?? null) };
  // With no listing to lead, the catalog product the server suggested (getResults).
  const lead = shopperCandidates(results)[0]?.listing.id ?? null;
  return { listing_id: lead, quantity: request.parsed.quantity, add_ons: [], pick: lead ? null : (results.request.pick ?? null) };
}

/** The plan for one order, by the buying rules that apply to it (lib/buying-rules.ts). */
export function buildPlan(args: { results: Results; listings: Listing[]; rules: RuleSet; selection: ShopperSelection }): Plan {
  const { results, listings, rules, selection } = args;
  const limit = rules.quick_buy_limit;
  const refs = shopperRefs(results);
  const refOf = (key: string) => refs.find((r) => r.key === key)?.n;
  const refNums = (keys: string[]) => keys.map(refOf).filter((n): n is number => n !== undefined);
  const buyer = results.buyer;
  const who = buyer?.name ?? "your agency";
  const limit_phrase = buyer && rules.basis !== "typical" ? `${buyer.name}'s ${usd(limit)} quick-buy limit` : `a typical ${usd(limit)} quick-buy limit`;
  const qty = Math.max(1, Math.floor(selection.quantity || 1));

  const chosen = shopperCandidates(results).find((o) => o.listing.id === selection.listing_id);
  const lines: PlanLine[] = [];
  if (chosen) {
    const l = chosen.listing;
    lines.push({ listing_id: l.id, title: l.title, sku: l.sku, quantity: qty, unit_price: l.unit_price, unit: l.unit, amount: round2(l.unit_price * qty) });
    const allowed = new Set(shopperAddOns(listings, results, chosen).map((l) => l.id));
    for (const a of selection.add_ons) {
      const al = listings.find((x) => x.id === a.listing_id);
      if (!al || !allowed.has(al.id)) continue;
      const q = Math.max(1, Math.floor(a.quantity || 1));
      lines.push({ listing_id: al.id, title: al.title, sku: al.sku, quantity: q, unit_price: al.unit_price, unit: al.unit, amount: round2(al.unit_price * q) });
    }
  }
  // A catalog product picked on the homepage, when no Agora item is chosen. Only a price the buyer would pay makes a line.
  const picked = chosen ? null : (selection.pick ?? null);
  if (picked && picked.price != null)
    lines.push({ listing_id: "", offering_id: picked.offering_id, contract_id: picked.contract_id, title: picked.name, sku: picked.sku ?? "no SKU", quantity: qty, unit_price: picked.price, unit: picked.unit ?? "each", amount: round2(picked.price * qty) });
  const total = chosen || lines.length ? round2(lines.reduce((s, l) => s + l.amount, 0)) : null;
  const perSet = chosen ? lines.reduce((s, l) => s + l.amount, 0) / qty : 0;

  // Same test as ruleFor() in lib/assistant.ts: under the limit is a P-card, at or over it is a PO.
  let payment: PlanPayment = "quote";
  // A picked catalog product the agency may use goes through the cart like any priced item: P-card under the limit, PO at or over.
  if (picked && total !== null) payment = picked.usable === false ? "coop_site" : total < limit ? "pcard" : "po";
  else if (chosen && total !== null) {
    if (chosen.link_out) payment = "coop_site";
    else if (total < limit) payment = "pcard";
    else payment = chosen.listing.source === "no_approval" && total >= offContractLimit(rules) ? (total < rules.bid_threshold ? "three_quotes" : "needs_contract") : "po";
  }
  const gap = total === null ? 0 : round2(Math.abs(limit - total));
  const max_units = chosen && perSet > 0 ? Math.max(0, Math.ceil(limit / perSet) - 1) : 0;
  const supplier = chosen?.supplier.name ?? picked?.supplier ?? null;
  const pickedOn = picked ? `${picked.program} ${picked.contract_number}` : "";

  // The contract the chosen product is on is the route itself, so it isn't offered again as somewhere to get a quote.
  const members = memberHits(results).filter((h) => h.contract_id !== picked?.contract_id);
  const joins = joinHits(results);
  const open = anyHits(results);
  const coopNames = (hs: CoopHit[]) => list([...new Set(hs.map((h) => h.coop))]);
  const hitNames = (hs: CoopHit[]) => list(hs.map((h) => `${h.supplier} (${h.coop} ${h.contract_number})`));
  const noPrices = (hs: CoopHit[]) => hs.every((h) => h.products === 0);

  const quotesNeeded = `${countWord(rules.quotes_required)} quote${rules.quotes_required === 1 ? "" : "s"}`;
  const QuotesNeeded = `${quotesNeeded[0].toUpperCase()}${quotesNeeded.slice(1)}`;

  // ---- the written plan (also the fallback when the model isn't available)
  let headline: string;
  let summary: string;
  const orderIs = lines.length > 1 ? "everything on your order" : "this";
  if (picked && (payment === "pcard" || payment === "po")) {
    headline = payment === "pcard" ? "This can be bought today on a P-card." : "This order needs a purchase order.";
    summary =
      `${supplier} has this on ${pickedOn} at its ${picked.price_note.toLowerCase()}: **${usd(total!)} in all**. That is ${gap === 0 ? "right at" : `${usd(gap)} ${payment === "pcard" ? "under" : "over"}`} ${limit_phrase}, so ${payment === "pcard" ? "a P-card covers it" : "it needs a PO and approval"}. ` +
      `The order goes to ${supplier} under that contract, from Agora's cart.${isComputed(picked.vintage) ? ` Agora worked this price out, so ask ${supplier} to confirm it first.` : ""}`;
  } else if (payment === "pcard") {
    headline = "You can buy this today on a P-card.";
    summary = `${supplier} lists ${orderIs} at a published price: **${usd(total!)} in all**. That is ${usd(gap)} under ${limit_phrase}, so no purchase order is needed.`;
  } else if (payment === "po") {
    headline = "This order needs a purchase order.";
    summary =
      `${supplier} lists ${orderIs} at a published price: **${usd(total!)} in all**. That is ${gap === 0 ? "right at" : `${usd(gap)} over`} ${limit_phrase}, so it needs a PO and approval.` +
      (max_units > 0 ? ` Up to ${max_units} would fit on a P-card, but splitting one need into several orders to stay under a limit is usually not allowed. Ask purchasing before you do.` : "");
  } else if (payment === "three_quotes") {
    headline = `This needs ${quotesNeeded} first.`;
    summary = `${possessive(supplier!)} price isn't on a contract: **${usd(total!)} in all**. ${bandFor(total, rules, false).text} This price can be one of them.`;
  } else if (payment === "needs_contract") {
    headline = "This is too large to buy off contract.";
    summary = `${possessive(supplier!)} price isn't on a contract, and **${usd(total!)}** is at or over the ${usd(rules.bid_threshold)} formal-bid threshold. An order this size needs a contract or a solicitation.`;
  } else if (payment === "coop_site" && picked) {
    headline = `${picked.price_note}, but not open to this agency yet.`;
    summary = `${supplier} has this on ${pickedOn}: **${usd(total!)} in all** (${picked.price_note.toLowerCase()}${picked.vintage ? `, ${picked.vintage}` : ""}). ${picked.access ?? "The contract isn't open to this agency yet"}, so it can't go in the cart. Purchasing can say whether the agency can join.`;
  } else if (picked) {
    headline = "This one starts with a quote.";
    summary = `${picked.name} is on ${pickedOn} from ${supplier}. ${picked.price_note}, so the price comes by quote under that contract.`;
  } else if (payment === "coop_site") {
    headline = `Published price, ordered on ${chosen!.link_out!.coop}'s site.`;
    summary = `${supplier} lists this at a published price: **${usd(total!)} in all**. The contract belongs to ${chosen!.link_out!.coop}, so the order is placed on its contract page, not in Agora.`;
  } else if (members.length) {
    headline = "This one starts with a quote.";
    const kindWord = members.every((h) => h.program === "state") ? "state contract" : members.some((h) => h.program === "state") ? "contract" : "co-op contract";
    summary = `No catalog item with a published price is on this order. **${COUNT[members.length] ?? members.length} ${kindWord}${members.length === 1 ? "" : "s"} open to ${who} today** cover${members.length === 1 ? "s" : ""} it: ${hitNames(members)}. Name the make, model and quantity in the quote request.`;
  } else if (joins.length) {
    headline = `No contract open to ${who} covers this yet.`;
    summary = `The closest fit is ${hitNames(joins.slice(0, 1))}, on a co-op ${who} isn't on. **Getting onto it is a question for purchasing.**`;
  } else {
    headline = "This one starts with a quote.";
    summary = `No catalog item with a published price is on this order. ${open.length ? `Co-op contracts that cover it: ${hitNames(open)}. Set your agency to see which of them you can use.` : ""}`;
  }

  // ---- routes
  const routes: PlanRoute[] = [];
  if (chosen) {
    const title =
      payment === "pcard" ? "Buy today on a P-card" : payment === "po" ? `Buy from ${supplier} with a PO` : payment === "coop_site" ? `Order on ${chosen.link_out!.coop}'s site` : payment === "three_quotes" ? `Get ${quotesNeeded}` : "Needs a contract first";
    const what = list(lines.map((l) => `${l.quantity} × ${l.title}`));
    const then =
      payment === "pcard"
        ? "Under the quick-buy limit, so it can go in the cart now."
        : payment === "po"
          ? "Over the quick-buy limit, so the cart will route it for approval."
          : payment === "coop_site"
            ? "Agora links to the contract page and records the visit."
            : payment === "three_quotes"
              ? `No contract covers it, so ${quotesNeeded} come first. ${possessive(supplier!)} published price can be one.`
              : "Too large for an off-contract purchase.";
    routes.push({ kind: "priced", recommended: payment !== "needs_contract", title, body: `${what}. ${usd(total!)} in all. ${then}`, refs: refNums([`listing:${chosen.listing.id}`]), hits: [] });
  }
  if (picked)
    routes.push({
      kind: "priced",
      recommended: true,
      title: payment === "pcard" ? "Buy today on a P-card" : payment === "po" ? `Buy from ${supplier} with a PO` : total !== null ? `See it on ${picked.program}'s site` : `Get a quote under ${pickedOn}`,
      body: `${qty} × ${picked.name}. ${
        payment === "pcard"
          ? `${usd(total!)} in all. Under the quick-buy limit, so it can go in the cart now.`
          : payment === "po"
            ? `${usd(total!)} in all. Over the quick-buy limit, so the cart will route it for approval.`
            : total !== null
              ? `${usd(total)} in all. ${picked.access ?? ""}.`
              : `${picked.price_note}.`
      }`,
      refs: [],
      hits: [],
    });
  // TRX state contracts lead the member hits for their state's buyers (lib/trx.ts); say what they are.
  const memberIntro = (hs: CoopHit[]) => {
    const state = hs.filter((h) => h.program === "state");
    const coop = hs.filter((h) => !h.program);
    const are = (n: number) => (n === 1 ? "is" : "are");
    const stateLine = state.length
      ? `${hitNames(state)} ${are(state.length)} ${stateLabel(state[0].state ?? "")} state contract${state.length === 1 ? "" : "s"}, open to ${who} through the ${TRX_PROGRAM[state[0].state ?? ""]?.coop_program ?? "state's cooperative purchasing program"} with no bid of its own.`
      : "";
    const coopLine = coop.length ? `${who} is on ${coopNames(coop)}. ${hitNames(coop)} ${are(coop.length)} open to you.` : "";
    return [stateLine, coopLine].filter(Boolean).join(" ");
  };
  if (members.length)
    routes.push({
      kind: "member",
      recommended: !routes.some((r) => r.recommended),
      title: `Get a quote through ${coopNames(members)}`,
      body: `${memberIntro(members)} ${noPrices(members) ? "Agora holds no prices for " + (members.length === 1 ? "it" : "them") + ", so the price comes by quote." : "Some of their products are priced in the results below."}`,
      refs: refNums(members.map((h) => `contract:${h.contract_id}`)),
      hits: members,
    });
  if (joins.length) {
    const better = results.coops.better && joins.some((h) => h.contract_id === results.coops.better!.hit.contract_id);
    routes.push({
      kind: "join",
      recommended: !routes.some((r) => r.recommended),
      title: `Ask purchasing about ${coopNames(joins)}`,
      body: `${hitNames(joins)} ${joins.length === 1 ? "covers" : "cover"} this${better ? " and fit the request better than anything on your co-ops" : ""}, but ${who} isn't on ${joins.length === 1 ? "that co-op" : "those co-ops"} yet. Who can use ${joins.length === 1 ? "it" : "them"}: ${joins[0].reason.replace(/\.$/, "")}.`,
      refs: refNums(joins.map((h) => `contract:${h.contract_id}`)),
      hits: joins,
    });
  }
  if (open.length)
    routes.push({
      kind: "coops",
      recommended: !routes.some((r) => r.recommended),
      title: "Co-op contracts that cover this",
      body: `${hitNames(open)}. Set your agency and Agora will show which of these you're already on.`,
      refs: refNums(open.map((h) => `contract:${h.contract_id}`)),
      hits: open,
    });

  // ---- what isn't known
  const unknowns: string[] = [];
  const quoted = [...members, ...joins, ...open].filter((h) => h.products === 0);
  if (quoted.length)
    unknowns.push(
      total !== null
        ? `Whether a quote would beat ${possessive(supplier!)} price. No price file is loaded for ${coopNames(quoted)}, so those contracts are compared by scope only.`
        : `What this will cost. No price file is loaded for ${coopNames(quoted)}.`,
    );
  if (chosen) {
    const v = verificationSummary(chosen.supplier);
    if (v.unchecked) unknowns.push(`Whether ${supplier} passes verification. Its checks haven't been run yet.`);
    else if (v.problems) unknowns.push(`${supplier} has ${v.problems} verification check${v.problems === 1 ? "" : "s"} that need${v.problems === 1 ? "s" : ""} attention. See its storefront.`);
  }
  const leads = [...members, ...joins].filter((h) => h.verification === "research_lead");
  // One master agreement can have several suppliers; it is named once.
  const leadNames = [...new Set(leads.map((h) => [h.coop, h.contract_number].filter(Boolean).join(" ")))];
  if (leads.length) unknowns.push(`Whether ${list(leadNames)} ${leadNames.length === 1 ? "is" : "are"} current. ${leadNames.length === 1 ? "It is a research lead" : "They are research leads"}: confirm the term with purchasing before ordering.`);

  // ---- the purchase file
  const items = chosen
    ? list(lines.map((l) => `${l.quantity} × ${l.title} (${l.sku})`))
    : picked
      ? `${qty} × ${picked.name}${picked.sku && !picked.name.includes(picked.sku) ? ` (${picked.sku})` : ""}, ${pickedOn}`
      : `${qty} × ${results.request.parsed.item}, make and model to be quoted`;
  const file = {
    items,
    route: picked
      ? payment === "pcard"
        ? `${supplier}, on a P-card, under ${pickedOn}`
        : payment === "po"
          ? `${supplier}, by purchase order, under ${pickedOn}`
          : total !== null
            ? `None yet: ${picked.access ?? "the contract isn't open to this agency"}`
            : `Quote from ${supplier} under ${pickedOn}`
      : payment === "pcard"
        ? `${supplier}, on a P-card`
        : payment === "po"
          ? `${supplier}, by purchase order`
          : payment === "coop_site"
            ? `${supplier}, ordered on ${chosen!.link_out!.coop}'s contract page`
            : payment === "three_quotes"
              ? `${QuotesNeeded}, then a purchase order to the supplier chosen`
            : payment === "needs_contract"
              ? "None yet: needs a contract or a solicitation"
              : members.length
                ? `Quote under ${hitNames(members)}`
                : joins.length
                  ? `Ask purchasing about ${coopNames(joins)}`
                  : "Quote under a co-op contract",
    why: picked
      ? total !== null
        ? `${picked.price_note} of ${usd(picked.price!)} ${picked.unit && picked.unit !== "each" ? `per ${picked.unit}` : "each"} on ${pickedOn}${picked.vintage ? ` (${picked.vintage})` : ""}.`
        : `${picked.price_note}. The product chosen is on ${pickedOn}.`
      : chosen && total !== null
        ? `Published price of ${usd(total)}, ${total < limit ? "under" : "at or over"} ${limit_phrase}.`
        : members.length
          ? `No catalog item with a published price was chosen. ${members.length === 1 ? "This contract is" : "These contracts are"} open to ${who}.`
          : "No contract open to the agency has a published price for this.",
    needed: picked
      ? payment === "pcard"
        ? "Nothing. Ready to buy."
        : payment === "po"
          ? "A PO and approval"
          : total !== null
            ? "Purchasing's answer on joining"
            : "A quote from the supplier"
      : payment === "pcard" ? "Nothing. Ready to buy." : payment === "po" ? "A PO and approval" : payment === "coop_site" ? "The order, placed on the co-op's site" : payment === "three_quotes" ? QuotesNeeded : payment === "needs_contract" ? "A contract or a solicitation" : members.length ? "Quotes from the suppliers" : "Purchasing's answer",
  };

  return { lines, total, limit, limit_phrase, payment, gap, max_units, supplier, headline, summary, routes, unknowns, refs, file };
}

/** The purchase file as plain text, for download. */
export function purchaseFileText(results: Results, plan: Plan, confirmedAt: string | null) {
  const r = results.request;
  const out = [
    "PURCHASE FILE",
    `Prepared in Agora on ${new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`,
    "",
    `Agency: ${results.buyer ? `${results.buyer.name}, ${results.buyer.state}` : "Not set"}`,
    `Request: "${r.raw_text}"`,
    `Items${confirmedAt ? " (confirmed by the requester)" : " (not confirmed yet)"}: ${plan.file.items}`,
    ...plan.lines.map((l) => `  ${l.quantity} × ${l.title} (${l.sku}) at ${usd(l.unit_price)} / ${l.unit} = ${usd(l.amount)}`),
    ...(plan.total !== null ? [`Total: ${usd(plan.total)}`] : []),
    "",
    `Route: ${plan.file.route}`,
    `Why: ${plan.file.why}`,
    `Still needed: ${plan.file.needed}`,
    "",
    "Options considered:",
    ...plan.routes.map((x) => `  ${x.recommended ? "[chosen] " : ""}${x.title}. ${x.body}${x.refs.length ? ` (Ref ${x.refs.join(", ")})` : ""}`),
    "",
    "Not known:",
    ...(plan.unknowns.length ? plan.unknowns.map((u) => `  ${u}`) : ["  Nothing flagged."]),
    "",
    "Sources:",
    ...plan.refs.map((x) => `  Ref ${x.n}: ${x.label}`),
    "",
    "Eligibility and prices come from Agora's contract records. This file is a record of the search, not legal advice.",
  ];
  return out.join("\n");
}
