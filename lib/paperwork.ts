// Paperwork drafted from the purchase file: the justification memo, a requisition,
// a quote request (under a contract, or to several suppliers off one), the note
// asking purchasing to get the agency onto a co-op, and a brief for a solicitation. The templates here are rule-based and complete on their
// own, and safe to import in the browser. With an API key the model tidies the
// wording (lib/paperwork-ai.ts), and its version is kept only if every figure
// and contract number still matches.

import type { Results } from "./assistant";
import { usd, type Plan } from "./shopper";
import type { Verdict } from "./verdict";

export type PaperworkKind = "requisition" | "memo" | "quote_request" | "join_note" | "participation" | "solicitation_brief";

export interface Paperwork {
  kind: PaperworkKind;
  title: string;
  text: string;
  written_by: "template" | "llm";
  /** The model call that worded it, so a thumbs up or down can be recorded against it. */
  log_id?: string;
}

export const PAPERWORK_LABEL: Record<PaperworkKind, string> = {
  requisition: "Requisition",
  memo: "Justification memo",
  quote_request: "Quote request to the supplier",
  join_note: "Note to purchasing",
  participation: "Participation agreement",
  solicitation_brief: "Solicitation brief",
};

/** What a paper is called: a small purchase has a record for the file, not a memo asking for a decision. */
export const paperLabel = (kind: PaperworkKind, v: { small?: Verdict["small"] }) => (kind === "memo" && v.small ? "Purchase record" : PAPERWORK_LABEL[kind]);

/** What the packet holds for a verdict: the document that moves it forward, then the memo. */
export function packetKinds(v: Pick<Verdict, "kind" | "cover" | "total" | "join"> & { small?: Verdict["small"] }): PaperworkKind[] {
  if (v.small) return v.kind === "staff" ? ["memo"] : ["quote_request", "memo"];
  if (v.kind === "quotes") return ["quote_request", ...(v.cover === "join" ? (["join_note"] as const) : []), "memo"];
  if (v.kind === "act_first" && v.cover === "join") return ["join_note", ...(v.join ? (["participation"] as const) : []), "memo"];
  if (v.cover === "none" || (v.kind === "purchasing" && v.cover === "off_contract")) return ["solicitation_brief", "memo"];
  return [v.total === null ? "quote_request" : "requisition", "memo"];
}

/** Every draft that makes sense for this plan. */
export function paperworkKinds(plan: Plan, verdict: Pick<Verdict, "kind" | "cover" | "total" | "join">): PaperworkKind[] {
  const kinds = packetKinds(verdict);
  if (plan.routes.some((r) => r.kind === "member")) kinds.push("quote_request");
  if (plan.routes.some((r) => r.kind === "join")) kinds.push("join_note");
  return [...new Set(kinds)];
}

const today = () => new Date().toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });

/** The signed-in person drafting the document. Their name fills the "From" line; what Agora doesn't know stays a [bracketed] blank. */
export interface PaperworkAuthor {
  name: string;
  department?: string | null;
}

export function paperworkTemplate(results: Results, plan: Plan, kind: PaperworkKind, author: PaperworkAuthor | null | undefined, verdict: Verdict): Paperwork {
  const draft = blankTemplate(results, plan, kind, verdict);
  const d = results.request.details ?? {};
  // What the requester has given fills its blank; what nobody has said stays a [bracketed] one.
  const fill = (blank: string, value: string | null | undefined) => { if (value) draft.text = draft.text.replaceAll(blank, value); };
  fill("[Address]", d.deliver_to);
  fill("[Account code]", d.account_code);
  if (d.needed_by) draft.text = draft.text.replace(/^(\s*Needed by: ).*$/m, (_, lead) => `${lead}${d.needed_by}`);
  const name = author?.name?.trim();
  if (!name) return draft;
  const dept = author?.department?.trim();
  return { ...draft, text: draft.text.replaceAll("[Your name, department]", dept ? `${name}, ${dept}` : `${name}, [department]`).replaceAll("[Your name]", name) };
}

