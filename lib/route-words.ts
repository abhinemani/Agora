// Amounts on a route, in words. Client-safe.

/** "The City of Aurora" in a sentence, and plain "Dallas County". */
export const theGov = (name: string) => (/^(city|town|village|borough|township|county|parish)\b.* of /i.test(name) || /^(city|town|village|borough|township|county|parish) of /i.test(name) ? `the ${name}` : name);

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
/** "Counties", where a statewide rule is only for one kind of government, and any narrower group it names. */
export const whoFor = (r: { gov: string | null; entity: string | null; only?: string | null }) => r.only ?? (r.gov || !r.entity ? null : r.entity === "county" ? "Counties" : "Cities and towns");
/** "A Colorado city", "an Arizona county". */
export const aGov = (state: string, kind: string) => `${/^[AEIO]/.test(state) ? "an" : "a"} ${state} ${kind}`;
/** "Under $10,000" for a limit written as 9999.99, and "Up to $25,000" for a round one. */
export const capText = (max: number) => (max % 1 ? `Under ${usd(Math.ceil(max))}` : `Up to ${usd(max)}`);
export const floorText = (min: number) => (min % 1 ? `Over ${usd(Math.floor(min))}` : `From ${usd(min)}`);
