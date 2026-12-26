import { readFileSync } from "node:fs";
import * as XLSX from "xlsx";

export type Cells = Record<string, string>;
const cell = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s);
export const csv = (columns: string[], rows: Cells[]) => `${[columns, ...rows.map((r) => columns.map((c) => r[c] ?? ""))].map((r) => r.map(cell).join(",")).join("\n")}\n`;

/** A CSV or TSV as printed: every value stays text, so a date or a long number isn't changed. */
export function readTable(file: string): Cells[] {
  const book = XLSX.read(readFileSync(file, "utf8").replace(/^\uFEFF/, ""), { type: "string", raw: true, ...(file.endsWith(".tsv") ? { FS: "\t" } : {}) });
  return XLSX.utils.sheet_to_json<Cells>(book.Sheets[book.SheetNames[0]], { raw: false, defval: "" });
}
