// Finds the directory record for each name on the regional co-ops' member lists (seed/coops/member-lists.json), so that
// lib/memberships.ts can say who is on them. The names are kept as the co-op prints them:
//   npm run import:member-lists
//
// A name matches only a record of the same kind (a city never matches a county), and a name with no match, or whose match
// is another kind of government, is printed and left without one. Put a match made by hand in `by_hand`, and a
// name that two governments share in `shared_names`, with both records: each is then a lead, never a yes.

import { readFileSync, writeFileSync } from "node:fs";
import { findGovernment, getGovernment } from "../lib/directory";
import type { MemberList } from "../lib/memberships";

const FILE = "seed/coops/member-lists.json";
const lists = JSON.parse(readFileSync(FILE, "utf8")) as Record<string, MemberList>;

const KINDS: [RegExp, string[]][] = [
  [/^(city|town) of /i, ["municipality"]],
  [/ county(, [a-z]{2})?$/i, ["county"]],
  [/ isd$/i, ["school_district"]],
  [/\b(college|university)\b/i, ["higher_education"]],
];

for (const [coop, list] of Object.entries(lists)) {
  const missing: string[] = [];
  for (const m of list.members) {
    if (list.shared_names[m.name]) {
      m.id = null;
      missing.push(`${m.name} (${list.shared_names[m.name].length} records share the name)`);
      continue;
    }
    const by = list.by_hand[m.name];
    if (by !== undefined) {
      if (by && !getGovernment(by)) throw new Error(`${coop}: ${m.name} is matched by hand to ${by}, which isn't in the directory`);
      m.id = by;
      continue;
    }
    const [, name, state] = /^(.*), ([A-Z]{2})$/.exec(m.name) ?? [null, m.name, list.state ?? "TX"];
    // A bare name under a heading is looked up as that kind: "Denton" under counties is Denton County.
    const gov = findGovernment({ name: m.kind === "county" ? `${name} County` : m.kind === "municipality" ? `City of ${name}` : name!, state: state! });
    const kinds = m.kind ? [m.kind] : KINDS.find(([re]) => re.test(name))?.[1];
    m.id = gov && (!kinds || kinds.includes(gov.entity_type)) ? gov.id : null;
    if (!m.id) missing.push(gov ? `${m.name} (found only ${gov.name}, ${gov.entity_type})` : m.name);
  }
  console.log(`${coop}: ${list.members.length} names, ${list.members.filter((m) => m.id).length} matched. Not matched:\n  ${missing.join("\n  ")}`);
}
writeFileSync(FILE, `${JSON.stringify(lists, null, 1)}\n`);
