# Checklist
Counted from the files themselves on December 26, 2026.

## 1. What is captured

- **Metros finished:** 8, with 297 agencies. A formal bid limit was found for 189.
- **Document links:** 1166. 392 were read, 357 are linked but not read, 417 need saving by hand. No document file is in this zip.
- **State rules:** 50 files, one per state.
- **TXShare:** in the TXShare folder: TXShare - Contracts.json, TXShare - Contracts.xlsx

| Metro | Agencies | With a bid limit | Document links | Script gets | By hand | Status |
|---|---|---|---|---|---|---|
| Dallas-Fort Worth | 43 | 32 | 128 | 75 | 53 | Done, gaps marked |
| Denver | 48 | 30 | 78 | 51 | 27 | Done, gaps marked |
| Phoenix | 37 | 21 | 83 | 36 | 47 | Done, gaps marked |
| Los Angeles | 36 | 21 | 169 | 125 | 44 | Done, gaps marked |
| Chicago | 22 | 20 | 163 | 138 | 25 | Done, gaps marked |
| Houston | 39 | 23 | 191 | 96 | 95 | Done, gaps marked |
| Atlanta | 30 | 19 | 114 | 92 | 22 | Done, gaps marked |
| Miami | 42 | 23 | 240 | 136 | 104 | Done, gaps marked |
| **Total** | **297** | **189** | **1166** | **749** | **417** | |

- New York: not started
- Washington DC: not started
- Philadelphia: not started
- Boston: not started
- San Francisco: not started
- Detroit: not started
- Seattle: not started
- Minneapolis-St. Paul: not started
- Tampa: not started
- Charlotte: not started
- Baltimore: not started
- Pittsburgh: not started
- Las Vegas: not started
- Cincinnati: not started
- Kansas City: not started
- Indianapolis: not started
- Nashville: not started
- Cleveland: not started
- Jacksonville: not started
- Milwaukee: not started
- Buffalo: not started
- New Orleans: not started
- 357 other metros: not started. "Metros done and left.csv" has them all in order.

## 2. What to upload, in order

1. **Metro buying rules.zip** (the zip this file came in). It holds:
   - START HERE.md, 10 KB
   - Manifest - every document link.csv, 254 KB
   - Metros done and left.csv, 15 KB
   - Save these by hand.html, 105 KB
   - get-agora-documents.sh, 235 KB
   - Metros/Dallas-Fort Worth/Dallas-Fort Worth - Buying Rules by Agency.json, 472 KB
   - Metros/Dallas-Fort Worth/Dallas-Fort Worth - Buying Rules by Agency.xlsx, 141 KB
   - Metros/Denver/Denver - Buying Rules by Agency.json, 288 KB
   - Metros/Denver/Denver - Buying Rules by Agency.xlsx, 92 KB
   - Metros/Phoenix/Phoenix - Buying Rules by Agency.json, 274 KB
   - Metros/Phoenix/Phoenix - Buying Rules by Agency.xlsx, 84 KB
   - Metros/Los Angeles/Los Angeles - Buying Rules by Agency.json, 196 KB
   - Metros/Los Angeles/Los Angeles - Buying Rules by Agency.xlsx, 69 KB
   - Metros/Chicago/Chicago - Buying Rules by Agency.json, 161 KB
   - Metros/Chicago/Chicago - Buying Rules by Agency.xlsx, 59 KB
   - Metros/Houston/Houston - Buying Rules by Agency.json, 238 KB
   - Metros/Houston/Houston - Buying Rules by Agency.xlsx, 76 KB
   - Metros/Atlanta/Atlanta - Buying Rules by Agency.json, 162 KB
   - Metros/Atlanta/Atlanta - Buying Rules by Agency.xlsx, 55 KB
   - Metros/Miami/Miami - Buying Rules by Agency.json, 276 KB
   - Metros/Miami/Miami - Buying Rules by Agency.xlsx, 77 KB
   - State rules: 50 files, AK.json to WY.json
   - TXShare/TXShare - Contracts.json, 1.1 MB
   - TXShare/TXShare - Contracts.xlsx, 129 KB
2. **Every "Agora documents - part" zip** that the script makes in Downloads/Agora purchasing documents/Upload these. Each stays under 30 MB unless one document alone is larger, and the script names any that are.
3. **What was saved.csv** and, if it is there, **Could not download.txt**, from the same folder.
4. **The pages you saved by hand**, if you do that step.

## 3. What to do

1. Save get-agora-documents.sh to Downloads. Open Terminal, paste this and press Return:

```
bash ~/Downloads/get-agora-documents.sh
```

2. It counts up to 749. Leave the Mac open and online. If it stops, paste the same line again and it carries on. Some links will fail, and it lists them.
3. Open "Save these by hand.html" for the other 417. They can wait: the rules files already work without them.
4. Upload the files in section 2 to your project, then paste this:

```
Read START HERE.md and load the finished metros, then continue with the next metro.
```

The script was tested on a Linux test server, not on a Mac.

## 4. What is missing

