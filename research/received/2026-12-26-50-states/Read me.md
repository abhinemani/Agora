# Co-op members and buying rules, all states

Gathered December 25 and 26, 2026. This is research, not legal advice. It is **not complete**: "What is missing" below says what isn't here and why.

## The short version

Every state and DC has been searched for its buying rules and its cooperative purchasing groups. The co-op side holds 28,676 agency and group pairs for about 22,750 agencies, taken from 164 lists. It is strong where a co-op publishes its members (Washington, New Jersey, Minnesota, Pennsylvania, Missouri, Oregon, Arizona) and empty where none does. The rules side holds 1,106 rows, about two thirds of them read in the law itself.

## Files

The two main tables use the same columns as the metro files for Dallas-Fort Worth, Denver and Phoenix, so they load the same way and join on `agency_id`. Where an agency or group is in both sets it has the same id: 122 agencies matched. 75 pairs appear in both, and the metro row is the better one, so keep it. A few metro agencies with unusual names, such as Valley Metro, may not have matched.

| File | Rows | What it is |
|---|---|---|
| Co-op memberships - all states.csv | 28,676 | One row for each agency and group. Same columns as Co-op memberships.csv |
| Agencies - all states.csv | 22,753 | Every agency named on a list. Same columns as Agencies.csv, and matched metro agencies keep their ids |
| Co-ops.csv | 368 | Each group: who runs it, who may join, what a member signs, fee, member list, list date |
| State buying rules.csv | 1,106 | Rules with amount, citation, link and status. The Texas columns plus state, agency group, quote and link. Texas and federal rows are copied from the earlier Texas file |
| State by state answers.csv | 50 | The five questions answered in plain words, with each state's gaps. Texas is in the earlier files |
| Agencies to check by hand.csv | 1,282 | Names a person should look at before relying on them, and why |
| Member lists to get by hand.csv | 16 | Lists that exist but couldn't be copied here, in order of value |
| Second check of rules.csv | 66 | Rules read again by a second reader |
| Sources.csv | 1,206 | Every page used |
| Pages that failed or refused.csv | 47 | Pages that would not open for the rules work. Failed co-op pages are in the notes in Co-ops.csv |

## How far to trust it

**Memberships.** The `listed` column says what kind of list a name came from. Don't collapse these into "member":

| What `listed` says | Pairs | Reading |
|---|---|---|
| On the published member list | 20,481 | The co-op says it is a member |
| On a list of signed agreements | 3,044 | Stronger: an agreement exists |
| Named as a buyer or participant | 2,967 | It took part in one bid or season, such as road salt. Not a membership roll |
| Two-way agreement | 802 | An agreement with one city, county or university. Not a shared group |
| Member of a service agency or council | 684 | Use of its contracts isn't shown |
| Contacts, state system users, may-use lists, shared-use clauses, lead agencies, regions set by law | 698 | Weak. Treat as background |

`status` is "partly checked" for 25,484 pairs, meaning a list was read once. It is "lead only" for 3,192, because the list is old, the kind of list is weak, or the name doesn't settle which agency it is. Nothing is marked "confirmed". A name that isn't here is "not found on the list", never "not a member". The `eligible` column says "not checked" throughout; use `who_may_join` in Co-ops.csv.

**How names were copied.** The lists were read through a page reader and typed out. As a spot check, 29 saved names from four large lists were looked up again on the source and all 29 were there, while 8 invented names were correctly not found. That tests names saved, not names missed. When a name was tidied, the original is in `note` as "Printed as".

**Matching.** Names were matched across lists by rule. The same agency can still appear twice under different spellings, above all for schools and special districts, so the agency count runs high. Agency types were often chosen from the name.

**Rules.** 719 rows were read in the law, 313 in an official manual or another summary, 22 are search results only, and 52 record that nothing was found. "Read in the law" includes 183 rows overall from legal publishers' copies, marked "unofficial copy of the law" in `source_kind`, some a year or two old. Quotes came through a page reader, so check the original before quoting. In the second check, the second reader reached the same dollar amount or the same co-op rule on the rows compared, and 8 rows carry a caution. Four of those were reworded.

## Things that would trip up software

- **Limits that change within days.** On January 1, 2027 Pennsylvania's local bid limit goes from $24,500 to $25,200 and California's school limit from $119,100 to $123,500. Both years are in the table.
- **Recent changes that older guides miss.** Kansas county construction ($100,000 from July 2026), Nebraska cities ($90,000 from July 2026), Wisconsin public works ($50,000 from April 2026), Georgia public works ($250,000 from July 2025), Idaho ($250,000 from 2025). Oklahoma's rewrite starts November 1, 2027.
- **Many states set no limit for cities or counties.** A blank amount with "no statewide figure found" means the local code decides. It doesn't mean there is no limit.
- **Co-op rules differ sharply.** Mississippi needs a state-certified office and state approval of the contract. Hawaii needs notice before the outside contract is awarded. Nevada bars co-ops for work needing a contractor's license. New York's piggyback law can't be used for public works. Massachusetts co-op buying covers supplies. Idaho and Pennsylvania are broad. Louisiana changed on August 1, 2026.
- **Home rule can switch the state rule off.** This was read for New Mexico, North Dakota and Utah among others, and is unsettled in several states. See q3 in the answers file.

## What is missing

1. **Left out on purpose.** Sourcewell, BuyBoard, HGACBuy, Choice Partners and 1GPA members, because Agora may already hold them. Co-ops.csv says where the first three lists are; no list was found for Choice Partners or 1GPA. OMNIA, TIPS and NCPA publish no list that was found.
2. **Lists that exist but couldn't be copied.** See Member lists to get by hand.csv. Texas SmartBuy, the end of Minnesota's list (part of T to Z) and Ohio's state co-op matter most.
3. **States with no member names from a co-op of their own.** Alaska, Kansas, Nebraska, Nevada, North Dakota, Oklahoma, Rhode Island, South Carolina, Tennessee, Utah, West Virginia and Wisconsin. Their agencies show up only through neighbors' lists. For most, no public list was found in a few searches, which doesn't prove there isn't one. Of 368 groups, 184 have no public list that was found.
4. **Partial lists.** Massachusetts Higher Education Consortium (municipal names stop at about "Ma"), LaMATS (12 names), the Bay Area chemical bid (46 of 59), and Pennsylvania's COSTARS and Michigan's MiDEAL, where only road salt buyers were found.
5. **Local rules.** City charters, city codes and county policies weren't read. The metro research covers those for the big metros.
6. **Rules gaps by state.** The `gaps` column in the answers file names them. The largest are special districts in most states, and inflation-adjusted construction limits in Arizona, Florida, Iowa and Utah.
7. **What agencies bought.** Apart from bid participants, no purchases were looked up.

The page-reading limit and the budget for this work decided where it stopped, which is why smaller co-ops and second searches in the quiet states weren't pursued.

## Where to look next

1. Get the first four lists in Member lists to get by hand.csv. Each is a click or two in an ordinary browser.
2. Load the published member lists and signed agreements first. Load road salt and bid participants separately, as evidence of use.
3. Work through Agencies to check by hand.csv for the states you launch in.
4. For a new state, read its row in State by state answers.csv, then open the law behind each limit once more before showing it as confirmed.
