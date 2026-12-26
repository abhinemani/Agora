# Open questions and next steps

Updated December 26, 2026. It replaces the first version and is meant to be picked up by someone who wasn't here. It covers Dallas-Fort Worth, Denver and Phoenix.

## What's in the folder

All tables join on `agency_id`, which is listed in Agencies.csv. Ids start with tx-, co- or az-.

| File | Rows | How solid |
|---|---|---|
| Co-op memberships.csv | 932 pairs, 325 agencies | Solid. 228 confirmed, 673 opened once, 31 leads |
| Agency-to-agency sharing.csv | 58 | Opened once |
| Dollar limits.csv | 478 rows, 86 agencies | Read, mostly once. Check in_force |
| Existing contracts.csv | 2,219 | Copied from public lists. 849 terms have ended and 468 rows give no end date |
| Contract lists found.csv | 71 agencies | "None found" may only mean that we didn't find it |
| Texas rules, and Colorado and Arizona rules | 56 and 66 | Most read on official sites. Most Colorado text came from a publisher |
| Test purchases.csv | 64, all Dallas-Fort Worth | Facts from agendas. Verdicts are ours |
| Written rules against practice.csv | 30, all Texas or national | Good, though 16 are marked "unclear" |
| source-list.csv | 625 documents | Links |

**Status words.** "Confirmed" means the document was opened twice or two documents agree. "Partly checked" means it was opened once. "Lead only" means a search summary or an earlier note. All pages were read through a tool that can paraphrase and shortens quotes, so check any quote against the original before publishing it.

## 1. Co-op memberships (most important)

**Done.** Sourcewell's agency pages list 35 of 36 agencies checked around Dallas (not Parkland), 29 of 31 around Denver (not Denver Health or the regional council) and 25 of 26 around Phoenix (not the Maricopa Association of Governments). SAVE's September 2026 list has 24 of 26 Phoenix agencies. BuyBoard's Colorado list has 23 of 31 Denver agencies.

**Don't misread these.**
- A Sourcewell account shows registration, not use.
- "Not found on the roster" isn't "not a member".
- MAPO's 15 members come from a table in a 2021 bid that calls them examples.
- Agencies' own pages can be old. Denton ISD's page lists 24 co-ops, while its board was told 29.

**31 leads left.** Most are BuyBoard, HGACBuy, Choice Partners, DIR and 1GPA for Fort Worth, Garland, Irving, McKinney, Plano, Denton and Collin, Denton and Tarrant counties. If Agora holds those rosters, load them and drop these rows.

**Lists a person can open and our reader couldn't:**
1. Sourcewell's full member spreadsheet, linked from its agency lookup page.
2. HGACBuy's end-user page, which needs a state picked from a menu.
3. The Texas Comptroller's SmartBuy member search.
4. TXShare's members. No public list was found, so ask NCTCOG.
5. MAPO's current roster.

## 2. Dollar limits

**Did $50,000 become $100,000 in Texas?**
- **Yes:** Fort Worth, Plano, Irving, McKinney, City of Denton, Richardson, Grand Prairie, Dallas, Collin County, Denton County, DFW Airport, Dallas ISD, Fort Worth ISD and the North Texas Municipal Water District. For Grand Prairie we saw the manager's limit but not the vote.
- **No:** Tarrant County (August 2026 manual), the toll authority and the regional council.
- **Unclear, still showing $50,000:** Arlington's undated pages and FY 2026 budget, Denton ISD's page, and manuals written before the change: Allen and Carrollton (2024), Parkland (2023) and Dallas County (2022).
- **Not known:** Garland, Lewisville, Mesquite, and Plano, Arlington and Garland ISDs.

**Read next:**
- **Lewisville:** the redlined policy that went to council on October 20, 2025. The council page now gives an error.
- **Mesquite:** the council resolutions behind its limits.
- **Dallas:** Administrative Directive 4-5 wasn't found. The city code says nothing on co-ops.
- **Denver:** Executive Order 8 of November 2025 sets $150,000 for informal selection of contracts. It leaves out some purchase orders for goods, so read Fiscal Accountability Rule 8.1 for those.
- **Arvada and Centennial:** Arvada changed its code in December 2025, and Centennial had a proposal pending.
- **Phoenix:** the dollar amount set by ordinance under Charter chapter IV, section 12.
- **Maricopa and Pinal counties:** both use $100,000 for formal bids in their own documents. The board votes adopting it weren't seen.
- **Peoria, Surprise and Avondale:** their codes need a normal browser.

