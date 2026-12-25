// Builds the worked examples on /examples: six purchases by real governments around Dallas, Denver and Phoenix, from a
// request to the memo their purchasing office would read. The governments, their rules, the contracts and the prices are
// real and on file; the purchases and the people are made up, and the pages say so. Run it without a model key, so the
// same words always read the same way: env -u AGORA_ANTHROPIC_API_KEY npx tsx scripts/build-examples.ts

import { writeFileSync } from "node:fs";
import * as A from "../lib/actions";
import { apiKey } from "../lib/api-key";
import { getDb, inScope } from "../lib/db";
import type { Example } from "../lib/examples";
import type { Buyer, FundingAnswer, RequestDetails } from "../lib/types";

interface Ask {
  slug: string;
  metro: string;
  buyer: Buyer;
  words: string;
  /** The product, by the words its name starts with, when one with a price is chosen. */
  pick?: { find: string; name: RegExp };
  quantity?: number;
  funding: FundingAnswer;
  details: RequestDetails;
  teaches: string;
}
const gov = (name: string, state: string, entity_type: Buyer["entity_type"]): Buyer => ({ name, state, entity_type, population: null });

const ASKS: Ask[] = [
  { slug: "dallas-county", metro: "Dallas", buyer: gov("Dallas County", "TX", "county"), words: "80 copiers for the justice of the peace courts", pick: { find: "copier", name: /^imageFORCE 1440F/ }, quantity: 80, funding: "no", details: { department: "Justice of the Peace courts", purpose: "Replaces desktop copiers that are out of service life", needed_by: "June 1, 2027" }, teaches: "The bid is already done, and the elected court still has to vote." },
  { slug: "city-of-dallas", metro: "Dallas", buyer: gov("City of Dallas", "TX", "municipality"), words: "60 picnic tables for neighborhood parks", pick: { find: "picnic table", name: /Picnic Table 6ft/ }, quantity: 60, funding: "no", details: { department: "Park and Recreation", purpose: "Replaces broken tables in neighborhood parks", needed_by: "April 15, 2027" }, teaches: "The price is in hand, and the council has to have authorized the co-op first." },
  { slug: "jefferson-county", metro: "Denver", buyer: gov("Jefferson County", "CO", "county"), words: "25 copiers for the public health clinics", pick: { find: "copier", name: /^imageFORCE 1440F/ }, quantity: 25, funding: "yes", details: { department: "Public Health", purpose: "Equips clinics under a federal health grant", needed_by: "March 31, 2027" }, teaches: "A federal grant brings stricter rules at a lower amount." },
  { slug: "aurora", metro: "Denver", buyer: gov("City of Aurora", "CO", "municipality"), words: "40 body armor vests for new officers", funding: "no", details: { department: "Police", purpose: "Outfits the spring academy class", needed_by: "April 1, 2027" }, teaches: "A contract fits, and the price still has to come from the supplier." },
  { slug: "phoenix", metro: "Phoenix", buyer: gov("City of Phoenix", "AZ", "municipality"), words: "12 AEDs for recreation centers", funding: "no", details: { department: "Parks and Recreation", purpose: "One defibrillator for each center that has none", needed_by: "May 15, 2027" }, teaches: "What a memo says when part of the city's policy can't be read." },
  { slug: "maricopa-county", metro: "Phoenix", buyer: gov("Maricopa County", "AZ", "county"), words: "a submersible drone for dam inspections", funding: "no", details: { department: "Flood Control", purpose: "Inspects dams without sending divers", needed_by: "September 1, 2027" }, teaches: "No contract on file sells it, so the price decides: under $10,000, staff can pick one supplier." },
];

async function build(a: Ask): Promise<Example> {
  return inScope({ buyer: null, user: null, visitor: "e".repeat(24) }, async () => {
    A.setBuyer(a.buyer);
    const { request } = await A.createRequest(a.words, a.funding);
    if (a.pick) {
      const { state } = await A.dive({ query: a.pick.find, judge: false });
      const item = state.items.find((i) => i.offering_id && i.usable && i.price !== null && a.pick!.name.test(i.name));
      if (!item) throw new Error(`${a.slug}: no usable priced product. Saw ${state.items.map((i) => i.name).slice(0, 8).join("; ")}`);
      A.pickOffering({ requestId: request.id, offeringId: item.offering_id!, quantity: a.quantity! });
    }
    A.setDetails({ requestId: request.id, from: "Example requester", ...a.details });
    const packet = await A.purchasePacket({ requestId: request.id });
    if (packet.check?.lines.some((l) => /demo/i.test(l.source?.label ?? ""))) throw new Error(`${a.slug}: rests on an invented contract`);
    if (packet.map.lines.every((l) => l.layer !== "agency" || !l.source)) console.warn(`${a.slug}: no quoted agency rule`);
    getDb().requests = getDb().requests.filter((r) => r.id !== request.id);
    return { slug: a.slug, metro: a.metro, government: a.buyer.name, state: a.buyer.state, teaches: a.teaches, packet };
  });
}

/** The fictional suppliers, contracts and co-op are taken out of the store first, so no example can rest on or mention one. */
function realOnly() {
  const db = getDb();
  const invented = new Set(db.contracts.filter((c) => c.verification === "demo").map((c) => c.id));
  db.contracts = db.contracts.filter((c) => !invented.has(c.id));
  db.listings = db.listings.filter((l) => !l.contract_id || !invented.has(l.contract_id));
}

(async () => {
  if (apiKey()) throw new Error("Run this without a model key, so it gives the same answer each time.");
  realOnly();
  const out: Example[] = [];
  for (const a of ASKS) {
    const e = await build(a);
    out.push(e);
    const p = e.packet;
    console.log([e.slug, p.verdict.kind, p.route.total, p.route.supplier, p.route.contract, p.map.approver + (p.map.vote ? " (vote)" : ""), p.map.approver_known].join(" | "));
  }
  writeFileSync("seed/examples.json", JSON.stringify(out, null, 1) + "\n");
})();
