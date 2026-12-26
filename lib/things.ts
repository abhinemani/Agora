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
