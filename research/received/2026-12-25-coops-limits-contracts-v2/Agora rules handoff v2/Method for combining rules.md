# Method for combining buying rules

Written December 26, 2026, second version. This is research, not legal advice.

This file adds to "How the rules combine - working logic.md", which already gives the ten steps and the six things a rule can do. It covers what that file lacks: the legal route behind a shared contract, the checks a borrowed contract has to pass, how federal money changes the answer, and what happened when the method met 64 real purchases. Where the two differ, see "Changes to the working logic" at the end.

Every statement carries one of these labels.

- **[Law]** The words were read in the official Texas PDF saved in source-pdfs/Texas.
- **[Record]** It was read in a government or co-op document through a page reader that can paraphrase. Check the original before quoting it.
- **[Logic]** It is our own reasoning. It hasn't been proved.
- **[Lawyer]** A Texas procurement attorney should decide it.

Ids such as P12, REG-04 or audit-hays-hgac-2017 point to rows in the files beside this one.

## The main addition: ask which legal route, not just which co-op

"It's a co-op contract" isn't one rule. In Texas there are at least eight ways a local government can use a contract somebody else bid. Colorado and Arizona have their own routes, covered further down. Each comes from a different law, covers different things and needs different paperwork. Agora should store the route on every purchase, because the route decides which of the later checks apply.

| Route | What it lets you use | Law | What it needs | What to watch |
|---|---|---|---|---|
| A. Agreement with another government | Goods and services through another local government, a council of governments, the state or a state agency | Gov't Code 791.025 **[Law]** | An interlocal contract authorized by each governing body, 791.011(d)(1) **[Law]** | Satisfies "the requirement of the local government to seek competitive bids". It doesn't mention federal rules or local approvals |
| B. Cooperative program | Goods or services through another local government or a "local cooperative organization", in Texas or another state | Local Gov't Code 271.101 and 271.102 **[Law]** | Participation. The section says a member "may sign" an agreement | "Local cooperative organization" means an "organization of governments". Whether a privately run co-op fits is open **[Lawyer]** |
| C. Regional council, cities only | "Personal property sold" under a cooperative contract run by a regional planning commission, such as NCTCOG or H-GAC | Local Gov't Code 252.022(a)(12)(D) **[Law]** | An interlocal contract with the council | Reads as goods only. For services, use route A or B **[Logic]**. The county exemption list has no matching line, Local Gov't Code 262.024(a)(9) **[Law]** |
| D. State contracts | Items on a state contract | Local Gov't Code 271.083 **[Law]** | A resolution filed with the Comptroller, plus a $100 yearly fee **[Record]** | The law says "item". Whether pure services count is open **[Lawyer]** |
| E. Federal schedules | GSA schedules, "to the extent permitted by federal law" | Local Gov't Code 271.103 **[Law]** | No membership | Day to day this means IT and security only **[Record]**. The Attorney General said the Texas section has no effect where federal law closes the schedule (JC-0230) **[Record]** |
| F. State technology contracts (DIR) | IT and related services | Gov't Code 2054.0565, read on the official site **[Record]**, and 2157.068 | No membership found | DIR says its dollar tiers bind state agencies and not local governments **[Record]** |
| G. School districts | Only methods that name school districts | Education Code 44.031 | Depends on the method | The Attorney General said a statute outside the Education Code must expressly include school districts (JC-0492). Chapter 271 does **[Record]** |
| H. The agency's own law | Transit, hospital, water, toll and airport bodies | See the next table **[Record]** | Varies | Never assume a city's route or a city's dollar limit applies |

### Texas agencies that aren't cities, counties or schools

These laws were read on the state's site through a page reader, so check the wording before coding it. They show why "Texas is $100,000" is wrong.

| Agency | What its law says | What follows |
|---|---|---|
| DART, Trinity Metro | Transportation Code 452.107 still says $50,000. The 2025 law didn't touch it **[Record]** | Use $50,000 |
| DCTA | Transportation Code 460.406 uses the higher of $50,000 or the city bid limit **[Record]** | Rose to $100,000 with the cities, though DCTA's 2021 manual still says $50,000 |
| NCTCOG | Local Gov't Code 391.0115(d) makes a regional council follow local government rules, city bidding law included **[Record]** | $100,000 looks open to it, though its own page says $50,000 |
| JPS, Parkland | Health & Safety Code 281.049 lets the county court or the hospital board set the rules **[Record]** | No state dollar line. Read the district's policy |
| NTTA | Transportation Code 366.033 tells it to write its own procedures **[Record]** | Its $50,000 line is its own |
| DFW Airport | Transportation Code 22.074 gives a joint board its owner cities' powers. Some revenue-funded airport spending can skip bids, 22.084 and 22.088 **[Record]** | City law is the frame, with exceptions a lawyer should word |
| Water districts | Water Code 49.273 has steps at $25,000 and $150,000 **[Record]** | Not changed in 2025. NTMWD chose $100,000 for itself |