/** Suppliers on this request besides the leading one, so a quote request goes further than the usual names. */
export function otherSuppliers(results: Results, lead: string | null, max = 5): { name: string; from: string }[] {
  const out: { name: string; from: string }[] = [];
  const add = (name: string, from: string) => {
    const n = name?.toLowerCase();
    // One company under two names ("... LLC" and "... LLC Member Offer") is asked once.
    if (n && name !== lead && out.length < max && !out.some((x) => n.startsWith(x.name.toLowerCase()) || x.name.toLowerCase().startsWith(n))) out.push({ name, from });
  };
  // Whoever sells the thing itself comes before whoever's name or contract only shares a word with it: a company that makes
  // evacuation chairs isn't who to ask for "a chair".
  for (const s of results.local_suppliers?.hits ?? []) add(s.name, "local supplier");
  for (const o of results.groups.flatMap((g) => g.options)) add(o.supplier.name, o.contract_number ? `holds ${o.vehicle ?? "a contract"} ${o.contract_number}` : "sells it off contract");
  for (const p of results.catalog_products?.hits ?? []) if (p.kind_match === 1 && p.fit_verdict !== "no") for (const r of p.routes) add(r.supplier, `sells it on ${r.coop}`);
  for (const h of results.coops.hits) add(h.supplier, `holds ${h.coop} ${h.contract_number}`);
  for (const p of results.catalog_products?.hits ?? []) if (p.fit_verdict !== "no") for (const r of p.routes) add(r.supplier, `sells it on ${r.coop}`);
  return out;
}

const FUNDING = { yes: "Yes", no: "No", not_sure: "Not sure. Purchasing to confirm." } as const;

/** Where Agora looked, and what it found: for a brief on something nothing covers. */
export function routesChecked(results: Results): string[] {
  const n = (x: number, one: string, many = `${one}s`) => `${x} ${x === 1 ? one : many}`;
  const priced = results.groups.reduce((s, g) => s + g.options.length, 0);
  const state = results.coops.hits.filter((h) => h.program === "state").length;
  const coop = results.coops.hits.length - state;
  const why = results.coops.hits.find((h) => !h.eligible)?.reason;
  return [
    `  - The agency's own contracts: ${results.own_contracts.length ? n(results.own_contracts.length, "match", "matches") : "none covers it"}`,
    `  - Priced products and suppliers in Agora: ${priced ? n(priced, "match", "matches") : "none matches"}`,
    `  - State contracts: ${state ? n(state, "match", "matches") : "none covers it"}`,
    `  - Co-op contracts: ${coop ? `${n(coop, "match", "matches")}${why ? `, not open today (${why})` : ""}` : "none covers it"}`,
    `  - Contracts closed to the agency: ${results.unavailable.length ? results.unavailable.map((u) => `${u.vehicle} ${u.contract_number} (${u.reason})`).join("; ") : "none found"}`,
    `  - Local suppliers: ${results.local_suppliers?.hits.length ? n(results.local_suppliers.hits.length, "found", "found") : "none on file for it"}`,
  ];
}

/** What the price rests on, in a few words: a quote, a contract, a published price, or a price Agora worked out. */
export function priceBasis(results: Results, plan: Plan): string {
  if (plan.quoted) return `The supplier's quote of ${new Date(plan.quoted.at).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}`;
  const chosen = results.groups.flatMap((g) => g.options).find((o) => o.listing.id === plan.lines[0]?.listing_id);
  return results.request.pick?.price_note ?? (chosen?.contract_number ? "Contract price in Agora" : plan.total !== null ? "The supplier's published price in Agora" : "By quote");
}

