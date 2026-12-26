// Single dispatch route for demo actions: POST { action, ...args }. What each action accepts is in lib/act-input.ts;
// a new action needs an entry there as well as here.

import { NextResponse } from "next/server";
import { withSession } from "@/lib/session";
import * as A from "@/lib/actions";
import { currentScope } from "@/lib/db";
import { needsAccount } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { logAdmin } from "@/lib/admin-log";
import { getDb } from "@/lib/db";
import { type ActionName, bodyLimit, MAX_BODY, readInput } from "@/lib/act-input";

export const dynamic = "force-dynamic";

type Handler = (body: any) => unknown | Promise<unknown>;

const handlers: Record<ActionName, Handler> = {
  createRequest: (b) => A.createRequest(b.text, b.funding, b.amount),
  setPrice: (b) => A.setPrice(b),
  setFunding: (b) => A.setFunding(b),
  setDetails: (b) => A.setDetails(b),
  purchasePacket: (b) => A.purchasePacket(b),
  sharePacket: (b) => A.sharePacket(b),
  sharedPacket: (b) => A.sharedPacket(b),
  purchasingInbox: () => A.purchasingInbox(),
  recordAgreement: (b) => A.recordAgreement(b),
  quoteRound: (b) => A.quoteRound(b),
  startQuotes: (b) => A.startQuotes(b),
  updateQuotes: (b) => A.updateQuotes(b),
  recordQuote: (b) => A.recordQuote(b),
  chooseQuote: (b) => A.chooseQuote(b),
  supplierQuote: (b) => A.supplierQuote(b),
  answerQuote: (b) => A.answerQuote(b),
  sendToPurchasing: (b) => A.sendToPurchasing(b),
  decideRequest: (b) => A.decideRequest(b),
  checkContract: (b) => A.checkContract(b),
  contractFees: (b) => A.contractFees(b),
  savePolicy: (b) => A.savePolicy(b),
  setBuyingRules: (b) => A.setBuyingRules(b),
  setPreference: (b) => A.setPreference(b.requestId, b.answer),
  setBuyer: (b) => A.setBuyer(b.buyer),
  clearBuyer: () => A.clearBuyer(),
  requestQuote: (b) => A.requestQuote(b),
  getResults: async (b) => {
    await A.prepareResults(b.requestId);
    return A.getResults(b.requestId);
  },
  judgeResultProducts: (b) => A.judgeResultProducts({ requestId: b.requestId }),
  confirmItems: (b) => A.confirmItems(b),
  confirmPick: (b) => A.confirmPick(b),
  pickOffering: (b) => A.pickOffering(b),
  editItems: (b) => A.editItems(b.requestId),
  shopperBrief: (b) => A.shopperBrief(b.requestId),
  askShopper: (b) => A.askShopper(b),
  draftPaperwork: (b) => A.draftPaperwork(b),
  writeUp: (b) => A.writeUp(b),
  contractsToAsk: () => A.contractsToAsk(),
  rateAnswer: (b) => A.rateAnswer(b),
  askContract: (b) => A.askContract(b),
  briefContract: (b) => A.briefContract(b),
  dive: (b) => A.dive(b),
  diveCompare: (b) => A.diveCompare(b),
  placeOrder: (b) => A.placeOrder(b),
  approveOrder: (b) => A.approveOrder(b.orderId),
  advanceOrder: (b) => A.advanceOrder(b.orderId),
  addToCart: (b) => A.addToCart(b),
  addCatalogToCart: (b) => A.addCatalogToCart(b),
  updateCartLine: (b) => A.updateCartLine(b),
  handoffCart: (b) => A.handoffCart(b),
  submitCart: (b) => A.submitCart(b),
  approveCart: (b) => A.approveCart(b.cartId),
  rejectCart: (b) => A.rejectCart(b),
  reviseCart: (b) => A.reviseCart(b.cartId),
  draftSolicitation: (b) => A.draftSolicitation(b.requestId),
  publishSolicitation: (b) => A.publishSolicitation(b.draft),
  renewals: () => A.renewals(),
  renewalMemo: (b) => A.renewalMemo(b),
  startRenewal: (b) => A.startRenewal(b.contractId),
  listAward: (b) => A.listAward(b.solicitationId),
  publishContract: (b) => A.publishContract(b),
  resolveAttention: (b) => A.resolveAttention(b.id, Number(b.price)),
  setTier: (b) => A.setTier(b.tier),
  setSponsored: (b) => A.setSponsored(Boolean(b.on)),
  addMarketplace: (b) => A.addMarketplace(b.marketplaceId),
  startApp: (b) => A.startApp(b.appId),
  respondToReview: (b) => A.respondToReview(b.reviewId, b.text),
  setMembership: (b) => A.setMembership(b),
  addCoop: (b) => A.addCoop(b),
  claimStorefront: (b) => A.claimStorefront(b),
  adoptCatalogSupplier: (b) => A.adoptCatalogSupplier(b.supplierId),
  approveClaim: (b) => A.approveClaim(b.supplierId),
  actAsSupplier: (b) => A.actAsSupplier(b.supplierId),
  setSupplierPlan: (b) => A.setSupplierPlan(b),
  updateStorefront: (b) => A.updateStorefront(b),
  updateServiceListing: (b) => A.updateServiceListing(b),
  addPastWork: (b) => A.addPastWork(b),
  removePastWork: (b) => A.removePastWork(b),
  addCertification: (b) => A.addCertification(b),
  removeCertification: (b) => A.removeCertification(b),
  checkCertification: (b) => A.checkCertification(b),
  addPlacement: (b) => A.addPlacement(b),
  removePlacement: (b) => A.removePlacement(b.placementId),
  payListingFee: (b) => A.payListingFee(b.supplierId),
  setPlan: (b) => A.setPlan(b.plan),
  setAdFree: (b) => A.setAdFree(Boolean(b.on)),
  inviteAdmin: (b) => A.inviteAdmin(b),
  handoffRfp: (b) => A.handoffRfp(b),
  askToJoin: (b) => A.askToJoin(b),
  setCoopBuyInAgora: (b) => A.setCoopBuyInAgora(b.coopId, Boolean(b.on)),
  reset: () => {
    A.reset();
    // A reset also forgets this visitor's agency, so the demo starts clean.
    A.clearBuyer();
    return { ok: true };
  },
};