## The steps, with what each one adds

These follow the numbering in the working logic file. Only the additions are given.

**1. Who is buying?** Store the law that governs the agency and not just its type. Use the table above for Texas special agencies. TRWD, a water district, cites the city bidding chapter for its own proposals (P59), and DFW Airport says it mainly follows that chapter (REG-18). An agency's own citation is evidence of which law it follows, but not proof that the citation is right. **[Logic]**

**2. Whose money is it?** Record each fund and its share, and ask again if funding changes later. DCTA approved buses in October 2025 off a Washington State contract, and the federal transit project was shown as selected in November (P44). Funding can arrive after the buying decision. **[Record]**

**3. What is being bought?** Ask one more question for every building job: does the scope include design? State auditors found UNT Dallas used a co-op building contract to buy engineering and architectural services (audit-untd-2022). **[Record]**

**4. What amount counts?** Store the yearly figure, the full-term figure and which of them the rule uses. Bedford's street milling was $36,000 a year but $108,000 with every extension (P05). Local approval limits may also need a running total: Houston ISD had ten co-op projects over $1 million each that hadn't gone to its board (audit-hisd-2025). **[Record]**

**5. Exempt or forbidden?** Do this twice. The first pass covers the purchase itself. The second covers each candidate route, because some bans attach only to the route (see "Route-specific limits"). **[Logic]**

**6. Is there already a contract?** This is its own step and it comes before any co-op. Look for the agency's live contracts first, then ask whether scope, dates, remaining value and funding terms fit. **[Logic]**

**7. Which groups can it use?** This is also its own step. Start from "Co-op memberships.csv", work out the route, then run the eight checks below on the particular contract. Membership opens the door. It doesn't approve the purchase. **[Logic]**

**8. If nothing fits, which process?** No change.

**9. Who approves?** Look for two approvals: one to join and one to buy. DFW Airport, DART, JPS, Denton and Trinity Metro all took separate items to join a program or sign an agreement. Then neighbors differ on the buying vote. Carrollton's council must approve exempt contracts over $50,000 (policy-carrollton-2024), while Addison's manager can buy from an approved co-op "without further Council approval" (policy-addison-2023). Never infer this from region or size. **[Record]**

**10. Give the answer.** Use four verdicts only:

- **Yes.** Every layer was checked and passes.
- **Yes, if.** It passes once the listed steps are done.
- **No.** Name the rule that blocks it.
- **Can't tell yet.** Name the missing fact and who has it.

## Eight checks on a borrowed contract

Run these on the contract itself after membership is shown. The third and fourth are easy to miss.

| # | Check | Why |
|---|---|---|
| 1 | Is the joining agreement signed and in force? | 791.011(d)(1) for route A **[Law]**. Several forms renew yearly and end on 30 days' notice **[Record]** |
| 2 | Is the contract live now, and will it stay live for the whole purchase? | Carrollton requires departments to verify this for the life of the purchase **[Record]** |
| 3 | Did the original bid tell vendors that others might use it? | The Collin County, Denton County and Denton-Celina agreements require that notice (REG-06, REG-08, REG-09) **[Record]** |
| 4 | Did the vendor agree to extend the price? | The same agreements require it. Dallas County asks vendors on each bid (REG-07), and Fort Worth's older form asks afterward (REG-10) **[Record]** |
| 5 | Is this exact item inside the awarded scope? | BuyBoard says that it covers only what it awarded **[Record]** |
| 6 | Did the order really go through the program? | In City of Waco v. CTWP (2021), staff found vendors on BuyBoard but never ordered through it. A competitor's suit survived the city's immunity plea. The court didn't rule the contract void **[Record]** |
| 7 | Are the co-op name and contract number on the quote and the order? | County auditors found none on 40 of 40 sampled Dallas County pick-up orders (audit-dallascounty-2020) **[Record]** |
| 8 | Does the buyer's own policy add anything? | Burleson requires written proof of a competitive price over $50,000 (policy-burleson-512) **[Record]** |

