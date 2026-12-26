# START HERE

This is research on how local governments in US metro areas are allowed to buy: which contracts they can use, when they need quotes, when a formal bid starts, and which rule decides when local, state and federal rules overlap. It feeds an app that answers "What can I buy?" for a buyer. It is research, not legal advice.

**So far:** 8 metros, 297 agencies, a formal bid limit for 189 of them, and 1166 document links. Done: Dallas-Fort Worth, Denver, Phoenix, Los Angeles, Chicago, Houston, Atlanta, Miami.

## What is in the zip

- `Checklist.md`: counts by metro, what to upload, what to do, and every gap by agency.
- `Metros/<Metro>/`: one JSON file to load and the same data as an Excel file.
- `State rules/<XX>.json`: one per state. `types` gives the state bid limit by kind of agency, `rows` the law with links, `flags` what looks old or unconfirmed.
- `Manifest - every document link.csv`: every document, marked read, linked but not read, or save by hand.
- `get-agora-documents.sh`: run on a Mac to download the documents. **No document file is in this zip**, only links.
- `Save these by hand.html`: links the script must leave alone.
- `Metros done and left.csv`: all 387 US metros in working order.

## The metro JSON

Top level: `metro`, `read_date`, `federal_and_state`, `agencies`, `coop_memberships`, `documents`. Each agency has:

- `metro, agency, type, county`: which government this is
- `completeness`: Complete; Complete, older document; Partial; Rules not found; Check before use
- `contracts_it_can_use`: co-ops, other governments' contracts and state contracts it may use, and what each needs. A buyer checks this first
- `coop_lists_it_appears_on`: co-ops whose lists or papers name it
- `no_price_comparison_up_to / no_quote_rule`: the most it can spend with no quotes: number, then the rule in words
- `quote_rule`: how many quotes, from what amount, written or not
- `formal_bid_starts_at / formal_rule`: where a formal bid starts: number, then words. Blank number means not found
- `elected_or_board_approval_above / who_approves`: the council or board line, then who signs below it
- `exceptions, local_preference`: buys that skip the process, and any edge for local firms
- `local_document_on_federal_money`: what its own document says about grants
- `state_rule`: the state law that sits on top
- `which_rule_decides_local_money`: the stricter of state and local, in one sentence
- `with_federal_grant_money`: the stricter of local and federal ($15,000 quotes, $350,000 formal)
- `document_title, document_number, effective_or_revision_date, source_link, read_date, pages_cited`: the governing document
- `not_confirmed, notes`: what was not found, and where documents disagree
- `document_has_personal_details`: true if it shows staff phones, emails or signatures
- `exact_quotes`: topic, section, page, text, link
- `save_by_hand`: links that could not be opened, with why

## How to research a metro

1. **Pick 12 to 15 agencies, largest first:** the main cities, the core counties, the largest school district, transit, airport or port, water, a public hospital, a college, and the regional council. Add more later.
2. **Find one governing document each:** the procurement policy, manual or code chapter. Search first, then open only the page that holds the limits. Official sites only. A search snippet is a lead, not a source.
3. **Record it in a buyer's order:** contracts it can use, then quotes, then the formal bid, then who approves. Copy short exact quotes with section and page.
4. **Add the state layer** from `State rules`. Don't research it again. If the local limit is lower, the local rule decides. If it is higher, flag it.
5. **Add the federal layer** only for grant money: quotes above $15,000, formal above $350,000 (2 CFR 200.320). The stricter line decides.
6. **Check co-op use** in the agency's own rule. Being on a co-op's member list shows it signed up, not that its rules allow the purchase.
7. **Mark what you didn't find** as "Not found", and list it in `not_confirmed`. Never fill a gap from memory.
8. **Respect each site.** Read its robots.txt first. If it bars automated reading, or shows a human check, put the link in `save_by_hand` and move on. Don't use a copy, cache or archive.
9. **List every purchasing document you come across** in `documents`, with its link and whether you read it.

## Known traps

- Texas raised its limit from $50,000 to $100,000 on September 1, 2025. Many local policies still show $50,000, which can still bind as the stricter rule.
- California's school bid limit changes every January: $119,100 for 2026, and $123,500 from January 1, 2027.
- "Over $50,000" and "$50,000 or more" share one number here. The words carry the difference.
- Water, transit, hospital and housing agencies often have their own state law. Don't show them the city limit.
- An airport or port run by a city or county usually follows that city's or county's rules.
- Web pages and formal policies can disagree. Use the newer, more formal one and note both.
- Quotes came through a page reader that can shorten text. Check one against its page before relying on exact words.

