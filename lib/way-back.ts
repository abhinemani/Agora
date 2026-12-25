// The page a person was on when an account was needed. An emailed link carries it, so opening the link brings them back
// to their purchase. Only Agora's own pages where a purchase is under way count: anything else is dropped, so a link can
// never lead off the site or carry a private link's token.

const PAGES: [RegExp, string][] = [
  [/^\/request\/[\w-]+(\/(packet|quotes))?$/, "Back to your request"],
  [/^\/cart$/, "Back to your cart"],
  [/^\/checkout\?listing=[\w%.-]+(&(qty|request)=[\w%.-]+)*$/, "Back to checkout"],
];

const match = (path: unknown) => (typeof path === "string" && path.length <= 300 ? PAGES.find(([re]) => re.test(path)) : undefined);

/** The path, when it is a page worth going back to; null otherwise. */
export const wayBack = (path: unknown): string | null => (match(path) ? (path as string) : null);
export const wayBackLabel = (path: unknown) => match(path)?.[1] ?? "Go to search";
