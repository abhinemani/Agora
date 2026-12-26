# To-do list for Claude Code: purchasing rules in Agora

Updated December 26, 2026. Paste this in, and upload the files listed under "Files". If you loaded the December 25 set already, read "What changed since Dec 25.md" first and update what you have. Don't start over.

## Goal

For any agency and purchase, answer "What can I buy, how, and who approves it?" by combining federal, state, regional and local rules, with a source for every part. The most important missing piece is **which cooperative purchasing groups each agency belongs to**.

## Before changing anything

- Look at what Agora already has. Other work on "What can I buy?", rule records and document storage may be in progress or merged. Extend it and don't build a second version.
- Existing notes say that Agora already holds rosters for HGACBuy, Sourcewell, BuyBoard, Choice Partners and 1GPA, and Texas DIR purchases. Confirm that in the data first.
- Drop no existing records. Work on a branch, run the project's checks, and show me before and after answers.
- Treat a rule as confirmed only when its source document has been read. Otherwise mark it as a lead and show it that way.

## Files

Tables with an agency_id join on Agencies.csv.

| File | What it is | How far to trust it |
|---|---|---|
| What changed since Dec 25.md | What to update if the first set is loaded | Read first if so |
| Method for combining rules.md | The full method. Follow this one | Laws read; unproved logic is marked |
| How the rules combine - working logic.md | Short introduction to the method | Same |
| Texas rules read from the statutes.csv | 56 rules | Check the status column |
| Colorado and Arizona rules.csv | 66 rules | Arizona from the state's site, most of Colorado from publisher copies |
| Agencies.csv | 328 agencies in three metros, with ids | Good |
| Co-op memberships.csv | 932 agency and co-op pairs | Best part. 31 are still leads |
| Agency-to-agency sharing.csv | 58 cases of one agency using another's contracts | Not co-ops. Keep separate |
| Sharing arrangements.csv | 39 programs and agreements, Texas and national | Good |
| Dollar limits.csv | 478 rows for 86 agencies | Read, mostly once. See the in_force column |
| Existing contracts.csv | 2,219 rows | Copied from public lists. Many terms have ended |
| Contract lists found.csv | One row per agency on what it publishes | "None found" is weak where only a search was run |
| Test purchases.csv | 64 real purchases with the method's answer | Facts from agendas; answers are ours |
| Written rules against practice.csv | 30 audits, opinions and policies | Good |
| Open questions and next steps.md | Gaps, dead ends and where to look next | Start here for further research |
| source-list.csv, downloads-list.csv | Links to every source document | Links |
| source-pdfs | 15 Texas source documents | Originals; two are text copies |

## To do, in order

### 1. Store the documents and rules
- Add the PDFs to the repository. For each, record the agency, title, date, link and which rules rely on it.
- Import the Texas CSV, then the Colorado and Arizona one. Match against existing rules first, and list every difference for me. Don't overwrite silently.

### 2. Load co-op memberships (top priority)
- Load Agencies.csv, then Co-op memberships.csv. Start with the published lists: Tarrant County's co-op, the Collin County purchasers forum, EPCNT for schools, SAVE and Mohave in Arizona, and Sourcewell's agency pages everywhere. They are the best-proved data and need no legal decision.
- Sourcewell lists nearly every agency checked: 35 of 36 around Dallas, 29 of 31 around Denver and 25 of 26 around Phoenix. An account shows registration and not use, so give more weight to what an agency has bought.
- Keep Agency-to-agency sharing.csv out of the co-op counts.
- If Agora already holds the Sourcewell, BuyBoard, HGACBuy, Choice Partners and 1GPA rosters, load those directly and drop the matching lead rows.
- Keep five facts apart, each with its own proof, link and date: eligible, listed, agreement signed, has bought, and ordered correctly.
- "Not found on the roster" is not "not a member". Show it that way.
- Don't show TXShare as a way into Sourcewell. The regional council's November 19, 2026 agenda lists that partnership as ending.
- Show it on each agency's page: "Which co-ops can we use, and how do we know?"

### 3. Make the rule records precise enough
Each rule needs these fields:
- who it covers: agency type, state and named agency
- layer: federal, state, regional or local
- **what it does:** requires, exempts, replaces, adds a step, forbids, or decides a conflict
- **what sets it off:** amount, funding source, category, or legal route
- minimum and maximum amount, **and whether each limit is included**
- what the amount counts: per contract, 12-month total, or contract value with renewals
- who approves, conditions, effective from and to, evidence needed, date checked, source and page
- status: confirmed, partly checked or lead

Also store the **legal route** on every purchase that uses someone else's contract (routes A to H in the method). The route decides which bans and certificates apply.

### 4. Add each agency's existing contracts
- Load Existing contracts.csv as partly checked. Use row_type to keep published lists apart from single purchases.
- Hide or label rows where term_ended_by_2026_12_26 is "yes". A blank end date means the list didn't give one, not that the contract is open.
- For Arlington, the start date is the original contract date, and the end date is the current term.
- Arlington marks 89 contracts as co-op without naming the co-op. Don't guess it.
- Supplier, what it covers, number, start and end, value, own bid or co-op, whether others may use it, source.
- Record how complete the agency's published list is, so a short list isn't read as "no contracts".

