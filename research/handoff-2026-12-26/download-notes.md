# Download notes (written Dec 25, 2026, evening Central)

## Where things stand
- 19 PDFs sent to Downloads through Chrome, all Texas. 15 are confirmed there (the user sent them back). The other 4 are marked "save triggered": Comptroller guide supplement, Dallas County, Fort Worth (99 MB) and Tarrant County.
- 380 more PDFs are found and not saved yet. Every state, DC, Puerto Rico and federal is covered. Links are in `downloads-list.csv`, one row per document.
- 91 laws are published only as web pages. They are in the same list as "no PDF published", with the page link.
- Chrome on the laptop stopped answering around 8:07 PM Central, before any state other than Texas was saved.

## How to finish
1. `save-purchasing-pdfs.sh` downloads everything in the list with curl into Downloads/Purchasing rules, one folder per state. It skips files already there, checks each is a real PDF, and writes results.csv with what failed. It was tested on a mock list only. Government sites can't be reached from Claude's cloud computer (the network refuses them), so it has to run on the user's own computer.
2. Or through Chrome: open the PDF's own address in a tab, fetch that same address in the page, check it starts with %PDF-, then save it under the file name in the list. The fetch only works from a page on the same host. Several files from one host can be saved from one tab.

## How particular sites behave
- Texas statutes: statutes.capitol.texas.gov menus open PDFs at tcss.legis.texas.gov/resources/{code}/pdf/{code}.{chapter}.pdf. All 14 worked.
- Texas Comptroller: the guide link downloads directly instead of opening. The current one is version 4.0, with a supplement from May 2026.
- Tarrant County: needs the www address. Without it Chrome shows a certificate error.
- Collin County: the search result link gives a 404. The current manual still has to be found.
- Colorado statutes: PDFs are on olls.info, linked from the legislature's own download page.
- Rhode Island regulations: on an Amazon storage address the Secretary of State's site links to.
- Pennsylvania local Purchasing Handbook: the link holds a token that may expire. Use the landing page if so.
- Kentucky statutes: links are statute.aspx?id=..., one PDF per section, not confirmed to be PDFs.
- Clark County School District, Nevada: links redirect to a file host.

## Read with care
- Links were collected from search results and official pages. Many were not opened, so some may fail or be older than they look. "current" means no date was seen.
- Not in force: Maryland Title 21 PDF (a 2026 proposed rule) and the DC 2026 reform act (a bill). DC's 27 DCMR PDF is the 1988 base edition.
- Older: Allegheny County 2000, Mesa rules 2013, Tennessee rules 2014, FHWA manual 2014, Tempe code 2016, Denver manual 2017, Missouri co-op manual 2018, Louisiana rules 2018, North Carolina manual 2022.
- Arkansas has taken its procurement manual down for revision. The 2026 laws and rules are listed instead.

## What remains, by place
- Main purchasing law is web page only: Missouri, Illinois, Kansas, Nebraska, South Dakota, Indiana, Nevada, Montana, California, New Mexico, New York, Connecticut, Rhode Island, New Hampshire, Florida, South Carolina, Oregon (2025 edition).
- State purchasing law not found as an official PDF: Georgia, Tennessee, Mississippi, Louisiana, Massachusetts, Vermont, Alaska (AS 36.30, no official page either), Utah rules R33.
- Dallas-Fort Worth still to find: City of Dallas general purchasing policy (AD 4-05), Collin County, Denton County, Arlington, Plano, Irving, Garland, Dallas ISD, Fort Worth ISD, DART, Trinity Metro, NCTCOG.
- Denver and Phoenix still to find: Denver Public Schools, RTD, Chandler, Gilbert, Valley Metro, Phoenix AR 3.10.
- No large city or county manual found: Missouri, Wisconsin, Indiana, Ohio, North Dakota, South Dakota, North Carolina, Alabama, Mississippi, Kentucky, West Virginia, Vermont, New Hampshire, DC.
