# What the 50-state co-op lists added to Agora, December 26, 2026

The package is `2026-12-26-50-states`. `npm run load:states` wrote it to `seed/coops/all-states.json.gz`: 161 co-ops and programs, 22,753 agencies and 28,676 pairs. Nothing already on file was changed or removed. No one has checked whether any of these agencies is eligible, and a name that isn't on a list is "not found on the list", never "not a member".

## What each kind of list counts for

Only a published member list or a list of signed agreements shows that an agency belongs. An agreement with one other government is shown as that, not as a co-op. A row is a lead when the list is from before 2023, when the package calls it a lead, or when the name could mean two governments.

| The list | Shown as a yes | Kept as a lead |
|---|---|---|
| A member list the co-op publishes | 16,685 | 3,796 |
| A list of signed agreements | 2,829 | 215 |
| An agreement with one other government | 281 | 521 |
| A buyer or participant in a bid | 0 | 2,967 |
| Belongs to the group, use of its contracts not shown | 0 | 684 |
| A contact or possible member | 0 | 216 |
| A group whose members may use the contracts | 0 | 171 |
| A user of an ordering system | 0 | 115 |
| Runs bids for the program | 0 | 75 |
| A shared-use clause | 0 | 69 |
| Placed in a region by law | 0 | 52 |

76 pairs were already checked by hand in the metro research. Both sources agree on all 76, and the row checked by hand is the one shown.

## Names not tied to one government

14,337 of the 22,753 names match one record in Agora's directory, and 8,416 don't. 455 fit more than one government, so they are tied to none. For the other 7,961 no record fits. `state-coop-names-not-matched.csv` lists all of them.

| Kind, for the 7,961 with no record | Names |
|---|---|
| Special district or other | 2,497 |
| School district | 1,695 |
| Nonprofit or private | 1,555 |
| City or town | 625 |
| Unknown | 527 |
| State agency | 440 |
| County | 274 |
| College or university | 264 |
| Tribe | 84 |

Many aren't governments a buyer would pick: nonprofits, charter schools, police departments and county offices listed under their own names. Some are, under a name the matching doesn't recognize, such as "Juneau, City & Borough of".

## State limits come first

A membership changes the order of the options and the line that says how Agora knows. It never decides whether a purchase is allowed. The guard case `memberships.guard.state-first` puts a listed agency in four states with limits of their own.

| State | What has to show |
|---|---|
| Mississippi | Only co-op contracts the state purchasing office has opened |
| Hawaii | An agreement, and the policy board's rules |
| Nevada | No co-op for work that needs a contractor's license |
| New York | Another government's contract doesn't cover public works such as paving |

## What is still missing

- The agencies the package marks to check by hand (1,282 rows in its "Agencies to check by hand.csv").
- A member list for OMNIA Partners and TIPS, where Agora has found no open one. An agency there shows as not checked unless another record names it.
- Lists with no date, which say so on the page.
