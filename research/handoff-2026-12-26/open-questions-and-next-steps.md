# Open questions and next steps

Written December 26, 2026, when the research was stopped partway and wrapped up. It is meant to be picked up by someone who wasn't here. Everything covers Dallas-Fort Worth. Denver and Phoenix weren't started here.

## What's in the folder

All tables join on `agency_id`, which is listed in Agencies.csv. Purchase ids (P01 to P64), arrangement ids (REG-01, tx-dir) and record ids match the rough set sent earlier, so these files can replace it.

| File | Rows | How solid |
|---|---|---|
| Co-op memberships.csv | 500 agency and group pairs, 268 agencies, 34 groups | Solid for three rosters. Thin for the big national co-ops |
| Sharing arrangements.csv | 39 | Good. One to four documents read for most |
| Test purchases.csv | 64 | Good on facts from agendas. Verdicts are ours |
| Written rules against practice.csv | 30 | Good, though 16 are marked "unclear" |
| Existing contracts.csv | 69 | Rough. These are single purchases plus five from one published list, not full contract lists |
| Dollar limits.csv | 38 rows, 20 agencies | Weak. Half are search leads |
| source-list.csv | 272 documents | Links to every document used |

**What the status words mean here.** "Confirmed" means the document was opened twice or two documents agree. "Partly checked" means it was opened once. "Lead only" means a search summary or an earlier note. All pages were read through a tool that can paraphrase, often from a stored copy, so no quote has been checked against the original. Do that before anything is published.

## 1. Co-op memberships (most important)

**What's solid.** Tarrant County's November 2026 roster, the Collin County Governmental Purchasers Forum list of December 17, 2025, and the school co-op EPCNT's member table. The Tarrant roster doesn't give locations. We picked the Dallas-Fort Worth names, so a border town could be wrong.

**What isn't.** 42 rows are leads. Most repeat what Agora's notes say came from the co-ops' own rosters. If Agora holds those rosters, load them directly and drop these rows.

**Don't misread these.**
- Six rows say "not found on the roster": City of Dallas, DART, DCTA, Parkland, Garland ISD and Mesquite ISD, all for Tarrant County's program. That's worth showing, but it isn't "not a member".
- A "bought" entry marked "vote not checked" means that an agenda proposed it.
- The Collin forum publishes members but we found no charter or agreement. Frisco treats it as an agreement, while Collin County's own bids ask for a separate one.
- Frisco's list is undated and uses names retired years ago.

**Next, in this order:**
1. **City of Dallas, Dallas County, DART, DCTA and Parkland.** They aren't among the 11 agencies in Agora's notes. Look them up in Sourcewell's participating agency pages. DFW Airport's entry was readable there (account 207504), so the others may be.
2. **TXShare.** No public roster was found. The site's "Am I a TXShare Member" lookup is an image link. Ask NCTCOG for the list, or search each city's council agendas for "TXShare" and "North Texas SHARE".
3. **TIPS, OMNIA, GoodBuy and Equalis rosters.** Not looked for beyond what appeared in agendas. GoodBuy has a member directory, but its site refused our reader.
4. **Agency pages headed "Cooperative Purchasing".** Grand Prairie's gave 14 memberships in one read and McKinney ISD's gave 22 more. This was the best source per minute. Try the same page for Plano, Irving, Garland, Lewisville, Allen, Richardson and Carrollton. Carrollton's page failed to load.
5. **School districts' yearly co-op fee reports.** Education Code 44.0331 requires one in a public meeting, so board packets should list each district's co-ops. This is a hunch with a good basis: Frisco ISD's 2023-24 report was readable.

## 2. Dollar limits

**Next.** Read these manuals. The links are in source-list.csv.
- **Collin County:** the public link fails, but the court's own packet of October 6, 2025 holds the full September 19, 2025 manual.
- **Denton County, Plano, Irving and Garland:** links are listed as leads.
- **Fort Worth:** its 2025 Procurement Manual is already in the downloads and should settle its quote rules.
- **City of Denton:** the 2026 manual gave our reader a site error, so open it in a normal browser.
- **Tarrant County:** pages 54 to 57, section 12, on interlocal buying. The 2016 manual sent private co-op buys over $50,000 to a court vote but not agreements with other governments. Check whether that survives.
- **McKinney:** chapter 19 on cooperatives. **Dallas County:** section 13, page 56.

**Check in each one:** whether $50,000 became $100,000 after September 1, 2025, and whether council approval, price checks and co-op rules moved with it. Our hunch is that many didn't.

