// Amounts on a route, in words. Client-safe.

/** "The City of Aurora" in a sentence, and plain "Dallas County". */
export const theGov = (name: string) => (/^metropolitan government of /i.test(name) || /^(city|town|village|borough|township|county|parish)\b.* of /i.test(name) || /^(city|town|village|borough|township|county|parish) of /i.test(name) || /\b(authority( of \w+)?|airport|(water|transportation|recreation) district|council of governments)$/i.test(name) ? `the ${name}` : name);

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
const WHOM: Record<string, string> = { county: "Counties", school_district: "School districts" };
/** "Counties", where a statewide rule is only for one kind of government, and any narrower group it names. */
export const whoFor = (r: { gov: string | null; entity: string | null; only?: string | null }) => r.only ?? (r.gov || !r.entity ? null : (WHOM[r.entity] ?? "Cities and towns"));
/** "A Colorado city", "an Arizona county". */
export const aGov = (state: string, kind: string) => `${/^[AEIO]/.test(state) ? "an" : "a"} ${state} ${kind}`;
/** What a page calls each kind of government in its address: ?as=school. */
export const AS = { city: { entity: "municipality", noun: "city or town", plural: "cities and towns" }, county: { entity: "county", noun: "county", plural: "counties" }, school: { entity: "school_district", noun: "school district", plural: "school districts" } } as const;
export type AsKind = keyof typeof AS;
export const asKind = (s: string): AsKind => (s === "county" || s === "school" ? s : "city");
/** "Under $10,000" for a limit written as 9999.99, and "Up to $25,000" for a round one. */
export const capText = (max: number) => (max % 1 ? `Under ${usd(Math.ceil(max))}` : `Up to ${usd(max)}`);
export const floorText = (min: number) => (min % 1 ? `Over ${usd(Math.floor(min))}` : `From ${usd(min)}`);

/** Whose rule a way to buy rests on, for the tag at its top. A local one is named for the kind of government. */
export const ruleOf = (gov: string | null) => (!gov ? "State law" : /\bcounty\b|\bparish\b/i.test(gov) ? "County rule" : /school|district/i.test(gov) ? "District rule" : "City rule");

/** How well a line of the state research is sourced, in words. The research writes these as [mirror], [secondary] and so on. */
const FLAG: Record<string, string> = { mirror: "unofficial copy", secondary: "second-hand source", unverified: "not confirmed", "currency unconfirmed": "may have changed since" };
export const plainFlags = (text: string) => text.replace(/\[(mirror|secondary|unverified|currency unconfirmed)\b([^\]]*)\]/g, (_, flag: string, rest: string) => `(${FLAG[flag]}${rest})`);