// What anyone can do without an account: search, set an agency, and everything public that uses the AI (the buying plan and
// its questions, paperwork drafts, the product dive, Ask a contract and the brief), and filling a cart, which is kept for this
// browser until checking out or handing it off asks them to sign in (it then moves to the account: app/api/auth/route.ts).
const OPEN = new Set(["createRequest", "writeUp", "setFunding", "setPrice", "setDetails", "purchasePacket", "sharedPacket", "quoteRound", "supplierQuote", "answerQuote", "checkContract", "contractFees", "setPreference", "setBuyer", "clearBuyer", "getResults", "judgeResultProducts", "confirmItems", "confirmPick", "pickOffering", "editItems", "shopperBrief", "askShopper", "draftPaperwork", "addToCart", "addCatalogToCart", "updateCartLine", "dive", "diveCompare", "contractsToAsk", "askContract", "briefContract", "rateAnswer"]);
// Everything else needs a signed-in person. The phrase finishes "Sign in or create a free account to ...".
const WHY: [RegExp, string][] = [
  [/^claim/, "claim this storefront"],
  [/cart/i, "check out or hand off this cart. Your cart comes with you"],
  [/order/i, "place and track orders"],
  [/rules/i, "set an agency's buying rules"],
  [/toPurchasing/i, "send this to purchasing"],
  [/decideRequest/, "answer for purchasing"],
  [/packet/i, "share this packet by link"],
  [/quote/i, "ask for quotes"],
  [/join|invite|membership|coop/i, "work with purchasing on co-ops"],
  [/renewalMemo/, "plan for a contract that is ending"],
  [/solicitation|award|renewal|rfp/i, "build a solicitation"],
  [/reset/i, "reset the demo"],
];

// What changes the demo for everyone: only an admin (lib/admin.ts), or any account on a server that saves nothing.
const ADMIN = new Set(["reset", "approveClaim"]);

export const POST = withSession(async (req: Request) => {
  const tooLarge = () => NextResponse.json({ error: "That is too much to send at once." }, { status: 413 });
  if (Number(req.headers.get("content-length")) > MAX_BODY) return tooLarge();
  const raw = await req.text();
  let body: any = null;
  try {
    body = JSON.parse(raw);
  } catch {
    // Left null: answered below as an unknown action.
  }
  const action = typeof body?.action === "string" ? body.action : "";
  if (!Object.hasOwn(handlers, action)) return NextResponse.json({ error: "Unknown action." }, { status: 400 });
  const handler = handlers[action as ActionName];
  if (raw.length > bodyLimit(action)) return tooLarge();
  if (!OPEN.has(body.action) && !currentScope()?.user) return needsAccount(WHY.find(([re]) => re.test(body.action))?.[1] ?? "do that");
  if (ADMIN.has(body.action) && !isAdmin(currentScope()?.user)) return NextResponse.json({ error: "Only a Sovra admin can do that on the live site." }, { status: 403 });
  const read = readInput(action, body);
  if ("problem" in read) return NextResponse.json({ error: read.problem }, { status: 400 });
  try {
    const result = await handler(read.input);
    if (ADMIN.has(body.action)) await logAdmin(currentScope()?.user, body.action === "reset" ? "Reset the demo" : "Approved a supplier claim", body.action === "approveClaim" ? (getDb().suppliers.find((x) => x.id === body.supplierId)?.name ?? body.supplierId) : null);
    return NextResponse.json({ result });
  } catch (err) {
    const status = err instanceof A.ActionError ? 400 : 500;
    if (status === 500) console.error(err);
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status });
  }
});
