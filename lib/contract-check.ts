// "Can we use this?": five lines on one contract, each Yes, No or Not confirmed, each with the passage or record it
// rests on; and the fee on the contract, where its own documents state one. Rules over text already on file: nothing is
// fetched here and no model is asked, though a brief the model has already written is reused. No line says Yes without a
// source, and a line that needs a document says Not confirmed when none can be read. Server-only.

import { plainFlags } from "./route-words";
import { catalogContract } from "./catalog";
import { contractDetail, type ContractDetail } from "./contracts";
import { mask, pagesOnFile, writtenBrief } from "./docs";
import { RATES, TRANSACTION_FEE_SOURCES } from "./revenue_rules";
import { stateRuleFor } from "./state-rules";
import type { CheckAnswer, CheckLine, CheckSource, ContractCheck, ContractFee, Db } from "./types";
import { isTrxState, TRX_PROGRAM } from "./trx";

type Text = Awaited<ReturnType<typeof pagesOnFile>>;

const ABOUT = ["competitive sealed bids proposals solicitation award", "cooperative piggyback political subdivisions participating agencies authorized users", "administrative fee percent sales contractor"];

// Words that say this contract was competed: its solicitation being issued and awarded, the solicitation document itself,
// a numbered RFP or IFB it was let under, or the bid solicitation among the record's files. A general mention of
// competitive bidding (a definition, a statute, an exemption) isn't evidence about this contract.
const SOLICITED = String.raw`(?:requests? for (?:competitive )?(?:sealed )?(?:proposals?|bids?|quotes?)|invitations? (?:for|to) bids?|competitive (?:sealed )?(?:bids?|bidding|proposals?|solicitations?|procurement)|sealed (?:bids?|proposals?))`;
const COMPETED = [
  new RegExp(String.raw`\b${SOLICITED}\b[^.]{0,200}\b(?:was|were) (?:issued|awarded|conducted|advertised|made)\b`, "i"),
  new RegExp(String.raw`\bawarded (?:pursuant to|under|through|as (?:a|the) result of|following|based on)\b[^.]{0,80}\b${SOLICITED}\b`, "i"),
  /\b(?:invitation for bids?|request for proposals?) (?:bid )?solicitation document\b/i,
  /\b(?:RFP|RFB|IFB|ITB)(?:\s?\/\s?award)?\s?[-#]\s?#?\s?[\w-]*\d{2,}/i,
  /\bbid solicitation\b[^./]{0,24}(?:~\d+)?\.(?:docx?|pdf)/i,
];
const NOT_COMPETED = /\b(exempt\w*|non-?competitive\w*|sole[- ]source|waiver of (?:competit|advertis)\w*|without compet\w*|not competitive\w*)\b/i;
const WHO = String.raw`(?:other (?:public|governmental|government|political|state) (?:agenc|entit|bod|subdiv|jurisd)\w*|political subdivisions?|participating (?:entit|jurisdiction|agenc)\w*|local governments?|non-state agenc\w*|(?:any|all) (?:public|governmental) (?:agenc|entit)\w*)`;
const SHARED = [
  new RegExp(String.raw`\b${WHO}\b[^.]{0,80}\b(?:may|can|(?:is|are) (?:authorized|eligible|entitled|able) to)\b (?:(?:choose|elect) to |also |then )?(?:use|utili[sz]e|purchase|buy|participate|order from|order under|place orders)\b[^.]{0,80}\b(?:contracts?|agreements?|price list|vendor list|commodities)\b`, "i"),
  new RegExp(String.raw`\b(?:available|open|extended|issued|for use)\b[^.]{0,140}\b(?:to|by|for)\b (?:all |any |other |eligible )*${WHO}\b`, "i"),
  new RegExp(String.raw`\b${WHO}\b[^.]{0,120}\b(?:are|is) authorized to (?:use|utili[sz]e|purchase)\b`, "i"),
  /\bcontract is (?:issued|let)\b[^.]{0,220}\bfor all authorized users\b/i,
  /\bpiggy-?back\w*\b[^.]{0,100}\b(?:allowed|permitted|authorized|available|may|clause)\b/i,
];
const NEGATED = /\b(may not|shall not|cannot|can not|not (?:be )?(?:available|eligible|authorized|open|extended)|exclusive use)\b/i;

const sentences = (text: string) =>
  mask(text)
    .replace(/\[contact details removed\]/g, " ")
    .replace(/\s+/g, " ")
    // The buyer named on a contract record isn't part of what the line is evidence of.
    .replace(/\bPurchaser: .{2,60}? (?=Receipt Method:)/g, "")
    .split(/(?<=[.;])\s+(?=[A-Z(0-9•“"])/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 30);
const clip = (s: string, at: number, max = 320) => {
  if (s.length <= max) return s;
  const from = Math.max(0, Math.min(at - 80, s.length - max));
  return `${from ? "…" : ""}${s.slice(from, from + max).trim()}${from + max < s.length ? "…" : ""}`;
};

/** The first sentence that says it, with the page it is on. */
export function findPassage(pages: Text, says: (s: string) => number | null): CheckSource | null {
  for (const p of pages)
    for (const s of sentences(p.text)) {
      const at = says(s);
      if (at !== null) return { label: `${p.label}, page ${p.page}`, url: p.url, quote: clip(s, at) };
    }
  return null;
}
const saysUse = (s: string) => /\b(local|political subdivision|municipal|authorized (?:by law|users)|school)\w*/i.test(s) && !/\bonly state agenc/i.test(s);
const first = (res: RegExp[], s: string) => res.map((re) => re.exec(s)?.index).find((i) => i !== undefined) ?? null;
export const saysCompeted = (s: string) => (NOT_COMPETED.test(s) ? null : first(COMPETED, s));
export const saysShared = (s: string) => (NEGATED.test(s) || /^if\b/i.test(s) ? null : first(SHARED, s));

// ------------------------------------------------------------------ the fee

const RATE = String.raw`(?:(?:one-quarter|one-half) of (?:one|1) percent(?: \([\d.]+%\))?|\d+\/\d+ percent(?: \([\d.]+\))?|\d(?:\.\d+)?\s?(?:%|percent))`;
const FEE_FORMS = [
  // "The awarded Contractor(s) are required to pay OGS ... an Administrative Fee in the amount of ... (0.25%) of all sales"
  new RegExp(String.raw`administrative fee\b[^.]*?(${RATE})[^.]{0,30}?of (?:the |all |total |gross |net )*(?:sales|purchases)`, "i"),
  // "The NASPO administrative fee is 0.25%"
  new RegExp(String.raw`administrative fee (?:is|of|equal to|shall be|will be) (?:an? )?(${RATE})`, "i"),
  // "... the Contractor must return to OGS ... a fee of 1/4 percent (.0025) of the total sales"
  new RegExp(String.raw`administrat\w+[^]*?\bfee of (${RATE})[^.]{0,30}?of (?:the |all |total |gross |net )*(?:sales|purchases)`, "i"),
];
const SUPPLIER_PAYS = /\b(?:contractors?(?:\(s\))?|vendors?|suppliers?|awardees?)\b[^]{0,60}\b(?:must|shall|will|agrees? to|(?:is|are) required to)\b[^]{0,20}\b(?:pay|return|remit)\b/i;
/** A surcharge for paying by card is not the contract's fee, but the buyer pays it, so it is shown apart. */
const CARD_FEE = /\btransaction fee\b[^.]{0,40}?(?:not to exceed|up to|of)\s(\d(?:\.\d+)?\s?%)[^.]*\b(?:p-?card|purchasing card|procurement card)/i;

/** The administrative fee one sentence states, or null. Exported for the eval cases. */
export function feeIn(sentence: string): { rate: string; payer: "supplier" | null; at: number } | null {
  if (/underpaid|audit|penalt/i.test(sentence)) return null;
  for (const re of FEE_FORMS) {
    const m = re.exec(sentence);
    if (m) return { rate: m[1].replace(/\s+/g, " "), payer: SUPPLIER_PAYS.test(sentence) ? "supplier" : null, at: m.index };
  }
  return null;
}

const NOT_PUBLISHED: ContractFee = { status: "not_published", text: "Not published", detail: null, rate: null, source: null };

function feeFrom(pages: Text, contractId: string): ContractFee {
  const card = findPassage(pages, (s) => CARD_FEE.exec(s)?.index ?? null);
  const cardLine = card ? `Paying by card may add up to ${CARD_FEE.exec(card.quote ?? "")?.[1] ?? "a surcharge"}.` : null;
  for (const p of pages)
    for (const s of sentences(p.text)) {
      const f = feeIn(s);
      if (!f) continue;
      const n = /(\d+(?:\.\d+)?)\s?(?:%|percent)/.exec(f.rate);
      const frac = /^(\d+)\/(\d+)/.exec(f.rate);
      const rate = frac ? Number(frac[1]) / Number(frac[2]) : n ? Number(n[1]) : /quarter/i.test(f.rate) ? 0.25 : /half/i.test(f.rate) ? 0.5 : null;
      return {
        status: "published",
        text: `${rate === null ? f.rate : `${rate}%`} administrative fee${f.payer ? ", paid by the supplier" : ""}`,
        detail: [f.payer ? null : "The document doesn't say who pays it here.", cardLine].filter(Boolean).join(" ") || null,
        rate,
        source: { label: `${p.label}, page ${p.page}`, url: p.url, quote: clip(s, f.at) },
      };
    }
  const brief = writtenBrief(contractId)?.fields.find((x) => x.id === "fees");
  const q = brief?.quote;
  if (brief?.summary && q && /fee/i.test(q.text) && /%|percent|\$/.test(q.text)) return { status: "published", text: brief.summary, detail: cardLine, rate: null, source: { label: `${q.document}, page ${q.page}`, url: null, quote: clip(q.text, 0) } };
  return card ? { ...NOT_PUBLISHED, detail: cardLine, source: card } : NOT_PUBLISHED;
}

export async function contractFee(db: Db, id: string): Promise<ContractFee> {
  const own = db.contracts.find((c) => c.id === id);
  // Agora's demo contracts: the demo's own fee, from its revenue rules, and never presented as a real contract's.
  if (own && !own.catalog_id && own.verification === "demo")
    return TRANSACTION_FEE_SOURCES.includes(own.source)
      ? { status: "demo", text: `${RATES.transactionFee * 100}% fee, paid by the supplier (demo)`, detail: "A made-up fee on a demo contract, from Agora's demo revenue rules.", rate: RATES.transactionFee * 100, source: { label: "Agora's demo revenue rules", url: "/ledger", quote: null } }
      : NOT_PUBLISHED;
  if (!own && !catalogContract(id)) return NOT_PUBLISHED;
  return feeFrom(await pagesOnFile(db, id, [ABOUT[2]]), id);
}

// ------------------------------------------------------------------ the five lines

const line = (id: CheckLine["id"], label: string, answer: CheckAnswer, text: string, source: CheckSource | null): CheckLine => ({ id, label, answer: answer === "yes" && !source ? "unconfirmed" : answer, text, source });
const date = (d: string) => new Date(`${d}T12:00:00Z`).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export async function contractCheck(db: Db, id: string): Promise<ContractCheck | null> {
  const c = contractDetail(db, id);
  if (!c) return null;
  const pages = await pagesOnFile(db, id, ABOUT);
  return { contract_id: id, contract: `${c.program} ${c.number}`, supplier: c.supplier, documents: new Set(pages.map((p) => p.label)).size, lines: checkLines(db, c, pages), fee: await contractFee(db, id) };
}

/** The five lines from the record and the pages on file. Exported so the eval cases can hand it pages of their own. */
export function checkLines(db: Db, c: ContractDetail, pages: Text): CheckLine[] {
  const buyer = db.session.buyer;
  const own = db.contracts.find((x) => x.id === c.id);
  const cat = catalogContract(c.id) ?? catalogContract(own?.catalog_id);
  const demo = own?.verification === "demo" && !own.catalog_id;
  const record: CheckSource = { label: demo ? "Agora's demo contract record" : own?.register_of ? `${own.register_of}'s contract register` : `${c.program}'s public contract record`, url: c.link && !c.link.tracked ? c.link.href : null, quote: null };
  const who = buyer?.name ?? "the agency";
  const none = pages.length ? "The documents on file don't say so in words Agora can point to." : "No document on file can be read for this.";
  const out: CheckLine[] = [];

  const open = `Open to ${who}`;
  out.push(
    !buyer
      ? line("open", "Open to this agency", "unconfirmed", "Select an agency to check.", null)
      : c.access === "open"
        ? line("open", open, "yes", `${c.reason.replace(/\.$/, "")}.`, record)
        : c.access === "closed" || c.access === "join"
          ? line("open", open, "no", c.access === "join" ? `${who} isn't on ${c.program} yet. ${c.reason.replace(/\.$/, "")}.` : `${c.reason.replace(/\.$/, "")}.`, record)
          : line("open", open, "unconfirmed", `${c.reason.replace(/\.$/, "")}.`, record),
  );

  const by = c.lead ?? (cat?.state_contract?.owner || c.program);
  const competed = findPassage(pages, saysCompeted);
  // A record that also speaks of a waiver or a sole source needs a person to read it.
  const waived = pages.some((p) => /\bwaiver of (?:competit|advertis)\w*|\bsole[- ]source (?:contract|award|procurement)|\bnon-?competitive procurement\b/i.test(p.text));
  out.push(
    cat?.state_contract?.preferred
      ? line("competed", "Competitively awarded", "no", "A preferred source under New York law: bought without a competitive award.", record)
      : competed && !waived
        ? line("competed", "Competitively awarded", "yes", `Awarded by ${by}.`, competed)
        : line("competed", "Competitively awarded", "unconfirmed", `Listed as awarded by ${by}. ${none}`, null),
  );

  const brief = writtenBrief(c.id)?.fields.find((f) => f.id === "eligibility")?.quote ?? null;
  const shared = findPassage(pages, saysShared) ?? (brief && saysShared(brief.text) !== null ? { label: `${brief.document}, page ${brief.page}`, url: null, quote: clip(brief.text, 0) } : null);
  // New York prints who may use an award in a line of its own, kept on the record.
  const use = cat?.state_contract?.use ?? null;
  const clause = own?.piggyback_clause_text;
  const ownOnly = Boolean(own && buyer && (own.register_of === buyer.name || (own.owner === buyer.name && own.source === "own_contract")));
  out.push(
    use && saysUse(use)
      ? line("shared", "Cooperative or piggyback language", "yes", "The award's own line on who may use it includes local governments.", { ...record, quote: clip(use, 0) })
      : shared
      ? line("shared", "Cooperative or piggyback language", "yes", "The contract says other agencies may use it.", shared)
      : clause && own?.piggybackable
        ? line("shared", "Cooperative or piggyback language", "yes", demo ? "In the demo contract's clause." : "In the contract's clause on file.", { ...record, quote: clause })
        : ownOnly
          ? line("shared", "Cooperative or piggyback language", "unconfirmed", `Not needed: this is ${who}'s own contract. ${none}`, null)
          : own && !own.piggybackable && clause
            ? line("shared", "Cooperative or piggyback language", "no", "The contract's clause limits who may use it.", { ...record, quote: clause })
            : line("shared", "Cooperative or piggyback language", "unconfirmed", none, null),
  );

  const today = new Date().toISOString().slice(0, 10);
  const lead = own?.verification === "research_lead";
  out.push(
    c.term.end && c.term.end < today
      ? line("term", "In term", "no", `Ended ${date(c.term.end)}.`, record)
      : c.term.start && c.term.start > today
        ? line("term", "In term", "no", `Starts ${date(c.term.start)}.`, record)
        : c.term.end && !lead
          ? line("term", "In term", "yes", `Runs to ${date(c.term.end)}.`, record)
          : line("term", "In term", "unconfirmed", c.term.end ? `Listed to ${date(c.term.end)}, from a research lead that hasn't been confirmed.` : "The program doesn't publish an end date.", null),
  );

  const rule = stateRuleFor(buyer, c.title);
  const label = buyer ? `${rule?.state ?? buyer.state}'s rule` : "The state's rule";
  const st = cat?.state_contract?.state;
  if (!buyer || !rule) out.push(line("state", label, "unconfirmed", buyer ? "No research finding on file for this state." : "Select an agency to see its state's rule.", null));
  else if (ownOnly) out.push(line("state", label, "yes", `${who}'s own contract, so no authority to use another agency's is needed.`, record));
  else if (st === buyer.state && isTrxState(st) && c.access === "open") out.push(line("state", label, "yes", `A ${rule.state} state contract, open to local governments through ${TRX_PROGRAM[st]?.coop_program ?? "the state's cooperative purchasing program"}.`, record));
  else {
    const src: CheckSource = { label: `Agora's state research, ${rule.researched}. Not legal advice`, url: "/data/coops#states", quote: plainFlags(rule.authority) };
    // Only an express statute with no gate counts as Yes, and never for construction, which most states treat apart.
    const clear = rule.tier >= 4 && /^express/i.test(rule.authority) && !/unverified|unconfirmed/i.test(rule.authority) && !rule.construction;
    out.push(line("state", label, clear ? "yes" : "unconfirmed", clear ? `${rule.tier_label}.` : `${rule.tier_label}. ${rule.construction ? "Construction usually has rules of its own. " : ""}Purchasing should confirm.`, src));
  }
  return out;
}
