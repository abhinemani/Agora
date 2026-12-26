// What each action in /api/act accepts. The actions check that an id exists and that a step is allowed; this checks that
// what arrived is the right kind of value and a sensible size, before an action (or the AI) sees it. Fields an action
// doesn't know are dropped. Server-only.

import * as z from "zod/v4";
import { AUDIENCES, SAID_KINDS } from "./brief";
import { CATEGORIES } from "./types";

const id = z.string().min(1).max(300);
const line = z.string().max(300);
const text = z.string().max(5_000);
const long = z.string().max(50_000);
/** What a person types to search or ask. An action may use less of it. */
const words = z.string().max(2_000);
const quantity = z.number().min(0).max(10_000_000);
const amount = z.number().min(0).max(1_000_000_000);
const maybe = <T extends z.ZodType>(t: T) => t.nullish();

const request = { requestId: id };
const supplier = { supplierId: id };
const none = {};

const buyer = z.object({
  name: z.string().max(160),
  state: z.string().max(2),
  entity_type: z.enum(["municipality", "county", "school_district", "special_district", "state_agency", "higher_education", "tribal"]),
  population: maybe(z.union([z.number(), z.string().max(20)])),
  domain: maybe(line),
  directory_id: maybe(line),
});

const solicitation = z.object({
  id: line,
  title: line,
  scope: long,
  quantity: line,
  est_budget: amount,
  criteria: z.array(text).max(50),
  piggybackable: z.boolean(),
  status: z.enum(["draft", "open", "awarded", "closed"]),
  category: z.enum(CATEGORIES),
  awarded_supplier_id: line.nullable(),
  awarded_listing_id: line.nullable(),
  request_id: maybe(line),
  based_on_id: maybe(line),
});

const header = z.object({
  supplier_name: line,
  contract_number: line,
  owner: line,
  source: line,
  title: text,
  start: line,
  end: line,
  piggyback_clause_present: z.boolean(),
  piggyback_clause_text: long,
  payment_terms: text,
  delivery_terms: text,
});

/** A reviewed row of an uploaded contract. Its other fields are the parser's own, and go through as they came. */
const item = z.looseObject({
  id,
  document_id: id,
  description: text,
  unit: line,
  unit_price: amount.nullable(),
  tier_pricing: maybe(z.array(z.object({ min_qty: quantity, unit_price: amount })).max(50)),
  category: z.enum(CATEGORIES),
  status: z.enum(["pending", "accepted", "rejected", "unresolved", "do_not_list"]),
});

const asked = z.array(z.object({ name: line, isNew: maybe(z.boolean()) })).max(50);
/** A quote, from the supplier's own link or written down by the buyer. */
const answer = { declined: maybe(z.boolean()), unitPrice: maybe(amount), delivery: maybe(amount), offering: maybe(line), leadTime: maybe(line), validUntil: maybe(line), note: maybe(words) };

