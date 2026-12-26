/**
 * Writes DOCUMENTS.md: every document and research file in the repository, by state and agency. Also writes
 * seed/documents-held.json, the counts /data shows, because those files stay out of the deployed app.
 *
 *   npm run index:documents
 *
 * It reads the tables in the source folders' README files, and stops if a file is in a folder and in no table, or in a
 * table and in no folder. The eval case `documents.guard.index` fails when either is out of date.
 */
import { writeFileSync } from "node:fs";
import { INDEX_FILE, SUMMARY_FILE, documentIndex, summaryText } from "./document-index-build";

const { text, documents, research, problems } = documentIndex();
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
writeFileSync(INDEX_FILE, text);
writeFileSync(SUMMARY_FILE, summaryText());
console.log(`${documents} documents and ${research} research files listed in DOCUMENTS.md`);
