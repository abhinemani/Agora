// Looks again at the documents the rules rest on, with no model: is the page still there, and are the words Agora quotes
// still in it? A site whose robots rules bar it isn't opened; a person has to look there. Server only.

import { flat } from "./quote-text";

export interface Watched {
  url: string;
  label: string;
  quotes: { id: string; quote: string }[];
}
export type Seen =
  /** Every quote is still there. */
  | { state: "same" }
  /** It opened, and these quotes aren't in it any more. */
  | { state: "changed"; gone: string[] }
  /** The site bars programs, or a person has to look for another reason. */
  | { state: "person"; why: string }
  | { state: "error"; why: string };

/** Whether robots.txt lets a program that isn't named in it read a path. The longest rule that matches wins, and allow wins a tie. */
export function allowedBy(robots: string, path: string, agent = "claudebot"): boolean {
  const groups: { agents: string[]; rules: { allow: boolean; path: string }[] }[] = [];
  let open = false;
  for (const raw of robots.split(/\r?\n/)) {
    const m = raw.replace(/#.*/, "").match(/^\s*([a-z-]+)\s*:\s*(.*?)\s*$/i);
    if (!m) continue;
    const [key, value] = [m[1].toLowerCase(), m[2]];
    if (key === "user-agent") {
      if (!open) groups.push({ agents: [], rules: [] });
      groups.at(-1)!.agents.push(value.toLowerCase());
      open = true;
    } else {
      open = false;
      if ((key === "allow" || key === "disallow") && value && groups.length) groups.at(-1)!.rules.push({ allow: key === "allow", path: value });
    }
  }
  // Its own group if the file names one, and otherwise the one for everybody. Being barred by either is a no.
  const barred = (name: string) => {
    const hits = groups.filter((g) => g.agents.includes(name)).flatMap((g) => g.rules).filter((r) => new RegExp(`^${r.path.replace(/[.+?^{}()|[\]\\]/g, "\\$&").replace(/\*/g, ".*").replace(/\$$/, "\0").replace(/\$/g, "\\$").replace("\0", "$")}`).test(path));
    const best = hits.sort((a, b) => b.path.length - a.path.length || Number(b.allow) - Number(a.allow))[0];
    return Boolean(best && !best.allow);
  };
  return !barred(agent) && !barred("*");
}

/** What a document's text says about the quotes that rest on it. Text too short to be the document is left to a person. */
export function look(text: string, w: Watched): Seen {
  const page = flat(text);
  if (page.length < 400) return { state: "person", why: "It opened with almost no text. It may be a scan, or a page that needs a browser." };
  const loose = page.replace(/[^a-z0-9$]/g, "");
  // Two copies of one text break lines and hyphens differently, so only its letters and figures are compared.
  const gone = w.quotes.filter((q) => !q.quote.split(/\s*(?:\[…\]|…)\s*/).every((part) => loose.includes(flat(part).replace(/[^a-z0-9$]/g, "")))).map((q) => q.id);
  if (gone.length === w.quotes.length && gone.length > 2) return { state: "person", why: "None of its words are there. The address may now lead to another page." };
  return gone.length ? { state: "changed", gone } : { state: "same" };
}
