# To-do list for Claude Code: purchasing rules in Agora

Written December 25, 2026. Paste this in, and upload the files listed under "Files".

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
| Method for combining rules.md | The full method. Follow this one | Laws read; unproved logic is marked |
| How the rules combine - working logic.md | Short introduction to the method | Same |
| Texas rules read from the statutes.csv | 35 rules | 27 read in the statute itself. Check the status column |
| Agencies.csv | 268 Dallas-Fort Worth agencies with ids | Good |
| Co-op memberships.csv | 500 agency and co-op pairs | 345 are from three published lists. 42 are leads |
| Sharing arrangements.csv | 39 programs and agreements | Good |
| Test purchases.csv | 64 real purchases with the method's answer | Facts from agendas; answers are ours |
| Written rules against practice.csv | 30 audits, opinions and policies | Good |
| Dollar limits.csv | 38 rows for 20 agencies | Weak. Half are leads |
| Existing contracts.csv | 69 rows | Rough. Mostly single purchases, not full lists |
| Open questions and next steps.md | Gaps, dead ends and where to look next | Start here for further research |
| source-list.csv, downloads-list.csv | Links to every source document | Links |
| source-pdfs | 15 Texas source documents | Originals; two are text copies |

## To do, in order

### 1. Store the documents and rules
- Add the PDFs to the repository. For each, record the agency, title, date, link and which rules rely on it.
- Import the Texas CSV. Match against existing rules first, and list every difference for me. Don't overwrite silently.

### 2. Load co-op memberships (top priority)
- Load Agencies.csv, then Co-op memberships.csv. Start with the three published lists: Tarrant County's co-op, the Collin County purchasers forum and EPCNT for schools. They are the best-proved data and need no legal decision.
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
- Load Existing contracts.csv as partly checked. Then take the full tables from Arlington's published contract list and the North Texas Municipal Water District list, which are the quickest wins.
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

### 6. Load the Dallas-Fort Worth agencies' own rules
Fort Worth, Arlington, Plano, Irving, Garland, Frisco, McKinney, City of Denton, Tarrant County, Collin County and Denton County. Earlier search results for these are leads only. They are in Dollar limits.csv, marked as leads. The open questions file lists which manual to read for each. Check first:
- Is each city home-rule, and does its charter change the state bid rules? State law lets the charter win (TX-CITY-07).
- Arlington's page says council approval above $50,000. Is that a stricter policy or an old page?
- Denton County says "$100,000 or over", while state law says "more than $100,000".
- Garland's manager may approve up to $250,000. Confirm it in the current directive.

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
| City, architect through a purchasing co-op | Not allowed | TX-INTER-03 |
| City, $60,000 construction through a co-op | Written certification needed | TX-INTER-04 |
| Transit agency, federal money, co-op contract | Can't tell yet | US-FTA-01 |
| State agency, $4M a year, 1 year plus 3 renewals | Counts as $16M | State guide, page 28 |

Also run the 64 purchases in Test purchases.csv and compare Agora's answers with the method's. No agency has confirmed those answers.

### 8. Settle the open questions
Work through the open questions file. Read FTA Circular 4220.1G, pages V-29 to V-34, early, because every transit answer depends on it. Give me the six lawyer questions in the method as one list.

### 9. Repeat for other places
Denver and Phoenix next, then other states. Use the same record shape. For each state, answer these first:
1. What are the formal bid amounts by agency type, and is the limit itself included?
2. Which law allows co-op and shared contracts, and exactly what does it satisfy?
3. Can home-rule cities set their own rules?
4. What can't be bought through a co-op?
5. What membership step is needed?

## Show me when done
- Differences between the imported rules and what was there
- The co-op table for Dallas-Fort Worth, with counts for each kind of proof
- Test results, with any failures
- What is still a lead, missing or waiting on me