## Route-specific limits

**Architects and engineers.** Section 791.011(h) says an interlocal contract with "a purchasing cooperative" can't be used to buy engineering or architectural services. **[Law]** It bars those two services, not every kind of consulting. Ennis bought a solid waste rate study through HGACBuy (P27), which this ban doesn't plainly reach. Professional services law still has to be checked. **[Logic]**

**Construction above $50,000.** Section 791.011(j) needs written certification by "a person designated by the local government" that plans aren't required or have been prepared. **[Law]** Three details matter:

- The limit stayed at $50,000 when the bidding limits moved to $100,000 on September 1, 2025. Don't raise every $50,000 in the database.
- For this rule, a purchasing cooperative is a group that governments join as members and whose manager "receives fees from members or vendors". **[Law]** So a plain city-to-city agreement with no fee seems to fall outside it, and so may Tarrant County's program, where no fee was found. TXShare vendors paid a fee in the one contract read, so TXShare seems to fall inside. **[Logic, Lawyer]**
- The rule speaks of a cooperative "under this chapter", meaning chapter 791. Whether it reaches a program joined only under chapter 271 is open. The safe default is to ask for the certificate every time. **[Lawyer]**

**Private hospital groups.** JPS buys through Vizient (P55). That isn't a route a city or county should be shown. **[Logic]**

## Federal money: a second, separate test

Passing the Texas test says nothing about the federal one. Run both and show both.

1. **General grant rule.** Written procedures have to be consistent with state, local and tribal law, 2 CFR 200.318(a). Agreements between governments are encouraged, and documented purchases using them can meet the competition rules, 200.318(e). The page read was current to October 23, 2026. **[Record]** The working word is "documented". **[Logic]**
2. **The buyer carries the risk.** The Homeland Security inspector general recommended disallowing $1,473,045 that Hays County spent through H-GAC contracts, because H-GAC's experience demands far exceeded the county's need and outreach steps were missed. The final outcome wasn't confirmed (audit-hays-hgac-2017). NCTCOG is the same kind of body, but the report says nothing about TXShare. **[Record]**
3. **Read the contract, not the badge.** BuyBoard's January 2026 advisory warns members against relying on a general statement that a co-op, contract or vendor is "compliant". HGACBuy says that, for pre-qualified pools bought with federal money outside an emergency, members must let unlisted contractors bid. **[Record]** So never store one "federal OK" flag per co-op. Store it per contract. **[Logic]**
4. **Transit money is stricter.** FTA's Circular 4220.1G has applied since February 18, 2025. We read pages V-29 to V-35. **[Record]**
   - **A state or local government's contract:** allowed, if every federal clause and certificate is in the contract or the order (US-FTA-03).
   - **Interstate purchasing schedules:** not allowed, except for buses, rail cars and the equipment they need to run (US-FTA-02, US-FTA-04).
   - **Taking over another agency's spare contract rights:** allowed with checks on price, quantity and federal terms. Added scope or quantity counts as a new contract without competition (US-FTA-06).
   - **GSA schedules:** only for IT, security and similar equipment, or disaster recovery (US-FTA-07).

   The circular describes an interstate schedule as one that several states create together. Whether a Texas-led contract on a national platform counts wasn't answered. **[Lawyer]**
5. **Local rules may add to it.** Plano ISD requires three quotes with federal money even from an awarded co-op vendor (policy-planoisd-2024). **[Record]**

Default: federal money plus someone else's contract gives "Can't tell yet" until the contract's own federal documents are attached. For transit money and an out-of-state contract that isn't for vehicles or related equipment, lean "No". **[Logic]**

## Colorado and Arizona

The ten steps and the eight contract checks carry over. What changes is which layer decides. All of this comes from "Colorado and Arizona rules.csv", and most of the Colorado text was read on publisher copies. **[Record]**

**Colorado: start with the local code.** The state Procurement Code doesn't bind cities, counties or schools unless they adopt it (C.R.S. 24-101-105). A local government may use co-op contracts "as permitted by" its own code (24-110-201(5)). So there is no Texas-style state rule that a co-op satisfies. The city or county document decides, and with no local rule the answer is "Can't tell yet". State law still sets a few lines for construction: $5,000 or more for city public works (31-15-712), $120,000 or more for special districts (32-1-1001). Whether the first one binds home-rule cities is open. **[Lawyer]**

