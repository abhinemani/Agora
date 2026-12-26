/**
 * Writes DOCUMENTS.md: every document and research file in the repository, by state and agency.
 *
 *   npm run index:documents
 *
 * It reads the tables in the source folders' README files, and stops if a file is in a folder and in no table, or in a
 * table and in no folder. The eval case `documents.guard.index` fails when DOCUMENTS.md is out of date.
 */
import { writeFileSync } from "node:fs";
import { INDEX_FILE, documentIndex } from "./document-index-build";

const { text, documents, research, problems } = documentIndex();
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
writeFileSync(INDEX_FILE, text);
console.log(`${documents} documents and ${research} research files listed in DOCUMENTS.md`);
