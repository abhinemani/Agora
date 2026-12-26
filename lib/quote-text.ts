// Comparing passages of a document: the same words, whatever the quotation marks, dashes and line breaks.

export const flat = (s: string) => s.toLowerCase().replace(/\u00ad/g, "").replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2010-\u2015]/g, "-").replace(/\s+/g, " ").trim();

/** How much of the shorter passage is in the longer one, by runs of four words. */
export function share(a: string, b: string): number {
  const runs = (s: string) => {
    const w = flat(s).replace(/[^a-z0-9$, ]/g, "").split(" ").filter(Boolean);
    return new Set(w.slice(0, Math.max(1, w.length - 3)).map((_, i) => w.slice(i, i + 4).join(" ")));
  };
  const [x, y] = [runs(a), runs(b)].sort((p, q) => p.size - q.size);
  let n = 0;
  for (const r of x) if (y.has(r)) n++;
  return x.size ? n / x.size : 0;
}