function blankTemplate(results: Results, plan: Plan, kind: PaperworkKind, verdict: Verdict): Paperwork {
  const agency = results.buyer ? `${results.buyer.name}, ${results.buyer.state}` : "[Agency]";
  const need = results.request.raw_text;
  const itemLines = plan.lines.length
    ? plan.lines.map((l) => `  - ${l.quantity} × ${l.title}${l.sku ? ` (${l.sku})` : ""} at ${usd(l.unit_price)} / ${l.unit}: ${usd(l.amount)}`)
    : [`  - ${plan.file.items}`];
  const sources = plan.refs.map((r) => `  Ref ${r.n}: ${r.label}`);
  const member = plan.routes.find((r) => r.kind === "member");
  const join = plan.routes.find((r) => r.kind === "join");

  if (kind === "requisition") {
    const pick = results.request.pick;
    const chosen = results.groups.flatMap((g) => g.options).find((o) => o.listing.id === plan.lines[0]?.listing_id);
    const contract = plan.quoted ? (plan.quoted.contract ?? "None. Bought on quotes.") : pick ? `${pick.program} ${pick.contract_number}` : chosen?.contract_number ? `${chosen.vehicle ?? ""} ${chosen.contract_number}`.trim() : "None. Bought off contract.";
    return {
      kind,
      written_by: "template",
      title: "Requisition",
      text: [
        "REQUISITION",
        "",
        `Agency: ${agency}`,
        `Requested by: [Your name, department]`,
        `Date: ${today()}`,
        `Needed by: ${results.request.parsed.deadline ?? "[Date]"}`,
        "Deliver to: [Address]",
        "",
        "Items",
        ...itemLines,
        `  Total: ${plan.total !== null ? usd(plan.total) : "to be set by quote"}`,
        "",
        `Supplier: ${plan.supplier ?? "[Supplier]"}`,
        `Contract: ${contract}`,
        `Price basis: ${priceBasis(results, plan)}`,
        `Paid from grant or federal money: ${results.request.funding ? FUNDING[results.request.funding] : "[Yes / No]"}`,
        "Account code: [Account code]",
        "",
        `Rule: ${verdict.rule}`,
        `Approver: ${verdict.approver}`,
        "",
        "Requested by (signature): ____________________    Date: __________",
        "Approved by (signature):  ____________________    Date: __________",
      ].join("\n"),
    };
  }

  if (kind === "solicitation_brief") {
    const p = results.request.parsed;
    const similar = results.similar_solicitation;
    return {
      kind,
      written_by: "template",
      title: `Solicitation brief: ${p.item}`,
      text: [
        `To: Purchasing`,
        `From: [Your name, department]`,
        `Date: ${today()}`,
        `Subject: Request for a solicitation: ${p.item}`,
        "",
        "1. What is needed",
        `  The request: "${need}"`,
        `  Item: ${p.item}`,
        `  Quantity: ${p.quantity}`,
        `  Needed by: ${p.deadline ?? "[Date]"}`,
        `  Used by: ${p.department ?? "[Department]"}`,
        "",
        "2. Answers so far",
        `  Paid from grant or federal money: ${results.request.funding ? FUNDING[results.request.funding] : "Not asked yet"}`,
        `  Estimated total: ${plan.total !== null ? usd(plan.total) : p.est_total ? `about ${usd(p.est_total)}, from Agora's prices` : "not known. Agora holds no price for this"}`,
        ...(results.request.preference_answer === "yes" ? ["  Local and certified suppliers: preferred for this request"] : []),
        "",
        "3. Routes checked",
        ...routesChecked(results),
        "",
        "4. For purchasing to settle",
        "  - What it must do, and what would rule a product out: [Must-haves]",
        "  - Delivery, installation, training and warranty: [Terms]",
        "  - How bids will be compared: [Price only, or price with other factors]",
        `  - Whether other public agencies may use the award: [Yes / No]`,
        "",
        similar ? `Closest past solicitation in Agora: ${similar.title}. A draft can start from it.` : "No past solicitation in Agora is close to this one.",
        `Rule: ${verdict.rule}`,
      ].join("\n"),
    };
  }

  // Off contract, or with the agency's own contract: the request goes to more than one supplier, or to the one that holds it.
  if (kind === "quote_request" && (!member || verdict.cover === "off_contract")) {
    const others = otherSuppliers(results, plan.supplier);
    const under = verdict.cover === "open";
    const own = results.own_contracts[0];
    return {
      kind,
      written_by: "template",
      title: under ? "Quote request under the contract" : `Quote request: ${results.request.parsed.item}`,
      text: [
        `To: ${under ? (own?.vendor ?? plan.supplier ?? "[Supplier]") : "[Supplier]"}`,
        `From: [Your name], ${agency}`,
        `Date: ${today()}`,
        `Subject: Request for a quote: ${results.request.parsed.quantity} × ${results.request.parsed.item}`,
        "",
        `${results.buyer?.name ?? "Our agency"} would like a quote for the following${own && under ? `, under contract ${own.contract_number}` : ""}.`,
        "",
        ...(plan.lines.length ? plan.lines.map((l) => `  - ${l.quantity} × ${l.title}, or your equivalent`) : [`  - ${plan.file.items}`]),
        `  Our request, in our own words: "${need}"`,
        "",
        "Please include:",
        "  - The unit price, the total, and delivery cost",
        "  - The make and model, if it is an equivalent",
        "  - Lead time, warranty, and how long the quote is valid",
        "",
        "Deliver to: [Address]",
        `Needed by: ${results.request.parsed.deadline ?? "[Date]"}`,
        "Reply by: [Date]",
        "",
        ...(under
          ? []
          : [
              "Suppliers to ask (not part of the message):",
              ...(plan.supplier ? [`  - ${plan.supplier}: the price on file`] : []),
              ...others.map((s) => `  - ${s.name}: ${s.from}`),
              ...(others.length ? [] : ["  - [A supplier the agency hasn't used before]"]),
              "",
              "Quotes received (fill in as they come):",
              "  Supplier | Unit price | Total | Date",
              ...Array.from({ length: 3 }, () => "  ________ | ________ | ________ | ________"),
              "",
            ]),
        "Thank you,",
        "[Your name, title, phone, email]",
      ].join("\n"),
    };
  }

  if (kind === "quote_request") {
    const h = member!.hits[0];
    return {
      kind,
      written_by: "template",
      title: `Quote request under ${h.coop} ${h.contract_number}`,
      text: [
        `To: ${h.supplier}`,
        `From: [Your name], ${agency}`,
        `Date: ${today()}`,
        `Subject: Quote request under ${h.coop} contract ${h.contract_number}`,
        "",
        `${results.buyer?.name ?? "Our agency"} would like a quote under ${h.coop} contract ${h.contract_number} (${h.title}).`,
        "",
        "What we need:",
        ...(plan.lines.length ? plan.lines.map((l) => `  - ${l.quantity} × ${l.title}, or your equivalent`) : [`  - ${plan.file.items}`]),
        `  Our request, in our own words: "${need}"`,
        "",
        "Please include:",
        "  - The unit price for each item and how it is calculated under the contract (the list price and the contract discount)",
        "  - Delivery cost and lead time",
        "  - How long the quote is valid",
        "  - Confirmation that our agency may order under this contract, and anything you need from us to do so",
        "",
        "Deliver to: [Address]",
        "Needed by: " + (results.request.parsed.deadline ?? "[Date]"),
        "",
        "Thank you,",
        "[Your name, title, phone, email]",
      ].join("\n"),
    };
  }

  if (kind === "participation") {
    const coop = verdict.join!.coop;
    const agency = results.buyer?.name ?? "[Agency]";
    const law = results.coops.state_rule;
    return {
      kind,
      written_by: "template",
      title: `Participation agreement with ${coop}`,
      text: [
        "PARTICIPATION AGREEMENT (DRAFT)",
        "",
        `Between: ${agency} (the Agency)`,
        `And: ${coop} (the Program)`,
        `Date: [Date]`,
        "",
        `If ${coop} has its own agreement or registration, use that one. This draft is then a list of points to check in it.`,
        "",
        "1. Purpose",
        `  The Agency wants to buy under contracts the Program has competed and made available to public agencies. The first purchase it has in mind: ${results.request.parsed.quantity} × ${results.request.parsed.item}.`,
        "",
        "2. What the Agency may do",
        "  The Agency may order from the Program's contracts, on their terms, directly from the suppliers that hold them. The Agency is responsible for its own orders, payments and records.",
        "",
        "3. No duty to buy",
        "  Joining does not commit the Agency to any purchase, and the Agency may keep buying by any other lawful route.",
        "",
        "4. Cost",
        "  Fee to the Agency for taking part: [None / amount]",
        "",
        "5. State law",
        `  ${law ? `What Agora's research says ${law.state} asks for: ${law.agreement.replace(/\.?$/, ".")} A research finding, not legal advice.` : "[What the Agency's state requires]"}`,
        "  Authority to sign: [Ordinance, resolution or policy]",
        "",
        "6. Term",
        "  This agreement starts when both sides have signed and lasts until [date, or until either side ends it with [number] days' notice]. Ending it does not affect orders already placed.",
        "",
        `For ${agency}: ____________________    Date: __________`,
        "[Name, title]",
        "",
        `For ${coop}: ____________________    Date: __________`,
        "[Name, title]",
        "",
        "Have the Agency's attorney read this before anyone signs.",
      ].join("\n"),
    };
  }

  if (kind === "join_note") {
    const h = join!.hits[0];
    const better = results.coops.better?.hit.contract_id === h.contract_id;
    return {
      kind,
      written_by: "template",
      title: `Request to use ${h.coop} ${h.contract_number}`,
      text: [
        "To: Purchasing",
        `From: [Your name, department]`,
        `Date: ${today()}`,
        `Subject: Can we get onto ${h.coop} for this purchase?`,
        "",
        `I'm looking to buy: "${need}".`,
        "",
        `Agora shows a contract that covers it on a co-op ${results.buyer?.name ?? "we"} ${results.buyer ? "isn't" : "aren't"} on yet:`,
        `  ${h.coop} ${h.contract_number}, ${h.supplier}: ${h.title}`,
        `  Who can use it: ${h.reason}`,
        ...(better ? ["  Agora rates it a better fit for this request than anything on our current co-ops. That compares scope, not price."] : []),
        ...(h.verification === "research_lead" ? ["  Agora marks this contract a research lead: its current term isn't confirmed."] : []),
        "",
        member ? `What we can use today instead: ${member.hits.map((x) => `${x.coop} ${x.contract_number} (${x.supplier})`).join("; ")}.` : "Nothing on our current co-ops covers this, as far as Agora shows.",
        plan.total !== null ? `For reference, the priced option open to us today comes to ${usd(plan.total)}.` : "Agora holds no prices for these contracts, so I can't say yet which would cost less.",
        "",
        `Could you tell me whether we can use ${h.coop}, and what it would take?`,
        "",
        "Thanks,",
        "[Your name]",
      ].join("\n"),
    };
  }

  return {
    kind,
    written_by: "template",
    title: "Purchase justification memo",
    text: [
      "MEMORANDUM",
      "",
      "To: [Approver]",
      "From: [Your name, department]",
      `Date: ${today()}`,
      `Subject: Justification for purchase: ${results.request.parsed.item}`,
      "",
      "1. What is needed",
      `  ${agency} needs: "${need}".`,
      ...itemLines,
      ...(plan.total !== null ? [`  Total: ${usd(plan.total)}`] : ["  Total: to be set by quote"]),
      "",
      "2. Recommended route",
      `  ${plan.file.route}.`,
      `  ${plan.file.why}`,
      `  Still needed before ordering: ${plan.file.needed}`,
      "",
      "3. Options considered",
      ...plan.routes.map((r) => `  - ${r.recommended ? "(Recommended) " : ""}${r.title}. ${r.body}${r.refs.length ? ` [Ref ${r.refs.join(", ")}]` : ""}`),
      "",
      "4. What is not known",
      ...(plan.unknowns.length ? plan.unknowns.map((u) => `  - ${u}`) : ["  - Nothing in Agora's records. Its prices and contract terms are as of this memo's date."]),
      "",
      "5. Sources",
      ...sources,
      "",
      "Eligibility and prices above come from Agora's contract records as of the date of this memo. Confirm the contract's current term and any local requirements before ordering.",
    ].join("\n"),
  };
}
