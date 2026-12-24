// The email and the memo for a contract that is ending: move to a contract already in place, or start a solicitation.
// Every line comes from the two contracts' records and the contract check (lib/contract-check.ts). No model writes any of
// it, and nothing here says a switch is ready while a line of the check is not confirmed. The page, the Word file and the
// draft are the brief's own (components/BriefView.tsx, lib/brief-docx.ts, lib/brief-eml.ts).

import type { Audience, Brief } from "./brief";
import type { ContractDetail } from "./contracts";
import type { Renewal } from "./renewals";
import type { ContractCheck } from "./types";

export interface Replacement {
  option: Renewal["options"][number];
  detail: Pick<ContractDetail, "program" | "steps" | "pricing">;
  check: ContractCheck;
}

const day = (iso: string) => new Date(`${iso.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
/** A title in the middle of a sentence: "Custodial supplies" becomes "custodial supplies", and "HVAC parts" stays. */
const inside = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const count = (n: number, one: string) => `${n.toLocaleString("en-US")} ${one}${n === 1 ? "" : "s"}`;
const stop = (s: string) => s.trim().replace(/[.\s]*$/, ".");

const list = (xs: string[]) => (xs.length < 3 ? xs.join(" and ") : `${xs.slice(0, -1).join(", ")} and ${xs[xs.length - 1]}`);
/** The lines of the contract check, as things to confirm. */
const CONFIRM: Record<Exclude<ContractCheck["lines"][number]["id"], "state">, string> = {
  open: "that the agency may use it",
  competed: "that it was competitively awarded",
  shared: "that it lets other agencies buy from it",
  term: "that it is still in term",
};

/** A replacement that ends this soon after the current contract only puts the same question off. */
const SHORT = 365;

export function renewalBrief(r: Renewal, to: Replacement | null, o: { audience: Audience; agency: string; from: string | null; now: string; ceiling?: number | null; prices: number }): Brief {
  const what = inside(r.title);
  const ended = r.days < 0;
  const ends = `${ended ? "ended" : "ends"} on ${day(r.end)}`;
  const purchasing = o.audience === "purchasing";
  const now = `${r.number}, held by ${r.supplier}`;
  const next = to && `${to.option.label}, held by ${to.option.supplier}`;
  const unsettled = to ? to.check.lines.filter((l) => l.answer !== "yes" && !(to.option.join && l.id === "open")) : [];
  const ready = Boolean(to && !to.option.join && !unsettled.length);
  const points = list(unsettled.map((l) => (l.id === "state" ? `what ${l.label} requires` : CONFIRM[l.id])));

  const decision = !to
    ? `${purchasing ? "Start" : "Agree to start"} a solicitation for ${what}${ended ? "" : ` before ${r.number} ends on ${day(r.end)}`}.`
    : ready
      ? `${purchasing ? "Compare the scopes, then move" : "Agree to move"} ${what} to ${to.option.label}${ended ? "" : ` when ${r.number} ends on ${day(r.end)}`}${purchasing ? "" : ", once purchasing has compared the scopes"}.`
      : `${purchasing ? "Confirm" : "Agree that purchasing should confirm"} whether ${to.option.label} can replace ${r.number} for ${what}.`;

  const longer = to?.option.end ? Math.round((Date.parse(to.option.end) - Date.parse(r.end)) / 864e5) : null;
  const gaps = [
    ...(to ? ["Whether the two contracts cover the same things. They were matched by title, and the scopes have not been compared."] : []),
    ...(to && longer !== null && longer < SHORT ? [`Whether the move is worth it. ${to.option.label} ends ${count(longer, "day")} after ${r.number}, so the same question would come back soon.`] : []),
    ...(to && !to.option.end ? [`When ${to.option.label} ends. The program does not publish a date.`] : []),
    `Whether ${r.number} has an extension left to use. Agora has not checked.`,
    `How much the agency spends under ${r.number}.`,
    ...(to && to.check.fee.status === "not_published" ? [`Whether ${to.option.label} carries a fee. Agora found none stated in the documents it holds.`] : []),
  ];

  const cost = !to ? "To be set by the solicitation" : to.detail.pricing.priced ? "Not compared yet" : "Not known. The replacement's prices come from a quote";
  const costNote = !to
    ? "The solicitation sets the price."
    : to.detail.pricing.priced
      ? `Agora holds ${count(to.detail.pricing.priced, "price")} under ${to.option.label}${o.prices ? ` and ${count(o.prices, "price")} under ${r.number}. They have not been compared item by item` : ""}.`
      : `Agora holds no item prices under ${to.option.label}. Ask ${to.option.supplier} for a quote that cites the contract, and compare it with what the agency pays now.`;

  const situation = `${o.agency}'s contract with ${r.supplier} for ${what} (${r.number}) ${ends}${ended ? "" : `, in ${count(r.days, "day")}`}. ${ended ? "Purchases since then need" : "After that, purchases will need"} another contract, quotes or a solicitation behind them.`;
  const recommendation = !to
    ? [
        r.options.length ? "Contracts already in place may cover the same kind of thing. They are listed below, and this brief recommends a solicitation instead." : "Agora found no contract that covers the same thing, that the agency could use and that lasts longer.",
        "A solicitation lets the agency set its own scope and terms. It usually takes longer than using a contract already in place, so it should start early.",
      ].join(" ")
    : [
        ready ? `Move to ${next}.` : `Look first at ${next}.`,
        to.option.end ? `It runs to ${day(to.option.end)}.` : "",
        to.option.join ? `The agency is not on ${to.detail.program} yet, so it would have to join first.` : "The agency can use it today, going by the program's record.",
        unsettled.length ? `Purchasing should confirm ${count(unsettled.length, "point")} before anyone relies on it: ${points}.` : "",
        "If it does not fit, a solicitation keeps the agency covered.",
      ]
        .filter(Boolean)
        .join(" ");

  const steps = to
    ? [`Compare the scope of ${to.option.label} with ${r.number}, line by line.`, ...to.detail.steps.map((s) => s.replace(/^Get on (.+?) first\. Ask purchasing: most/, "Join $1 first. Most"))]
    : [`Ask the departments that use ${r.number} what should change.`, "Draft the solicitation. Agora can start one from this contract.", `Ask ${r.supplier} whether the current terms can be held until a new contract is signed.`];

  const body = [
    "Hello,",
    "",
    `I need a decision. ${decision}`,
    "",
    `Current contract: ${now}. It ${ends}.`,
    ...(to ? [`Possible replacement: ${next}.${to.option.join ? " The agency would have to join first." : ""}`] : []),
    `Cost: ${inside(cost)}.`,
    "",
    to ? `Still to confirm: that the scope matches${points ? `; ${points}` : ""}.` : "Agreeing to this publishes nothing yet. Purchasing drafts it first.",
    "",
    `Please reply by [Date]. A short document with the ${to ? "options, the checks" : "options"} and the sources is attached.`,
    "",
    "Thank you,",
    o.from ?? "[Your name]",
  ].join("\n");

  return {
    request_id: null,
    audience: o.audience,
    agency: o.agency,
    from: o.from,
    item: r.title,
    title: `${r.title}: contract ending ${day(r.end)}`,
    decision,
    email: { subject: `Decision needed: ${what} contract ${ends}`, body },
    prose: { situation, recommendation },
    facts: [
      { label: "Decision", value: decision },
      { label: "Current contract", value: now },
      { label: ended ? "Ended" : "Ends", value: `${day(r.end)}${ended ? "" : ` (in ${count(r.days, "day")})`}` },
      ...(o.ceiling ? [{ label: "Contract limit", value: `$${o.ceiling.toLocaleString("en-US")}, from the agency's register` }] : []),
      { label: "Replacement", value: next ?? "A new solicitation" },
      ...(to ? [{ label: "Runs to", value: to.option.end ? day(to.option.end) : "Not published" }] : []),
      { label: "Cost", value: cost },
    ],
    lines: [],
    total: null,
    price_basis: "",
    cost_note: costNote,
    checks: to ? [...to.check.lines.map((l) => ({ label: l.label, answer: l.answer, text: l.text })), { label: "Fee", answer: null, text: stop(to.check.fee.text) }] : [],
    options: [
      ...r.options.filter((x) => x.id !== to?.option.id).map((x) => ({ label: `${x.supplier}, ${x.label}`, why: `${x.title}${x.title.endsWith("…") ? "" : "."} ${x.end ? `Runs to ${day(x.end)}.` : "No end date published."}${x.join ? " The agency would have to join first." : ""}` })),
      ...(to ? [{ label: "A new solicitation", why: "The agency sets its own scope and terms, but it usually takes longer." }] : []),
    ],
    next: steps.slice(0, 5),
    gaps,
    unread: [],
    said: [],
    sources: [...new Set([`${o.agency}'s contract ${r.number}`, ...(to ? [`${to.option.label}, ${to.detail.program}'s public contract record`, ...to.check.lines.flatMap((l) => (l.source && !/public contract record$/.test(l.source.label) ? [l.source.label] : []))] : [])])],
    written_by: "template",
    built_at: o.now,
  };
}
