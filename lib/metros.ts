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
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();
export const METROS: Metro[] = [
  { id: "dallas-fort-worth", name: "Dallas–Fort Worth", state: "TX", policy: "Dallas", counties: ["Collin", "Dallas", "Denton", "Ellis", "Hunt", "Johnson", "Kaufman", "Parker", "Rockwall", "Tarrant", "Wise"], also: [] },
  { id: "denver", name: "Denver", state: "CO", policy: "Denver", counties: ["Adams", "Arapahoe", "Broomfield", "Clear Creek", "Denver", "Douglas", "Elbert", "Gilpin", "Jefferson", "Park"], also: list("denver aurora lakewood thornton arvada westminster castle-rock broomfield commerce-city parker littleton northglenn wheat-ridge black-hawk westminster-public-schools") },
  { id: "phoenix", name: "Phoenix", state: "AZ", policy: "Phoenix", counties: ["Maricopa", "Pinal"], also: list("phoenix mesa gilbert scottsdale peoria tempe buckeye avondale queen-creek maricopa casa-grande apache-junction el-mirage florence coolidge eloy paradise-valley tolleson wickenburg cave-creek") },
  { id: "houston", name: "Houston", state: "TX", policy: "Houston", counties: ["Austin", "Brazoria", "Chambers", "Fort Bend", "Galveston", "Harris", "Liberty", "Montgomery", "San Jacinto", "Waller"], also: list("cleveland-isd") },
  { id: "los-angeles", name: "Los Angeles", state: "CA", policy: "Los Angeles", counties: ["Los Angeles", "Orange"], also: list("los-angeles long-beach anaheim irvine santa-clarita glendale palmdale orange pasadena west-covina burbank inglewood norwalk south-gate lakewood baldwin-park san-clemente gardena monterey-park fountain-valley cypress brea la-mirada culver-city monrovia bell-gardens san-dimas beverly-hills los-angeles-usd norwalk-la-mirada-usd") },
  { id: "chicago", name: "Chicago", state: "IL", policy: "Chicago", counties: ["Cook", "DeKalb", "DuPage", "Grundy", "Kane", "Kendall", "Lake", "McHenry", "Will"], also: list("aurora naperville waukegan evanston arlington-heights palatine skokie des-plaines mt-prospect berwyn tinley-park wheaton hoffman-estates downers-grove glenview buffalo-grove crystal-lake streamwood wheeling hanover-park addison calumet-city northbrook glendale-heights elk-grove highland-park gurnee niles wilmette vernon-hills south-elgin morton-grove westmont melrose-park rolling-meadows maywood roselle villa-park geneva dolton libertyville lake-zurich lake-forest brookfield homewood shorewood country-club-hills warrenville chicago-ridge forest-park western-springs la-grange-park plano palos-heights bensenville-elementary-school-district-2 berwyn-north-school-district-98 community-high-school-district-117 downers-grove-grade-school-district-58 forest-park-school-district-91 gavin-school-district-37 harvey-public-schools-district-152 lombard-school-district-44 oak-grove-school-district-68 community-consolidated-school-district-64 winnetka-public-schools-district-36") },
  { id: "atlanta", name: "Atlanta", state: "GA", policy: "Atlanta", counties: ["Barrow", "Bartow", "Butts", "Carroll", "Cherokee", "Clayton", "Cobb", "Coweta", "Dawson", "DeKalb", "Douglas", "Fayette", "Forsyth", "Fulton", "Gwinnett", "Haralson", "Heard", "Henry", "Jasper", "Lumpkin", "Meriwether", "Morgan", "Newton", "Paulding", "Pickens", "Pike", "Rockdale", "Spalding", "Walton"], also: list("atlanta roswell marietta brookhaven newnan peachtree-city woodstock east-point kennesaw stockbridge duluth griffin norcross lilburn") },
  { id: "miami", name: "Miami", state: "FL", policy: "Miami", counties: ["Broward", "Miami-Dade", "Palm Beach"], also: list("miami hialeah ft-lauderdale hollywood miramar west-palm-beach miami-gardens davie boca-raton deerfield-beach homestead doral miami-beach coconut-creek coral-gables north-miami-beach greenacres aventura cooper-city sunny-isles-beach miami-springs north-palm-beach south-miami lantana") },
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
      if (r.entity_type === "county") return m.counties.some((c) => same(r.name, `${c} County`));
      return (r.county ?? "").split("/").some((c) => m.counties.some((x) => same(x, c.trim())));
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
