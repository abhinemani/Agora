import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { readTable } from "./research-tables";
import { allStateRules } from "../lib/state-rules";

/** The list of everything held (DOCUMENTS.md), worked out from the README beside each set of files. */
export const INDEX_FILE = join(process.cwd(), "DOCUMENTS.md");

const RULES = "seed/rules/source";
const AGENCIES = "seed/agencies/source";
const RESEARCH = "research";
/** What `npm run fetch:documents` saved from the research's own links: described by the list of links, not by a README. */
const FETCHED = `${RESEARCH}/documents`;
const FEDERAL = "Federal";

/** Places whose files are named for the government and not for the state. */
const PLACES: Record<string, string> = { arlington: "TX", aurora: "CO", "collin-county": "TX", dallas: "TX", denton: "TX", denver: "CO", "fort-worth": "TX", frisco: "TX", garland: "TX", "jefferson-county-co": "CO", maricopa: "AZ", "north-texas": "TX", phoenix: "AZ", plano: "TX", tarrant: "TX" };
const NAMES = new Map([...allStateRules().map((s) => [s.code, s.state] as const), ["DC", "District of Columbia"], ["PR", "Puerto Rico"], ["US", FEDERAL]]);

interface Row {
  file: string;
  path: string;
  title: string;
  link: string;
  state: string;
  agency: string;
  read: boolean;
}

const stateOf = (file: string) => {
  const place = Object.keys(PLACES).sort((a, b) => b.length - a.length).find((p) => file.startsWith(`${p}-`));
  return place ? PLACES[place] : file.split("-")[0].toUpperCase();
};