**Arizona: separate the state code from local rules.** The Arizona Procurement Code doesn't bind local governments by itself (A.R.S. 41-2501). Its co-op section lets any public unit use another's contract without repeating the state's bidding steps, and leaves each buyer responsible for its own compliance (41-2632). For the rest, the type of agency decides:

- **Cities:** no state dollar limit for goods was found. The charter and code decide.
- **Counties:** sealed bids above $10,000, unless the board of supervisors adopted the state's $100,000 (11-254.01). Look for that vote.
- **School districts:** rules start above $100,000. Three written quotes start at $15,000 since July 1, 2026, up from $10,000. A district must do its own due diligence on every co-op contract (R7-2-1191). State auditors found two small districts without that paperwork.
- **Construction and design:** Title 34 applies, and the agency that ran the co-op bid must have selected on qualifications (41-2632(G)).
- **Contract clauses:** conflict of interest, Israel boycott at $100,000 or more, forced labor and E-Verify.

| Question | Texas | Colorado | Arizona |
|---|---|---|---|
| Does state bidding law bind a city buying goods? | Yes, above $100,000, unless its charter differs | No. Local code decides | None found. Charter and code decide |
| What does a co-op contract satisfy? | State bidding law | Whatever the local code says | The state code's bidding steps, if the local code follows them |
| The region's own group | TXShare, Tarrant County, Collin forum | MAPO | SAVE |
| Main special case | Transit agencies stay at $50,000 | Construction lines are far lower | School due diligence, counties at $10,000 |

**Two regional groups work differently from a national co-op.** SAVE and MAPO run no catalog of their own. One member bids, and others may use the contract if the original bid said so. So checks 3 and 4 under "Eight checks on a borrowed contract" matter more there than for Sourcewell or OMNIA. **[Record]**

## When rules disagree

The working logic file covers state against local. These cases come from the records.

- **Old local limit, new state limit.** Many manuals still tie council votes and price checks to $50,000. S.B. 1173 raised the state limit but didn't rewrite local policy. Keep the local rule until the agency changes it. **[Logic]**
- **Purchases before September 1, 2025** keep the $50,000 rule. The act applies only to later purchases (section 11). **[Record]**
- **Two documents from one program disagree.** TXShare's site still advertises Sourcewell access, while NCTCOG's November 19, 2026 agenda lists that partnership as "Ending" (REG-02). Take the newer official record, and show the conflict. **[Logic]**
- **A failed exemption costs a county more.** An Attorney General opinion says that a county contract awarded outside the Purchasing Act may be voided by a court and that the auditor can't approve claims on it (GA-0247). It isn't about co-ops, so applying it here is our inference. **[Lawyer]**
- **Silence.** If a public memo doesn't mention a price check, say "not stated". Don't say it was skipped. **[Logic]**

## Worked examples from real purchases

These show what the method would ask. They don't say that anyone broke a rule. Most come from agendas, so the purchasing file may hold what the public record leaves out.

**Burleson radios, $100,893.89, February 2026 (P12).** The city used Fort Worth's Motorola contract, which its memo ties to an H-GAC contract. The amount is $893.89 over the state line. The method finds two layers, Burleson to Fort Worth and Fort Worth to H-GAC, and asks for the agreement behind each. The memo doesn't explain how they connect. Verdict: **Yes, if** both links are shown.

**DCTA buses, up to $2,395,900, October 2025 (P44).** The contract belongs to Washington State and the money became part federal. The method moves to the transit test. Buses are rolling stock, which is the one interstate opening FTA describes, so this may pass. DCTA's own limit was $100,000 by then, because its law follows the city limit. Verdict: **Can't tell yet** without the contract's federal clauses and quantities.

**Bedford library awning, $64,151, October 2024 (P08).** This was construction through TIPS with federal recovery money, before the limit rose. Three checks fire together: the $50,000 state line that applied then, the construction certificate and the federal layer. A simple dollar table would show one. Verdict: **Can't tell yet**.

**Fort Worth custodial services, $1.2 million a year, January 2025 (P29).** The agenda says an interlocal agreement was used but not whose. Verdict: **Can't tell yet**, and the missing fact is the source contract.

