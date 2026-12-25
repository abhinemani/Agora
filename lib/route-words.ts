// Amounts on a route, in words. Client-safe.

/** "The City of Aurora" in a sentence, and plain "Dallas County". */
export const theGov = (name: string) => (/^(city|town|village|borough|township|county|parish)\b.* of /i.test(name) || /^(city|town|village|borough|township|county|parish) of /i.test(name) ? `the ${name}` : name);

const usd = (n: number) => `$${n.toLocaleString("en-US")}`;
/** "Under $10,000" for a limit written as 9999.99, and "Up to $25,000" for a round one. */
export const capText = (max: number) => (max % 1 ? `Under ${usd(Math.ceil(max))}` : `Up to ${usd(max)}`);
export const floorText = (min: number) => (min % 1 ? `Over ${usd(Math.floor(min))}` : `From ${usd(min)}`);
