# How the rules combine: working logic

**Read this first:** "Method for combining rules.md" is the later, fuller version. Where the two differ, follow that one. This file is the short introduction.

Written December 25, 2026, and updated December 26. This records the reasoning so far, including parts that are not settled.

- **[Law]** means it was read in the source named.
- **[Logic]** means it is our design reasoning.
- **[Open]** means it needs checking or a lawyer.

Rule ids refer to "Texas rules read from the statutes.csv" and "Colorado and Arizona rules.csv". The examples below are Texas. Don't carry them to another state: in Colorado the local code decides whether a co-op contract replaces a bid (CO-03), and Arizona school districts must check each co-op contract themselves (AZ-35).

## The main idea

A purchase does not have one rule. Several layers apply at once, and each rule does one of six things. Store which one, because "the strictest rule wins" is not enough. **[Logic]**

| What a rule does | Example |
|---|---|
| Requires a process | A Texas city must run a formal process above $100,000 (TX-CITY-01) |
| Exempts | Sole source and professional services are outside the city bid law (TX-CITY-03) |
| Replaces a requirement | Buying through a co-op satisfies the state bid requirement (TX-COOP-02) |
| Adds a step | A city contacts two HUBs between $3,000 and $100,000 (TX-CITY-02) |
| Forbids | No architects or engineers through a purchasing co-op (TX-INTER-03) |
| Decides a conflict | School purchasing law prevails over other purchasing laws (TX-SCHOOL-02) |

The most useful finding so far: the Texas co-op law satisfies "any **state** law" requiring competitive bids. It does not say that it satisfies the agency's own policy, council approval or federal grant rules. **[Law for the text; Logic for the consequence]** So a co-op purchase still has to pass the local and federal layers.

## The order of the steps [Logic]

1. **Who is buying?** Agency, type and state. Type matters: a city, a county, a school district and a water district have different laws and amounts.
2. **Where does the money come from?** Local funds, state grant, federal grant, transit money, bonds. Federal money adds a layer and does not remove the others.
3. **What is being bought?** Goods, services, professional services, construction, technology, school buses. Some categories leave the normal path completely.
4. **What amount counts?** See "Counting the amount" below.
5. **Is it exempt or forbidden?** Check before any threshold. Record who must grant the exemption: a county exemption needs a commissioners court order (TX-COUNTY-03), while the city list applies by itself (TX-CITY-03).
6. **Does the agency already have a contract for it?** Check scope, dates, remaining value and who may use it.
7. **Which co-op or shared contracts can it use?** Needs all four: legal authority, membership or agreement, a live contract that covers the item, and no rule from another layer that blocks it.
8. **If none fits, which process applies?** Direct purchase, quotes, or a formal bid or proposal, from the state and local amounts together.
9. **Who approves?** Approval is separate from competition. A co-op purchase can skip bidding and still need a council vote.
10. **Show the answer** with each layer, the rule that decided it, its source, its date and what is not known.

## When rules disagree

- **Local stricter than state:** follow the stricter local amount. An agency can set a lower bid limit for itself. **[Logic; confirm by state]**
- **Local looser than state:** state law usually controls, but not always. In Texas, a home-rule city's charter wins over the city bid law where the two conflict, unless the council has chosen otherwise (TX-CITY-07). So the $100,000 state limit is not final for a home-rule city until its charter has been checked. **[Law]** An ordinance or policy is not a charter, so don't give it the same power. **[Logic]** Other states: return "needs review" until their rule is read. **[Open]**
- **A law says it prevails:** use it. Examples: TX-CITY-07, TX-SCHOOL-02, TX-WORKS-01.
- **Federal money:** run the federal rules alongside. The agency's own written procedures have to be consistent with state, local and federal rules (US-GRANT-01).
- **Local policy older than a state change:** keep both and flag it. Texas moved cities and counties to $100,000 on September 1, 2025. A page that still says $50,000 may be a real stricter policy or simply old.
- **No rule found:** say "not found". Never treat silence as permission.

## Counting the amount

This is where wrong answers will come from.

- "More than $100,000" (cities and counties) is not "$100,000 or more" (school districts). At exactly $100,000 the answers differ. **[Law]**
- The basis differs too: per contract for cities and counties, total over 12 months for school districts, total contract value including renewals for state agencies. **[Law and state guide]**
- Splitting a purchase to stay under a limit does not work. Counties add the pieces together (TX-COUNTY-02).
- At exactly $100,000 a Texas city is under neither TX-CITY-01 ("more than") nor TX-CITY-02 ("less than"). It is a good boundary test.

## Co-op membership: five different facts

Keep these apart, with proof and a date for each. **[Logic]**

1. **Eligible:** the co-op lets this type of agency join.
2. **Listed:** the agency is on the co-op's member list.
3. **Agreed:** there is a signed agreement or a governing body's vote.
4. **Bought:** the agency has actually purchased through it.
5. **Ordered correctly:** the order went through the program and carries its contract number. In City of Waco v. CTWP (2021), staff found vendors on a co-op site but did not order through the co-op, and a competitor's lawsuit survived.

Texas law makes this matter. An interlocal contract must be authorized by each governing body (TX-INTER-02), and joining the state program needs a resolution (TX-COOP-04). Being on a list is good evidence, not proof of the agreement. "Not found" is not "not a member".

Some councils of governments run co-ops themselves. Texas law names them directly as parties that can make purchasing agreements (TX-INTER-01).

## Worked examples (invented purchases)

**1. City, $400,000 fire truck, local money, through a co-op.**
Over $100,000, so a formal process would normally apply. A valid co-op purchase satisfies the state bid law. Still needed: proof of membership or agreement, a live contract covering the truck, the city's own co-op policy, and the city's approval level.

**2. School district, $100,000 of furniture over a year.**
The school rule applies at $100,000 or more, so a listed method is required. An interlocal contract is one. If co-op contracts are used and are worth $25,000 or more, fees must be reported to the board.

**3. City, $80,000 design contract with an architect, through a co-op.**
Forbidden through a purchasing co-op (TX-INTER-03). It also can't be chosen on price (TX-PROF-01). The answer is a qualifications-based selection, whatever the amount.

**4. City, $60,000 roof repair through a co-op.**
Under $100,000, but construction through a co-op above $50,000 needs the written certification (TX-INTER-04). A simple dollar table would miss this.

**5. Transit agency, buses, federal transit money, through a co-op.**
State law may be satisfied, and FTA allows buses from any state's co-op contract if local rules and the state holding it allow that (US-FTA-04). Answer "Yes, if" the federal clauses and Buy America certificate are in place. For anything other than vehicles and the equipment they need, an interstate schedule isn't allowed (US-FTA-02).

## Not settled

1. Whether a Texas-led contract on a national co-op platform counts as an interstate schedule for transit money. The circular itself has now been read (US-FTA-02 to US-FTA-07).
2. Whether federal grant auditors accept a co-op's own competition as enough, and what the agency has to keep on file.
3. Which Texas home-rule cities have charter provisions that change the state bid rules. Section 252.002 lets the charter win. No city's charter has been read for this yet.
4. Which co-ops count as a "local cooperative organization" under 271.101. The definition says an organization of governments. National co-ops run by a lead agency or a private company may rely on a different legal path.
5. Texas transit, hospital, toll road and regional agencies have their own laws. These have now been read (TX-TRANSIT, TX-HOSP, TX-TOLL and TX-REGIONAL rules). The 9-1-1 district's law has not.
6. Whether a co-op contract's own terms limit who can use it, by region, date or volume.
7. What agencies do in practice compared with what their policies say. Council agendas and audits are the place to look.
