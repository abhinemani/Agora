// Who may act for an agency: read what its people sent to purchasing, approve its purchases, save its buying rules and
// change its other records.
//
// The agency a visitor names is a claim (lib/session.ts). It picks which public rules to show, and it is enough to search
// and to ask for a purchase. Opening or changing a real government's records takes a confirmed email address on one of that
// government's own domains, as the co-op directory lists them, never as the visitor typed them. The demo's invented
// governments are open to any account, so the walkthrough needs no extra step. Server-only.

import type { User } from "./auth";
import { isRealBuyer } from "./demo";
import { governmentDomains } from "./directory";
import type { Buyer } from "./types";

/** Why this account can't act for this agency, or null when it can. */
export function actingProblem(user: Pick<User, "email" | "verified" | "disabled"> | null | undefined, buyer: Pick<Buyer, "name" | "state"> | null | undefined): string | null {
  if (!user || user.disabled) return "Sign in first.";
  if (!buyer || !isRealBuyer(buyer)) return null;
  if (!user.verified) return `Confirm your email address first, so Agora knows you work for ${buyer.name}. The account menu can send the link again.`;
  const at = user.email.slice(user.email.lastIndexOf("@") + 1).toLowerCase();
  if (governmentDomains(buyer).includes(at)) return null;
  return `Only someone at ${buyer.name} can do that. Agora goes by the email address on the account, and this one isn't on a domain it has on file for ${buyer.name}.`;
}

/** What a buying record says about whose it is. */
export interface Owned {
  agency?: string | null;
  agency_state?: string;
  user_id?: string;
  request_id?: string | null;
}

/** Which of an agency's buying records (orders, carts, requests to join a co-op) this visitor may read: all of the agency's
 * for its own staff and in the demo's agencies, and otherwise only the ones they made. `requests` are the visitor's own. */
export function readableBy(user: Pick<User, "id" | "email" | "verified" | "disabled"> | null | undefined, buyer: Pick<Buyer, "name" | "state"> | null, demoAgency: string, requests: Set<string>): (record: Owned) => boolean {
  const all = !isRealBuyer(buyer) || !actingProblem(user, buyer);
  return (r) => {
    if ((r.agency ?? demoAgency) !== (buyer?.name ?? demoAgency)) return false;
    if (all) return !(r.agency_state && buyer && r.agency_state !== buyer.state);
    return Boolean((user && r.user_id === user.id) || (r.request_id && requests.has(r.request_id)));
  };
}
