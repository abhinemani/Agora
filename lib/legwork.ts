// What a verdict leaves to a person. The home page promises one press, the legwork done and one step left; this works out
// both halves for a real request, by rules, so the guided search and the results page keep that promise the same way.

import { packetKinds, PAPERWORK_LABEL, type PaperworkKind } from "./paperwork";
import type { Verdict } from "./verdict";

/** Where the step's button goes: a price typed in on the spot, the cart, the program's own site, the quotes, the packet, the form that sends it to
 * purchasing, the item to confirm, or the agency picker. */
export type StepTo = "cart" | "site" | "quotes" | "packet" | "send" | "confirm" | "agency" | "price";
export interface NextStep {
  to: StepTo;
  title: string;
  label: string;
}
export interface Legwork {
  done: string[];
  papers: { kind: PaperworkKind; label: string }[];
  step: NextStep;
}

export interface LegworkFacts {
  supplier: string | null;
  /** The total rests on a price Agora computed, which the supplier confirms first. */
  computed?: boolean;
  /** How the leading route can be ordered: in Agora's cart, on the program's own site, or neither. */
  order: "cart" | "site" | null;
  /** The program whose site takes the order. */
  site?: string | null;
  /** Whether an agency is set. Without one, some contracts can't be ordered from yet. */
  agency: boolean;
  /** False when the item is still to be confirmed. */
  settled?: boolean;
  /** Quotes were asked for already. */
  asked?: boolean;
  /** Where it stands with purchasing. */
  purchasing?: "waiting" | "answered" | null;
}

type Said = Pick<Verdict, "kind" | "cover" | "total" | "join"> & { sure?: boolean; small?: Verdict["small"] };
export function legwork(v: Said, f: LegworkFacts): Legwork {
  const found = v.small ? "Checked the contracts" : v.cover === "open" ? "Found the contract" : v.cover === "join" ? "Found a contract that fits" : "Checked the contracts";
  const done = [found, f.agency ? v.sure === false ? "Checked the rules on file" : "Checked the agency's buying rules" : "Checked typical buying rules"];
  return { done, papers: packetKinds(v).map((kind) => ({ kind, label: PAPERWORK_LABEL[kind] })), step: nextStep(v, f) };
}

function nextStep(v: Omit<Said, "join">, f: LegworkFacts): NextStep {
  if (f.purchasing) return { to: "packet", title: f.purchasing === "waiting" ? "Wait for purchasing's answer" : "Read purchasing's answer", label: "Open the packet" };
  // Small enough to buy from anyone: no contract, no quotes and no item to confirm. A price is all that's missing.
  if (v.small && !f.asked) {
    if (v.kind === "quotes") return { to: "price", title: v.sure === false ? `Find one for ${v.small.limit}` : `Buy it from ${v.small.from}, ${v.small.limit}`, label: "Check this price" };
    return { to: "packet", title: v.sure === false ? "Check the agency's own limit, then buy it" : "Buy it, and keep the record", label: "Open the record" };
  }
  if (f.settled === false) return { to: "confirm", title: "Confirm it's the right item", label: "Check the item" };
  if (v.kind === "quotes") {
    if (f.asked) return { to: "quotes", title: "Pick the winner", label: "See the quotes" };
    return { to: "quotes", title: v.cover === "open" && f.supplier ? `Ask ${f.supplier} for a price` : "Choose who to ask", label: "Ask for quotes" };
  }
  if (v.kind !== "staff") return { to: "send", title: "Send it to purchasing", label: "Review and send" };
  if (f.computed) return { to: "packet", title: `Ask ${f.supplier ?? "the supplier"} to confirm the price before ordering`, label: "Open the packet" };
  if (f.order === "cart") return { to: "cart", title: v.sure === false ? "Check the agency's own limit, then order" : "Place the order", label: "Put it in the cart" };
  if (!f.agency) return { to: "agency", title: "Say which agency is buying", label: "Select the agency" };
  if (f.order === "site") return { to: "site", title: `Order it on ${f.site ?? "the program"}'s site`, label: `Go to ${f.site ?? "the site"}` };
  return { to: "packet", title: v.sure === false ? "Check the agency's own limit, then order" : "Place the order", label: "Open the packet" };
}