**Not found:** Dallas's Administrative Directive 4-5, and any general policy for Arlington or Frisco.

## 3. Existing contracts

Only two published lists were found. The rest of the file comes from agendas.

- **City of Arlington** publishes a goods and services contract list. We opened it and took only one row. Extract the whole table next. It is the quickest win here.
- **North Texas Municipal Water District** publishes contracts others may use, with a yes or no for each. The five item names were captured, but the supplier, number and dates are still in the table.
- **City of Dallas** posts monthly procurement reports. April 2026 alone had 51 items, of which 19 were co-op or shared buys by our count.
- **Collin and Dallas counties** put contract numbers in their court orders and agendas.
- **Not tried:** city open-data portals and state contract databases.

## 4. The law

| Question | What we have | Next step |
|---|---|---|
| Transit money and co-ops | FTA's January 16, 2025 notice, and older web answers from 2011 to 2015 | Read Circular 4220.1G, pages V-29 to V-34. The reader stops before them, so it needs the PDF, which is already on the download list |
| Do the design ban and the $50,000 construction certificate reach chapter 271 co-ops? | The text of 791.011(h) and (j) | Lawyer |
| Does a private co-op count as an "organization of governments"? | The text of 271.101 | Lawyer. Until then, store the lead public agency for each contract |
| DIR's second citation | Gov't Code 2054.0565, from a third-party copy checked in May 2025 | Read it in the official text |
| Laws for DART, Trinity Metro, DCTA, JPS, Parkland, NCTCOG and the 9-1-1 district | Only that DART cites Transportation Code 452.055 | Read Transportation Code 452 and 460, the hospital district law and Local Gov't Code 391. The first two chapter numbers beyond 452.055 are from general knowledge, so check them |
| Home-rule charters | Nothing read | Fort Worth, Dallas, Arlington and Plano first |
| Attorney General opinions | JC-0037, JC-0492, DM-350, JC-0230 and GA-0247 opened | GA-0229 was suggested but not opened. No opinion was found on home-rule cities and co-ops, co-op fees, or construction through co-ops |

## 5. Things that may have changed

- **TXShare and Sourcewell.** NCTCOG's November 19, 2026 agenda has the title "Sourcewell Cooperative Purchase Program Partnership Ending". No memo, date or reason was found. Read the November minutes when they're posted, probably in the December or January packet. Until then, don't show TXShare membership as a way into Sourcewell.
- **TXShare and Alliance for Innovation.** The June 2026 deal is known only from press releases. The agreement and the body that bid those contracts weren't found.
- **Hays County and H-GAC.** The 2017 federal report recommended disallowing $1,473,045. The final outcome isn't known, so say "recommended".

## 6. Gaps in the test purchases

These weren't found, so the method is untested on them: a community development grant spent through a co-op, a food purchase with a dollar amount, a purchase through the Collin forum, a TXMAS or SmartBuy purchase with details, a small general-law town using a co-op, and any Tarrant County or Parkland purchase.

## 7. Where reading worked and where it didn't

**Worked well:** Tarrant County, Collin County's court packets (eagenda.collincountytx.gov), Dallas council and staff reports, Dallas County agendas, DART, Burleson and Denton council items, BoardBook for school districts, and NCTCOG board packets.

**Refused or failed:**
- txshare.org, reported to show a bot check. We left it alone and used txshare.nctcog.org.
- Dallas County's civicweb site and Fort Worth's Legistar site don't allow automated reading.
- GoodBuy's site and FEMA's 2025 and 2026 procurement guides returned errors.
- The Comptroller's PDFs came back unreadable.
- codelibrary.amlegal.com bars automated reading, so city codes need a person.

**A limit to know about:** the reader stops at about 100,000 to 120,000 characters. Long manuals and board packets were read only in part. Anything marked "not found" in a long document may simply be further in. The downloaded PDFs solve this.

## 8. What would change the to-do list's order

1. **Load the three rosters first.** Together they are 345 of the 500 membership rows, they're the best-proved data here, and they need no legal decision.
2. **Add the legal route before building the logic.** The bans and certificates attach to the route, so adding it later means rebuilding.
3. **Move FTA Circular 4220.1G up,** before any answer about transit agencies is shown.
4. **Put Arlington's contract list ahead of other contract work.** It's one document with a full table.
5. **Narrow two tests.** "City, architect through a purchasing co-op: not allowed" should say it covers agreements under chapter 791 and that chapter 271 co-ops need review. "City, $60,000 construction through a co-op" should add that a no-fee agreement with another city may not need the certificate.