**No limits found:** Frisco ISD, JPS, Trinity Metro and DART (its site refuses the reader); Arapahoe County, Commerce City and Metro Water Recovery; Gilbert, Valley Metro, the Maricopa Association of Governments, Salt River Project and the Flood Control District.

**Reading long manuals.** The first reader stops at about 120,000 characters. Opening the PDF in a browser and turning to the page works. That is how we read the co-op rules for Fort Worth, Allen, Denton, McKinney, Scottsdale, Parkland and Dallas, Denton and Tarrant counties. Other long documents marked "not found" may hold more.

## 3. Existing contracts

| Agency | Rows copied | What to know |
|---|---|---|
| Arlington | 339 of 339 | 89 marked co-op, with no co-op named. 128 current terms have ended |
| North Texas Municipal Water District | 88 of 88 | 60 terms have ended |
| Tarrant County co-op list | 154 of 154 | July 2024. No suppliers, and all terms have ended |
| Grand Prairie | 128 of about 494 | 2023 list. A newer spreadsheet exists |
| Chandler | 461 of 462 | April 2025. About 30 percent name an outside contract |
| Maricopa County | 283 | Copied to page 31 of 58 |
| Glendale | 208 | Part of the list |
| Mohave | 173 | Part of the list |
| Mesa Unified | 99 of 99 | |
| Douglas County, Colorado | 198 of 226 | No contract details |

A few source lists repeat a contract, so some rows are duplicates. **Next:** the live lists for Tarrant and Collin counties, Grand Prairie's current spreadsheet, the rest of Maricopa County, and the contract portals for Mesa, Scottsdale, Tempe, Pinal County and Aurora. Those need a normal browser.

## 4. The law

- **Transit money and co-ops.** Circular 4220.1G, pages V-29 to V-35, has been read. One question is left: does a Texas-led contract on a national platform count as an interstate schedule? The older FTA web page (US-FTA-01) may be superseded, so follow US-FTA-02 to US-FTA-07.
- **Lawyer questions.** The method marks eight with "Lawyer". Send them as one list.
- **Texas 9-1-1 district.** Its law wasn't read.
- **Home-rule charters.** None read. Start with Fort Worth, Dallas, Arlington, Plano and McKinney (section 50).
- **Colorado.** Check the publisher copies against the legislature's text. Bonds, retainage, the constitution and the state price agreements' own terms weren't read.
- **Arizona.** S.B. 1250 of 2026 wasn't read.
- **Attorney General opinions.** GA-0229 was suggested but not opened.

## 5. Things that may have changed

- **TXShare and Sourcewell.** NCTCOG's November 19, 2026 agenda lists the partnership as ending. No memo, date or reason was found. Until the minutes are posted, don't show TXShare as a way into Sourcewell.
- **TXShare and Alliance for Innovation.** The June 2026 deal is known only from press releases.
- **Hays County and H-GAC.** The 2017 federal report recommended disallowing $1,473,045. The final outcome isn't known.

## 6. Gaps in the test purchases

No test covers Denver or Phoenix. In Texas, none covers a community development grant spent through a co-op, a food purchase with an amount, a purchase through the Collin forum, a TXMAS or SmartBuy purchase with details, a small general-law town using a co-op, or any Tarrant County or Parkland purchase.

## 7. Where reading failed

- txshare.org shows a bot check. We used txshare.nctcog.org.
- Dallas County's civicweb site, Fort Worth's Legistar site, DART's regulations and codelibrary.amlegal.com don't allow automated reading.
- GoodBuy's site and FEMA's procurement guides returned errors, and the Comptroller's PDFs came back unreadable.
- Links to every document are in source-list.csv, and downloads-list.csv marks the ones that can be saved as PDFs.