**Denton and Burleson EMS supplies (P22, P11).** Both used Midlothian's award. The method asks for each city's own agreement with Midlothian, then for notice and vendor consent in Midlothian's bid. One city's right to use a contract doesn't pass to the next. Verdict: **Yes, if**.

## What testing changed

The 64 purchases are in "Test purchases.csv" with the answer the method gives and what the record doesn't show. This was a desk test against public records, and no agency has confirmed an answer. The verdicts were set by a simple rule and not by a lawyer.

After the laws for transit, hospital, water and regional agencies were read, 13 answers moved from "Can't tell yet" to "Yes, if". The method now gives "Yes, if" for 52 and "Can't tell yet" for 12. It never reached a plain "Yes", because no public record held every piece of proof. Of the 42 that used someone else's contract, 15 records gave no contract number and 27 cited no law. **[Record]** That tells you what Agora has to ask the user for. The cases that broke the first version were these:

- **One purchase, several co-ops** (P37, P46). Test each line and each contract, then combine.
- **A contract on top of a contract** (P12, and any TXMAS contract). Follow the chain to the body that ran the competition.
- **An unnamed source contract** (P29). This needs its own verdict and can't count as a pass.
- **Added scope or money on an old contract** (P19, P28). Treat an amendment as a new question about scope, funding and approval.
- **An own bid number and a co-op number together** (P57). Store both and ask which one the purchase relies on.
- **Buyers outside city and county law** (P34 to P36, P44 to P46, P50 to P59, P63 and P64). The method now uses the agency's own law. Only the 9-1-1 district's (P53, P54) is still unread.
- **Buying from the council of governments itself** (P20). Denton bought aerial imagery from NCTCOG by agreement. That isn't TXShare, so don't count it as TXShare membership.

## Fitting this to Agora's rule records

As its notes describe it, Agora stores who a rule covers, up to what amount, who approves, the source, and whether it adds to or overrides others. That shape works for dollar limits. It can't express most of this file, so I'd add these fields:

| Field | Why |
|---|---|
| Route (A to H) | Decides which bans and checks apply |
| Trigger: funding, category, route | Most of these rules fire on something other than amount |
| Effect | Requires, exempts, replaces, adds a step, forbids, decides a conflict |
| What it satisfies | State bidding only, or something wider |
| Limit included or not, and what the amount counts | $100,000 exactly gives different answers for cities and schools |
| Effective from and to | The same purchase changes answer on September 1, 2025 |
| Evidence needed | The agreement, certificate, price check or contract number |
| Status and date read | Confirmed, partly checked, lead only |

Membership and contracts aren't rules, so they belong in their own tables, joined on the agency id used in all of these files.

## Changes to the working logic file

These are the places where I'd correct or narrow it.

1. **Step 5 should run twice.** Route bans can't be checked before the route is known.
2. **TX-INTER-03 is narrower than "professional services".** It names engineering and architecture, and it may not reach programs joined only under chapter 271.
3. **TX-INTER-04 needs its definition of a purchasing cooperative.** Without the fee test, Agora would ask for the certificate on ordinary city-to-city agreements as if the law plainly required it.
4. **TX-CITY-04 should be marked goods only.** The law says "personal property".
5. **DIR needs a second citation.** TX-COOP-05 rests on chapter 2157. Gov't Code 2054.0565 says separately that a political subdivision using a DIR contract satisfies other competitive bid laws. It is now in the rules file as TX-COOP-06.
6. **Four membership facts should become five.** Add "ordered through it correctly", because of the Waco case.
7. **Membership in NCTCOG isn't membership in TXShare.** TXShare's own FAQ says NCTCOG membership isn't required, and it has its own agreement.

## Where a lawyer is needed

1. Do 791.011(h) and (j) reach contracts joined only under chapter 271?
2. Is a privately run co-op with public lead agencies a "local cooperative organization", or does the purchase rest on the lead agency being a local government?
3. Is online registration, as OMNIA allows, enough where 791.011(d)(1) calls for governing-body authorization?
4. Does a Texas-led contract on a national platform count as interstate for transit money?
5. Does a state contract cover services, given that 271.083(b) says "item"?
6. Which home-rule charters in the region change the state bidding rules? McKinney's policy cites section 50 of its charter, which is a place to start.
7. In Colorado, does the $5,000 public works rule bind home-rule cities?
8. In Arizona, is there any state dollar limit for city purchases of goods?
