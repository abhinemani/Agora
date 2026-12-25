// The government a person names in their own request: "a chair for the City of Aurora, Colorado". Matched against the
// directory by exact name, never guessed: with no state given, the name has to belong to one government only, or to one in
// the state already chosen. Server only (it reads the directory).

import { matchGovernment } from "./directory";
import { LOCAL_POLICIES } from "./local-rules";
import type { Buyer } from "./types";
import { STATES } from "./vehicles";

const KIND = "city and county|city|town|village|borough|township|county|parish";
const AFTER = "county|parish|township|isd|cisd|independent school district|unified school district|school district|public schools";
const OF = new RegExp(String.raw`\b(?:${KIND}) of ([a-z][a-z.'-]*(?: [a-z][a-z.'-]*){0,3})`, "gi");
const NAMED = new RegExp(String.raw`\b((?:[a-z][a-z.'-]*\s){1,3}?)(?:${AFTER})\b`, "gi");
const STATE = new RegExp(String.raw`^\s*,?\s*(?:in\s+)?(?:(${STATES.map(([, n]) => n).join("|")})\b|(${STATES.map(([c]) => c).join("|")})\b(?![a-z]))`, "i");
const LEAD = /(?:^|[\s,;:]+)(?:i(?:'m| am)?\s+)?(?:(?:work(?:ing)?|buying|asking)\s+)?(?:for|from|at|by|in|with|as|on behalf of)\s+(?:the\s+)?$/i;

/** The words around a question, which aren't the thing: "hey, I want to buy this". */
const ASKING = /^(?:(?:hey|hi|hello|so|ok|okay|please)[\s,!.]+)*(?:(?:can|could|may|how (?:do|can|would)|are|is|do|does)\s+(?:i|we|they|it|staff)?\s*(?:allowed to|able to)?\s*)?(?:(?:i|we)(?:'d| would)?\s+(?:want|need|like|have|am looking|are looking|'m looking|'re looking)\s*(?:to|for)?\s*)?(?:(?:need|want|looking)\s+(?:to|for)?\s*)?(?:(?:buy|purchase|get|order|procure)\s+)?(?:(?:this|that|these|those|some)\s+)?/i;
export const withoutAsking = (text: string) => text.replace(ASKING, "").trim() || text;

export interface NamedAgency {
  buyer: Buyer;
  /** The request without the government in it. */
  rest: string;
}

export function agencyIn(text: string, near: string | null = null): NamedAgency | null {
  const t = text.replace(/\s+/g, " ").trim();
  const tries: { start: number; name: string }[] = [];
  for (const m of t.matchAll(OF)) {
    const words = m[1].split(" ");
    const head = m[0].slice(0, m[0].length - m[1].length);
    for (let n = words.length; n > 0; n--) tries.push({ start: m.index, name: head + words.slice(0, n).join(" ") });
  }
  for (const m of t.matchAll(NAMED)) {
    const words = m[0].split(" ");
    const tail = m[0].slice(m[1].length);
    const lead = m[1].trim().split(" ");
    for (let i = 0; i < lead.length; i++) {
      const name = [...lead.slice(i), tail].join(" ");
      tries.push({ start: m.index + words.slice(0, i).join(" ").length + (i ? 1 : 0), name });
    }
  }
  for (const { start, name } of tries) {
    const after = t.slice(start + name.length);
    const st = after.match(STATE);
    // A two-letter code counts only in capitals: "or" and "in" are words.
    const said = st ? (st[1] ? STATES.find(([, n]) => n.toLowerCase() === st[1].toLowerCase())![0] : st[2] === st[2].toUpperCase() ? st[2] : null) : null;
    const clean = name.replace(/[.,'-]+$/, "");
    let gov: ReturnType<typeof matchGovernment> = null;
    const held = LOCAL_POLICIES.find((p) => /^city and county of /i.test(p.agency) && p.agency.toLowerCase() === clean.toLowerCase());
    if (held) gov = matchGovernment(held.agency, held.state);
    else if (said) gov = matchGovernment(clean, said);
    else {
      gov = near ? matchGovernment(clean, near) : null;
      if (!gov) {
        const all = STATES.map(([c]) => matchGovernment(clean, c)).filter((g) => g !== null);
        gov = all.length === 1 ? all[0] : null;
      }
    }
    if (!gov) continue;
    const before = t.slice(0, start).replace(LEAD, "").replace(/\bthe\s*$/i, "");
    const tail = said ? after.slice(st![0].length) : after;
    const rest = `${before} ${tail.replace(/^\s*(?:,|and\b|that|who)\s*/i, "")}`
      .replace(/^[\s,;:.?!-]+|[\s,;:.?!-]+$/g, "")
      .replace(/\s+/g, " ");
    return { buyer: { name: gov.name, state: gov.state, entity_type: gov.entity_type, population: gov.population ?? null, domain: gov.domain ?? undefined, directory_id: gov.id }, rest: withoutAsking(rest) };
  }
  return null;
}