- **Dallas-Fort Worth, no bid limit found (11):** City of Irving; City of Lewisville; City of Allen; Johnson County; Kaufman County; Rockwall County; Arlington ISD; Garland ISD; DART (Dallas Area Rapid Transit); Parkland Health (Dallas County Hospital District); JPS Health Network (Tarrant County Hospital District).
- **Denver, no bid limit found (18):** Thornton; Arvada; Centennial; Castle Rock; Commerce City; Golden; Lone Tree; Arapahoe County; Littleton Public Schools; Metro Water Recovery; Centennial Water and Sanitation District (now Highlands Ranch Water); E-470 Public Highway Authority; South Metro Fire Rescue; West Metro Fire Protection District; Mile High Flood District (Urban Drainage); Apex Park and Recreation District; Foothills Park and Recreation District; Arapahoe Libraries.
- **Phoenix, no bid limit found (16):** Town of Gilbert; City of Peoria; City of Avondale; Mesa Public Schools; Gilbert Public Schools; Deer Valley Unified School District; Peoria Unified School District; Paradise Valley Unified School District; Phoenix Union High School District; Scottsdale Unified School District; Salt River Project; Maricopa Water District; Valleywise Health (Maricopa County Special Health Care District); Arizona Fire and Medical Authority; Maricopa Association of Governments; Housing Authority of Maricopa County.
- **Los Angeles, no bid limit found (15):** City of Los Angeles; City of Garden Grove; Santa Ana Unified School District; Capistrano Unified School District; Anaheim Union High School District; Garden Grove Unified School District; Coast Community College District; Rancho Santiago Community College District; Long Beach Transit; Los Angeles World Airports (LAX, Van Nuys); Port of Los Angeles (Harbor Department); Port of Long Beach (Harbor Department); Los Angeles Department of Water and Power; Transportation Corridor Agencies (The Toll Roads); Los Angeles County Development Authority.
- **Chicago, no bid limit found (2):** Chicago Housing Authority; Chicago Park District.
- **Houston, no bid limit found (16):** City of Galveston; City of League City; City of Conroe; City of Pasadena; Montgomery County; Fort Bend Independent School District; Conroe Independent School District; Clear Creek Independent School District; Galena Park Independent School District; Humble Independent School District; Metropolitan Transit Authority of Harris County (METRO); Houston Airport System; San Jacinto River Authority; Harris County Hospital District (Harris Health); Harris County Toll Road Authority; The Woodlands Township.
- **Atlanta, no bid limit found (11):** City of Johns Creek; City of Marietta; City of Dunwoody; Gwinnett County; Cobb County; Fayette County; Rockdale County; Fulton County Schools; Grady Health System (Fulton-DeKalb Hospital Authority); Housing Authority of the City of Atlanta (Atlanta Housing); Atlanta Regional Commission.
- **Miami, no bid limit found (19):** City of Miramar; City of Hollywood; City of Pembroke Pines; City of Miami Beach; City of Miami Gardens; Broward County; Miami-Dade County Public Schools; Broward County Public Schools; Miami Dade College; Broward College; Palm Beach State College; South Florida Regional Transportation Authority (Tri-Rail); Fort Lauderdale-Hollywood International Airport (Broward County); Port Everglades (Broward County); Memorial Healthcare System (South Broward Hospital District); Health Care District of Palm Beach County; Solid Waste Authority of Palm Beach County; Miami Parking Authority; Treasure Coast Regional Planning Council.

**Sites that could not be read (54):** 5il.co, bcpsagenda.browardschools.com, brazoria-county.prod-as.govaccess.org, cams.ocgov.com, cdn.pompanobeachfl.gov, citydocs.cityoforange.org, cms3.revize.com, cobbcounty.org, codelibrary.amlegal.com, codes.ohio.gov, cragenda.broward.org, docs.legis.wisconsin.gov, ecode360.com, employees.pbsc.edu, files.tcrpc.org, fpdcc.com, ftp.costamesaca.gov, ga01000373.schoolwires.net, hollywoodfl.org, jdsupra.com, johnscreekga.gov, law.counselstack.com, lawa.org, legacy.cityofirvine.org, library.municode.com, media.tri-rail.com, meetings.boardbook.org, metro.resourcespace.com, mrsc.org, ohioauditor.gov, pdfs.dadeschools.net, phoenix.municipal.codes, procurement.dadeschools.net, rockdalecountyga.gov, rsccd.edu, thecha.org, torrance.granicus.com, www-admin.mwdh2o.com, www.broward.edu, www.broward.org, www.cityofconroe.org, www.cobbcounty.gov, www.gwinnettcounty.com, www.gwinnettcounty.gov, www.lawa.org, www.mctx.org, www.mdx-way.com, www.mwdh2o.com, www.newportbeachca.gov, www.oklegislature.gov, www.pacodeandbulletin.gov, www.pbsc.edu, www.ppines.com, www.sfrta.fl.gov.

**Open questions**

- Some documents show staff phones, emails or signatures. They are marked in the metro files: decide whether to blank those before posting the files.
- Two official documents sometimes give different limits. The newer one is used and the notes name both.
- Older local policies in Texas still say $50,000, though the state line has been $100,000 since September 1, 2025. Ask the agency if it matters for a real purchase.