/** The local government a document belongs to, or null where it is a state's or the federal government's. */
function agencyOf(title: string): string | null {
  const plain = title.replace(/^\*\*.*?\*\*\s*/, "").replace(/^[A-Z][\w .-]+(?:, [\w .-]+)?: /, "");
  const named =
    plain.match(/^((?:City|Town|Village) (?:and County )?of [A-Z][\w.']+(?: (?!Purchas|Procure|Council|Code|Charter)[A-Z][\w.']+)*)/) ??
    plain.match(/^((?:[A-Z][\w.']+ ){1,3}County(?: (?:Community College|College|School) District)?)\b/) ??
    plain.match(/^((?:[A-Z][\w.']+ )+(?:Water|School) District|[A-Z]\w+ ISD)\b/);
  if (named) return named[1];
  const city = plain.match(/^(Aurora|Dallas|Denver|Phoenix)\b/)?.[1];
  return city ? (city === "Denver" ? "City and County of Denver" : `City of ${city}`) : null;
}

function rowsOf(folder: string): Row[] {
  let read = true;
  return readFileSync(join(process.cwd(), folder, "README.md"), "utf8").split("\n").flatMap((l) => {
    if (l.startsWith("## ")) read = !l.includes("no rule resting");
    if (!l.startsWith("| `")) return [];
    const [name, title, link] = l.replace(/^\| | \|\s*$/g, "").split(" | ").map((c) => c.trim());
    const file = name.replaceAll("`", "");
    return [{ file, path: `${folder}/${file}`, title, link: link ?? "", state: stateOf(file), agency: agencyOf(title) ?? "", read }];
  });
}

const filesIn = (folder: string): string[] =>
  readdirSync(join(process.cwd(), folder), { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesIn(`${folder}/${e.name}`).map((f) => `${e.name}/${f}`) : [e.name])).filter((f) => f !== "README.md").sort();

/** Every document held, as the READMEs beside them list it. */
export const heldDocuments = () => [RULES, AGENCIES].flatMap(rowsOf);

/** One metro research file, as it was stored: whom it covers, whether or not it is loaded yet. */
export interface Received {
  name: string;
  states: string[];
  agencies: { name: string; type: string; quotes: number; documents: number }[];
}
/** What /data needs from the folders the deployed app leaves out. */
export interface HeldSummary {
  documents: { used: number; held: number; saved: number; open: number; person: number };
  states: Record<string, number>;
  received: Received[];
}
export const SUMMARY_FILE = join(process.cwd(), "seed/documents-held.json");
const plain = (s: string) => s.toLowerCase().replace(/[^a-z]+/g, " ").trim();

/** Metro research stored in research/received/. The fullest copy of each area. */
function receivedMetros(): Received[] {
  const top = `${RESEARCH}/received`;
  if (!existsSync(join(process.cwd(), top))) return [];
  const codes = new Map([...NAMES].map(([code, name]) => [name, code]));
  const out = new Map<string, Received>();
  for (const f of filesIn(top).filter((x) => /Buying Rules by Agency\.json$/.test(x))) {
    const j = JSON.parse(readFileSync(join(process.cwd(), top, f), "utf8")) as { metro?: string; federal_and_state?: { layer?: string }[]; agencies?: { agency: string; type?: string; exact_quotes?: unknown[] }[]; documents?: { agency?: string }[] };
    if (!j.metro || !j.agencies) continue;
    const states = [...new Set((j.federal_and_state ?? []).flatMap(({ layer = "" }) => (layer === FEDERAL ? [] : codes.get(layer) ?? (/\bDistrict of Columbia\b|^DC\b/.test(layer) ? "DC" : []))))];
    const had = out.get(plain(j.metro));
    if (had && had.agencies.length >= j.agencies.length) continue;
    out.set(plain(j.metro), {
      name: j.metro, states,
      agencies: j.agencies.map((a) => ({ name: a.agency, type: a.type ?? "", quotes: a.exact_quotes?.length ?? 0, documents: j.documents?.filter((d) => d.agency === a.agency).length ?? 0 })),
    });
  }
  return [...out.values()];
}

/** The same counts DOCUMENTS.md rests on, small enough to ship with the app. */
export function heldSummary(): HeldSummary {
  const rows = heldDocuments();
  const links = readTable(join(process.cwd(), RESEARCH, "document-links.csv"));
  const missing = links.filter((l) => l.saved !== "yes");
  const states: Record<string, number> = {};
  for (const r of rows) states[r.state] = (states[r.state] ?? 0) + 1;
  return {
    documents: {
      used: rows.filter((r) => r.read).length, held: rows.length,
      saved: new Set(links.map((l) => l.kept_at).filter((p) => p.startsWith(`${FETCHED}/`))).size,
      open: missing.filter((l) => l.sort === "file" || l.sort === "page").length, person: missing.filter((l) => l.sort === "person").length,
    },
    states, received: receivedMetros(),
  };
}
export const summaryText = () => `${JSON.stringify(heldSummary(), null, 1)}\n`;

export function documentIndex() {
  const rows = heldDocuments();
  const listed = new Set(rows.map((r) => r.path));
  const problems = [
    ...[RULES, AGENCIES].flatMap((d) => filesIn(d).map((f) => `${d}/${f}`)).filter((p) => !listed.has(p)).map((p) => `${p} is in no README table`),
    ...rows.filter((r) => !existsSync(join(process.cwd(), r.path))).map((r) => `${r.path} is listed and isn't there`),
    ...rows.filter((r) => !NAMES.has(r.state)).map((r) => `${r.path}: no state for it (add the place to PLACES)`),
  ];
  const told = readFileSync(join(process.cwd(), RESEARCH, "README.md"), "utf8");
  const research = filesIn(RESEARCH).filter((f) => !f.startsWith("documents/"));
  const fetched = existsSync(join(process.cwd(), FETCHED)) ? filesIn(FETCHED).map((f) => `${FETCHED}/${f}`) : [];
  const about = new Map(readTable(join(process.cwd(), RESEARCH, "document-links.csv")).filter((r) => r.kept_at.startsWith(FETCHED)).map((r) => [r.kept_at, r] as const));
  problems.push(...fetched.filter((p) => !about.has(p)).map((p) => `${p} is in no row of document-links.csv (run npm run index:links)`));
  problems.push(...research.filter((f) => !f.includes("/raw/") && !f.startsWith("received/") && !f.startsWith("download-results/") && !told.includes(`\`${f.split("/").at(-1)}\``)).map((f) => `${RESEARCH}/${f} isn't described in its README`));

  const states = [...new Set(rows.map((r) => r.state))].sort((a, b) => (a === "US" ? -1 : b === "US" ? 1 : (NAMES.get(a) ?? a).localeCompare(NAMES.get(b) ?? b)));
  const line = (r: Row) => `- [${r.title.replaceAll("[", "(").replaceAll("]", ")")}](${encodeURI(r.path)})${/^https?:\S+$/.test(r.link) ? ` ([official source](${r.link.replaceAll("(", "%28").replaceAll(")", "%29")}))` : ""}${r.read ? "" : ". Not yet used by a rule"}`;
  const text = [
    "# Every document and research file",
    "",
    "The laws, codes, manuals, policies and contract papers Agora has collected, and the research done on them. Written by `npm run index:documents` from the README beside each set, so change those and run it again.",
    "",
    `**${rows.length} documents**, ${rows.filter((r) => r.read).length} of them read for a rule or a contract, and **${research.length} research files**. **${fetched.length} more** were saved from the research's links and [nobody has read them yet](#saved-and-not-read-yet).`,
    "",
    "What couldn't be stored, with its link and the reason, is under [Not kept here](seed/rules/source/README.md#not-kept-here).",
    "",
    "| Place | Documents | Used so far | Local governments |",
    "|---|---|---|---|",
    ...states.map((s) => {
      const mine = rows.filter((r) => r.state === s);
      return `| [${NAMES.get(s)}](#${NAMES.get(s)!.toLowerCase().replaceAll(" ", "-")}) | ${mine.length} | ${mine.filter((r) => r.read).length} | ${new Set(mine.map((r) => r.agency).filter(Boolean)).size} |`;
    }),
    "",
    "## Research and analysis",
    "",
    "What each file is, who made it and how far to trust it: [research/README.md](research/README.md). Every document link the research names, and whether it is stored: [research/document-links.csv](research/document-links.csv).",
    "",
    ...research.map((f) => `- [${f}](${encodeURI(`${RESEARCH}/${f}`)})`),
    `- [What each agency's documents were found to say](seed/rules/found/): ${filesIn("seed/rules/found").filter((f) => !f.includes("/")).length} agencies, waiting for a person to check`,
    "- [The 50-state cooperative purchasing research](seed/states/source/)",
    "- [The co-op directory's sources and member lists](seed/coops/source/)",
    "- [The contract catalog's sources](seed/catalog/source/README.md)",
    ...states.flatMap((s) => {
      const mine = rows.filter((r) => r.state === s);
      const agencies = [...new Set(mine.map((r) => r.agency))].sort();
      return ["", `## ${NAMES.get(s)}`, ...agencies.flatMap((a) => ["", ...(a ? [`### ${a}`, ""] : []), ...mine.filter((r) => r.agency === a).sort((x, y) => x.file.localeCompare(y.file)).map(line)])];
    }),
    "",
    "## Saved and not read yet",
    "",
    "Documents and web pages the research links to, kept as they were on the day. No rule in Agora rests on these copies.",
    ...[...new Set(fetched.map((p) => p.split("/")[2]))].sort().flatMap((g) => ["", `### ${g.replaceAll("-", " ").replace(/^./, (c) => c.toUpperCase())}`, "", ...fetched.filter((p) => p.split("/")[2] === g).map((p) => {
      const r = about.get(p);
      const title = r ? [r.agency, r.document].filter(Boolean).join(": ").replaceAll("[", "(").replaceAll("]", ")") : "";
      return `- [${title || p.split("/").at(-1)}](${encodeURI(p)})${r && /^https?:\S+$/.test(r.link) ? ` ([where it came from](${r.link.replaceAll("(", "%28").replaceAll(")", "%29")}))` : ""}`;
    })]),
    "",
  ].join("\n");
  return { fetched: fetched.length, text, documents: rows.length, research: research.length, problems };
}