const ACT_INPUT = {
  createRequest: { text: words, funding: z.unknown().optional(), amount: maybe(amount) },
  setPrice: { ...request, amount: maybe(amount) },
  setFunding: { ...request, answer: z.unknown().optional() },
  setDetails: { ...request, from: maybe(line), department: maybe(line), purpose: maybe(line), needed_by: maybe(line), deliver_to: maybe(line), account_code: maybe(line) },
  purchasePacket: request,
  sharePacket: { ...request, drafts: maybe(z.array(z.object({ kind: line, text: long })).max(20)) },
  sharedPacket: { token: id },
  purchasingInbox: none,
  recordAgreement: { ...request, signedOn: line, reference: maybe(line) },
  quoteRound: request,
  startQuotes: { ...request, suppliers: asked, due: line, details: maybe(words), deliverTo: maybe(line) },
  updateQuotes: { ...request, suppliers: maybe(asked), due: maybe(line) },
  recordQuote: { ...request, askId: id, ...answer },
  chooseQuote: { ...request, askId: id.nullable(), reason: maybe(words) },
  supplierQuote: { token: id },
  answerQuote: { token: id, name: line, ...answer },
  sendToPurchasing: { ...request, note: maybe(words) },
  decideRequest: { ...request, answer: z.enum(["approved", "returned"]), reply: maybe(words), funding: maybe(z.enum(["yes", "no"])) },
  checkContract: { contractId: id },
  contractFees: { contractIds: z.array(id).max(500) },
  savePolicy: { reading: z.string().max(40), keep: z.array(z.string().max(40)).max(40) },
  setBuyingRules: { rules: z.record(z.string(), z.unknown()).nullable() },
  setPreference: { ...request, answer: z.enum(["yes", "no", "always_ask"]) },
  setBuyer: { buyer },
  clearBuyer: none,
  requestQuote: { listingId: id, contractId: id, quantity, note: maybe(text) },
  getResults: request,
  judgeResultProducts: request,
  confirmItems: { ...request, listingId: id.nullable(), quantity, addOns: maybe(z.array(z.object({ listingId: id, quantity })).max(100)) },
  confirmPick: { ...request, listingId: id, quantity },
  pickOffering: { ...request, offeringId: id, quantity },
  editItems: request,
  shopperBrief: request,
  askShopper: { ...request, question: words, history: maybe(z.array(z.unknown()).max(100)) },
  draftPaperwork: { ...request, kind: line },
  writeUp: {
    ...request,
    audience: z.enum(AUDIENCES),
    said: maybe(z.array(z.object({ kind: z.enum(SAID_KINDS), point: line, quote: line })).max(8)),
    also: maybe(z.array(line).max(5)),
    notes: maybe(z.array(text).max(10)),
    quantity: maybe(z.number().int().min(1).max(10_000_000)),
    funding: maybe(z.enum(["yes", "no"])),
  },
  contractsToAsk: none,
  rateAnswer: { id, vote: z.enum(["up", "down"]).nullable(), note: maybe(text) },
  askContract: { contractId: id, question: words },
  briefContract: { contractId: id },
  dive: { need: maybe(words), query: maybe(words), filters: z.unknown().optional(), message: maybe(words), judge: maybe(z.boolean()) },
  diveCompare: { query: words, ids: z.array(id).max(50) },
  placeOrder: { listingId: id, quantity, requestId: maybe(id), department: line },
  approveOrder: { orderId: id },
  advanceOrder: { orderId: id },
  addToCart: { listingId: id, quantity, requestId: maybe(id) },
  addCatalogToCart: { offeringId: id, quantity, requestId: maybe(id) },
  updateCartLine: { listingId: id, quantity },
  handoffCart: { to: line, division: line, shipTo: text, notes: maybe(text) },
  submitCart: { total: maybe(amount) },
  approveCart: { cartId: id },
  rejectCart: { cartId: id, reason: text },
  reviseCart: { cartId: id },
  draftSolicitation: request,
  publishSolicitation: { draft: solicitation },
  renewals: {},
  renewalMemo: { contractId: id, optionId: maybe(id), audience: z.enum(AUDIENCES) },
  startRenewal: { contractId: id },
  listAward: { solicitationId: id },
  publishContract: { documentIds: z.array(id).max(100), header, items: z.array(item).max(20_000), marketplaceIds: z.array(id).max(100), role: z.enum(["buyer", "procurement", "supplier"]) },
  // The page sends the price as it was typed; the action checks it is above zero.
  resolveAttention: { id, price: z.union([amount, line]) },
  setTier: { tier: z.enum(["discover", "win", "position"]) },
  setSponsored: { on: z.boolean() },
  addMarketplace: { marketplaceId: id },
  startApp: { appId: id },
  respondToReview: { reviewId: id, text },
  setMembership: { coopId: id, op: z.enum(["confirm", "add", "remove"]) },
  addCoop: { name: line, website: maybe(line), access: maybe(z.enum(["membership", "state_addendum"])) },
  claimStorefront: { ...supplier, name: line, email: line },
  adoptCatalogSupplier: supplier,
  approveClaim: supplier,
  actAsSupplier: supplier,
  setSupplierPlan: { ...supplier, plan: z.enum(["basic", "profile", "profile_catalog"]) },
  updateStorefront: { ...supplier, tagline: line, about: text },
  updateServiceListing: {
    ...supplier,
    services: z.array(z.looseObject({ id: maybe(line), name: maybe(text), detail: maybe(text), aliases: maybe(z.array(line).max(100)), price: maybe(z.object({ amount: amount.nullable(), unit: line })) })).max(200),
    service_area: z.object({ state: line, counties: z.array(line).max(400) }).nullable(),
  },
  addPastWork: { ...supplier, agency: line, directoryId: maybe(line), state: line, what: text, year: maybe(z.number()), url: maybe(words) },
  removePastWork: { ...supplier, id },
  addCertification: { ...supplier, kind: line, label: maybe(line), issuer: maybe(line) },
  removeCertification: { ...supplier, id },
  checkCertification: { ...supplier, id },
  addPlacement: { ...supplier, category: line, state: line },
  removePlacement: { placementId: id },
  payListingFee: supplier,
  setPlan: { plan: z.enum(["free", "paid"]) },
  setAdFree: { on: z.boolean() },
  inviteAdmin: { email: line, requestId: maybe(id) },
  handoffRfp: { ...request, tool: line },
  askToJoin: { contractId: id, requestId: maybe(id), fit: maybe(z.number()) },
  setCoopBuyInAgora: { coopId: id, on: z.boolean() },
  reset: none,
} satisfies Record<string, z.ZodRawShape>;

/** Every action there is: the route has a handler for each, and the typecheck fails if either list is missing one. */
export type ActionName = keyof typeof ACT_INPUT;

const SCHEMAS = new Map(Object.entries(ACT_INPUT as Record<string, z.ZodRawShape>).map(([action, shape]) => [action, z.object(shape)]));

/** The largest body an action may send: a reviewed contract can hold thousands of rows, anything else is small. */
export const bodyLimit = (action: string) => (action === "publishContract" ? 12_000_000 : 500_000);
export const MAX_BODY = 12_000_000;

/** An action's arguments, checked. `problem` is a sentence for the person when they don't fit. */
export function readInput(action: string, body: unknown): { input: Record<string, unknown> } | { problem: string } {
  const schema = SCHEMAS.get(action);
  if (!schema) return { problem: `Unknown action: ${action}` };
  const read = schema.safeParse(body);
  if (read.success) return { input: read.data };
  const issue = read.error.issues[0];
  const field = issue.path.join(".") || "The request";
  if (issue.code === "too_big" && issue.origin === "string") return { problem: `That is too long. Keep it under ${Number(issue.maximum).toLocaleString("en-US")} characters (${field}).` };
  return { problem: `That couldn't be read: ${field} is missing or isn't valid.` };
}
