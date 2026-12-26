# What the second rules handoff changed in Agora, December 26, 2026

The package is `research/received/2026-12-25-coops-limits-contracts-v2/`. This file lists what was loaded, every answer that changed, every place where two sources disagree, and what is still open. None of it is legal advice.

## What was loaded

| Table | Rows | What became of them |
|---|---|---|
| Texas rules | 56 | All mapped to a record or a note, in `seed/rules/handoff/texas.json` |
| Colorado and Arizona rules | 66 | All mapped the same way, in `seed/rules/handoff/colorado-arizona.json` |
| Dollar limits | 478 | 332 already matched. The other 146 were read one by one: new local rules, notes on existing ones, or the disagreements below |
| Existing contracts | 2,219 | 1,728 added and 491 already on file |
| Co-op memberships | 932 | 511 facts added, for 57 more agencies around Denver and Phoenix. 17 were already on file at least as strongly, and "not checked" or "not found" for an agreement or a purchase isn't stored, because it proves nothing |
| Contract lists found | 22 added | 10 with contracts loaded and 12 that name a list a person has to open |

No state or federal rule record and no contract was removed. Two Arizona school records were replaced with the 2026 figures. The four lines that said "nothing found" for Irving, Dallas Area Rapid Transit, Castle Rock and Avondale were taken out, because each now has rules. Deer Valley's was rewritten with the new figures.

## Figures without the page's own words

Every rule in Agora needs an exact quotation. The package gave figures for six agencies without one, so none counted as a rule at first. Later the same day the pages of five were saved in `research/documents/`, each was read again, and their figures became rules with the page's own words.

| Agency | What its page says | Document |
|---|---|---|
| North Central Texas Council of Governments | No quotes under $3,000, three written bids to $49,999, sealed bids and the executive board from $50,000, and state or co-op contracts at any amount without a bid | Purchasing page, December 2026 |
| Deer Valley Unified School District | Three written quotes from $10,000 and sealed bids from $100,000, counting a year of similar purchases across the district | Guideline of March 7, 2023 |
| Burleson | Three quotes from $10,000, a bid and the council over $50,000, and written proof that a co-op price over $50,000 is competitive | Council Policy 36, October 16, 2023 |
| Castle Rock | No bids up to $1,000 | Ordinance 2022-015 |
| Queen Creek | The town manager signs up to $75,000 | Procurement Policy, June 1, 2024 |

Two of these may be out of date. Burleson changed its policy in March 2025, and that version hasn't been found. Deer Valley's guideline is older than the state's move from $10,000 to $15,000 on July 1, 2026, so Agora follows the district's lower figure and says why.

One is still open: the City of Maricopa, Arizona. The research read City Code 3.65.030 as letting the city manager buy up to $50,000. That site bars automated readers, so a person has to save the page.

## Contracts: what may be offered

849 of the 2,219 rows are past their end date. They stay on the agency's page, in a closed section of their own, and are never offered as a way to buy. A contract isn't offered either when the list doesn't say what it is for (Douglas County in Colorado, and Mohave), or when it has no end date and the list is more than two years old (Jefferson County, 2019). Another agency's contract is suggested only inside the same state.

One supplier is a person trading under their own name, so the contract is kept without the name. Seven Chandler dates are typing errors in the city's list (`4/1/20/24`, `02/29/27`, `TBA`) and are left blank.

## Memberships: what counts as proof

A list that names the agency is a yes. An agency's own page, a manual that names a co-op as usable, an agenda whose vote wasn't seen, and Arizona's 2015 and TIPS's 2021 member lists are leads. Fourteen rows say only that a manual names a co-op as usable. They are leads and say so. One row had no link and wasn't loaded: Douglas County's purchase of Motorola radios through NASPO ValuePoint.

## Answers that changed

**Thirteen real purchases moved from "Can't tell yet" to "Yes, if"** in the updated method, and Agora agrees with all of them: P34, P35 and P36 (Dallas Area Rapid Transit), P45 and P46 (Denton County Transportation Authority), P50 and P52 (the regional council), P56 (the Tarrant County hospital), P57, P58 and P59 (the regional water district), P63 and P64 (Trinity Metro).

**62 of the 64 now match.** Two differ:

