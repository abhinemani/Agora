# What changed since Dec 25

Read this if you already loaded "Agora rules handoff - COMPLETE - Dec 25.zip". All ids are the same, so update what you have. Don't start over.

## Update these tables

| File | Match on | What to do |
|---|---|---|
| Agencies.csv | agency_id | Add 60 agencies, 32 around Denver and 28 around Phoenix. The 268 old ones are unchanged |
| Co-op memberships.csv | agency_id + group_id | Update 121 of the 500 old rows and add 432. None were removed |
| Dollar limits.csv | none | Replace the whole table. It went from 38 rows to 478, and 34 of the old rows are gone |
| Existing contracts.csv | purchase_id for the 64 agenda purchases | Keep those 64. Delete the five old North Texas Municipal Water District rows, then add the 2,155 list rows |
| Test purchases.csv | id | Update all 64. 13 answers changed from "Can't tell yet" to "Yes, if" |
| Texas rules read from the statutes.csv | rule_id | Update US-FTA-01 and add 21 rules |
| source-list.csv | source_id | Add 353 documents and update the old rows |

New columns: Dollar limits.csv has number_of_quotes, section_or_page, quote and in_force. Existing contracts.csv has row_type, term_ended_by_2026_12_26, locator, list_date and note.

## New files

- **Colorado and Arizona rules.csv:** 66 rules.
- **Agency-to-agency sharing.csv:** 58 cases where one agency uses another's contracts. Don't count these as co-ops.
- **Contract lists found.csv:** what each of 71 agencies publishes, and how complete it is.

## Unchanged

Sharing arrangements.csv, Written rules against practice.csv, downloads-list.csv, Download notes.md and source-pdfs.

## Corrections that change answers

1. **Transit money.** The federal circular has been read. Contracts of a government in the same state are allowed with federal clauses, and so are buses from any state. Interstate schedules for anything else aren't.
2. **DART and Trinity Metro** stay at $50,000 by law. DCTA follows the city limit of $100,000.
3. **Hospital, toll, regional and airport agencies** have their own laws, so city limits don't apply to all of them.
4. **Colorado and Arizona don't work like Texas.** In Colorado the local code decides whether a co-op purchase counts as bid.
5. **A co-op purchase can still need approval.** Fort Worth asks for a waiver first. Tarrant and Denton counties have court votes at $50,000 and $100,000.
6. **Two tests were too broad:** architects through a co-op, and $60,000 of construction through a co-op. The to-do list has the new wording.

## Still not settled

Eight lawyer questions, 31 membership leads and a list of unread documents. See "Open questions and next steps.md".
