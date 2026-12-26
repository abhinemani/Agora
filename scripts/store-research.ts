// Stores packages of research in research/received/, one folder each, exactly as they came. A file the repository already
// holds, byte for byte, is kept once: files.csv says where. Nothing is ever replaced or removed, so an older version stays.
// It prints any email address or phone number it finds, for a person to look at before the files are committed.
// Run: npm run store:research -- <folder of packages, or one package>…   (add --dry to look only)
// Then: npm run index:links && npm run index:documents

import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { basename, dirname, join, relative } from "node:path";
import { csv, readTable } from "./research-tables";

const HOME = "research/received";
const LIST = `${HOME}/files.csv`;
const COLUMNS = ["package", "file", "bytes", "sha256", "kept_at", "note"];
const dry = process.argv.includes("--dry");
const given = process.argv.slice(2).filter((a) => a !== "--dry");
if (!given.length) throw new Error("Give the folder the packages are in.");

const filesIn = (folder: string): string[] => readdirSync(folder, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? filesIn(join(folder, e.name)) : [join(folder, e.name)])).sort();
const hashOf = (file: string) => createHash("sha256").update(readFileSync(file)).digest("hex");
/** A folder of packages holds one folder for each; a file loose beside them belongs to a package named for the folder. */
const packages = given.flatMap((g) => {
  const inside = readdirSync(g, { withFileTypes: true });
  const dated = inside.filter((e) => e.isDirectory() && /^\d{4}-\d{2}-\d{2}/.test(e.name));
  if (!dated.length) return [{ name: basename(g), root: g, files: filesIn(g) }];
  const loose = inside.filter((e) => e.isFile()).map((e) => join(g, e.name));
  return [...dated.map((e) => ({ name: e.name, root: join(g, e.name), files: filesIn(join(g, e.name)) })), ...(loose.length ? [{ name: `${basename(g)}-loose-files`, root: g, files: loose }] : [])];
});

const held = new Map<string, string>();
for (const f of execFileSync("git", ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], { encoding: "utf8", maxBuffer: 1 << 26 }).split("\0")) {
  if (f && existsSync(f)) held.set(hashOf(f), held.get(hashOf(f)) ?? f);
}
const rows = existsSync(LIST) ? readTable(LIST) : [];
const known = new Map(rows.map((r) => [`${r.package}/${r.file}/${r.sha256}`, r]));
const look: string[] = [];
for (const p of packages) {
  let stored = 0, same = 0, had = 0;
  for (const from of p.files) {
    const file = relative(p.root, from), sha256 = hashOf(from);
    if (known.has(`${p.name}/${file}/${sha256}`)) { had++; continue; }
    let kept_at = held.get(sha256), note = kept_at ? "The same file, byte for byte" : "";
    if (kept_at) same++;
    else {
      // A new version under the same name goes beside the old one.
      const to = join(HOME, p.name, file);
      kept_at = existsSync(to) ? join(dirname(to), `${sha256.slice(0, 8)} ${basename(to)}`) : to;
      if (kept_at !== to) note = "A later version of a file with this name";
      if (!dry) { mkdirSync(dirname(kept_at), { recursive: true }); copyFileSync(from, kept_at); }
      held.set(sha256, kept_at);
      stored++;
      const text = /\.(json|csv|tsv|md|txt|html)$/i.test(from) ? readFileSync(from, "utf8") : "";
      const found = [...new Set([...text.matchAll(/[\w.+-]+@[\w-]+\.[a-z.]+|(?<![\d./-])(?:\(\d{3}\) ?|\d{3}[ .-])\d{3}[.-]\d{4}(?![\d-])/gi)].map((m) => m[0]))];
      if (found.length) look.push(`${p.name}/${file}: ${found.slice(0, 5).join(", ")}${found.length > 5 ? ` and ${found.length - 5} more` : ""}`);
    }
    rows.push({ package: p.name, file, bytes: String(statSync(from).size), sha256, kept_at, note });
  }
  console.log(`${p.name}: ${p.files.length} files. ${stored} stored, ${same} already in the repository, ${had} stored before.`);
}
if (!dry) { mkdirSync(HOME, { recursive: true }); writeFileSync(LIST, csv(COLUMNS, rows)); }

const missing = rows.filter((r) => !dry && !existsSync(r.kept_at));
const received = new Set(packages.flatMap((p) => p.files.map((f) => `${p.name}/${relative(p.root, f)}/${hashOf(f)}`)));
const listed = new Set(rows.map((r) => `${r.package}/${r.file}/${r.sha256}`));
const lost = [...received].filter((k) => !listed.has(k));
console.log(`\n${received.size} files received, ${received.size - lost.length} accounted for, ${missing.length} listed but not in the repository.`);
if (look.length) console.log(`\nLook at these before committing:\n${look.join("\n")}`);
if (missing.length || lost.length) throw new Error([...missing.map((r) => r.kept_at), ...lost].join("\n"));