**Sites that could not be read automatically:** 5il.co, bcpsagenda.browardschools.com, brazoria-county.prod-as.govaccess.org, cams.ocgov.com, cdn.pompanobeachfl.gov, citydocs.cityoforange.org, cms3.revize.com, cobbcounty.org, codelibrary.amlegal.com, codes.ohio.gov, cragenda.broward.org, docs.legis.wisconsin.gov, ecode360.com, employees.pbsc.edu, files.tcrpc.org, fpdcc.com, ftp.costamesaca.gov, ga01000373.schoolwires.net, hollywoodfl.org, jdsupra.com, johnscreekga.gov, law.counselstack.com, lawa.org, legacy.cityofirvine.org, library.municode.com, media.tri-rail.com, meetings.boardbook.org, metro.resourcespace.com, mrsc.org, ohioauditor.gov, pdfs.dadeschools.net, phoenix.municipal.codes, procurement.dadeschools.net, rockdalecountyga.gov, rsccd.edu, thecha.org, torrance.granicus.com, www-admin.mwdh2o.com, www.broward.edu, www.broward.org, www.cityofconroe.org, www.cobbcounty.gov, www.gwinnettcounty.com, www.gwinnettcounty.gov, www.lawa.org, www.mctx.org, www.mdx-way.com, www.mwdh2o.com, www.newportbeachca.gov, www.oklegislature.gov, www.pacodeandbulletin.gov, www.pbsc.edu, www.ppines.com, www.sfrta.fl.gov.

## Next metros, in order

1. New York-Newark-Jersey City, NY-NJ
2. Washington-Arlington-Alexandria, DC-VA-MD-WV
3. Philadelphia-Camden-Wilmington, PA-NJ-DE-MD
4. Boston-Cambridge-Newton, MA-NH
5. San Francisco-Oakland-Fremont, CA
6. Detroit-Warren-Dearborn, MI
7. Seattle-Tacoma-Bellevue, WA
8. Minneapolis-St. Paul-Bloomington, MN-WI
9. Tampa-St. Petersburg-Clearwater, FL
10. Charlotte-Concord-Gastonia, NC-SC
11. Baltimore-Columbia-Towson, MD
12. Pittsburgh, PA
13. Las Vegas-Henderson-North Las Vegas, NV
14. Cincinnati, OH-KY-IN
15. Kansas City, MO-KS
16. Indianapolis-Carmel-Greenwood, IN
17. Nashville-Davidson-Murfreesboro-Franklin, TN
18. Cleveland, OH
19. Jacksonville, FL
20. Milwaukee-Waukesha, WI
21. Buffalo-Cheektowaga, NY
22. New Orleans-Metairie, LA

Then 357 more in `Metros done and left.csv`: those over a million people first.

## One finished agency, as an example

Two quotes are shown; the file has the rest.

```json
{
 "metro": "Houston",
 "agency": "City of Baytown",
 "type": "city",
 "county": "Harris and Chambers",
 "completeness": "Complete",
 "contracts_it_can_use": "A purchase through a cooperative must include a written vendor quote that shows the cooperative name and contract number.",
 "coop_lists_it_appears_on": "BuyBoard (Local Government Purchasing Cooperative)",
 "no_price_comparison_up_to": 3000,
 "no_quote_rule": "Up to $3,000: one informal quote. Petty cash (under $50) and P-card buys (single purchase up to $1,000) are exceptions.",
 "quote_rule": "$3,000.01 to $49,999.99: at least three written quotes.",
 "formal_bid_starts_at": 50000,
 "formal_rule": "Over $50,000: competitive bids or proposals under state law.",
 "elected_or_board_approval_above": 50000,
 "who_approves": "Up to $25,000: Director or Assistant Director. $25,000.01 to $49,999.99: City Manager or Assistant City Manager. $50,000 and above: City Council.",
 "exceptions": "Interlocal and cooperative contracts, professional services, sole source (with a letter from the manufacturer) and emergencies.",
 "local_preference": "No local preference found on the page.",
 "local_document_on_federal_money": "Under a federal award the city prefers goods produced in the United States as far as practicable.",
 "state_rule": "Texas cities must take bids or proposals above $100,000, raised from $50,000 on September 1, 2025. From $3,000 to $100,000 they must contact at least two historically underutilized businesses. Contracts from a co-op or another government satisfy state bid law (Local Gov't Code ch. 271, Gov't Code ch. 791).",
 "which_rule_decides_local_money": "Local rule: its $50,000 formal limit is stricter than the state's $100,000.",
 "with_federal_grant_money": "Quotes above $3,000: the local rule is stricter than the federal $15,000. Formal at about $50,000: stricter than the federal $350,000.",
 "document_title": "Purchasing Policy (web page)",
 "document_number": "",
 "effective_or_revision_date": "not dated",
 "source_link": "https://baytown.org/1510/Purchasing-Policy",
 "read_date": "2026-12-26",
 "pages_cited": "web page",
 "not_confirmed": [],
 "notes": "The page is undated and still uses $50,000.",
 "document_has_personal_details": false,
 "exact_quotes": [
  {
   "topic": "No-quote limit",
   "section": "page text",
   "page": "web page",
   "text": "Purchases up to $3,000 require one informal quote.",
   "link": "https://baytown.org/1510/Purchasing-Policy"
  },
  {
   "topic": "Quotes",
   "section": "page text",
   "page": "web page",
   "text": "require a minimum of three (3) written quotes",
   "link": "https://baytown.org/1510/Purchasing-Policy"
  }
 ],
 "save_by_hand": []
}
```
