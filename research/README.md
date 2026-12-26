# Research and analysis behind the rules

The working papers behind Agora's rules, kept as they were written. The documents they were read from are in `seed/`, and [DOCUMENTS.md](../DOCUMENTS.md) lists everything by state and agency.

None of this is legal advice, and nothing on the site answers from these files; `/data` only counts them. A finding reaches Agora only as a record under `seed/` with its own quotation, section and source. Where a file here and a record differ, the record is the later reading.

"Lead" means a search result or an earlier note that nobody has confirmed in the document itself.

## Dallas-Fort Worth handoff, December 26, 2026

`handoff-2026-12-26/`. Made by the product owner with an AI research assistant. It covers Dallas-Fort Worth only. The tables join on `agency_id`, listed in `agencies.csv`.

| File | What it is | How far to trust it |
|---|---|---|
| `method-for-combining-rules.md` | How federal, state and local rules combine on one purchase: eight legal routes, ten steps, eight checks | Each statement is marked as law, record, logic or a lawyer's question |
| `how-the-rules-combine-working-logic.md` | The shorter introduction to that method | Same |
| `open-questions-and-next-steps.md` | Gaps, dead ends and where to look next | Written when the research stopped partway |
| `claude-code-to-do-list.md` | The build list that came with the files | A plan, and most of it is done |
| `texas-rules-read-from-the-statutes.csv` | 35 Texas and federal rules | 27 read in the statute itself; see the status column |
| `agencies.csv` | 268 agencies with ids | Good |
| `co-op-memberships.csv` | 500 agency and co-op pairs | 345 come from three published lists; 42 are leads |
| `sharing-arrangements.csv` | 39 programs and agreements | Good |
| `existing-contracts.csv` | 69 contracts | Rough: mostly single purchases, not full lists |
| `dollar-limits.csv` | 38 limits for 20 agencies | Weak: half are leads |
| `test-purchases.csv` | 64 real purchases with the method's answer | Facts come from agendas. No agency has confirmed an answer |
| `written-rules-against-practice.csv` | 30 audits, opinions and policies set against what happened | Good; 16 are marked unclear |
| `source-list.csv` | 272 documents used, with links | Links only |
| `downloads-list.csv` | Every state's purchasing documents, with links and whether a PDF was found | Many links weren't opened |
| `download-notes.md`, `save-purchasing-pdfs.sh` | How the PDFs were saved, and the script that saved them | Working notes |
| `raw/` | The unedited findings behind the tables, with notes on each search | Read through a tool that can paraphrase: check a quotation in the original first |

## Three metros, read December 25, 2026

`metros-2026-12-25/`. Made by an AI research assistant for the product owner, from official documents. Each has a row per agency, the exact quotations with section and page, the state and federal layer, and the documents still to save. "Not found" means it was searched for and not found, never that there is no rule.

| File | What it is | How far to trust it |
|---|---|---|
| `dallas-fort-worth.json` | Dallas-Fort Worth agencies' buying rules, co-op memberships and documents | Quotations carry their section. Confirm in the document before relying on one |
| `denver.xlsx` | 48 agencies around Denver | A formal-bid limit was found for 29. Littleton's row is a 2023 first reading and Douglas County School District's is from 2019 |
| `phoenix.xlsx` | 37 agencies around Phoenix | A formal-bid limit was found for 19. Five rest on one stored page each |

## Research packages, as received

`received/`. Every file of each package, under the name and folder it came with. `received/files.csv` lists them all with a fingerprint and where each is kept: a file that came twice is stored once, and an older version is never replaced. Nothing here is a rule until it has been read into `seed/`.

| Package | What it holds |
|---|---|
| `2026-12-25-second-handoff` | Eight metros, 565 TXShare contracts, and 2,542 document links |
| `2026-12-25-everything-saved` | The same eight metros with Excel copies, one file for each of the 50 states, an earlier TXShare file, and the raw research |
| `2026-12-25-batch-2`, `2026-12-25-batch-3`, `2026-12-25-batch-4` | The core agencies of 12 more metros each, with their document links |
| `2026-12-25-coops-limits-contracts-v2` | The second version of the Dallas-Fort Worth handoff, with Denver and Phoenix added: memberships, dollar limits, contracts and sharing |
| `2026-12-25-chatgpt-texas-colorado-arizona` | Answers from another assistant on 24 local agencies: facts and documents. Leads until each quotation is found in its document |
| `2026-12-25-batch-5-part-done` | 12 more metros, unfinished. All but Rochester are finished in `2026-12-26-25-metros-final`; this one is kept as it came |
| `2026-12-26-25-metros-final` | Tucson, 11 of the 12 unfinished metros now finished, and newer versions of 13 metros sent before. Load these; the earlier versions are kept as they came. Rochester has not changed, so its file is in batch 5 |
| `2026-12-26-22-texas-metros` | The main city and county of 22 smaller Texas metros: 44 agencies, 10 of them with a bid limit. For eleven of the metros it has links or names only, and nothing was read |
| `2026-12-26-gemini-six-states` | Another assistant's answer on six states' own agencies, read from search results. Leads only: the rules Agora took came from the official sources |
| `2026-12-26-50-states` | All 50 states and DC: 1,106 rows on state buying rules, 28,676 agency and co-op pairs, 368 co-ops and 1,206 sources. Not complete, and its read-me says what is missing. Its quotations came through a page reader |
| `metro-research-loose-files` | The first three metros, as first sent, and a summary of six states' own agencies with no links, which is only leads |

