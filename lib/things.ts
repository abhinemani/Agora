// What kind of thing a request is for, where a rule turns on it: building work, someone's service, or goods. Client-safe.

export const BUILDING = /\b(construct\w*|renovat\w*|remodel\w*|build-?out|roof(ing)?|paving|demolition|public works?)\b/i;
/** A request for someone's work, not for a thing. */
export const WORK = /\b(services?|consult\w*|engineer\w*|architect\w*|attorneys?|lawyers?|audit(or|ors|s)?|repairs?|cleaning|landscaping|training)$/i;
/** The thing itself, without what it is for: "janitorial services for the library" is janitorial services. */
export const thingOf = (item: string) => item.trim().split(/\s+(?:for|from|with|in|at|to|on|by)\s+/i)[0];

export type ThingKind = "building" | "service" | "goods";
export const kindOfThing = (item: string): ThingKind => (BUILDING.test(item) ? "building" : WORK.test(thingOf(item)) ? "service" : "goods");
/** A general rule that says it reaches building work too. */
export const COVERS_WORK = /construct|repair|public work|improvement/i;

/** Words that turn an everyday thing into a special one when they come right before it: an evacuation chair, a dental chair. */
const SPECIAL = String.raw`\b(evac\w*|play(?:ground)?|wheel|dental|bariatric)`;
/** True when the text names a special kind of the thing asked for, and the request didn't: "EVAC CHAIR", for "a chair". */
export function specialKind(text: string, item: string): boolean {
  const head = item.trim().toLowerCase().split(/\s+/).at(-1)?.replace(/[^a-z]/g, "").replace(/s$/, "");
  if (!head || head.length < 3) return false;
  const re = new RegExp(`${SPECIAL}[\\s-]*${head}`, "i");
  return re.test(text) && !new RegExp(SPECIAL, "i").test(item);
}