### 5. Build the combining logic
Follow the ten steps, the eight checks on a borrowed contract and the four verdicts in the method file. The parts most likely to go wrong:
- "More than $100,000" and "$100,000 or more" are different rules.
- A co-op purchase replaces the state bid rule only. Still check local policy, approvals and federal grant rules.
- Check exemptions and bans before dollar limits.
- Approval is separate from bidding.
- Test federal money separately from state law, contract by contract. Never store one "federal OK" flag for a whole co-op.
- Use four answers only: Yes; Yes, if; No; Can't tell yet. Name the missing fact and who has it. Never guess.

### 6. Load each agency's own rules
Load Dollar limits.csv for all three metros. Then:
- Use limits_as_stated for the exact edge. "More than" and "at or above" differ, and some documents contradict themselves.
- Respect in_force. Some rows are proposed, old or replaced, and are kept so you can see why two pages disagree.
- Never apply $100,000 to every Texas agency. DART and Trinity Metro stay at $50,000 by law, and Tarrant County and NTTA stay there by choice. Allen, Dallas County and Parkland still show $50,000 in manuals from before the change.
- Load the co-op approval rows too. Going through a co-op doesn't skip approval, and the rules differ. Fort Worth needs a waiver from the City Manager's Office, McKinney needs no separate vote if council approved the funding, and Tarrant County skips the vote only for contracts of other governments.
- Keep bidding limits and approval limits apart. Garland's manager can sign up to $250,000, and Dallas's staff up to $300,000, though bids start at $100,000 under state law.
- Check whether each Texas city's home-rule charter changes the state bid rules (TX-CITY-07). McKinney's policy points to section 50 of its charter.
- Arlington still shows $50,000 on undated pages and in its FY 2026 budget. Show it with that caution.

### 7. Add tests with known answers

| Purchase (invented) | Expected answer | Rule |
|---|---|---|
| Texas city, exactly $100,000, local funds | State formal bid not required. Local policy may still require it | TX-CITY-01 |
| Texas city, $100,000.01 | State formal process required, unless a home-rule charter says otherwise | TX-CITY-01, TX-CITY-07 |
| Texas city, $20,000 | Contact two HUBs, unless exempt | TX-CITY-02 |
| School district, $100,000 over 12 months | A listed method is required | TX-SCHOOL-01 |
| School bus, $20,000 | Competitive bidding required | TX-SCHOOL-03 |
| County, two $60,000 orders split to avoid bidding | Treated as one $120,000 purchase | TX-COUNTY-02 |
| County, emergency purchase, no court order | Not exempt yet. Needs the court's order | TX-COUNTY-03 |
| Ch 49 water district, $25,000 equipment | No bids required | TX-WATER-03 |
| Ch 49 water district, $150,000 equipment | Three written bids | TX-WATER-02 |
| City, $400,000 truck through a co-op it belongs to | State bidding satisfied. Local policy and approval still apply | TX-COOP-02 |
| City, architect through a purchasing co-op joined under chapter 791 | Not allowed. For a co-op joined only under chapter 271, needs a lawyer's answer | TX-INTER-03 |
| City, $60,000 construction through a fee-funded co-op | Written certification needed. A no-fee agreement with another city may not need it | TX-INTER-04 |
| Transit agency, federal money, contract of a government in its own state | Yes, if the federal clauses and Buy America certificate are in the contract or order | US-FTA-03 |
| Transit agency, federal money, buses on another state's contract | Yes, if local rules, that state and the federal clauses allow it | US-FTA-04 |
| Fort Worth, $60,000 co-op purchase, no waiver from the City Manager's Office | Not yet. The waiver comes first | Dollar limits.csv, co-op rule |
| Tarrant County, $75,000 through BuyBoard | Commissioners Court vote needed | Dollar limits.csv, co-op approval |
| Transit agency, federal money, office supplies on an interstate purchasing schedule | No | US-FTA-02 |
| DART, $75,000 of supplies, local money | Formal process required | TX-TRANSIT-01 |
| DCTA, $75,000 of supplies, local money | State formal process not required. Its own 2021 manual still says $50,000 | TX-TRANSIT-04 |
| Arizona school district, $12,000 in August 2026 | Three written quotes not required by the state guideline | AZ-38 |
| Arizona school district, $12,000 in May 2026 | Three written quotes required | AZ-37 |
| Arizona county, $40,000 of supplies, no board vote adopting the higher limit | Sealed bids required | AZ-14 |
| Colorado city, co-op purchase, city code silent on co-ops | Can't tell yet. Local code decides | CO-03 |
| State agency, $4M a year, 1 year plus 3 renewals | Counts as $16M | State guide, page 28 |

Also run the 64 purchases in Test purchases.csv and compare Agora's answers with the method's. No agency has confirmed those answers.

### 8. Settle the open questions
Work through the open questions file. The federal transit circular has now been read, so transit answers no longer have to wait. Give me the eight lawyer questions in the method as one list.

### 9. Denver, Phoenix and other states
Denver and Phoenix are in these files. The logic differs there, so read "Colorado and Arizona" in the method before building them:
- **Colorado:** no state rule makes a co-op purchase count as bid. The local code decides.
- **Arizona:** cities follow their own code, counties start at $10,000 unless their board adopted $100,000, and school districts must do due diligence on each co-op contract.

For every other state, answer these first:
1. What are the formal bid amounts by agency type, and is the limit itself included?
2. Which law allows co-op and shared contracts, and exactly what does it satisfy?
3. Can home-rule cities set their own rules?
4. What can't be bought through a co-op?
5. What membership step is needed?
6. Which agency types have a bidding law of their own?

## Show me when done
- Differences between the imported rules and what was there
- The co-op table for each metro, with counts for each kind of proof
- Test results, with any failures
- What is still a lead, missing or waiting on me
