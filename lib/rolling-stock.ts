// What a federal transit grant treats as a vehicle (FTA C 4220.1G, page V-31). It decides whether another state's contract
// is open: a vehicle and what runs it are, an accessory such as a farebox isn't.

const VEHICLE = "(?:bus(?:es)?|trucks?|vans?|vehicles?|rail ?cars?|locomotives?|cars?|rolling stock)";
const HEAD = new RegExp(`\\b${VEHICLE}$`, "i");
const NAMED = new RegExp(`\\b${VEHICLE}\\b`, "i");

/** "yes" for a vehicle or its charging equipment, "part" for something that goes with one, which a person has to place, and "no". */
export function rollingStock(item: string): "yes" | "part" | "no" {
  if (/\bfare ?box(es)?\b/i.test(item)) return "no";
  if (/\b(bus|vehicle|ev)\b.*\bcharg(ers?|ing)\b/i.test(item)) return "yes";
  if (HEAD.test(item.split(/\s+(?:with|for|and)\b|[,(]/i)[0].trim())) return "yes";
  return NAMED.test(item) ? "part" : "no";
}

/** Whether a grant to this agency is most likely a transit grant, so the page shows those rules too. */
export const runsTransit = (who: { name: string; entity: string }): boolean => who.entity === "special_district" && /\b(transit|transportation (authority|district)|trinity metro)\b/i.test(who.name);
