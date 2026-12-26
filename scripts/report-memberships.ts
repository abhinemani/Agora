// Prints the co-op table's counts for a metro, for each kind of proof:
//   npm run report:memberships              (Dallas-Fort Worth)
//   npm run report:memberships -- denver

import { membershipCounts, metroAgencies } from "../lib/memberships";

const metro = process.argv[2] ?? "dallas-fort-worth";
const c = membershipCounts(metroAgencies(metro));
console.log(`${metro}: ${c.agencies} agencies, ${c.pairs} agency and co-op pairs`);
console.table(c.facts);
console.table(c.byCoop);