Many rows in the state files cite Agora's own pages, so they aren't a second source. Quotations came through a page reader that can shorten text: check one in its document before relying on it.

**Every document link** these name is in `document-links.csv`, once each: saved, with its place, or not saved, with the reason.

To add a package: `npm run store:research -- <folder>`, look at any email address or phone number it prints, then `npm run index:links` and `npm run index:documents`. Results of a download go in `research/download-results/` as a CSV with the columns link, kept_at and reason.

## Documents saved from the links

`documents/`, by metro area or state. Copies of the documents and web pages those links lead to, saved by `npm run fetch:documents` as they were on the day, without a page's scripts. `document-reading.csv` lists every one with how far its reading has got: `read` for its buying rules, `read in part` where the forms or some chapters were left, `searched` for amounts, quotes, approvals and co-ops, `repeat` of a document already kept, `no text` where the words didn't come through, `set aside` where a word search found nothing on buying, and `to read`. A rule can rest on one where it is, so don't move or rename them.

`download-results/` says what became of each link that was tried: where it is kept, or why it isn't. The `sort` column in `document-links.csv` tells a file from a web page, a site that only a person can save from, and a link that isn't a purchasing document; `rule` marks a link that something in the app already names.

`found-links.csv` holds links found later, each with the document it stands in for: usually another official site that has it, or the nearest thing to it.

`save-by-hand.md` is the list of what only a person can save. `save-first.csv` names the few at its top, picked by a person reading the list; one that gets saved drops off by itself.

The `fetch documents` workflow does the same from GitHub, which can reach sites a cloud session can't. It leaves its results on a branch.

## Agora's own notes

`agora-notes/`. Written while building Agora, December 25 and 26, 2026.

| File | What it is | How far to trust it |
|---|---|---|
| `coverage.md` | What is read and what is missing, by agency around Dallas, Denver and Phoenix, and by state | A count on December 26, 2026, before the research above was loaded |
| `documents-by-state.md` | What the owner's folder of 318 PDFs held, by place | A count on December 25, 2026 |
| `documents-not-stored.md` | Documents linked but not saved then, with the reason | Some have been saved since: DOCUMENTS.md is current |
| `north-texas-findings.md` | What search results said about 11 North Texas agencies | Leads only: none of those documents had been opened |
| `second-handoff-loaded.md` | What the second rules handoff changed in Agora: what was loaded, every changed answer, every place where sources disagree, and the questions for a lawyer | Written while loading it, from the records themselves |
| `state-coop-lists-loaded.md`, `state-coop-names-not-matched.csv` | What the 50-state co-op lists added, how each kind of list is read, and the 8,416 names not tied to one government | Counts come from the loader's own report |
| `txshare-pages.md` | TXShare's 80 contract categories and 442 supplier pages, from its sitemap | Shows a page exists, not that its contract is current |
| `state-files-compared.md` | The 50 state files set against Agora's rules: what was added, what couldn't be opened, and where they differed | Agora's own reading. The official source was opened for each addition |
| `sites-to-allow.txt` | Sites that hold documents still to collect | A list |
| `download-results.json`, `download-results-owner-folder.csv` | What each download attempt returned | A log |

## What each download returned

`download-results/`. One file per batch, with each link, where the file is kept, and why not when it isn't.

| File | What it is | How far to trust it |
|---|---|---|
| `2026-12-26-five-metros.csv` | The documents tried for Houston, Los Angeles, Chicago, Atlanta and Miami, with a few for Phoenix and Denver | A log |

## Research kept elsewhere

- What the metro research and Agora's reader found in each agency's documents, one file per agency: `seed/rules/found/`. Nothing in it is used until a person accepts it. The regional bodies and local shared-buying groups are in `seed/rules/regions.json`
- The 50-state cooperative purchasing research of November 13, 2026: `seed/states/source/`
- The co-op directory's sources and member lists: `seed/coops/source/` and `seed/coops/member-lists.json`
- The contract catalog's sources, with how each was collected: `seed/catalog/source/README.md`
- The rules themselves, with quotations: `seed/rules/`, explained in the main README

## Adding to it

Put each new batch in a folder named for what it is and the day it was made, add its rows here, put its documents in `seed/rules/source/` or `seed/agencies/source/`, and run `npm run index:documents`. Read every file for personal details first.
