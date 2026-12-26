/**
 * Compares every local rule's quote with the document it came from, word for word, where that
 * document is saved in the repository. Run `npm run build:agencies` first: the agency records say
 * which file belongs to which address. Needs `pdftotext` (poppler-utils), `unzip`, and
 * LibreOffice (`soffice`) for an old Word file.
 *
 *   npm run check:quotes             every rule marked as checked
 *   npm run check:quotes -- --once   rules read only once, to find those that can be marked checked
 */
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";

type Rule = { id: string; read: string; quote: string | null; url: string };
type Agency = { name: string; local_rules: Rule[]; documents: { url: string; saved_as: string | null }[] };

/** Quotes a person or a second reading compared by eye, because the file's text can't be compared. */
const BY_EYE: Record<string, string> = {
  "tx-ellis-county-purchasing-manual-2025.pdf": "a scan",
  "tx-garland-isd-ch-regulation-2020.pdf": "a scan",
  "co-adams-county-purchasing-policies-and-procedures": "a scan",
  "mchenry-county-mchenry-county-purchasing-ordinance": "its text layer repeats words",
  "chicago-park-district-chicago-park-district-code-chapter-xi": "a marked-up draft: struck and new figures run together",
  "city-of-riverside-resolution-no-24101": "line numbers fall inside sentences",
};

const plain = (text: string) => text.toLowerCase().replace(/ﬁ/g, "fi").replace(/ﬂ/g, "fl").replace(/[^a-z0-9]/g, "");
const texts = new Map<string, string>();
function textOf(file: string): string {
  const held = texts.get(file);
  if (held !== undefined) return held;
  let text = "";
  if (file.endsWith(".pdf")) {
    for (const args of [[file, "-"], ["-layout", file, "-"]]) {
      const words = execFileSync("pdftotext", args, { maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }).toString();
      // An ordinance can number its lines, and the numbers fall inside sentences: kept with and without them.
      text += plain(words) + (args.length > 2 ? ` ${plain(words.replace(/^\s*\d{1,2}(?=\s|$)/gm, ""))}` : "");
    }
  } else if (/\.(html?|txt|md)$/.test(file)) {
    const raw = readFileSync(file, "utf8").replace(/<(script|style)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ");
    text = plain(raw.replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n))).replace(/&[a-z]+;/g, " "));
  }
  if (file.endsWith(".docx")) {
    text = plain(execFileSync("unzip", ["-p", file, "word/document.xml"], { maxBuffer: 1 << 28 }).toString().replace(/<[^>]+>/g, "").replace(/&[a-z]+;/g, " "));
  }
  if (file.endsWith(".doc")) {
    const out = mkdtempSync(join(tmpdir(), "quotes-"));
    execFileSync("soffice", ["--headless", "--convert-to", "txt:Text", "--outdir", out, file], { stdio: "ignore" });
    text = plain(readFileSync(join(out, basename(file).replace(/doc$/, "txt")), "utf8"));
  }
  texts.set(file, text);
  return text;
}

const want = process.argv.includes("--once") ? "once" : "checked";
const folder = "seed/agencies/records";
let same = 0, byEye = 0;
const differ: string[] = [];
for (const file of readdirSync(folder).filter((name) => name.endsWith(".json"))) {
  const { agencies } = JSON.parse(readFileSync(join(folder, file), "utf8")) as { agencies?: Agency[] };
  for (const agency of agencies ?? []) {
    const saved = new Map(agency.documents.filter((d) => d.saved_as).map((d) => [d.url, d.saved_as!]));
    for (const rule of agency.local_rules) {
      const path = saved.get(rule.url);
      if (rule.read !== want || !rule.quote || !path || !existsSync(path)) continue;
      const parts = rule.quote.split(/\[?(?:…|\.{3})\]?/).map(plain).filter(Boolean);
      if (parts.every((part) => textOf(path).includes(part))) same += 1;
      else if (Object.keys(BY_EYE).some((name) => path.includes(name))) byEye += 1;
      else differ.push(`${agency.name}  ${rule.id}\n    "${rule.quote.slice(0, 160)}"\n    ${path}`);
    }
  }
}
console.log(`${same} quotes match their document word for word, ${byEye} were compared by eye, ${differ.length} don't match.`);
for (const line of differ) console.log(`\n${line}`);
if (want === "checked" && differ.length) process.exitCode = 1;
