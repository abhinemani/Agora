// Reads a research table: quoted cells, commas and line breaks inside them, and the mark Excel puts at the start.

import { readFileSync } from "node:fs";
import { join } from "node:path";

export type Row = Record<string, string>;

export function parseCsv(text: string): Row[] {
  const rows: string[][] = [[""]];
  let quoted = false;
  const s = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < s.length; i++) {
    const row = rows[rows.length - 1];
    const ch = s[i];
    if (quoted && ch === '"' && s[i + 1] === '"') (row[row.length - 1] += '"'), i++;
    else if (ch === '"') quoted = !quoted;
    else if (!quoted && ch === ",") row.push("");
    else if (!quoted && ch === "\n") rows.push([""]);
    else if (quoted || ch !== "\r") row[row.length - 1] += ch;
  }
  const [head, ...body] = rows.filter((r) => r.length > 1);
  return body.map((r) => Object.fromEntries(head.map((h, i) => [h.trim(), (r[i] ?? "").trim()])));
}
export const readTable = (dir: string, name: string): Row[] => parseCsv(readFileSync(join(dir, name), "utf8"));
