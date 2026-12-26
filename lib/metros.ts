// The metro areas Agora is reading local rules in, and the governments in each, from the directory. A person starts from
// their metro, then their agency: one Agora hasn't read still gets federal and state law, and is marked as not read. A
// government moves to the read list by itself once its rules are in lib/local-rules.ts. Server only, for the directory.

import { govSlug } from "./buy-routes";
import { directoryRows } from "./directory";
import { heldPolicy, LOCAL_POLICIES, type LocalPolicy } from "./local-rules";
import type { EntityType } from "./types";

export interface Metro {
  id: string;
  name: string;
  state: string;
  /** What lib/local-rules.ts calls it. */
  policy: LocalPolicy["metro"];
  /** The metropolitan statistical area's counties, as OMB delineates it (Bulletin 23-01, July 2023). */
  counties: string[];
  /** Cities in it whose county the directory doesn't give. */
  also: string[];
}

const list = (s: string) => s.split(" ");
export const METROS: Metro[] = [
  { id: "dallas-fort-worth", name: "Dallas–Fort Worth", state: "TX", policy: "Dallas", counties: ["Collin", "Dallas", "Denton", "Ellis", "Hunt", "Johnson", "Kaufman", "Parker", "Rockwall", "Tarrant", "Wise"], also: [] },
  { id: "denver", name: "Denver", state: "CO", policy: "Denver", counties: ["Adams", "Arapahoe", "Broomfield", "Clear Creek", "Denver", "Douglas", "Elbert", "Gilpin", "Jefferson", "Park"], also: list("denver aurora lakewood thornton arvada westminster castle-rock broomfield commerce-city parker littleton northglenn wheat-ridge black-hawk westminster-public-schools") },
  { id: "phoenix", name: "Phoenix", state: "AZ", policy: "Phoenix", counties: ["Maricopa", "Pinal"], also: list("phoenix mesa gilbert scottsdale peoria tempe buckeye avondale queen-creek maricopa casa-grande apache-junction el-mirage florence coolidge eloy paradise-valley tolleson wickenburg cave-creek") },
];

export interface MetroAgency {
  id: string;
  name: string;
  entity: EntityType;
  /** People, or students for a school district. */
  size: number;
  read: boolean;
}

const KINDS: EntityType[] = ["county", "municipality", "school_district"];
const kept = new Map<string, MetroAgency[]>();

const held = (m: Metro, name: string) => heldPolicy({ name, state: m.state });

/** A metro's cities, counties and school districts, largest first. A record needs a Census id, which leaves out charter
 * schools and city departments the co-op rosters name. Water, transit and college districts are in it once they are read. */
export function agenciesIn(m: Metro): MetroAgency[] {
  const had = kept.get(m.id);
  if (had) return had;
  const rows = directoryRows(m.state);
  const out = rows
    .filter((r) => (KINDS.includes(r.entity_type) && r.ids?.census) || heldPolicy({ name: r.name, state: m.state }))
    .filter((r) => {
      if (heldPolicy({ name: r.name, state: m.state })?.metro === m.policy) return true;
      if (m.also.some((x) => r.id === `gov_${m.state.toLowerCase()}_${x}`)) return true;
      if (r.entity_type === "county") return m.counties.some((c) => r.name === `${c} County`);
      return (r.county ?? "").split("/").some((c) => m.counties.includes(c.trim()));
    })
    .map((r) => ({ id: r.id, name: r.name, entity: r.entity_type, size: r.population ?? r.enrollment ?? 0, read: Boolean(heldPolicy({ name: r.name, state: m.state })) }))
    // A read government the directory has no record of, such as a council of governments, is still in the list.
    .concat(readIn(m).filter((p) => !rows.some((r) => heldPolicy({ name: r.name, state: m.state }) === p)).map((p) => ({ id: `${m.state.toLowerCase()}.${govSlug(p.agency)}`, name: p.agency, entity: p.entity, size: 0, read: true })))
    // Two records for one read government show once.
    .filter((r, i, all) => !r.read || all.findIndex((x) => x.read && held(m, x.name) === held(m, r.name)) === i)
    .sort((a, b) => b.size - a.size || a.name.localeCompare(b.name));
  kept.set(m.id, out);
  return out;
}
export const readIn = (m: Metro) => LOCAL_POLICIES.filter((p) => p.metro === m.policy);
/** The metro a government is in. */
export const metroOf = (state: string, name: string): Metro | null => METROS.find((m) => m.state === state && (heldPolicy({ name, state })?.metro === m.policy || agenciesIn(m).some((x) => x.name === name))) ?? null;