- **P44, Denton's buses.** The method says the contract has to hold the federal clauses already. The federal transit circular lets the agency add them to its order, so Agora says "Yes, if".
- **P61, Bartonville's inspectors.** The method can't tell. At $72,000 the purchase is under Texas's $100,000 line whichever law applies.

Other answers that move:

- **Arizona school districts** need three written quotes from $15,000. Agora said $10,000, from 2019 pages. The state changed it on July 1, 2026.
- **Co-op purchases in Colorado** say "Can't tell yet" where the agency's own rule on co-ops hasn't been found, because Colorado law leaves it to that rule.
- **A local approval for a co-op purchase now shows as a step** for 34 agencies. Fort Worth's waiver over $3,000 is one.
- **Texas councils of governments, hospital districts, toll authorities and airports** are answered by the chapter written for each.
- **A hospital's private buying group** (Vizient) leaves the answer open until someone shows a public body ran the bid.

## Where sources disagree

Marked "shown" where the page itself says so (`seed/rules/same.json`).

| Agency | One source | Another source | What Agora does |
|---|---|---|---|
| Buckeye | Web page: no quotes under $10,000 | 2017 policy: phone quotes from $5,000, written from $15,000 | Uses the web page. Shown |
| Garland ISD | 2023 manual: board at $75,000 | 2026 bid papers: $150,000 | Uses $75,000. Shown |
| North Texas Municipal Water District | 2023 board policies: a vote over $100,000 | 2026 finance manual: staff sign what is budgeted | Uses the manual. Shown |
| Deer Valley Unified | District guideline: three quotes from $10,000 | State manual: from $15,000 | Not a conflict: the lower one is followed and both show |
| Dallas County, Maricopa County, Denver | Listed earlier | | Shown |
| Tarrant County, Denton County Transportation Authority, the regional council | Own bid line of $50,000 | State line of $100,000 | Not a conflict: the lower one is followed and both show |
| Arlington | Undated questions page: council over $50,000 | Current policy: over $100,000 | Uses the policy |
| Phoenix | Older fact sheet | Newer one | Uses the newer |
| Regional Transportation District, Denver | 2015 slides | 2022 rules | Uses 2022 |
| Maricopa Community Colleges | 2022 guide: $5,000 | Current page: $10,000 | Uses the current page |
| Federal transit circular | The handoff: in force February 18, 2025 | The circular on file: March 20, 2025 | Uses March 20, 2025 |
| Arlington contract for meters (26-0140) | $2,966,591 on file | $3,607,441 in the new table | Keeps what is on file |
| Arlington polygraph contract | Ends September 30, 2026 on file | November 30, 2026 in the new table | Keeps what is on file. Both dates have passed |

**Proposed, not in force as far as anyone has read:** Centennial's $10,000 and $50,000 lines, Bartonville's $100,000, and a higher council limit in Lewisville. Arvada's figure for its deputy director comes from a news summary.

**Not modelled yet:** Fort Worth's council vote on amendments over $50,000, Thornton's pre-qualification over $500,000, Peoria's job orders up to $5 million, Douglas County School District's construction lines and Littleton's capital purchases over $250,000.

## Still open

- Texas Transportation Code chapter 451 (transit in Houston, Austin and San Antonio) hasn't been read.
- Most of the new local rules were read once, on sites that turn Agora's tools away, and each says so.
- Arizona § 48-4857 sets a $25,000 bid line for "the district" without saying there which districts. It answers nobody until that is settled.
- Tarrant County's current list, Aurora, Denver, Mesa, Tempe, Scottsdale, Peoria, Pinal County, Collin County, Lewisville and Carrollton publish contracts a person has to open.

## Questions for a lawyer

1. Do Texas Government Code § 791.011(h) and (j) reach contracts joined only under Local Government Code chapter 271?
2. Is a privately run co-op with public lead agencies a "local cooperative organization", or does the purchase rest on the lead agency being a local government?
3. Is joining online, as OMNIA allows, enough where § 791.011(d)(1) calls for the governing body's authorization?
4. Does a Texas-led contract on a national platform count as interstate for transit money?
5. Does a Texas state contract cover services, when § 271.083(b) says "item"?
6. Which home-rule charters around Dallas change the state's bidding rules?
7. Does Colorado's $5,000 public works rule bind home-rule cities?
8. Does Arizona set any state dollar limit for a city buying goods?
