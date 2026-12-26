// TXShare: the purchasing co-op of the North Central Texas Council of Governments. Its contracts join the co-op catalog
// beside Sourcewell's and BuyBoard's.
//
//   npm run import:txshare -- --read <file>   a new hand-gathered "TXShare - Contracts.json": copy its records into the
//                                             committed source and its member names into seed/coops/member-lists.json
//   npm run import:txshare                    build records.json.gz; then npm run import:catalog-coops
//   npm run import:member-lists               after --read, to match the member names to the directory
//
// TXShare's site shows automated readers a bot check, so its pages come in only as records a person sends. Don't fetch it.
//
// Only a contract its own page shows as current (an end date that hasn't passed, or "Ongoing") is served. The rest stay in contracts.json with the
// reason, and summary.json counts them. The agreements and price sheets are links nobody has opened, so nothing here
// states a price, a term or a fee from one.

import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "seed/catalog/source/txshare");
const COOP = "TXShare";
const SITE = "https://www.txshare.org";
const LISTS = join(ROOT, "seed/coops/member-lists.json");

interface Rec {
  title: string;
  number: string;
  supplier: string;
  /** As the page's date reads: "Current by its page's date", "Ended by its page's date", "Page missing" and so on. */
  status: string;
  end: string | null;
  end_as_printed: string | null;
  url: string;
  note: string | null;
  documents: { label: string; url: string }[];
}
interface Source {
  source: string;
  retrieved: string;
  how_complete: string;
  membership: Record<string, unknown>;
  contracts: Rec[];
}
const tidy = (s: string) => s.replace(/\s+/g, " ").trim();

if (process.argv[2] === "--read") {
  const raw = JSON.parse(readFileSync(resolve(process.argv[3]), "utf8")) as {
    read_date: string;
    how_complete: string;
    membership: Record<string, unknown>;
    participating_organizations: { name: string; group: string }[];
    contracts: Record<string, string & { name: string; link: string }[]>[];
  };
  const contracts: Rec[] = raw.contracts.map((c) => ({
    title: tidy(c.contract_title),
    number: tidy(c.contract_number),
    supplier: tidy(c.supplier),
    status: c.status,
    end: c.end_date || null,
    end_as_printed: c.end_date_as_printed || null,
    url: c.contract_page,
    note: c.notes || null,
    documents: (c.documents as unknown as { name: string; link: string }[]).map((d) => ({ label: tidy(d.name), url: d.link })),
  }));
  mkdirSync(OUT, { recursive: true });
  const src: Source = { source: `${SITE}/available-contracts`, retrieved: raw.read_date, how_complete: raw.how_complete, membership: raw.membership, contracts };
  writeFileSync(join(OUT, "contracts.json"), JSON.stringify(src, null, 1) + "\n");
  const lists = JSON.parse(readFileSync(LISTS, "utf8"));
  const kind: Record<string, string> = { "Cities and towns": "municipality", Counties: "county" };
  lists.coop_txshare = {
    read: raw.read_date,
    by_hand: lists.coop_txshare?.by_hand ?? {},
    shared_names: lists.coop_txshare?.shared_names ?? {},
    members: raw.participating_organizations.map((m) => ({ name: tidy(m.name), ...(kind[m.group] ? { kind: kind[m.group] } : {}), id: null })),
  };
  writeFileSync(LISTS, `${JSON.stringify(lists, null, 1)}\n`);
  console.log(`Read ${contracts.length} contracts and ${raw.participating_organizations.length} member names.`);
  process.exit(0);
}

const src = JSON.parse(readFileSync(join(OUT, "contracts.json"), "utf8")) as Source;
const hash = (s: string, n = 16) => createHash("sha1").update(s).digest("hex").slice(0, n);
/** "Electronic Devices with Related Equipment and Technology 2023-059)" → without the number, which is on the record. */
const titleOf = (r: Rec) => tidy(r.title.replace(/\s*\(?\b20\d\d-\d+\)?$/, ""));
/** One page prints "Ongoing" where the date goes: it is current, with no end date to give. */
const served = (r: Rec) => r.status === "Current by its page's date" && (r.end !== null ? r.end >= src.retrieved : r.end_as_printed === "Ongoing");

const suppliers = new Map<string, Record<string, unknown>>();
const contracts: Record<string, unknown>[] = [];
const documents: Record<string, unknown>[] = [];
const left_out: Record<string, number> = {};
for (const r of src.contracts) {
  if (!served(r)) {
    left_out[r.status] = (left_out[r.status] ?? 0) + 1;
    continue;
  }
  const sid = `sup_txshare_${hash(r.supplier.toLowerCase())}`;
  if (!suppliers.has(sid)) suppliers.set(sid, { supplier_id: sid, name: r.supplier, name_variants: [r.supplier], cooperatives: [COOP] });
  const title = titleOf(r);
  const id = `con_txshare_${hash(`${r.number}|${title}|${r.supplier}`.toLowerCase())}`;
  contracts.push({
    contract_id: id,
    cooperative: COOP,
    contract_number: r.number,
    supplier_id: sid,
    supplier_name: r.supplier,
    title,
    start_date: null,
    end_date: r.end,
    // TXShare shortens this group's name in every title. Its own name for it says what it is.
    category_labels: /^DBITS\b/.test(title) ? ["Deliverables-Based Information Technology Services"] : [],
    // Its member list names governments in other states, so no state is claimed or ruled out.
    regions_as_published: [],
    contract_url: r.url,
    lead_agency: "North Central Texas Council of Governments",
    source_metadata: {},
  });
  for (const d of r.documents) documents.push({ document_id: `doc_txshare_${hash(`${id}|${d.url}`)}`, cooperative: COOP, url: d.url, label: d.label, contract_id: id });
}
writeFileSync(join(OUT, "records.json.gz"), gzipSync(JSON.stringify({ retrieved: src.retrieved, suppliers: [...suppliers.values()], contracts, products: [], offerings: [], documents }), { level: 9 }));
const summary = {
  source: src.source,
  retrieved: src.retrieved,
  read: src.contracts.length,
  contracts: contracts.length,
  awards: new Set(contracts.map((c) => c.contract_number)).size,
  suppliers: suppliers.size,
  documents: documents.length,
  numbers_from_file_names: src.contracts.filter((r) => served(r) && /number comes from the names of the linked/.test(r.note ?? "")).length,
  left_out,
};
writeFileSync(join(OUT, "summary.json"), JSON.stringify(summary, null, 1) + "\n");
console.log(JSON.stringify(summary, null, 1));
