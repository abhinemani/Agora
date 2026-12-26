// Looking a rule up in plain words. People say "co-op" where a code says "interlocal" and "vote" where it says
// "Commissioners Court", so each word also stands for the ones that mean the same in a purchasing document. By rules, with
// no model: it finds rules, it never says what one means. Pure, so the cases in evals/ can run it.

import { names } from "./buy-routes";
import type { Rule } from "./rulebook";

const ALIKE = [
  "co-op coop cooperative interlocal piggyback program",
  "vote council court board commissioners supervisors elected",
  "quote quotation price",
  "bid sealed proposal solicitation competitive rfp",
  "approve approval sign signature authorize authority",
  "emergency calamity urgent disaster",
  "sole single only source",
  "card pcard p-card",
  "grant federal fema",
  "exempt exemption exception waiver",
  "split divide separate sequential component",
  "software technology computer laptop information",
  "vehicle truck car bus",
  "building construction repair roof facility",
  "lawyer attorney legal professional",
  "architect engineer engineering architecture",
  "minority small historically underutilized hub",
].map((s) => s.split(" "));
const STOP = new Set("a an and any are at be buy buying by can do does for from get how i if in is it me my need needs of on or our purchase purchases rule rules that the this to under use we what when who with without you".split(" "));
const stem = (w: string) => w.replace(/(ies)$/, "y").replace(/(ations?|ings?|ed|es|s)$/, "");
const cut = (s: string) => s.toLowerCase().replace(/co-op/g, "coop").replace(/[^a-z0-9$ ]+/g, " ").split(" ").filter(Boolean);
const GROUPS = ALIKE.map((g) => g.map((w) => stem(cut(w).join(""))));

type Text = Pick<Rule, "name" | "text" | "quote" | "cite" | "things"> & { approver: { who: string } | null };
/** The rules a search finds, best first. All of its words have to be there, or the nearest thing to them; when nothing has
 * them all, the rules with the most. `loose` says which happened. */
export function searchRules<T extends Text>(rules: T[], q: string): { rules: T[]; loose: boolean } {
  const said = cut(q).filter((w) => !STOP.has(w));
  const want = [...new Map(said.map((w) => [stem(w), w])).entries()].filter(([s]) => s);
  if (!want.length) return { rules, loose: false };
  const scored = rules.map((rule, at) => {
    const name = new Set(cut(rule.name).map(stem));
    const all = new Set([...name, ...cut([rule.text, rule.quote, rule.cite, rule.approver?.who, ...rule.things].filter(Boolean).join(" ")).map(stem)]);
    const thing = rule.things.some((t) => names(t, q));
    let hits = 0, score = thing ? 4 : 0;
    for (const [w, whole] of want) {
      const near = GROUPS.filter((g) => g.includes(w)).flat();
      if (all.has(w)) [hits, score] = [hits + 1, score + (name.has(w) ? 3 : 2)];
      else if (near.some((x) => all.has(x)) || rule.things.some((t) => names(t, whole))) [hits, score] = [hits + 1, score + 1];
    }
    return { rule, at, hits, score };
  });
  const full = scored.filter((x) => x.hits === want.length);
  const most = Math.max(0, ...scored.map((x) => x.hits));
  const pick = full.length ? full : most ? scored.filter((x) => x.hits === most) : [];
  return { rules: pick.sort((a, b) => b.score - a.score || a.at - b.at).map((x) => x.rule), loose: !full.length && pick.length > 0 };
}

/** Whether a rule bears on a purchase of one size. A rule that names no amount bears on every one. */
export function bearsOn(a: Rule["amount"], total: number): boolean {
  if (!a) return true;
  if (a.from !== null && (a.above ? total <= a.from : total < a.from)) return false;
  return a.to === null || (a.through ? total <= a.to : total < a.to);
}
