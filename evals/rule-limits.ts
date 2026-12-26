// Guard cases for how the verdict follows the rules on file: a state's limits before typical ones, what is being bought,
// figures that change on a date, which governments a rule reaches, and conditions still to be confirmed. The governments
// are real and the purchases are made up.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { INDEX_FILE, SUMMARY_FILE, documentIndex, summaryText } from "../scripts/document-index-build";
import { allRoutes, PATHS, deepStates, fitRoutes, limitsFor, localGovs, missingFor, routesOf, waysFor } from "../lib/buy-routes";
import { agencyRecord } from "../lib/agency-record";
import { ceilingOf, rulesFor, stateFigure } from "../lib/buying-rules";
import { homeRuleDoubt, homeRuleIn, homeRuleOf, homeRuleStates } from "../lib/home-rule";
import { LOCAL_GAPS, LOCAL_POLICIES, heldPolicy } from "../lib/local-rules";
import { FOUND_POLICIES } from "../lib/local-rules-found";
import { agenciesIn, METROS, metroOf, readIn } from "../lib/metros";
import { factIds } from "../lib/route-facts";
import { askerFor, askerOf, askersIn, ladderOf, rungAmount, stackOf, type Ladder } from "../lib/rule-lanes";
import { EXTRA_RULES } from "../lib/extra-rules";
import { SCHOOL_LAWS, UNPROVEN } from "../lib/school-reach";
import type { Who } from "../lib/route-facts";
import { RESEARCH_ROWS } from "../lib/research-rows";
import { ruleMap } from "../lib/rule-map";
import { DIFFERENCES, rulebook, rulesReaching, SAME } from "../lib/rulebook";
import { allStateRules } from "../lib/state-rules";
import type { Buyer, EntityType, FundingAnswer } from "../lib/types";
import { decide, type VerdictFacts } from "../lib/verdict";
import type { Case, Check } from "./cases";

const is = <T>(what: string, test: (v: T) => boolean): Check => (r) => (test(r.result as T) ? null : `expected ${what}`);
const DAY = "2026-12-25";
const gov = (name: string, state: string, entity: EntityType = "municipality", population: number | null = null): Who => ({ name, state, entity, population });
/** The verdict on an off-contract purchase, unless told otherwise. */
const ask = (who: Who, item: string, total: number | null, x: Partial<VerdictFacts> = {}, on = DAY) => {
  const buyer: Buyer = { name: who.name!, state: who.state, entity_type: who.entity, population: who.population ?? null };
  return decide({ rules: rulesFor({ agency_settings: [] }, buyer, limitsFor(who, item, on)), buyer, item, total, cover: "off_contract", contract: null, supplier: "A supplier", coop: null, funding: "no" as FundingAnswer, state: null, ...x });
};
const fitOf = (who: Who, item: string, total: number | null, id: string, on = DAY) => waysFor(who, item, total, on).fits.find((f) => f.id === id);

const MOBILE = gov("City of Mobile", "AL");
const RALEIGH = gov("City of Raleigh", "NC");
const AURORA = gov("City of Aurora", "CO");
const EVERETT = gov("City of Everett", "WA");
type V = Record<string, ReturnType<typeof decide>>;
type S = Record<string, string | undefined>;
type Fifty = { pa: string; rows: number; decides: number; unsaid: number; twins: number; joined: string };
type Book = { kept: number; keys: number; off: string[]; research: string; dangling: string[]; blank: string[]; dallas: string; once: string; tyler: number; cityOnly: boolean; said: number };

/** "What can I buy?" for one government, as lines: the amount, what it takes, whose rule, who approves. */
const LOOK = { grant: false, coop: false };
const ladder = (key: string, x = {}) => ladderOf({ asker: askerOf(key)!, ...LOOK, ...x });
const named = (name: string, state: string, entity_type: EntityType = "municipality") => askerFor({ name, state, entity_type, population: null });
const lines = (l: Ladder) => l.rungs.map((r) => `${rungAmount(r)}: ${r.title} (${r.by.join("+") || "unread"}, ${r.approver?.who ?? "approver not on file"})`).join("\n");

export const RULE_LIMIT_CASES: Case[] = [
  {
    id: "limits.guard.elsewhere",
    task: "rules_read",
    title: "Governments outside the first metros, and four states' own agencies, answer from what was read, and say what wasn't",
    canned: {},
    run: async () => {
      const head = (name: string, state: string, entity: EntityType = "municipality") => {
        const l = ladderOf({ asker: named(name, state, entity)!, ...LOOK });
        return `${l.head} ${l.note}`;
      };
      const agency = (state: string) => {
        const l = ladderOf({ asker: askersIn(state).find((a) => a.entity === "state_agency")!, ...LOOK });
        return `${l.head} ${l.note}`;
      };
      const more = LOCAL_POLICIES.filter((p) => !p.metro);
      return {
        portland: head("City of Portland", "OR"),
        borough: head("Matanuska-Susitna Borough", "AK", "county"),
        charleston: head("Charleston County", "SC", "county"),
        sameName: [heldPolicy({ name: "Wayne County", state: "OH" }), heldPolicy({ name: "City of Portland", state: "ME" }), heldPolicy({ name: "Greenville County", state: "NC" })].map((p) => p?.agency ?? "unread").join(),
        jersey: String(heldPolicy({ name: "Matanuska-Susitna Borough", state: "NJ" })?.agency),
        wisconsin: agency("WI"),
        alaska: agency("AK"),
        connecticut: agency("CT"),
        unlisted: more.filter((p) => !p.missing.length && !p.notes.length && p.agency !== "Greenville County").map((p) => p.agency).join(),
        unsourced: more.flatMap((p) => p.rules).filter((r) => !r.quote || !r.source.url?.startsWith("https://")).map((r) => r.id).join(),
      };
    },
    expect: [
      is<S>("Portland's own $250,000 line for goods", (v) => /up to \$25,000 without quotes/.test(v.portland!) && /Over \$250,000, it takes a formal bid/.test(v.portland!)),
      is<S>("an Alaska borough answered as a county, from its own guide", (v) => /three quotes/.test(v.borough!) && /Over \$25,000/.test(v.borough!) && v.jersey === "undefined"),
      is<S>("no bid limit claimed where a county's ordinance leaves it to rules nobody has read", (v) => /hasn't read in full/.test(v.charleston!)),
      is<S>("no other state's government of the same name to borrow these rules", (v) => v.sameName === "unread,unread,unread"),
      is<S>("a limit for each state's own agencies", (v) => /no bid up to \$5,000/.test(v.wisconsin!) && [v.alaska, v.connecticut].every((x) => /Over \$100,000, it asks for a formal bid/.test(x!))),
      is<S>("a source and a quote behind every line", (v) => v.unsourced === "" && v.unlisted === ""),
    ],
  },
  {
    id: "limits.guard.saved-pages",
    task: "rules_read",
    title: "Five agencies whose pages were saved answer from their own words, and Burleson proves a co-op price over $50,000",
    canned: {},
    run: async () => {
      const at = (name: string, state: string, entity: EntityType = "municipality") => lines(ladderOf({ asker: named(name, state, entity)!, ...LOOK }));
      const burleson = (total: number) => ruleMap({ rules: rulesFor({ agency_settings: [] }, { name: "City of Burleson", state: "TX" }), state: "TX", entity: "municipality", row: null, total, route: "coop", funding: "no" });
      const price = (total: number) => String(JSON.stringify(burleson(total)).includes("Attach proof that the co-op price is competitive"));
      return {
        council: at("North Central Texas Council of Governments", "TX", "special_district"),
        valley: at("Deer Valley Unified School District", "AZ", "school_district"),
        burleson: at("City of Burleson", "TX"),
        rock: at("Town of Castle Rock", "CO"),
        creek: at("Town of Queen Creek", "AZ"),
        price: `${price(50_000)} ${price(60_000)}`,
      };
    },
    expect: [
      is<S>("the regional council: three quotes from $3,000, sealed bids and its board from $50,000", (v) => /^Under \$3,000: No quotes needed \(local/.test(v.council!) && /From \$3,000, under \$50,000: Three quotes \(local/.test(v.council!) && /From \$50,000, up to \$100,000: A formal bid \(local, Executive board\)/.test(v.council!)),
      is<S>("Deer Valley's own $10,000 comes before the state's $15,000, and both show", (v) => /From \$10,000, under \$15,000: Three quotes \(local/.test(v.valley!) && /From \$15,000, under \$100,000: Three quotes \(state\+local/.test(v.valley!) && /Exactly \$100,000: A formal bid \(local/.test(v.valley!)),
      is<S>("Burleson: three quotes from $10,000, a bid and the council over $50,000", (v) => /From \$10,000, up to \$50,000: Three quotes \(local, City manager\)/.test(v.burleson!) && /Over \$50,000, up to \$100,000: A formal bid \(local, City council\)/.test(v.burleson!)),
      is<S>("Castle Rock needs no bids up to $1,000", (v) => /^Up to \$1,000: No quotes needed \(local/.test(v.rock!)),
      is<S>("Queen Creek's town manager signs up to $75,000 and its council above", (v) => /up to \$75,000: Quotes \(local, Town manager/.test(v.creek!) && /Over \$75,000, up to \$100,000: Quotes \(local, Town council\)/.test(v.creek!)),
      is<S>("the price proof is asked for over $50,000 and not at it", (v) => v.price === "false true"),
    ],
  },
  {
    id: "limits.guard.new-metros",
    task: "rules_read",
    title: "Houston, Los Angeles, Chicago, Atlanta and Miami answer from their own governments' rules, and a namesake never borrows them",
    canned: {},
    run: async () => {
      const at = (name: string, state: string, entity: EntityType = "municipality") => lines(ladderOf({ asker: named(name, state, entity)!, ...LOOK }));
      return {
        houston: at("City of Houston", "TX"),
        angeles: at("City of Los Angeles", "CA"),
        pasadena: at("City of Pasadena", "CA"),
        namesake: at("City of Pasadena", "TX"),
        chicago: at("City of Chicago", "IL"),
        dekalb: at("DeKalb County", "GA", "county"),
        illinois: String(heldPolicy({ name: "DeKalb County", state: "IL" })?.agency),
        miami: at("City of Miami", "FL"),
        frisco: at("Frisco Independent School District", "TX", "school_district"),
        plural: heldPolicy({ name: "Los Angeles County Sanitation Districts", state: "CA" })?.entity ?? "unread",
        ids: LOCAL_POLICIES.flatMap((p) => p.rules.map((r) => r.id)).filter((id, i, all) => all.indexOf(id) !== i).join(),
        unsourced: LOCAL_POLICIES.filter((p) => p.metro && p.agency !== "City of McKinney").flatMap((p) => p.rules).filter((r) => !r.quote || !r.source.url?.startsWith("http")).map((r) => r.id).join(),
      };
    },
    expect: [
      is<S>("Houston: none to $3,000, three quotes to $100,000, then a bid, with the council from $50,000", (v) => /^Up to \$3,000: No quotes needed/.test(v.houston!) && /Over \$50,000, up to \$100,000: Three quotes \(local, City council\)/.test(v.houston!) && /Over \$100,000: A formal bid/.test(v.houston!)),
      is<S>("no bid line claimed for the City of Los Angeles, whose code nobody has read", (v) => !/formal bid/.test(v.angeles!) && /unread/.test(v.angeles!)),
      is<S>("Pasadena in California has its own figures, and Pasadena in Texas has only the state's", (v) => /From \$75,000, up to \$250,000: A formal bid/.test(v.pasadena!) && /\(state,/.test(v.namesake!) && !/local/.test(v.namesake!)),
      is<S>("Chicago's bid line is $250,000, and Miami's is $25,000", (v) => /Over \$250,000: A formal bid \(local/.test(v.chicago!) && /Over \$25,000, up to \$50,000: A formal bid \(local, City manager\)/.test(v.miami!) && /Over \$50,000[^;]*: A formal bid \(local, City commission\)/.test(v.miami!)),
      is<S>("DeKalb County, Georgia: three quotes, then five, then a bid, and nothing lent to the one in Illinois", (v) => /under \$25,000: Three quotes/.test(v.dekalb!) && /up to \$50,000: Five quotes/.test(v.dekalb!) && v.illinois === "undefined"),
      is<S>("Frisco ISD's handbook, with its board from $100,000", (v) => /\$100,000 or more: A formal bid \(state\+local, Board of trustees\)/.test(v.frisco!)),
      is<S>("a group of districts isn't taken for a county", (v) => v.plural === "special_district"),
      is<S>("one id for each rule, and a quote and a link behind it", (v) => v.ids === "" && v.unsourced === ""),
    ],
  },
  {
    id: "limits.guard.found-policies",
    task: "rules_read",
    title: "Agencies whose policies turned up in downloaded documents answer from their own words, and leave the list of gaps",
    canned: {},
    run: async () => {
      const at = (name: string, state: string, entity: EntityType = "municipality") => lines(ladderOf({ asker: named(name, state, entity)!, ...LOOK }));
      return {
        midland: at("City of Midland", "TX"),
        elPaso: at("City of El Paso", "TX"),
        gregg: at("Gregg County", "TX", "county"),
        milwaukee: at("Milwaukee County", "WI", "county"),
        wmata: at("Washington Metropolitan Area Transit Authority", "DC", "special_district"),
        elPasoCounty: at("El Paso County", "TX", "county"),
        columbus: at("City of Columbus", "OH"),
        namesake: String(heldPolicy({ name: "City of Midland", state: "MI" })?.agency),
        both: LOCAL_GAPS.filter((g) => heldPolicy({ state: g.state, name: g.agency })).map((g) => g.agency).join(),
        lost: FOUND_POLICIES.filter((p) => heldPolicy({ state: p.state, name: p.agency }) !== p).map((p) => p.agency).join(),
      };
    },
    expect: [
      is<S>("Midland: none under $3,000, three quotes to $100,000, then a bid", (v) => /^Under \$3,000: No quotes needed \(local/.test(v.midland!) && /From \$30,000, under \$100,000: Three quotes \(local, City manager\)/.test(v.midland!) && /Over \$100,000: A formal bid \(state\+local/.test(v.midland!)),
      is<S>("El Paso and Gregg County start bids below the state's $100,000", (v) => /From \$50,000, up to \$100,000: A formal bid \(local/.test(v.elPaso!) && /Over \$50,000, up to \$100,000: A formal bid \(local/.test(v.gregg!)),
      is<S>("Milwaukee County's bids start at $25,000", (v) => /From \$25,000, up to \$50,000: A formal bid \(local/.test(v.milwaukee!)),
      is<S>("no D.C. purchasing law over an authority three governments made by compact", (v) => /Over \$350,000/.test(v.wmata!) && !/state/.test(v.wmata!)),
      is<S>("El Paso County takes one quote to $5,000 and three to $100,000, then a bid and a vote; Columbus asks three bidders to $50,000", (v) => /^Up to \$5,000: One quote.*\nOver \$5,000, up to \$100,000: Three quotes \(local/.test(v.elPasoCounty!) && /Over \$100,000: A formal bid \(state\+local, Commissioners Court/.test(v.elPasoCounty!) && /^Up to \$50,000: Three quotes \(local/.test(v.columbus!) && /Over \$50,000.*A formal bid/.test(v.columbus!)),
      is<S>("no namesake, no second record, and nobody both read and listed as a gap", (v) => v.namesake === "undefined" && v.both === "" && v.lost === ""),
    ],
  },
  {
    id: "limits.guard.state-agencies",
    task: "rules_read",
    title: "A state agency is answered from its own state's agency rules, never from a city's or county's",
    canned: {},
    run: async () => {
      const head = (state: string) => {
        const l = ladderOf({ asker: askersIn(state).find((a) => a.entity === "state_agency")!, ...LOOK });
        return `${l.head} ${l.note}`;
      };
      const agencies = allStateRules().flatMap(({ code }) => askersIn(code).filter((a) => a.entity === "state_agency"));
      return {
        states: String(agencies.length),
        illinois: head("IL"),
        ohio: head("OH"),
        dakota: head("ND"),
        vermont: String(askersIn("VT").some((a) => a.entity === "state_agency")),
        lent: agencies.flatMap((a) => routesOf(a.state, null, "state_agency").filter((r) => !r.entity && /\b(city|county|local government)\b/i.test(r.covers)).map((r) => r.id)).join(),
        virginia: routesOf("VA", null, "state_agency").filter((r) => r.path === "small").map((r) => r.id).join(),
        mexico: String(routesOf("NM", null, "state_agency").some((r) => r.id === "nm-small-direct")),
        city: routesOf("OH", null, "municipality").filter((r) => r.entity === "state_agency").map((r) => r.id).join(),
      };
    },
    expect: [
      is<S>("an answer for the agencies of 49 states and Puerto Rico", (v) => v.states === "50"),
      is<S>("each state's own line", (v) => /no bid up to \$100,000/.test(v.illinois!) && /\$50,000/.test(v.ohio!) && /\$100,000/.test(v.dakota!)),
      is<S>("no city or county rule lent to one, and none of its rules lent to a city", (v) => v.lent === "" && v.city === "" && v.virginia === "vas-small,vas-informal"),
      is<S>("a law that names state agencies to reach them", (v) => v.mexico === "true"),
      is<S>("no answer where nothing on their limits has been read", (v) => v.vermont === "false"),
    ],
  },
  {
    id: "limits.guard.state-files",
    task: "rules_read",
    title: "Five more states' agencies, this year's school limits, and the districts and colleges with a law of their own",
    canned: {},
    run: async () => {
      const state = (code: string) => lines(ladderOf({ asker: askersIn(code).find((a) => a.entity === "state_agency")!, ...LOOK }));
      const say = (name: string, code: string, entity: EntityType) => lines(ladderOf({ asker: named(name, code, entity)!, ...LOOK }));
      const max = (id: string, who: Who, on: string) => String(waysFor(who, "", null, on).fits.find((f) => f.id === id)?.max);
      const LAUSD = gov("Los Angeles Unified School District", "CA", "school_district"), NEWARK = gov("Newark Public School District", "NJ", "school_district");
      const fits = (who: Who, id: string) => String(routesOf(who.state, null, who.entity).some((r) => r.id === id));
      return {
        carolina: state("SC"), arizona: state("AZ"), florida: state("FL"), missouri: state("MO"), jersey: state("NJ"), colorado: state("CO"), york: state("NY"),
        mass: state("MA"), michigan: state("MI"), hampshire: state("NH"), tennessee: state("TN"), california: state("CA"), utah: state("UT"), montana: state("MT"),
        thisYear: max("ca-sch-small", LAUSD, "2026-12-31"), nextYear: max("ca-sch-small", LAUSD, "2027-01-01"),
        newark: max("nj-sch-small-2", NEWARK, DAY),
        water: say("South Cheyenne Water and Sewer District", "WY", "special_district"),
        lent: [fits(gov("City of Tampa", "FL"), "fld-piggyback"), fits(gov("City of Tampa", "FL"), "fls-small"), fits(gov("City of Laramie", "WY"), "wyd-water"), fits(NEWARK, "njh-county")].join(),
      };
    },
    expect: [
      is<S>("South Carolina's $10,000, $25,000 and $100,000", (v) => /Up to \$10,000: No state bid/.test(v.carolina!) && /up to \$25,000: 3 quotes/.test(v.carolina!) && /Over \$100,000: A formal bid/.test(v.carolina!)),
      is<S>("Arizona's $100,000 with competition below it, and Florida's $35,000", (v) => /Up to \$100,000: Quotes/.test(v.arizona!) && /Over \$35,000: A formal bid/.test(v.florida!)),
      is<S>("Missouri's two steps and New Jersey's $304,000", (v) => /Up to \$10,000: No state bid/.test(v.missouri!) && /\$100,000 or more: A formal bid/.test(v.missouri!) && /Over \$304,000: A formal bid/.test(v.jersey!)),
      is<S>("Colorado's $50,000 and $350,000, and New York's $150,000", (v) => /Up to \$50,000: No state bid/.test(v.colorado!) && /up to \$350,000: Quotes/i.test(v.colorado!) && /Over \$350,000: A formal bid/.test(v.colorado!) && /Over \$150,000: A formal bid/.test(v.york!)),
      is<S>("Massachusetts under $10,000, New Hampshire up to $10,000", (v) => /\$10,000 or more: A formal bid/.test(v.mass!) && /Up to \$10,000: No state bid/.test(v.hampshire!)),
      is<S>("Michigan's and Tennessee's three quotes in the middle", (v) => /up to \$50,000: 3 quotes/.test(v.michigan!) && /up to \$100,000: 3 quotes/.test(v.tennessee!)),
      is<S>("Utah's two quotes to $50,000, and Montana's three to under $100,000", (v) => /up to \$50,000: 2 quotes/.test(v.utah!) && /3 quotes/.test(v.montana!) && /\$100,000 or more: A formal bid/.test(v.montana!)),
      is<S>("California's $20,000 and $100,000 for its own agencies, as its department's letter allows", (v) => /\$20,000/.test(v.california!) && /Over \$100,000: A formal bid/.test(v.california!)),
      is<S>("California's school limit to rise on January 1, 2027, and New Jersey's to be the current one", (v) => v.thisYear === "119100" && v.nextYear === "123500" && v.newark === "39000"),
      is<S>("a Wyoming water and sewer district's own $75,000", (v) => /\$75,000 or more: A formal bid/.test(v.water!)),
      is<S>("none of them lent to a city or a school", (v) => v.lent === "false,false,false,false"),
    ],
  },
  {
    id: "limits.guard.last-documents",
    task: "rules_read",
    title: "The manuals read last give Parkland, New Orleans, Los Angeles County and four more states' agencies their own steps",
    canned: {},
    run: async () => {
      const say = (name: string, state: string, entity: EntityType) => lines(ladderOf({ asker: named(name, state, entity)!, ...LOOK }));
      const state = (code: string) => lines(ladderOf({ asker: askersIn(code).find((a) => a.entity === "state_agency")!, ...LOOK }));
      return {
        parkland: say("Parkland Health & Hospital System", "TX", "special_district"),
        orleans: say("City of New Orleans", "LA", "municipality"),
        angeles: say("Los Angeles County", "CA", "county"),
        delaware: state("DE"),
        nevada: state("NV"),
        oregon: state("OR"),
        wyoming: state("WY"),
      };
    },
    expect: [
      is<S>("Parkland's one, three, four and five quotes, then a formal bid at $50,000", (v) => /Under \$2,500: One quote/.test(v.parkland!) && /under \$25,000: Four quotes/.test(v.parkland!) && /under \$50,000: Five quotes/.test(v.parkland!) && /From \$50,000.*A formal bid/.test(v.parkland!)),
      is<S>("New Orleans takes bids over $60,000", (v) => /Over \$60,000: A formal bid/.test(v.orleans!)),
      is<S>("Los Angeles County sends a request over $5,000 to its purchasing agent", (v) => /Over \$1,500, up to \$5,000: Three quotes \(local, Department\)/.test(v.angeles!) && /Over \$5,000.*Purchasing agent/.test(v.angeles!)),
      is<S>("Delaware's agencies: no quotes under $50,000, bids at $100,000", (v) => /Under \$50,000: No state bid/.test(v.delaware!) && /\$100,000 or more: A formal bid/.test(v.delaware!)),
      is<S>("Nevada's agencies: bids at $50,000", (v) => /\$50,000 or more: A formal bid/.test(v.nevada!)),
      is<S>("Oregon's agencies: three offers over $25,000, bids over $250,000", (v) => /Up to \$25,000: No state bid/.test(v.oregon!) && /Over \$250,000: A formal bid/.test(v.oregon!)),
      is<S>("Wyoming's agencies: the law's $15,000, not the older $7,500", (v) => /Over \$15,000: A formal bid/.test(v.wyoming!) && !/7,500/.test(v.wyoming!)),
    ],
  },
  {
    id: "limits.guard.oklahoma",
    task: "rules_read",
    title: "Oklahoma's current titles give its limits outright, and a no-bid project can be negotiated to $100,000",
    canned: {},
    run: async () => {
      const city = gov("City of Norman", "OK");
      const county = gov("an Oklahoma county", "OK", "county");
      const agency = gov("an Oklahoma state agency", "OK", "state_agency");
      const at = (who: Who, item: string, total: number, id: string) => fitOf(who, item, total, id)?.fit ?? "none";
      return {
        works: [9_999, 10_000].map((n) => at(city, "roof repair", n, "ok-small-negotiated")).concat([10_000, 100_000, 100_001].map((n) => at(city, "roof repair", n, "ok-small-quotes"))).join(),
        county: [25_000, 25_001].map((n) => at(county, "office chairs", n, "okk-small")).join(),
        agency: [25_000, 25_001].map((n) => at(agency, "office chairs", n, "oks-fair")).join(),
        cityGoods: at(city, "office chairs", 5_000, "okk-small"),
        sole: fitOf(agency, "office chairs", 60_000, "oks-sole")?.path,
        unknown: allRoutes().filter((r) => !PATHS.some((p) => p.path === r.path)).map((r) => r.id).join(),
        // Norman's own policy really is from 2019, and it is the one in force.
        old: allRoutes().filter((r) => r.state === "OK" && r.gov !== "City of Norman" && /2019/.test(r.source.dated ?? "")).map((r) => r.id).join(),
      };
    },
    expect: [
      is<S>("building work to be negotiated under $10,000 and quoted to $100,000", (v) => v.works === "open,closed,open,open,closed"),
      is<S>("the only-one-supplier rule to be offered as one, and every record to be a kind the app knows", (v) => v.sole === "sole_source" && v.unknown === ""),
      is<S>("a county to buy up to $25,000 without bids, and a state agency too", (v) => v.county === "open,closed" && v.agency === "open,closed"),
      is<S>("a county's limit never given to a city", (v) => v.cityGoods === "none"),
      is<S>("only the titles nobody has saved since to rest on 2019 text", (v) => v.old === "ok-energy-savings,ok-prison-industry,okc-reverse-auction"),
    ],
  },
  {
    id: "buy.guard.agency-record",
    task: "rules_read",
    title: "An agency's record gathers every layer, says how each rule was read, and never turns something unread into a rule",
    canned: {},
    run: async () => {
      const dallas = agencyRecord({ id: "gov_tx_dallas", name: "City of Dallas", state: "TX", entity: "municipality" });
      const webb = agencyRecord({ id: "gov_tx_webb-county", name: "Webb County", state: "TX", entity: "county" });
      const all = JSON.stringify([dallas, webb]);
      return {
        layers: [dallas.local_rules.length, dallas.state_rules.length, dallas.federal_rules.length].map((n) => n > 0).join(),
        limits: dallas.limits!.map((l) => `${l.amount}: ${l.needs}`).join("; "),
        same: String(dallas.limits!.map((l) => l.from).join() === ladder("tx.city-of-dallas").rungs.map((r) => r.from).join()),
        unquoted: dallas.local_rules.filter((r) => r.read !== "excerpt" && !r.quote).map((r) => r.id).join(),
        webb: `${webb.local.status} ${webb.local_rules.length} ${webb.state_rules.length > 0} ${webb.documents[0].read}`,
        unproven: String(/"status":"(not_found|not_checked)","proof"/.test(all)),
      };
    },
    expect: [
      is<S>("Dallas has all three layers and the same limits as its page", (v) => v.layers === "true,true,true" && v.same === "true" && /Over \$100,000, up to \$300,000: A formal bid/.test(v.limits!)),
      is<S>("a rule read in its document carries the words it rests on", (v) => v.unquoted === ""),
      is<S>("Webb County keeps Texas law, has no local rule, and its policy is listed as not opened", (v) => v.webb === "not_found 0 true not_opened"),
      is<S>("a co-op with nothing on file is left out, and never called a no", (v) => v.unproven === "false"),
    ],
  },
  {
    id: "buy.guard.metro-research",
    task: "rules_read",
    title: "The metro research keeps its labels: a line nobody opened says so, an old or unsigned rule is dated, and what wasn't found is named",
    canned: {},
    run: async () => {
      const at = (state: string, name: string) => heldPolicy({ state, name });
      const notes = (state: string, name: string) => at(state, name)?.notes.join(" ") ?? "";
      const ids = LOCAL_POLICIES.flatMap((p) => p.rules.map((r) => r.id));
      return {
        kaufman: at("TX", "Kaufman County")!.rules.filter((r) => r.kind === "quotes" || r.kind === "formal").map((r) => `${r.from}:${r.quotes ?? r.kind}`).join(" "),
        dart: ["tx.dallas-area-rapid-transit"].map((k) => ladder(k).rungs.map((r) => `${rungAmount(r)}: ${r.need}`).join("; ")).join(),
        chatgpt: [["TX", "Kaufman County"], ["TX", "City of Irving"], ["TX", "Dallas Area Rapid Transit"], ["AZ", "City of Peoria"], ["AZ", "City of Avondale"]].filter(([st, n]) => !/read once, by ChatGPT/i.test(notes(st, n)) || at(st, n)!.rules.some((r) => r.source.how !== "once")).join("; "),
        gilbert: notes("AZ", "Town of Gilbert"),
        centennial: notes("CO", "City of Centennial"),
        repeated: ids.filter((x, i) => ids.indexOf(x) !== i).join(),
        lost: LOCAL_POLICIES.filter((p) => at(p.state, p.agency) !== p).map((p) => `${p.state} ${p.agency}`).join(),
        texas: [ladder("tx.city-of-waco"), ladder("gov_tx_webb-county")].map((l) => `${l.asker.read}`).join(),
        webb: ladder("gov_tx_webb-county").missing.join(" "),
        indianapolis: ladder("in.city-of-indianapolis").rungs.map((r) => `${r.from}:${r.need}`).join(" "),
        across: ["KS Johnson County", "WA Clark County"].map((x) => metroOf(x.slice(0, 2), x.slice(3))?.name).join("; "),
      };
    },
    expect: [
      is<S>("Kaufman County's steps: one quote, two, three, then a bid over $100,000", (v) => v.kaufman === "1000:1 15000:2 50000:3 100000:formal"),
      is<S>("DART asks for no quotes to $2,500 and bids over $50,000", (v) => /^Up to \$2,500: none; Over \$2,500, up to \$50,000: quotes; Over \$50,000.*: formal/.test(v.dart!)),
      is<S>("every line from ChatGPT says it was read once and not checked", (v) => v.chatgpt === ""),
      is<S>("an old code and an unsigned draft say what they are", (v) => /from 2019/.test(v.gilbert!) && /\$150,000 on December 15, 2026/.test(v.gilbert!) && /unsigned draft/.test(v.centennial!)),
      is<S>("every government on file finds its own rules by its own name", (v) => v.lost === ""),
      is<S>("Waco is read; Webb County isn't, keeps Texas law, and says what was tried", (v) => v.texas === "true,false" && /couldn't be reached/.test(v.webb!)),
      is<S>("Indianapolis asks for quotes to $150,000 and bids above", (v) => /^(\d+:quotes ){2,}150000:formal$/.test(v.indianapolis!)),
      is<S>("no two governments share a rule id, and a metro area can cross a state line", (v) => v.repeated === "" && v.across === "Kansas City; Portland"),
    ],
  },
  {
    id: "buy.guard.found-documents",
    task: "rules_read",
    title: "Agencies whose limits were found in a saved document answer from it, and a body with a county's name isn't the county",
    canned: {},
    run: async () => {
      const steps = (state: string, name: string) => (heldPolicy({ state, name })?.rules ?? []).filter((r) => r.kind !== "approval" && r.from !== null && r.kind !== "federal").map((r) => `${r.above ? ">" : ""}${r.from}:${r.quotes ?? r.kind}`).join(" ");
      return {
        king: steps("WA", "King County"),
        nassau: steps("NY", "Nassau County"),
        beach: steps("VA", "City of Virginia Beach"),
        beachSays: heldPolicy({ state: "VA", name: "City of Virginia Beach" })?.missing.join(" ") ?? "",
        port: steps("NY", "Port Authority of New York and New Jersey"),
        norman: steps("OK", "City of Norman"),
        omaha: steps("NE", "City of Omaha"),
        tacoma: steps("WA", "City of Tacoma"),
        smith: steps("TX", "Smith County"),
        authority: steps("TX", "Grayson County Regional Mobility Authority"),
        grayson: String(heldPolicy({ state: "TX", name: "Grayson County" })?.agency ?? "none"),
      };
    },
    expect: [
      is<S>("King County: direct under $10,000, three quotes to $50,000, formal above", (v) => v.king === "0:discretion 10000:3 >50000:formal"),
      is<S>("Nassau County: one quote, three, three in writing, sealed bids from $10,000", (v) => v.nassau === "0:1 500:3 3000:3 10000:formal"),
      is<S>("Virginia Beach's amounts, with a line saying they aren't from a city site", (v) => v.beach === "0:discretion 30000:quotes >100000:formal" && /aren't on a city site/.test(v.beachSays!)),
      is<S>("Norman, Omaha, Tacoma and Smith County: the steps their policies print", (v) => v.norman === "0:discretion >2000:3 >5000:3 50000:formal" && v.omaha === "0:quotes >50000:formal" && v.tacoma === "0:discretion >10000:3 >50000:quotes >500000:formal" && v.smith === "0:discretion 1000:3 5000:3 10000:quotes >50000:formal"),
      is<S>("the Port Authority: nothing claimed at $500,000 or less", (v) => v.port === ">500000:quotes >1500000:formal"),
      is<S>("the mobility authority has its own rules, and Grayson County none", (v) => v.authority === "0:discretion >50000:formal" && v.grayson === "none"),
    ],
  },
  {
    id: "buy.guard.read-in-full",
    task: "rules_read",
    title: "Agencies whose documents were read in full answer from the current amounts, and an exception opens only for what it names",
    canned: {},
    run: async () => {
      const steps = (state: string, name: string) => (heldPolicy({ state, name })?.rules ?? []).filter((r) => r.kind !== "approval" && r.from !== null && r.kind !== "federal").map((r) => `${r.above ? ">" : ""}${r.from}:${r.quotes ?? r.kind}`).join(" ");
      const at = (name: string, st: string, item: string, total: number, id: string, entity: EntityType = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      const council = (state: string, name: string) => String((heldPolicy({ state, name })?.rules ?? []).find((r) => r.kind === "approval" && r.elected)?.from ?? "none");
      return {
        tampa: `${steps("FL", "City of Tampa")} council ${council("FL", "City of Tampa")}`,
        philadelphia: steps("PA", "City of Philadelphia"),
        norfolk: steps("VA", "City of Norfolk"),
        henrico: steps("VA", "Henrico County"),
        georges: steps("MD", "Prince George's County"),
        schools: steps("CA", "San Francisco Unified School District"),
        mts: steps("CA", "San Diego Metropolitan Transit System"),
        frederick: steps("MD", "Frederick County Public Schools"),
        frederickCounty: String(heldPolicy({ state: "MD", name: "Frederick County" })?.agency ?? "none"),
        braunfels: council("TX", "City of New Braunfels"),
        books: ["textbooks", "office chairs"].map((i) => at("Frederick County Public Schools", "MD", i, 90_000, "fck-r-books", "school_district")).join(),
        ads: [at("City of Portland", "OR", "advertising", 90_000, "pdx-r-ads"), at("City of Portland", "OR", "office chairs", 90_000, "pdx-r-ads"), at("City of Portland", "ME", "advertising", 90_000, "pdx-r-ads")].join(),
        sole: [40_000, 60_000].map((n) => `${at("Frederick County Public Schools", "MD", "science kits", n, "fck-r-sole-small", "school_district")}-${at("Frederick County Public Schools", "MD", "science kits", n, "fck-r-sole-large", "school_district")}`).join(),
      };
    },
    expect: [
      is<S>("Tampa: bids from $25,000, and the council from $200,000", (v) => v.tampa === "0:1 2000:quotes 25000:formal council 200000"),
      is<S>("Philadelphia's $75,000, not the $34,000 on its older pages", (v) => v.philadelphia === ">500:quotes 75000:formal"),
      is<S>("Norfolk, Henrico and Prince George's: the steps each one prints", (v) => v.norfolk === "0:1 10000:3 50000:quotes 200000:formal" && v.henrico === "0:1 >10000:4 >200000:formal" && v.georges === "0:discretion >10000:quotes >100000:formal"),
      is<S>("the San Francisco schools and San Diego's transit system", (v) => v.schools === "0:1 25000:3 119100:formal" && v.mts === "0:1 >5000:3 >150000:formal"),
      is<S>("the Frederick schools have their own rules, and Frederick County none", (v) => v.frederick === "0:discretion >25000:2 >50000:quotes >100000:formal" && v.frederickCounty === "none"),
      is<S>("New Braunfels' council above $100,000", (v) => v.braunfels === "100000"),
      is<S>("textbooks without bids, and never chairs", (v) => /^(if|open),none$/.test(v.books!)),
      is<S>("advertising in Portland, Oregon, never chairs and never Maine", (v) => /^(if|open),none,none$/.test(v.ads!)),
      is<S>("one supplier: the manager under $50,000, three officers over it", (v) => /^(if|open|ask)-closed,closed-(if|open|ask)$/.test(v.sole!)),
    ],
  },
  {
    id: "documents.guard.index",
    task: "rules_read",
    title: "Every document and research file held is described, and in the one list by state and agency",
    canned: {},
    run: async () => {
      const { text, problems } = documentIndex();
      return { problems: problems.join("; "), current: String(readFileSync(INDEX_FILE, "utf8") === text), counts: String(readFileSync(SUMMARY_FILE, "utf8") === summaryText()) };
    },
    expect: [
      is<S>("no file left out of its README", (v) => v.problems === ""),
      is<S>("DOCUMENTS.md to be current (npm run index:documents)", (v) => v.current === "true"),
      is<S>("seed/documents-held.json, which /data counts from, to be current (npm run index:documents)", (v) => v.counts === "true"),
    ],
  },
  {
    id: "limits.guard.az-co-2026",
    task: "rules_read",
    title: "Arizona's school manual gives the quote count, and Colorado's 2026 law gives a special district its building figure",
    canned: {},
    run: async () => {
      const school = gov("an Arizona school district", "AZ", "school_district");
      const water = gov("a Colorado special district", "CO", "special_district");
      const why = (who: Who, item: string, total: number, id: string) => ["open", "if"].includes(fitOf(who, item, total, id)?.fit ?? "") ? "open" : "shut";
      return {
        ladder: ladder("az.school").rungs.map((r) => `${rungAmount(r)}: ${r.need}`).join("; "),
        free: why(school, "library shelving", 14999, "az-sch-under10"),
        ten: why(school, "library shelving", 15000, "az-sch-under10"),
        works: why(water, "roof repair", 119999, "co-sd-works"),
        over: why(water, "roof repair", 120000, "co-sd-works"),
        city: String(Boolean(fitOf(MOBILE, "library shelving", 5000, "az-sch-under10"))),
      };
    },
    expect: [
      is<S>("no quotes, then quotes, then a bid", (v) => v.ladder === "Under $15,000: none; From $15,000, up to $100,000: quotes; Over $100,000: formal"),
      is<S>("the $15,000 line is under, not up to", (v) => v.free === "open" && v.ten === "shut"),
      is<S>("a special district's building work is open below $120,000 only", (v) => v.works === "open" && v.over === "shut"),
      is<S>("and it reaches no other state", (v) => v.city === "false"),
    ],
  },
  {
    id: "buy.guard.ladder",
    task: "rules_read",
    title: "What can I buy? gives each amount, whose rule sets it and who approves, and never fills in what nobody has read",
    canned: {},
    run: async () => {
      const every = allStateRules().flatMap((s) => askersIn(s.code)).flatMap((asker) => [false, true].flatMap((grant) => [false, true].map((coop) => ({ asker, coop, l: ladderOf({ asker, grant, coop }) }))));
      const metro = METROS.flatMap((m) => agenciesIn(m).filter((g) => !g.read).slice(0, 40)).map((g) => ({ asker: askerOf(g.id)!, coop: false, l: ladderOf({ asker: askerOf(g.id)!, ...LOOK }) }));
      const all = [...every, ...metro];
      const which = (test: (x: (typeof all)[number]) => boolean) => [...new Set(all.filter(test).map((x) => x.asker.key))].join();
      return {
        dallas: lines(ladder("tx.city-of-dallas")),
        jefferson: lines(ladder("co.jefferson-county")),
        jeffersonGrant: lines(ladder("co.jefferson-county", { grant: true })),
        phoenix: lines(ladder("az.city-of-phoenix")),
        tyler: `${ladder("gov_tx_tyler").head}\n${lines(ladder("gov_tx_tyler"))}`,
        fortWorth: lines(ladder("gov_tx_ft-worth")),
        garland: lines(ladder("gov_tx_garland")),
        head: ladder("tx.tarrant-county").note,
        southMetro: ladder("co.south-metro-fire-rescue").head,
        tylerMissing: ladder("gov_tx_tyler").missing.join(),
        arlingtonIsd: lines(ladder("tx.arlington-independent-school-district")),
        carrollton: lines(ladder("tx.city-of-carrollton")),
        dcta: named("Denton County Transportation Authority", "TX", "special_district")!.key,
        lakewood: lines(ladder("co.city-of-lakewood")),
        littleton: ladder("co.city-of-littleton").note,
        valleywise: lines(ladder("az.valleywise-health")),
        renamed: [named("Jefferson County Public Library", "CO", "special_district"), named("Denver Regional Transportation District", "CO", "special_district"), named("Central Arizona Water Conservation District", "AZ", "special_district")].map((a) => a?.name).join("; "),
        ellis: heldPolicy({ name: "Ellis County", state: "TX" })!.rules.filter((r) => r.kind === "quotes" || r.kind === "formal").map((r) => `${r.kind}:${r.from}:${r.quotes ?? ""}`).join(" "),
        bidCells: ["az.valleywise-health", "co.city-of-arvada", "co.south-metro-fire-rescue", "co.centennial-water-and-sanitation-district", "co.city-of-thornton"].filter((k) => ladder(k).grid.rows.find((r) => r.id === "local")!.cells.some((c) => c.need === "formal")).join(),
        golden: ladder("gov_co_golden").missing.join(),
        dentonCounty: lines(ladder("gov_tx_denton-county")),
        county: lines(ladder("tx.dallas-county")),
        countyCoop: lines(ladder("tx.dallas-county", { coop: true })),
        madison: ladderOf({ asker: named("City of Madison", "WI")!, ...LOOK }).head,
        jerseyCity: JSON.stringify([ladderOf({ asker: named("City of Hoboken", "NJ")!, grant: true, coop: false })].map((l) => [l.note, l.doubt])),
        cityName: named("City of Dallas", "TX")!.key,
        university: String(named("Rutgers University", "NJ", "higher_education")),
        typical: which(({ asker, l }) => !asker.read && l.rungs.some((r) => r.approver || (r.need !== null && !r.sources.length))),
        unsigned: which(({ asker, coop, l }) => asker.read && !coop && l.rungs.some((r) => !r.approver) && !l.missing.some((m) => /^Who approves/.test(m))),
        broken: which(({ l }) => /undefined|NaN|null law/.test(JSON.stringify(l.rungs) + l.head + l.note)),
        gaps: which(({ l }) => l.rungs[0].from !== 0 || l.rungs.at(-1)!.to !== null || l.rungs.some((r, i) => i > 0 && r.from !== l.rungs[i - 1].to)),
        metros: `${METROS.length} metros; unlisted: ${METROS.filter((m) => readIn(m).length !== agenciesIn(m).filter((g) => g.read && metroOf(g.state, g.name) === m).length).map((m) => m.name).join()}; unread: ${METROS.filter((m) => !readIn(m).length).map((m) => m.name).join()}`,
        decides: ([["tx.city-of-dallas", 45_000], ["tx.city-of-dallas", 150_000], ["co.city-of-aurora", 20_000, true], ["gov_tx_tyler", 150_000]] as [string, number, boolean?][]).map(([key, total, grant = false]) => stackOf({ asker: askerOf(key)!, item: "office chairs", total, grant, coop: false }).decides.join("+")).join(", "),
        architect: stackOf({ asker: askerOf("tx.city-of-dallas")!, item: "architect", total: 150_000, ...LOOK }).verdict.answer,
      };
    },
    expect: [
      is<S>("Dallas: $3,000, $100,000 and $300,000, with the approvers it has on file", (v) => v.dallas === "Up to $3,000: No quotes needed (local, City manager or a delegate)\nOver $3,000, up to $100,000: Three quotes (local, City manager or a delegate)\nOver $100,000, up to $300,000: A formal bid (state+local, City manager, by administrative action)\nOver $300,000: A formal bid (state+local, City council)"),
      is<S>("a grant brings Jefferson County's $25,000 down to $15,000, by the federal rule", (v) => /^Up to \$25,000: No quotes needed \(local, Division director\)/.test(v.jefferson!) && /^Up to \$15,000: No quotes.*\nOver \$15,000, up to \$25,000: Quotes, or a bid \(federal/.test(v.jeffersonGrant!)),
      is<S>("Phoenix's unread quote line is said to be unread", (v) => /^Under \$32,000: Ask whether quotes are needed \(unread/.test(v.phoenix!)),
      is<S>("an unread city gets state law alone, never a typical figure", (v) => /^Texas law asks for no bid up to \$100,000\./.test(v.tyler!) && v.tyler!.split("\n").length === 3 && v.typical === ""),
      is<S>("Dallas County's purchasing agent signs a small buy, and the court votes on a formal one", (v) => /^Up to \$3,000: .*Purchasing agent\).*\nOver \$3,000, under \$50,000: .*Purchasing agent\)/.test(v.county!) && /A formal bid \(local, Commissioners Court\)/.test(v.county!)),
      is<S>("a co-op purchase of exactly $50,000 needs no vote, and one above it does", (v) => /Exactly \$50,000.*Purchasing agent/.test(v.countyCoop!) && /Over \$50,000, up to \$100,000.*Commissioners Court/.test(v.countyCoop!)),
      is<S>("an amount with nobody named to approve it is listed as missing", (v) => v.unsigned === ""),
      is<S>("Fort Worth: $3,000 and $100,000, with the council above that", (v) => /^Under \$3,000: No quotes needed \(local, Department head/.test(v.fortWorth!) && /, up to \$100,000: .*Chief procurement officer/.test(v.fortWorth!) && /Over \$100,000: A formal bid \(state\+local, City council\)$/.test(v.fortWorth!)),
      is<S>("Garland bids above $50,000, its council votes over $250,000, and its unread quote line isn't filled in", (v) => /^Up to \$50,000: Ask whether quotes are needed \(unread/.test(v.garland!) && /Over \$250,000: A formal bid \(state\+local, City council\)$/.test(v.garland!)),
      is<S>("Tarrant County wants two quotes at any size, and the page doesn't say that line is unread", (v) => /^It asks for at least two quotes, however small/.test(v.head!)),
      is<S>("South Metro Fire Rescue's bid line wasn't found, so no figure is given", (v) => v.southMetro === "South Metro Fire Rescue has rules Agora hasn't read in full."),
      is<S>("Tyler is unread, and the page says what was tried", (v) => /gives no limits and links no policy/.test(v.tylerMissing!)),
      is<S>("Arlington ISD's bid line comes from state law, never a typical figure", (v) => /\$100,000 or more: A formal bid \(state, Board of trustees\)$/.test(v.arlingtonIsd!) && !/local/.test(v.arlingtonIsd!)),
      is<S>("Carrollton's council votes above $50,000, not at it", (v) => /Exactly \$50,000: .*Department director/.test(v.carrollton!) && /Over \$100,000: .*City council/.test(v.carrollton!)),
      is<S>("Lakewood: $12,500 and $85,000, from its July 2026 guide", (v) => /^Under \$12,500: No quotes .*\nFrom \$12,500, under \$85,000: Three quotes .*\n\$85,000 or more: A formal bid/.test(v.lakewood!)),
      is<S>("Littleton's quote step is left to an unposted policy, and the page says it's unread", (v) => /hasn't read where it starts asking for quotes/.test(v.littleton!)),
      is<S>("Valleywise's quote steps go on past the typical bid line, to $250,000, and nothing is filled in above that", (v) => /Over \$100,000, up to \$250,000: Three quotes/.test(v.valleywise!) && /Over \$250,000: Ask purchasing/.test(v.valleywise!)),
      is<S>("a district is found by the name the directory uses, and a county's library isn't answered as the county", (v) => v.renamed === "Jefferson County Public Library; Regional Transportation District; Central Arizona Project"),
      is<S>("Ellis County follows its September 2025 manual: one quote to $12,500, two to $100,000, then bids", (v) => v.ellis === "quotes:0:1 quotes:12500:2 formal:100000:"),
      is<S>("where no bid line was found, the picture shows no formal bid either", (v) => v.bidCells === ""),
      is<S>("Golden is unread, and the page says what was tried", (v) => /turns automated readers away/.test(v.golden!)),
      is<S>("a transit authority with a county in its name isn't answered as the county", (v) => v.dcta === "tx.denton-county-transportation-authority"),
      is<S>("Denton County's one and two quotes stop at $50,000, where its manual gives no number", (v) => /^Under \$10,000: One quote .*\nFrom \$10,000, under \$50,000: Two quotes .*\nFrom \$50,000, under \$100,000: Quotes \(/.test(v.dentonCounty!)),
      is<S>("Denton County's court votes at $100,000 exactly, where its purchasing director stops", (v) => /Exactly \$100,000: .*Commissioners Court/.test(v.dentonCounty!) && /under \$100,000: .*Director of Purchasing/.test(v.dentonCounty!)),
      is<S>("a limit written for towns isn't given to a city", (v) => v.madison === "Agora can't say yet."),
      is<S>("New Jersey's higher limit is said to be a second one, and its own law asks for quotes before a grant does", (v) => /Above that, New Jersey law does/.test(v.jerseyCity!) && /higher limit too, \$53,000\. Only with a qualified/.test(v.jerseyCity!)),
      is<S>("a saved agency finds its own rules by name, and a university gets no answer", (v) => v.cityName === "tx.city-of-dallas" && v.university === "null"),
      is<S>("every state and kind has an unbroken list of amounts", (v) => v.broken === "" && v.gaps === ""),
      is<S>("each of the 79 metros' read governments are found in its list", (v) => /^79 metros; unlisted: ; unread: Eagle Pass,San Angelo,/.test(v.metros!)),
      is<S>("one purchase names the layer that decides", (v) => v.decides === "local, state+local, federal, state"),
      is<S>("an architect is chosen on qualifications, not sent to a bid", (v) => v.architect === "Not on price alone"),
    ],
  },
  {
    id: "rules.guard.book",
    task: "rules_read",
    title: "Every rule is held in one shape: none dropped, both copies of a rule agree or are listed, and the state research matches the laws read",
    canned: {},
    run: async () => {
      const book = rulebook();
      const at = new Map(book.map((r) => [r.key, r]));
      const kept = allRoutes().filter((r) => at.get(`route:${r.id}`)?.quote !== r.quote).length + LOCAL_POLICIES.flatMap((p) => p.rules).filter((r) => at.get(`policy:${r.id}`)?.quote !== r.quote).length;
      const listed = (...keys: string[]) => DIFFERENCES.some((d) => keys.every((k) => d.rules.includes(k)));
      const off: string[] = [];
      for (const [line, ids] of Object.entries(SAME)) {
        const a = at.get(`policy:${line}`) ?? at.get(`extra:${line}`);
        const twins = ids.map((id) => at.get(`route:${id}`));
        if (!a || twins.some((t) => !t || t.reach.state !== a.reach.state || t.reach.gov !== a.reach.gov)) off.push(`${line} has no such record`);
        else if (a.key.startsWith("extra:") && twins.every((t) => !t!.amount)) continue;
        else if (a.amount?.from && !twins.some((t) => t!.amount?.from === a.amount!.from || t!.amount?.to === a.amount!.from) && !ids.some((id) => listed(a.key, `route:${id}`))) off.push(`${line} and its record give different amounts`);
        else if (!a.amount && a.asks?.need === "none") {
          const next = Math.min(...book.filter((r) => r.reach.gov === a.reach.gov && r.reach.state === a.reach.state && r.key.startsWith("policy:") && r.asks?.need === "quotes" && !r.money).map((r) => r.amount!.from!));
          if (twins.every((t) => t!.amount?.to !== next)) off.push(`${line} ends somewhere else on its record`);
        }
      }
      const research = allStateRules().flatMap((s) =>
        (["municipality", "county", "school_district"] as const).flatMap((entity) => {
          const said = stateFigure(s.formal_bid, entity);
          const law = limitsFor({ state: s.code, name: `${s.state} government`, entity }, "");
          if (said === null || !law?.steps.length || law.steps[0].url === "/data/coops#states") return [];
          const amounts = [...law.steps.flatMap((x) => [x.max, x.from ?? 0]), Number(/\$([\d,]+)/.exec(law.doubt ?? "")?.[1].replace(/,/g, "") ?? 0)];
          return amounts.some((n) => Math.abs(n - said) <= 1) ? [] : [`${s.code} ${entity}`];
        }),
      );
      const dallas = rulesReaching({ state: "TX", name: "City of Dallas", entity: "municipality", population: null });
      const tyler = rulesReaching({ state: "TX", name: "City of Tyler", entity: "municipality", population: null });
      const county = rulesReaching({ state: "TX", name: "Dallas County", entity: "county", population: null });
      return {
        kept,
        keys: book.length - at.size,
        off,
        research: research.join(),
        dangling: DIFFERENCES.flatMap((d) => d.rules).filter((k) => !at.has(k)),
        blank: book.filter((r) => !r.text || !r.name || !r.source.label || (!r.quote && r.how === "official" && r.key !== "federal:fed-clauses")).map((r) => r.key),
        dallas: ["federal", "state", "local"].map((l) => dallas.rules.some((r) => r.layer === l)).join(),
        once: dallas.rules.filter((r) => /quotes$/.test(r.id) && r.layer === "local").map((r) => `${r.key}+${r.also.map((x) => x.key).join()}`).join(),
        tyler: tyler.rules.filter((r) => r.layer === "local").length,
        cityOnly: county.rules.some((r) => r.reach.entity && !r.reach.entity.includes("county")),
        said: county.differences.length,
      };
    },
    expect: [
      is<Book>("no record or line is dropped, and every key is its own", (v) => v.kept === 0 && v.keys === 0 && !v.blank.length),
      is<Book>("two copies of one rule give the same amounts", (v) => !v.off.length),
      is<Book>("the research differs from the laws read only where it is listed", (v) => v.research === "AR school_district,MI school_district" && !v.dangling.length),
      is<Book>("Dallas gets all three layers, with a rule read twice shown once", (v) => v.dallas === "true,true,true" && v.once === "policy:dallas-quotes+route:da-quotes"),
      is<Book>("an unread city gets no local rule, and a county none written for cities", (v) => v.tyler === 0 && !v.cityOnly && v.said === 2),
    ],
  },
  {
    id: "limits.guard.state-first",
    task: "rules_read",
    title: "A government nobody has read gets its state's limits before typical ones, and is told to check when none is on file",
    canned: {},
    run: async () => ({
      mobile: ask(MOBILE, "office chairs", 45_000),
      under: ask(MOBILE, "office chairs", 20_000),
      edge: ask(MOBILE, "office chairs", 30_000),
      raleigh: ask(RALEIGH, "office chairs", 80_000),
      bid: ask(RALEIGH, "office chairs", 90_000),
      silent: ask(gov("Town of Crested Butte", "CO"), "office chairs", 5_000),
      silentBig: ask(gov("Town of Crested Butte", "CO"), "office chairs", 80_000),
      contract: ask(MOBILE, "office chairs", 45_000, { cover: "open", contract: "A contract" }),
      read: ask(AURORA, "office chairs", 5_000),
    }),
    expect: [
      is<V>("Mobile's $45,000 of chairs needs a bid, by the statute's own section", (v) => v.mobile.kind === "purchasing" && v.mobile.answer.startsWith("Not without a bid") && /41-16-54/.test(v.mobile.rule) && v.edge.kind === "purchasing"),
      is<V>("under the state's line the answer is probably, with the government's own rules to check", (v) => v.under.kind === "quotes" && v.under.answer === "Probably, with three quotes" && !v.under.sure && v.under.next.some((n) => /own rules/.test(n))),
      is<V>("Raleigh's $80,000 goes by informal bids and its $90,000 by formal ones", (v) => v.raleigh.kind === "quotes" && v.bid.kind === "purchasing" && v.bid.sure),
      is<V>("with no limit on file nothing is a plain yes or no", (v) => v.silent.answer.startsWith("Probably") && /Check the Town of Crested Butte's own limit/.test(v.silent.next[0]) && v.silentBig.answer === "Probably not without a bid"),
      is<V>("a state's bid limit doesn't stop an order on a contract already bid", (v) => v.contract.kind === "staff"),
      is<V>("a government whose rules are read still gets a plain yes", (v) => v.read.answer === "Yes" && v.read.sure),
    ],
  },
  {
    id: "limits.guard.never-against-the-record",
    task: "rules_read",
    title: "In every state, the verdict for an unread government agrees with the state records on each side of the limit, and so does the memo's rule map",
    canned: {},
    run: async () => {
      const bad: string[] = [];
      let seen = 0;
      for (const { code } of allStateRules())
        for (const [entity, name, people] of [["municipality", "City of Sampleville", 60_000], ["county", "Sample County", 150_000], ["school_district", "Sample School District", null]] as const)
          for (const item of ["office chairs", "roof replacement", "janitorial services", "laptops"]) {
            const who = gov(name, code, entity, people);
            const limits = limitsFor(who, item, DAY);
            if (!limits?.steps.length) continue;
            const { from, above } = ceilingOf(limits);
            const past = ask(who, item, above ? from + 1 : from);
            const within = ask(who, item, above ? from : from - 1);
            const at = `${code} ${entity} ${item}`;
            seen++;
            if (past.kind !== "purchasing" && !limits.exempt && !limits.closed) bad.push(`${at}: ${past.answer} over $${from}`);
            if (/^Yes/.test(past.answer) && !limits.exempt) bad.push(`${at}: a yes over $${from}`);
            if (within.kind === "purchasing") bad.push(`${at}: a bid at or under $${from}`);
            if (/^Yes/.test(within.answer)) bad.push(`${at}: a plain yes from state law alone`);
            const rules = rulesFor({ agency_settings: [] }, { name, state: code }, limits);
            const map = ruleMap({ rules, state: code, entity, row: null, total: above ? from + 1 : from, item, route: "open_market", funding: "no" });
            if (map.method !== "A formal bid") bad.push(`${at}: the rule map says ${map.method}`);
          }
      return { bad, seen };
    },
    expect: [is<{ bad: string[]; seen: number }>("no state answered against its own records", (v) => !v.bad.length && v.seen > 250)],
  },
  {
    id: "limits.guard.what-is-bought",
    task: "rules_read",
    title: "What is being bought can close the small-purchase route, exempt the purchase, or lower the federal threshold",
    canned: {},
    run: async () => ({
      laptop: ask(AURORA, "laptops", 5_000),
      unpriced: ask(AURORA, "laptops", null, { cover: "none", supplier: null }),
      onContract: ask(AURORA, "laptops", 5_000, { cover: "open", contract: "A contract" }),
      chair: ask(AURORA, "office chairs", 5_000),
      roof: ask(AURORA, "roof repair", 10_000, { funding: "yes" }),
      smallRoof: ask(AURORA, "roof repair", 1_900, { funding: "yes" }),
      training: ask(AURORA, "janitorial services", 3_000, { funding: "yes" }),
      grantChair: ask(AURORA, "office chairs", 10_000, { funding: "yes" }),
      county: ask(gov("Maricopa County", "AZ", "county"), "roof repair", 9_000),
      software: ask(MOBILE, "permitting software", 200_000),
      architect: ask(gov("City of Tyler", "TX"), "architect", 40_000),
      readArchitect: ask(gov("City of Plano", "TX"), "architect", 40_000),
      readChair: ask(gov("City of Plano", "TX"), "office chairs", 40_000),
    }),
    expect: [
      is<V>("an Aurora laptop goes through purchasing at any price, on a contract or off, and a chair doesn't", (v) => [v.laptop, v.unpriced, v.onContract].every((x) => x.kind === "act_first" && x.answer !== "Yes") && !/^Yes/.test(v.laptop.answer) && /IT and Purchasing/.test(v.laptop.reason) && v.chair.kind === "staff"),
      is<V>("a grant-funded roof over $2,000 stops for the federal rules, and so does a service over $2,500", (v) => v.roof.kind === "act_first" && /\$2,000/.test(v.roof.rule) && v.smallRoof.kind === "staff" && v.training.kind === "act_first" && v.grantChair.kind === "staff"),
      is<V>("Maricopa's building work takes quotes at a price where its goods take none", (v) => v.county.kind === "quotes"),
      is<V>("Alabama's exemption for software is named instead of a bid, and purchasing confirms it", (v) => v.software.kind === "act_first" && /41-16-51/.test(v.software.rule)),
      is<V>("a Texas architect isn't bought by three quotes, whether or not the city's own amounts are read", (v) => [v.architect, v.readArchitect].every((x) => x.kind === "act_first" && /qualifications/i.test(x.reason)) && v.readChair.kind === "quotes"),
    ],
  },
  {
    id: "limits.guard.dates",
    task: "rules_read",
    title: "A limit follows its date, a law that has ended closes, and an indexed figure never gives a firm no",
    canned: {},
    run: async () => {
      const roof = (total: number, on: string) => `${fitOf(EVERETT, "roof replacement", total, "wa-works-roster", on)?.fit}/${ask(EVERETT, "roof replacement", total, {}, on).kind}`;
      const buffalo = gov("City of Buffalo", "NY");
      const orlando = gov("City of Orlando", "FL");
      return {
        before: roof(400_000, "2026-12-31"),
        after: roof(400_000, "2027-01-01"),
        summer: roof(550_000, "2027-06-30") + " " + roof(550_000, "2027-07-01"),
        last: roof(650_000, "2030-07-01") + " " + roof(650_001, "2030-07-01"),
        next: fitOf(EVERETT, "roof replacement", 100_000, "wa-works-roster")?.asks ?? "",
        nyNow: fitOf(buffalo, "office chairs", 5_000, "ny-piggyback", "2027-06-30")?.fit,
        nyLater: fitOf(buffalo, "office chairs", 5_000, "ny-piggyback", "2027-07-01")?.why,
        indexed: `${fitOf(orlando, "roof replacement", 400_000, "fl-small-works")?.fit}/${ask(orlando, "roof replacement", 400_000).answer}`,
        far: fitOf(orlando, "roof replacement", 3_000_000, "fl-small-works")?.fit,
      };
    },
    expect: [
      is<S>("Washington's roster limit is $350,000 through 2026, $530,000 from January 1, 2027, and rises to $650,000 by July 2030", (v) => v.before === "closed/purchasing" && v.after === "if/quotes" && v.summer === "closed/purchasing if/quotes" && v.last === "if/quotes closed/purchasing" && /\$530,000 on January 1, 2027/.test(v.next!)),
      is<S>("New York's piggyback law closes after June 30, 2027", (v) => v.nyNow !== "closed" && v.nyLater === "Ended June 30, 2027"),
      is<S>("Florida's indexed figure is one to check, until the price is far past it", (v) => v.indexed === "if/Probably not without a bid" && v.far === "closed"),
    ],
  },
  {
    id: "limits.guard.yearly-figures",
    task: "rules_read",
    title: "The figures states publish each year or two are the ones in force, not the base the law prints",
    canned: {},
    run: async () => {
      const newark = gov("City of Newark", "NJ");
      const roof = (who: Who, total: number, id: string, on = DAY) => fitOf(who, "roof replacement", total, id, on)?.fit;
      const ames = gov("City of Ames", "IA", "municipality", 66_000);
      const pella = gov("City of Pella", "IA", "municipality", 10_500);
      return {
        njAgent: `${fitOf(newark, "office chairs", 53_000, "nj-small-3")?.fit} ${fitOf(newark, "office chairs", 53_001, "nj-small-3")?.fit}`,
        njPlain: `${fitOf(newark, "office chairs", 17_500, "nj-small-2")?.fit} ${fitOf(newark, "office chairs", 17_501, "nj-small-2")?.fit}`,
        njQuotes: `${fitOf(newark, "office chairs", 7_949, "nj-small-qpa")?.fit} ${fitOf(newark, "office chairs", 7_950, "nj-small-qpa")?.fit}`,
        la: `${roof(gov("City of Shreveport", "LA"), 260_000, "la-works-small")} ${roof(gov("City of Shreveport", "LA"), 260_001, "la-works-small")}`,
        ames: ["2026-12-31", "2027-01-01"].map((on) => `${roof(ames, 114_001, "iac-build-big-1", on)}/${roof(ames, 114_001, "iac-build-big-2", on)}`).join(" "),
        pella: ["2026-12-31", "2027-01-01"].map((on) => `${roof(pella, 210_000, "iac-build-other-2", on)}`).join(" "),
      };
    },
    expect: [
      is<S>("New Jersey's $53,000 and $7,950 wait on a certified agent, and $17,500 holds without one", (v) => v.njAgent === "if closed" && v.njPlain === "open closed" && v.njQuotes === "if closed"),
      is<S>("Louisiana's building work limit is $260,000", (v) => v.la === "open closed"),
      is<S>("Iowa's city figures rise on January 1, 2027, at both ends of the quotes range", (v) => v.ames === "closed/open open/closed" && v.pella === "closed open"),
    ],
  },
  {
    id: "limits.guard.which-government",
    task: "rules_read",
    title: "A rule reaches the governments it names: by population, by kind, by place, and never a school board by default",
    canned: {},
    run: async () => {
      const chair = (who: Who, total: number, id: string) => fitOf(who, "office chairs", total, id)?.fit;
      const board = gov("Mobile County Public Schools", "AL", "school_district");
      return {
        will: chair(gov("Will County", "IL", "county", 708_583), 20_000, "ilk-small"),
        cook: chair(gov("Cook County", "IL", "county", 5_182_617), 20_000, "ilk-small"),
        unsaid: chair(gov("Sample County", "IL", "county"), 20_000, "ilk-small"),
        near: chair(gov("Sample County", "IL", "county", 1_990_000), 20_000, "ilk-small"),
        town: chair(gov("Town of Sampleville", "WI"), 5_000, "wi-t-small-1"),
        city: chair(gov("City of Madison", "WI"), 5_000, "wi-t-small-1"),
        unnamed: chair(gov("Madison", "WI"), 5_000, "wi-t-small-1"),
        board: `${chair(board, 20_000, "al-small")} ${chair(board, 20_000, "al-sch-small")}`,
        boardAnswer: `${ask(board, "office chairs", 35_000).kind} ${ask(board, "office chairs", 45_000).answer}`,
        home: ask(gov("City of Las Cruces", "NM"), "office chairs", 90_000).answer,
        homeNote: ask(gov("City of Las Cruces", "NM"), "office chairs", 90_000).notes.join(" "),
        third: chair(gov("Erie County", "PA", "county", 270_000), 12_000, "pa-county-small"),
        second: chair(gov("Allegheny County", "PA", "county", 1_130_000), 12_000, "pa-county-small"),
        lancaster: chair(gov("Lancaster County", "PA", "county", 560_000), 12_000, "pa-county-small"),
        boro: ask(gov("Borough of State College", "PA"), "office chairs", 20_000).answer,
        dayton: ask(gov("City of Dayton", "OH"), "office chairs", 5_000).answer,
        franklin: ask(gov("City of Franklin", "TN"), "office chairs", 60_000).answer,
        county: ask(gov("Bernalillo County", "NM", "county"), "office chairs", 90_000).answer,
      };
    },
    expect: [
      is<S>("Will County is in, Cook County is out, and a county of unknown or borderline size is to check", (v) => v.will === "open" && v.cook === "closed" && v.unsaid === "if" && v.near === "if"),
      is<S>("a Wisconsin town's limit isn't a city's", (v) => v.town === "open" && v.city === "closed" && v.unnamed === "if"),
      is<S>("an Alabama school board is held to its own $40,000, not the cities' $30,000", (v) => v.board === "undefined open" && v.boardAnswer === "quotes Not without a bid, unless an exemption fits"),
      is<S>("Pennsylvania's figures go by class of county, and one whose class isn't settled is to check", (v) => v.third === "open" && v.second === "closed" && v.lancaster === "if" && v.boro === "Probably, with three quotes"),
      is<S>("Dayton's $5,000 is a probably, and a Tennessee city past the most its ordinance can set needs a bid", (v) => v.dayton === "Probably, if its own rules allow it" && /^(Not|Probably not) without a bid/.test(v.franklin!)),
      is<S>("a city that could have home rule gets no firm no, and a county the caution doesn't name does", (v) => v.home === "Probably not without a bid" && /home rule/.test(v.homeNote!) && v.county!.startsWith("Not without a bid")),
    ],
  },
  {
    id: "limits.guard.home-rule",
    task: "rules_read",
    title: "A state's limit is firm only where home rule can't replace it, and a status nobody confirmed is said to be unconfirmed",
    canned: {},
    run: async () => {
      const big = (who: Who, item = "office chairs", total = 400_000) => {
        const v = ask(who, item, total);
        return `${v.answer} ${v.notes.join(" ")}`;
      };
      const county = (name: string, state: string, population: number | null = null) => gov(name, state, "county", population);
      const works = "road construction";
      const every = homeRuleStates().flatMap((s) => (["municipality", "county"] as const).map((e) => ({ s, e, r: homeRuleIn(s, e)! })));
      return {
        tyler: big(gov("City of Tyler", "TX", "municipality", 110_000)),
        texasCounty: big(county("Collin County", "TX")),
        lasCruces: big(gov("City of Las Cruces", "NM")),
        roswell: big(gov("City of Roswell", "NM")),
        losAlamos: homeRuleOf(county("Los Alamos County", "NM")),
        charleston: big(gov("City of Charleston", "WV"), works),
        ames: homeRuleDoubt(gov("City of Ames", "IA")) ?? "firm",
        rapid: big(gov("City of Rapid City", "SD")),
        duluth: big(gov("City of Duluth", "MN")),
        greeley: big(gov("City of Greeley", "CO"), works),
        weld: homeRuleOf(county("Weld County", "CO")),
        larimer: homeRuleDoubt(county("Larimer County", "CO")) ?? "firm",
        naperville: homeRuleOf(gov("City of Naperville", "IL", "municipality", 150_000)),
        smallIllinois: homeRuleOf(gov("City of Sampleville", "IL", "municipality", 9_000)),
        saint: homeRuleOf(gov("City of St. Charles", "IL")),
        pennsylvania: ["City of Chester", "Chester Township", "City of Erie", "Borough of State College", "Municipality of Monroeville"].map((n) => homeRuleOf(gov(n, "PA"))).join(" "),
        allentown: homeRuleDoubt(gov("City of Allentown", "PA")) ?? "firm",
        buffalo: big(gov("City of Buffalo", "NY")),
        lexington: homeRuleDoubt(gov("City of Lexington", "KY")) ?? "firm",
        littleRock: homeRuleDoubt(gov("City of Little Rock", "AR")) ?? "firm",
        carroll: `${ask(county("Carroll County", "MD"), "office chairs", 20_000).answer} ${fitOf(county("Carroll County", "MD"), "office chairs", 10_000, "mdk-small")?.fit}`,
        harford: `${ask(county("Harford County", "MD"), "office chairs", 20_000).answer} ${fitOf(county("Harford County", "MD"), "office chairs", 10_000, "mdk-small")?.fit}`,
        states: String(new Set(homeRuleStates()).size),
        bare: every.filter(({ r }) => r.effect !== "unknown" && !r.sources.length).map(({ s, e }) => `${s} ${e}`).join(),
        unquoted: every.flatMap(({ s, r }) => r.sources.filter((x) => !/^https?:/.test(x.url) || (x.how === "read" && !x.quote)).map((x) => `${s} ${x.cite}`)).join(),
        guessed: every.filter(({ r }) => r.has === "unknown" && r.effect !== "binds" && r.effect !== "unknown").map(({ s, e }) => `${s} ${e}`).join(),
      };
    },
    expect: [
      is<S>("a Texas city's charter may control, so its no is a probably, and a Texas county's is firm", (v) => v.tyler!.startsWith("Probably not without a bid") && /hasn't confirmed whether this one does/.test(v.tyler!) && v.texasCounty!.startsWith("Not without a bid")),
      is<S>("New Mexico's official list settles it: Las Cruces is on it and Roswell isn't", (v) => /^Probably not.*has home rule/.test(v.lasCruces!) && v.roswell!.startsWith("Not without a bid") && v.losAlamos === "yes"),
      is<S>("bidding law holds in West Virginia, Iowa, South Dakota and Minnesota whatever a charter says", (v) => v.ames === "firm" && [v.charleston, v.rapid, v.duluth].every((x) => x!.startsWith("Not without a bid"))),
      is<S>("Greeley has home rule, Weld County has it, and Larimer County doesn't", (v) => /^Probably not.*has home rule/.test(v.greeley!) && v.weld === "yes" && v.larimer === "firm"),
      is<S>("the lists Illinois and Pennsylvania keep are matched by name and kind, and a township's name alone isn't proof", (v) => v.naperville === "yes" && v.saint === "yes" && v.smallIllinois === "no" && v.pennsylvania === "yes possible no yes possible" && /has home rule/.test(v.allentown!)),
      is<S>("New York's bid rules hold against a local law", (v) => v.buffalo!.startsWith("Not without a bid")),
      is<S>("a state nobody could confirm says so, and so does one seen only in a search result", (v) => /hasn't confirmed/.test(v.lexington!) && /only in a search result/.test(v.littleRock!)),
      is<S>("Maryland's $15,000 is a commission county's, and never a charter county's", (v) => /^Not without a bid.* open$/.test(v.carroll!) && /closed$/.test(v.harford!) && !v.harford!.startsWith("Not ")),
      is<S>("all 50 states are on file, and every finding has a source, a link and its words", (v) => v.states === "50" && v.bare === "" && v.unquoted === "" && v.guessed === ""),
    ],
  },
  {
    id: "limits.guard.conditions",
    task: "rules_read",
    title: "A shared contract with something left to confirm is never shown as open, and a goods rule doesn't open a service",
    canned: {},
    run: async () => {
      const dallas = gov("City of Dallas", "TX");
      const loose: string[] = [];
      for (const s of deepStates())
        for (const f of fitRoutes(routesOf(s, null), "office chairs", 5_000).fits) if (f.fit === "open" && (f.first.length || f.only)) loose.push(f.id);
      return { chairs: `${fitOf(dallas, "office chairs", 50_000, "da-coop")?.fit}: ${fitOf(dallas, "office chairs", 50_000, "da-coop")?.why}`, janitors: fitOf(dallas, "janitorial services", 50_000, "da-coop")?.fit, plain: fitOf(AURORA, "office chairs", 5_000, "aur-small")?.fit, loose: loose.join() };
    },
    expect: [
      is<S>("Dallas's co-op waits for its council's resolution, and is closed for janitorial services", (v) => /^if: First: The council must have authorized it/.test(v.chairs!) && v.janitors === "closed"),
      is<S>("the ordinary steps of a small purchase don't close it", (v) => v.plain === "open"),
      is<S>("nothing open has a condition to confirm", (v) => v.loose === ""),
    ],
  },
  {
    id: "limits.guard.schools-own-law",
    task: "rules_read",
    title: "A school district is answered from the law written for schools, state by state, on each side of its limit",
    canned: {},
    run: async () => {
      const at = (state: string, item: string, total: number, entity: EntityType = "school_district") => ask(gov(entity === "school_district" ? "Sample School District" : "City of Sampleville", state, entity, entity === "school_district" ? null : 60_000), item, total);
      // The state, the thing, the most it can cost without a bid, the first amount that needs one, and the section.
      const LINES: [string, string, number, number, RegExp][] = [
        ["AL", "office chairs", 39_999, 40_000, /16-13B-1/],
        ["AZ", "office chairs", 100_000, 100_001, /15-213/],
        ["AR", "office chairs", 27_299, 27_300, /6-21-304/],
        ["FL", "office chairs", 50_000, 50_001, /6A-1\.012/],
        ["NE", "roof replacement", 136_000, 136_001, /73-106/],
        ["PA", "office chairs", 24_499, 24_500, /56 Pa\.B\. 7974/],
        ["WV", "office chairs", 49_999, 50_000, /8200/],
        ["GA", "roof replacement", 250_000, 250_001, /20-2-520/],
        ["KS", "office chairs", 20_000, 20_001, /72-1151/],
        ["ME", "roof replacement", 250_000, 250_001, /1743-A/],
        ["MD", "office chairs", 100_000, 100_001, /5-112/],
        ["MA", "office chairs", 100_000, 100_001, /30B, s\. 4/],
        ["MO", "roof replacement", 50_000, 50_001, /177\.086/],
        ["MT", "office chairs", 80_000, 80_001, /20-9-204/],
        ["ND", "office chairs", 50_000, 50_001, /15\.1-09-34/],
        ["OK", "roof replacement", 99_999, 100_000, /61 O\.S\. 103\(E\)/],
        ["TX", "office chairs", 99_999, 100_000, /44\.031/],
        ["VT", "janitorial services", 40_000, 40_001, /559/],
        ["WA", "office chairs", 75_000, 75_001, /28A\.335\.190/],
        ["WY", "office chairs", 49_999, 50_000, /21-3-110/],
      ];
      const wrong = LINES.flatMap(([state, item, under, over, cite]) => {
        const [a, b] = [at(state, item, under), at(state, item, over)];
        return a.kind === "quotes" && b.kind === "purchasing" && b.answer.startsWith("Not without a bid") && cite.test(b.rule) ? [] : [`${state} ${item}: ${a.kind} at $${under}, ${b.answer} at $${over}, ${b.rule}`];
      });
      return {
        wrong: wrong.join("; "),
        mass: `${at("MA", "office chairs", 80_000).kind} ${at("MA", "office chairs", 80_000, "municipality").kind}`,
        // The base in the law has been raised, so a price a little over it is never a firm no.
        moving: ["CA", "MI", "NJ"].map((s) => at(s, "office chairs", s === "MI" ? 25_000 : s === "NJ" ? 20_000 : 60_000).answer).join("; "),
        bus: at("TX", "school buses", 60_000).kind,
        january: ["2026-12-31", "2027-01-01"].map((on) => ask(gov("Sample School District", "PA", "school_district"), "office chairs", 25_000, {}, on).kind).join(),
        books: `${at("MD", "textbooks", 300_000).answer}; ${at("KS", "janitorial services", 90_000).answer}`,
      };
    },
    expect: [
      is<S>("twenty states' school limits hold on both sides, with their own section", (v) => v.wrong === ""),
      is<S>("a Massachusetts school district takes quotes at $80,000 where a city needs bids", (v) => v.mass === "quotes purchasing"),
      is<S>("an adjusted base gives no firm no", (v) => v.moving!.split("; ").every((a) => a.startsWith("Probably"))),
      is<S>("a Texas school bus follows its own $20,000 line", (v) => v.bus === "purchasing"),
      is<S>("Pennsylvania's $24,500 becomes $25,200 on January 1, 2027", (v) => v.january === "purchasing,quotes"),
      is<S>("what a school law exempts by name isn't sent to bid", (v) => v.books!.split("; ").every((a) => a.startsWith("Yes"))),
    ],
  },
  {
    id: "limits.guard.schools-proof",
    task: "rules_read",
    title: "A city's or county's rule is never lent to a school district: it is open only where a law's own words reach schools, and a state nobody could read says so",
    canned: {},
    run: async () => {
      const lent: string[] = [];
      const shown: string[] = [];
      const leaked: string[] = [];
      for (const { code } of allStateRules()) {
        const board: Who = gov("Sample School District", code, "school_district");
        for (const item of ["office chairs", "roof replacement", "janitorial services", "textbooks", "engineer"])
          for (const total of [5_000, 60_000, 400_000])
            for (const f of waysFor(board, item, total, DAY).fits) {
              if (f.entity !== "school_district" && !f.schools && (f.fit === "open" || (f.fit === "if" && !f.doubt))) lent.push(`${f.id} ${item}`);
              if (f.schools && !SCHOOL_LAWS.some((l) => l.state === code && l.quote === f.conditions[0]?.quote)) shown.push(f.id);
            }
        for (const e of ["municipality", "county"] as const) leaked.push(...routesOf(code, null, e).filter((r) => r.entity === "school_district" || r.schools || r.only === UNPROVEN).map((r) => r.id));
      }
      const unread = ["NH", "WI"];
      return {
        lent: lent.join(),
        shown: shown.join(),
        leaked: leaked.join(),
        firm: unread.filter((s) => [5_000, 30_000, 300_000].some((n) => !ask(gov("Sample School District", s, "school_district"), "office chairs", n).answer.startsWith("Probably"))).join(),
        silent: unread.filter((s) => !missingFor(s, null).some((m) => /school/i.test(m))).join(),
        reach: String(SCHOOL_LAWS.every((l) => l.quote && l.cite && l.source.url)),
      };
    },
    expect: [
      is<S>("nothing is open to a school district on a rule written for cities", (v) => v.lent === ""),
      is<S>("each rule that does reach schools shows the words that say so", (v) => v.shown === "" && v.reach === "true"),
      is<S>("cities and counties never see a school rule", (v) => v.leaked === ""),
      is<S>("a state whose school law wasn't read gives no firm answer and names what is missing", (v) => v.firm === "" && v.silent === ""),
    ],
  },
  {
    id: "limits.guard.facts-on-file",
    task: "rules_read",
    title: "Every fact belongs to a record, and every small-purchase figure that says it is adjusted is marked as moving",
    canned: {},
    run: async () => {
      const all = deepStates().flatMap((s) => routesOf(s, null));
      const local = allStateRules().flatMap(({ code }) => localGovs(code).flatMap((g) => routesOf(code, g.agency)));
      const { records, only } = factIds();
      const moving = all.filter((r) => r.path === "small" && r.use === "rule" && r.max !== null && /\b(indexed|adjusted (each|every|for)|consumer price|cost index|for inflation|yearly limit|adjusts both|adjust this figure|rises each year|raises this figure)\b/i.test([r.covers, r.asks, ...r.conditions.map((c) => c.text)].join(" ")));
      return {
        strayRecords: records.filter((id) => ![...all, ...local].some((r) => r.id === id)),
        strayOnly: only.filter((t) => !all.some((r) => r.only === t) && !EXTRA_RULES.some((r) => r.only === t)),
        unmarked: moving.filter((r) => !records.includes(r.id)).map((r) => r.id),
      };
    },
    expect: [is<Record<string, string[]>>("nothing stray, nothing unmarked", (v) => Object.values(v).every((x) => !x.length))],
  },
  {
    id: "limits.guard.fifty-states",
    task: "rules_read",
    title: "Pennsylvania's 2027 limits start on January 1, and every row of the 50-state research is shown without deciding anything",
    canned: {},
    run: async () => {
      const pa = (total: number, on: string) => fitRoutes(routesOf("PA", null, "municipality"), "office chairs", total, [], gov("City of Example", "PA"), on).fits.find((f) => f.id === "pa-city-small")?.fit ?? "none";
      const book = rulebook().filter((r) => r.key.startsWith("research:"));
      const keys = new Set(book.map((r) => r.key));
      const seen = rulesReaching(gov("County of Example", "AL", "county")).rules;
      return {
        pa: [pa(25_000, "2026-12-31"), pa(25_000, "2027-01-01"), pa(25_201, "2027-01-01")].join(),
        rows: RESEARCH_ROWS.filter((r) => !keys.has(`research:${r.id}`)).length,
        decides: book.filter((r) => r.fit !== "example" || r.does !== null || r.status === "confirmed").length,
        unsaid: book.filter((r) => RESEARCH_ROWS.some((x) => `research:${x.id}` === r.key) && !r.check).length,
        twins: RESEARCH_ROWS.flatMap((r) => r.twins).filter((id) => !allRoutes().some((x) => x.id === id)).length,
        joined: String(seen.some((r) => r.also.some((x) => x.how === "research")) && new Set(seen.map((r) => r.key)).size === seen.length),
      };
    },
    expect: [
      is<Fifty>("$25,000 to need quotes in Pennsylvania this year and none from January 1, 2027", (v) => /^closed,(open|if|yes),closed$/.test(v.pa) || v.pa === "if,open,if"),
      is<Fifty>("no row dropped, and none that decides a purchase", (v) => v.rows === 0 && v.decides === 0 && v.unsaid === 0),
      is<Fifty>("a row that repeats a record joined to it and shown once", (v) => v.twins === 0 && v.joined === "true"),
    ],
  },
  {
    id: "limits.guard.saved-documents",
    task: "rules_read",
    title: "The saved documents add what six agencies allow beyond their bid limits, and every saved document has a reading status",
    canned: {},
    run: async () => {
      const nyc = gov("City of New York", "NY");
      const lac = gov("Los Angeles County", "CA", "county");
      const cps = gov("Chicago Public Schools", "IL", "school_district");
      const cta = gov("Chicago Transit Authority", "IL", "special_district");
      const at = (who: Who, item: string, total: number, id: string) => fitOf(who, item, total, id)?.fit ?? "none";
      const line = (agency: string, id: string) => LOCAL_POLICIES.find((p) => p.agency === agency)?.rules.find((r) => r.id === id)?.from;
      const log = readFileSync("research/document-reading.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")[0]);
      return {
        mwbe: [1_500_000, 1_500_001].map((n) => at(nyc, "minority-owned businesses", n, "nyc-mwbe")).join(),
        certified: [5_000, 24_999, 25_000].map((n) => at(lac, "certified small businesses", n, "lac-certified")).join(),
        software: [at(cps, "software", 60_000, "cps-technology"), at(cps, "office chairs", 60_000, "cps-technology")].join(),
        apart: [at(gov("City of Chicago", "IL"), "office chairs", 60_000, "cta-piggyback"), at(gov("City of Houston", "TX"), "office chairs", 60_000, "tmp-coop")].join(),
        transit: at(cta, "office chairs", 60_000, "cta-piggyback"),
        lines: [line("City of New York", "nyc-small"), line("Los Angeles County", "lac-formal"), line("Chicago Transit Authority", "cta-board")].join(),
        log: String(log.length === new Set(log).size && log.every((f) => existsSync(f))),
      };
    },
    expect: [
      is<S>("New York City to buy from a certified firm up to $1.5 million, and no further", (v) => v.mwbe === "if,closed"),
      is<S>("Los Angeles County's certified small business rule to hold from $5,001 to $24,999", (v) => v.certified === "closed,if,closed"),
      is<S>("Chicago's schools' software rule for software alone", (v) => v.software === "if,none"),
      is<S>("one agency's rule never given to another in the same place", (v) => v.apart === "none,none" && v.transit !== "none"),
      is<S>("the three corrected limits", (v) => v.lines === "20000,10000,250000"),
      is<S>("each saved document listed once in the reading record", (v) => v.log === "true"),
    ],
  },
  {
    id: "limits.guard.saved-documents-two",
    task: "rules_read",
    title: "The second batch of saved documents gives six agencies their bid lines and exceptions from their own manuals",
    canned: {},
    run: async () => {
      const fl = gov("Orange County", "FL", "county");
      const ca = gov("Orange County", "CA", "county");
      const jhs = gov("Jackson Health System", "FL", "special_district");
      const sj = gov("St. Johns County", "FL", "county");
      const fno = gov("City of Fresno", "CA");
      const at = (who: Who, item: string, total: number, id: string) => fitOf(who, item, total, id)?.fit ?? "none";
      const line = (agency: string, state: string, id: string) => LOCAL_POLICIES.find((p) => p.agency === agency && p.state === state)?.rules.find((r) => r.id === id)?.from;
      const shared: [Who, string][] = [[fl, "ocf-coop-contract"], [ca, "oco-coop-contract"], [jhs, "jhs-coop-contract"], [sj, "sjfl-coop-contract"], [fno, "fno-coop-contract"]];
      return {
        certified: [190_000, 190_001].map((n) => at(fl, "certified small businesses", n, "ocf-small-business")).join(),
        apart: [at(ca, "office chairs", 60_000, "ocf-coop-contract"), at(fl, "office chairs", 60_000, "oco-coop-contract"), at(gov("City of Orlando", "FL"), "office chairs", 60_000, "ocf-coop-contract")].join(),
        coops: shared.map(([who, id]) => at(who, "office chairs", 60_000, id)).join(),
        dues: [at(sj, "conferences", 60_000, "sjfl-dues"), at(sj, "office chairs", 60_000, "sjfl-dues")].join(),
        services: [at(fno, "tree trimming", 30_000, "fno-services"), at(fno, "tree trimming", 50_000, "fno-services")].join(),
        lines: [line("Orange County", "FL", "ocf-formal"), line("Orange County", "FL", "ocf-board"), line("City of Fresno", "CA", "fno-formal"), line("St. Johns County", "FL", "sjfl-board"), line("Memphis-Shelby County Schools", "TN", "msc-formal")].join(),
      };
    },
    expect: [
      is<S>("Orange County, Florida, to buy straight from a certified small business up to $190,000", (v) => /^(if|open),closed$/.test(v.certified!)),
      is<S>("the two Orange Counties and Orlando kept apart", (v) => v.apart === "none,none,none"),
      is<S>("each agency's own rule on co-ops", (v) => !/none|closed/.test(v.coops!)),
      is<S>("an exemption for conferences and none for chairs", (v) => /^(if|open),none$/.test(v.dues!)),
      is<S>("Fresno's quotes for a simple service to stop at $50,000", (v) => /^(if|open),closed$/.test(v.services!)),
      is<S>("the lines each manual prints", (v) => v.lines === "190000,500000,177000,500000,25000"),
    ],
  },
  {
    id: "limits.guard.saved-documents-three",
    task: "rules_read",
    title: "Two agencies called MAX are kept apart, and three more agencies' exceptions come from their own manuals",
    canned: {},
    run: async () => {
      const mi = gov("Macatawa Area Express Transportation Authority", "MI", "special_district");
      const al = gov("Birmingham-Jefferson County Transit Authority", "AL", "special_district");
      const brc = gov("Broward College", "FL", "higher_education");
      const nft = gov("Niagara Frontier Transportation Authority", "NY", "special_district");
      const hcc = gov("Houston Community College System", "TX", "higher_education");
      const at = (who: Who, item: string, total: number, id: string) => fitOf(who, item, total, id)?.fit ?? "none";
      const has = (who: Who) => LOCAL_POLICIES.some((p) => p.agency === who.name && p.state === who.state);
      return {
        max: [has(mi), has(al), at(al, "office chairs", 60_000, "mae-piggyback")].join(),
        college: [at(brc, "laptops", 90_000, "brc-technology"), at(brc, "office chairs", 90_000, "brc-technology"), at(brc, "office chairs", 90_000, "brc-coop-contract")].join(),
        waiver: [500_000, 500_001].map((n) => at(nft, "small businesses", n, "nft-small-firms")).join(),
        texas: at(hcc, "office chairs", 150_000, "hcc-interlocal"),
      };
    },
    expect: [
      is<S>("the manual with the Michigan agency it was written for, and none for Birmingham's", (v) => v.max === "true,false,none"),
      is<S>("Broward College's technology exception for laptops alone, and its co-op rule for both", (v) => /^(if|open),none,(if|open)$/.test(v.college!)),
      is<S>("Niagara Frontier's waiver to stop at $500,000", (v) => /^(if|open),closed$/.test(v.waiver!)),
      is<S>("Houston's community college to use another government's contract", (v) => /^(if|open)$/.test(v.texas!)),
    ],
  },
  {
    id: "limits.guard.new-laws-2026",
    task: "rules_read",
    title: "Santa Fe's 2026 ordinance and Washington's 2026 law on utility districts set the lines they print",
    canned: {},
    run: async () => {
      const sf = gov("City of Santa Fe", "NM");
      const pud = gov("Example Public Utility District", "WA", "special_district");
      const at = (who: Who, item: string, total: number, id: string) => fitOf(who, item, total, id)?.fit ?? "none";
      const line = (id: string) => LOCAL_POLICIES.find((p) => p.agency === "City of Santa Fe")?.rules.find((r) => r.id === id)?.from;
      return {
        lines: [line("sfe-three"), line("sfe-formal")].join(),
        prepaid: [at(sf, "conference registration", 100_000, "sfe-prepaid"), at(sf, "conference registration", 100_001, "sfe-prepaid"), at(sf, "office chairs", 5_000, "sfe-prepaid")].join(),
        energy: [500_000, 500_001].map((n) => at(pud, "battery storage", n, "wad-pud-energy")).join(),
        cities: at(gov("City of Tacoma", "WA"), "battery storage", 400_000, "wad-pud-energy"),
      };
    },
    expect: [
      is<S>("Santa Fe's lines at $60,000 and $100,000", (v) => v.lines === "60000,100000"),
      is<S>("prepaid fees exempt up to $100,000, and chairs never", (v) => /^(if|open),closed,none$/.test(v.prepaid!)),
      is<S>("clean energy work to need a bid above $500,000", (v) => /^(if|open),closed$/.test(v.energy!)),
      is<S>("no utility district rule for a city", (v) => /^(none|closed)$/.test(v.cities!)),
    ],
  },
  {
    id: "limits.guard.state-agencies-exceptions",
    task: "rules_read",
    title: "Kansas, Kentucky and Ohio state agencies get their own exceptions, and their cities don't",
    canned: {},
    run: async () => {
      const at = (st: string, item: string, total: number, id: string, entity: Who["entity"] = "state_agency") => fitOf(gov(`Example Agency of ${st}`, st, entity), item, total, id)?.fit ?? "none";
      return {
        kansas: [5_000, 5_001, 24_999, 25_000].map((n) => at("KS", "office chairs", n, "kss-quotes")).join(),
        ohio: [5_000, 5_001, 49_999, 50_000].map((n) => at("OH", "office chairs", n, "ohs-quotes")).join(),
        repairs: [at("KY", "generator repair", 30_000, "kys-repairs"), at("KY", "office chairs", 30_000, "kys-repairs")].join(),
        cities: [at("KY", "generator repair", 30_000, "kys-repairs", "municipality"), at("KS", "office chairs", 10_000, "kss-quotes", "municipality")].join(),
      };
    },
    expect: [
      is<S>("Kansas quotes from $5,000 up to $25,000", (v) => /^closed,(if|open),(if|open),closed$/.test(v.kansas!)),
      is<S>("Ohio quotes over $5,000 and under $50,000", (v) => /^closed,(if|open),(if|open),closed$/.test(v.ohio!)),
      is<S>("Kentucky repairs without bids, and chairs never", (v) => /^(if|open),none$/.test(v.repairs!)),
      is<S>("no state agency rule for a city", (v) => /^(none|closed),(none|closed)$/.test(v.cities!)),
    ],
  },
  {
    id: "limits.guard.state-agencies-more",
    task: "rules_read",
    title: "More states' agencies get their own exceptions, with the state's conditions, and their cities don't",
    canned: {},
    run: async () => {
      const at = (st: string, item: string, total: number, id: string, entity: Who["entity"] = "state_agency") => fitOf(gov(`Example Agency of ${st}`, st, entity), item, total, id)?.fit ?? "none";
      const sole = { ID: "ids", IN: "ins", ME: "mes", ND: "nds", MN: "mns", IA: "ias", AR: "ars", WA: "wax", UT: "uts", WV: "wvs", VA: "vas", LA: "las" };
      return {
        sole: Object.entries(sole).filter(([st, p]) => !/^(if|open)$/.test(at(st, "office chairs", 90_000, `${p}-sole`))).map(([st]) => st).join(),
        cities: Object.entries(sole).filter(([st, p]) => at(st, "office chairs", 90_000, `${p}-sole`, "municipality") !== "none").map(([st]) => st).join(),
        shared: [at("NV", "office chairs", 90_000, "nvs-join"), at("GA", "office chairs", 90_000, "gas-coop"), at("DE", "office chairs", 90_000, "des-coop"), at("CA", "office chairs", 90_000, "cas-coop")].join(),
        california: [4_999, 5_000].map((n) => `${at("CA", "office chairs", n, "cas-cmas-small")}-${at("CA", "office chairs", n, "cas-cmas")}`).join(),
        maine: [at("ME", "software", 90_000, "mes-gsa"), at("ME", "office chairs", 90_000, "mes-gsa")].join(),
      };
    },
    expect: [
      is<S>("a sole source rule in each state, never plainly closed", (v) => v.sole === ""),
      is<S>("no state agency rule for a city", (v) => v.cities === ""),
      is<S>("shared contracts turn on a condition or are open", (v) => /^((if|open),?){4}$/.test(v.shared!)),
      is<S>("California's $5,000 line on schedule contracts", (v) => /^(if|open)-closed,closed-(if|open)$/.test(v.california!)),
      is<S>("Maine's federal schedules for technology only", (v) => /^(if|open),none$/.test(v.maine!)),
    ],
  },
  {
    id: "limits.guard.state-agencies-by-law",
    task: "rules_read",
    title: "More states' agencies get their own exceptions, their cities don't, and Maryland's emergency line holds",
    canned: {},
    run: async () => {
      const at = (st: string, item: string, total: number, id: string, entity: Who["entity"] = "state_agency") => fitOf(gov(`Example Agency of ${st}`, st, entity), item, total, id)?.fit ?? "none";
      const sole = { AL: "als", HI: "his", MD: "mds", MS: "mss", NJ: "njs", NY: "nys", PA: "pas", OR: "ors", NC: "ncs" };
      const shared = { HI: "his-coop", MD: "mds-coop-approval", MI: "mis-coop", NJ: "njs-coop-join", NY: "nys-piggyback", NE: "nes-coop", CO: "cos-coop", IL: "ils-coop", OR: "ors-coop", CT: "cts-coop", FL: "fls-coop", OK: "oks-coop", TN: "tns-coop", MT: "mts-coop", KY: "kys-coop", AZ: "azs-coop", NC: "ncs-coop" };
      return {
        sole: Object.entries(sole).filter(([st, p]) => !/^(if|open)$/.test(at(st, "office chairs", 200_000, `${p}-sole`))).map(([st]) => st).join(),
        cities: Object.entries(sole).filter(([st, p]) => at(st, "office chairs", 200_000, `${p}-sole`, "municipality") !== "none").map(([st]) => st).join(),
        shared: Object.entries(shared).filter(([st, id]) => { const f = fitOf(gov(`Example Agency of ${st}`, st, "state_agency"), "office chairs", 200_000, id); return !f || f.fit === "closed" || !f.asks; }).map(([st]) => st).join(),
        dakota: at("SD", "office chairs", 200_000, "sds-shared"),
        maryland: [50_000, 50_001].map((n) => at("MD", "generator", n, "mds-emergency")).join(),
      };
    },
    expect: [
      is<S>("a sole source rule in each state, never plainly closed", (v) => v.sole === ""),
      is<S>("no state agency rule for a city", (v) => v.cities === ""),
      is<S>("a shared contract is on offer in each state, always with its question", (v) => v.shared === ""),
      is<S>("a South Dakota agency can use a contract another government bid", (v) => /^(if|open)$/.test(v.dakota!)),
      is<S>("Maryland's emergency rule starts above $50,000", (v) => /^closed,(if|open)$/.test(v.maryland!)),
    ],
  },
  {
    id: "limits.guard.state-manuals",
    task: "rules_read",
    title: "California's services rules, Rhode Island's three quotes and Michigan schools' current limit answer from the state's own documents",
    canned: {},
    run: async () => {
      const at = (st: string, item: string, total: number, id: string, entity: Who["entity"] = "state_agency") => fitOf(gov(`Example Agency of ${st}`, st, entity), item, total, id)?.fit ?? "none";
      return {
        services: [19_000, 20_000].map((n) => at("CA", "janitorial services", n, "cas-services")).join(),
        training: [50_000, 50_001].map((n) => at("CA", "staff training", n, "cas-training")).join(),
        city: at("CA", "staff training", 20_000, "cas-training", "municipality"),
        rhode: [10_000, 10_001].map((n) => at("RI", "office chairs", n, "ris-quotes")).join(),
        works: [25_000, 25_001].map((n) => at("RI", "roof replacement", n, "ris-works")).join(),
        michigan: String(fitOf(gov("Example School District", "MI", "school_district"), "office chairs", 30_000, "mi-sch-small")?.covers),
      };
    },
    expect: [
      is<S>("a California department buys services under $20,000 on one quote", (v) => /^(if|open),closed$/.test(v.services!)),
      is<S>("and an existing course up to $50,000", (v) => /^(if|open),closed$/.test(v.training!)),
      is<S>("a California city doesn't get the state's rule", (v) => v.city === "none"),
      is<S>("Rhode Island's three quotes reach $10,000", (v) => /^(if|open),closed$/.test(v.rhode!)),
      is<S>("and $25,000 for building work", (v) => /^(if|open),closed$/.test(v.works!)),
      is<S>("Michigan schools use the state's $31,321", (v) => v.michigan!.includes("$31,321")),
    ],
  },
  {
    id: "limits.guard.state-laws-2026",
    task: "rules_read",
    title: "Nebraska's power districts, a Florida county's lawyer and an Alaska school's building work answer from the law, and only there",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, entity: Who["entity"], item: string, total: number, id: string) => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      return {
        power: [750_000, 750_001].map((n) => at("Example Public Power District", "NE", "special_district", "transformers", n, "ned-power-small")).join(),
        sewer: [49_999, 50_000].map((n) => at("Milwaukee Metropolitan Sewerage District", "WI", "special_district", "office chairs", n, "wid-sewer-small")).join(),
        other: at("Example Sanitary District", "WI", "special_district", "office chairs", 20_000, "wid-sewer-small"),
        water: at("Example Water District", "NE", "special_district", "transformers", 100_000, "ned-power-small"),
        lawyer: [at("Example County", "FL", "county", "legal services", 100_000, "flc-attorney"), at("Example County", "FL", "county", "office chairs", 100_000, "flc-attorney")].join(),
        alaska: [100_000, 100_001].map((n) => at("Example School District", "AK", "school_district", "roof replacement", n, "ak-sch-works")).join(),
      };
    },
    expect: [
      is<S>("a Nebraska power district buys up to $750,000 without sealed bids", (v) => /^(if|open),closed$/.test(v.power!)),
      is<S>("Milwaukee's sewerage district takes bids from $50,000, and the figure is its alone", (v) => /^(if|open),closed$/.test(v.sewer!) && /^(none|closed)$/.test(v.other!)),
      is<S>("a Nebraska water district doesn't get that figure", (v) => /^(none|closed)$/.test(v.water!)),
      is<S>("a Florida county's lawyer may need no bids, and its chairs aren't lawyers", (v) => /^if,(none|closed)$/.test(v.lawyer!)),
      is<S>("an Alaska school's building work stops at $100,000", (v) => /^(if|open),closed$/.test(v.alaska!)),
    ],
  },
  {
    id: "limits.guard.saved-documents-five",
    task: "rules_read",
    title: "Osceola County's exceptions hold, and Brookhaven answers from its 2023 policy, not its 2020 one",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      return {
        emergency: at("City of Brookhaven", "GA", "generator", 100_000, "brkhv-emergency"),
        formal: /50000\b/.test(JSON.stringify(rulesFor({ agency_settings: [] }, { name: "City of Brookhaven", state: "GA" }))) ? "2020" : "2023",
        renewal: [at("Osceola County", "FL", "software license renewal", 200_000, "osc-software", "county"), at("Osceola County", "FL", "office chairs", 200_000, "osc-software", "county")].join(),
        shared: at("Osceola County", "FL", "office chairs", 200_000, "osc-share", "county"),
        neighbor: at("Orange County", "FL", "office chairs", 200_000, "osc-share", "county"),
      };
    },
    expect: [
      is<S>("no $50,000 line is left from the 2020 policy", (v) => v.formal === "2023"),
      is<S>("an emergency needs no bids at $100,000", (v) => /^(if|open)$/.test(v.emergency!)),
      is<S>("a software renewal, and never chairs", (v) => /^(if|open),none$/.test(v.renewal!)),
      is<S>("a co-op is on offer in Osceola and not next door", (v) => v.shared !== "none" && v.shared !== "closed" && v.neighbor === "none"),
    ],
  },
  {
    id: "limits.guard.saved-documents-four",
    task: "rules_read",
    title: "Meridian, Hillsborough County and Douglas County's schools answer from their own policies on each side of their lines",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      return {
        sole: [50_000, 50_001].map((n) => `${at("City of Meridian", "ID", "water meters", n, "mer-sole-small")}-${at("City of Meridian", "ID", "water meters", n, "mer-sole-large")}`).join(),
        coop: at("City of Meridian", "ID", "office chairs", 90_000, "mer-coop"),
        mississippi: at("City of Meridian", "MS", "office chairs", 90_000, "mer-coop"),
        renewal: [at("Hillsborough County", "FL", "software license renewal", 90_000, "hlb-renewal", "county"), at("Hillsborough County", "FL", "office chairs", 90_000, "hlb-renewal", "county")].join(),
        school: at("Douglas County School District", "CO", "architect", 90_000, "dsd-professional", "school_district"),
        county: at("Douglas County", "CO", "architect", 90_000, "dsd-professional", "county"),
      };
    },
    expect: [
      is<S>("one supplier: the manager up to $50,000, the council over it", (v) => /^(if|open)-closed,closed-(if|open)$/.test(v.sole!)),
      is<S>("a co-op waits for the manager's approval", (v) => v.coop === "if"),
      is<S>("never Meridian, Mississippi", (v) => v.mississippi === "none"),
      is<S>("a software renewal, and never chairs", (v) => /^(if|open),none$/.test(v.renewal!)),
      is<S>("the schools' rule, never the county's", (v) => /^(if|open)$/.test(v.school!) && v.county === "none"),
    ],
  },
  {
    id: "limits.guard.city-policies",
    task: "rules_read",
    title: "Sacramento's services and building work, Burleson's exceptions and Cincinnati's shared contracts answer as written",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string) => fitOf(gov(name, st), item, total, id)?.fit ?? "none";
      return {
        services: [15_000, 15_001].map((n) => at("City of Sacramento", "CA", "janitorial services", n, "sac-svc-small")).join(),
        quotes: [15_001, 100_000, 100_001].map((n) => at("City of Sacramento", "CA", "janitorial services", n, "sac-svc-quotes")).join(),
        goods: at("City of Sacramento", "CA", "office chairs", 10_000, "sac-svc-small"),
        architect: at("City of Burleson", "TX", "architect", 90_000, "bur-professional"),
        shared: at("City of Cincinnati", "OH", "office chairs", 4_000, "cin-mac-small"),
      };
    },
    expect: [
      is<S>("a Sacramento service at the buyer's choice up to $15,000", (v) => /^(if|open),closed$/.test(v.services!)),
      is<S>("three quotes over $15,000 and up to $100,000", (v) => /^(if|open),(if|open),closed$/.test(v.quotes!)),
      is<S>("no service rule for chairs", (v) => v.goods === "none"),
      is<S>("a Burleson architect without bids", (v) => /^(if|open)$/.test(v.architect!)),
      is<S>("a shared Cincinnati contract never shown as simply open", (v) => v.shared === "if"),
    ],
  },
  {
    id: "limits.guard.own-exceptions-a-to-m",
    task: "rules_read",
    title: "Agencies in metros A to M answer from the exceptions in their own policies, and never from another agency's",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      return {
        lawyers: [at("Charleston County", "SC", "attorney", 90_000, "chcsc-legal", "county"), at("Charleston County", "SC", "office chairs", 90_000, "chcsc-legal", "county")].join(),
        coops: [at("City of Fort Worth", "TX", "office chairs", 120_000, "fwreg-coop"), at("Denton County", "TX", "office chairs", 120_000, "dentc-coop", "county"), at("Dallas Independent School District", "TX", "office chairs", 120_000, "disdm-coop", "school_district")].join(),
        insurance: [at("Sedgwick County", "KS", "insurance", 90_000, "sedgk-insurance", "county"), at("Sedgwick County", "KS", "office chairs", 90_000, "sedgk-insurance", "county")].join(),
        elsewhere: [at("City of Arlington", "VA", "office chairs", 120_000, "arlp-coop"), at("Jackson County", "MS", "office chairs", 90_000, "jackc-sole", "county"), at("El Paso County", "CO", "office chairs", 90_000, "epcm-coop", "county")].join(),
        cityNotCounty: at("City of El Paso", "TX", "food", 90_000, "epcm-food"),
      };
    },
    expect: [
      is<S>("lawyers, and never chairs", (v) => /^(if|open),none$/.test(v.lawyers!)),
      is<S>("a co-op waits for a waiver in Fort Worth and the board in Dallas ISD, and is open in Denton County", (v) => v.coops === "if,open,if"),
      is<S>("insurance, and never chairs", (v) => /^(if|open),none$/.test(v.insurance!)),
      is<S>("never a government of the same name in another state", (v) => v.elsewhere === "none,none,none"),
      is<S>("the city never borrows the county's food rule", (v) => v.cityNotCounty === "none"),
    ],
  },
  {
    id: "limits.guard.own-exceptions-from-the-list",
    task: "rules_read",
    title: "Exceptions from the listed documents stay with their own agency",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      return {
        professional: [at("City of Grand Rapids", "MI", "architect", 40_000, "grrap-professional"), at("City of Grand Rapids", "MI", "office chairs", 40_000, "grrap-professional")].join(),
        state: at("Atlanta-region Transit Link Authority", "GA", "office chairs", 400_000, "atlk-state", "special_district"),
        approver: ruleMap({ rules: rulesFor({ agency_settings: [] }, { name: "Galveston County", state: "TX" }), state: "TX", entity: "county", row: null, total: 20_000, route: "open_market", funding: "no" }).lines.filter((l) => l.layer === "approval").map((l) => l.text).join(" "),
        pace: [at("Pace Suburban Bus", "IL", "bus", 900_000, "pacep-buses", "special_district"), at("Pace Suburban Bus", "IL", "office chairs", 900_000, "pacep-buses", "special_district")].join(),
        elsewhere: [at("City of Atlanta", "GA", "office chairs", 400_000, "atlk-state"), at("City of Laredo", "TX", "office chairs", 90_000, "ltmi-coops"), at("City of Baltimore", "MD", "office chairs", 90_000, "blcp-coop")].join(),
      };
    },
    expect: [
      is<S>("an architect, and never chairs", (v) => /^(if|open),none$/.test(v.professional!)),
      is<S>("a Georgia state contract at any price", (v) => /^(if|open)$/.test(v.state!)),
      is<S>("a technology office is never the approver for everything in Galveston County", (v) => !/technology/i.test(v.approver!)),
      is<S>("Pace may negotiate for a bus with conditions, and never for chairs", (v) => v.pace === "if,none"),
      is<S>("never the city around the transit agency or the county", (v) => v.elsewhere === "none,none,none"),
    ],
  },
  {
    id: "limits.guard.own-exceptions-read-in-full",
    task: "rules_read",
    title: "Exceptions and approvers from policies read end to end stay with their own agency and their own thing",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      const approver = (name: string, st: string, entity: "county" | "municipality", total: number) =>
        ruleMap({ rules: rulesFor({ agency_settings: [] }, { name, state: st }), state: st, entity, row: null, total, route: "open_market", funding: "no" }).lines.filter((l) => l.layer === "approval").map((l) => l.text).join(" ");
      return {
        fireworks: [at("City of Hialeah", "FL", "fireworks", 60_000, "hiab-fireworks"), at("City of Hialeah", "FL", "office chairs", 60_000, "hiab-fireworks")].join(),
        auction: [at("Missoula County", "MT", "truck", 140_000, "misscp-auction", "county"), at("Missoula County", "MT", "truck", 160_000, "misscp-auction", "county")].join(),
        small: [at("South Orange County Community College District", "CA", "office chairs", 90_000, "soccp-small", "school_district"), at("South Orange County Community College District", "CA", "office chairs", 260_000, "soccp-small", "school_district")].join(),
        elsewhere: [at("Barrow County", "KY", "office chairs", 90_000, "barrp-state", "county"), at("City of Missoula", "MT", "office chairs", 90_000, "misscp-coop")].join(),
        douglas: approver("Douglas County", "GA", "county", 20_000),
        colorado: approver("Douglas County", "CO", "county", 20_000),
      };
    },
    expect: [
      is<S>("fireworks, and never chairs", (v) => /^(if|open),none$/.test(v.fireworks!)),
      is<S>("an auction only with its condition, and closed at $150,000 or more", (v) => v.auction === "if,closed"),
      is<S>("a certified small business with conditions, and closed over $250,000", (v) => v.small === "if,closed"),
      is<S>("never a government of the same name in another state, or the city beside the county", (v) => v.elsewhere === "none,none"),
      is<S>("Georgia's Douglas County names its approver, and Colorado's never borrows it", (v) => v.douglas!.length > 0 && v.douglas !== v.colorado),
    ],
  },
  {
    id: "limits.guard.own-exceptions-mid-length",
    task: "rules_read",
    title: "Approvers and exceptions from fifteen more policies answer at their own amounts and for their own things",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      const approver = (name: string, st: string, entity: Who["entity"], total: number) =>
        ruleMap({ rules: rulesFor({ agency_settings: [] }, { name, state: st }), state: st, entity: entity!, row: null, total, route: "open_market", funding: "no" }).lines.filter((l) => l.layer === "approval").map((l) => l.text).join(" ");
      return {
        sedgwick: [15_000, 30_000, 60_000].map((n) => approver("Sedgwick County", "KS", "county", n)).join(" | "),
        jackson: approver("Jackson County", "MO", "county", 40_000),
        architect: [at("City of Billings", "MT", "architect", 40_000, "billq-professional"), at("City of Billings", "MT", "architect", 60_000, "billq-professional"), at("City of Billings", "MT", "office chairs", 40_000, "billq-professional")].join(),
        subscription: at("Town of Goffstown", "NH", "software subscription", 30_000, "goffq-subscription"),
        elsewhere: [at("City of Lubbock", "TX", "office chairs", 90_000, "lubbp-renewal"), at("El Paso County", "TX", "book", 90_000, "elpq-media", "county")].join(),
      };
    },
    expect: [
      is<S>("Sedgwick County: purchasing director, then county manager, then commissioners", (v) => { const [a, b, c] = v.sedgwick!.split(" | "); return /purchasing director/i.test(a!) && /county manager/i.test(b!) && /commissioners/i.test(c!); }),
      is<S>("Jackson County's legislature votes over $25,000", (v) => /legislature/i.test(v.jackson!)),
      is<S>("Billings negotiates with an architect under $50,000, not above, and never for chairs", (v) => /^(if|open),(closed|none),none$/.test(v.architect!)),
      is<S>("a renewal in Goffstown always carries its condition", (v) => v.subscription === "if"),
      is<S>("a county's exceptions never reach the city beside it, or the reverse", (v) => v.elsewhere === "none,none"),
    ],
  },
  {
    id: "limits.guard.own-exceptions-longer-manuals",
    task: "rules_read",
    title: "Exceptions and approvers from the longer manuals answer at their own amounts and for their own things",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      const approver = (name: string, st: string, entity: Who["entity"], total: number) =>
        ruleMap({ rules: rulesFor({ agency_settings: [] }, { name, state: st }), state: st, entity: entity!, row: null, total, route: "open_market", funding: "no" }).lines.filter((l) => l.layer === "approval").map((l) => l.text).join(" ");
      return {
        greenville: [at("Greenville County", "SC", "antiques", 60_000, "gvlcx-art", "county"), at("Greenville County", "SC", "office chairs", 60_000, "gvlcx-art", "county")].join(),
        rebid: at("Greenville County", "SC", "office chairs", 60_000, "gvlcx-negotiate", "county"),
        elsewhere: [at("City of Greenville", "SC", "antiques", 60_000, "gvlcx-art"), at("City of Greenville", "NC", "antiques", 60_000, "gvlq-art")].join(),
        pearland: [20_000, 40_000].map((n) => String(/manager/i.test(approver("City of Pearland", "TX", "municipality", n)))).join(),
        jta: [5_000, 20_000, 120_000].map((n) => approver("Jacksonville Transportation Authority", "FL", "special_district", n)).join(" | "),
      };
    },
    expect: [
      is<S>("antiques in Greenville County, and never chairs", (v) => /^(if|open),none$/.test(v.greenville!)),
      is<S>("negotiating after failed bids always carries its condition", (v) => v.rebid === "if"),
      is<S>("a county's exceptions never reach the city beside it, or a city of the same name in another state", (v) => v.elsewhere === "none,none"),
      is<S>("Pearland's manager approves at $40,000", (v) => v.pearland!.endsWith("true")),
      is<S>("the Jacksonville authority names a director from $10,000 and a vice president from $100,000", (v) => { const [a, b, c] = v.jta!.split(" | "); return a !== b && /director/i.test(b!) && /vice president/i.test(c!); }),
    ],
  },
  {
    id: "limits.guard.own-exceptions-longest-manuals",
    task: "rules_read",
    title: "Exceptions read in the longest manuals reach their own agency, thing and amount",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      return {
        parker: [at("Town of Parker", "CO", "temporary staffing", 60_000, "parkx-temps"), at("Town of Parker", "CO", "office chairs", 60_000, "parkx-temps")].join(),
        parkerTexas: at("City of Parker", "TX", "temporary staffing", 60_000, "parkx-temps"),
        lake: [40_000, 60_000].map((n) => at("Lake County Health Department and Community Health Center", "IL", "consultant", n, "lkhdx-professional", "special_district")).join(),
        buffalo: at("Niagara Frontier Transportation Authority", "NY", "catering", 60_000, "nftx-catering", "special_district"),
      };
    },
    expect: [
      is<S>("temporary staff in Parker, and never chairs", (v) => /^(if|open),none$/.test(v.parker!)),
      is<S>("Parker, Colorado's list never reaches Parker, Texas", (v) => v.parkerTexas === "none"),
      is<S>("the health department's professional services stop at $50,000", (v) => /^(if|open),(none|closed|no|over)/.test(v.lake!)),
      is<S>("catering at Buffalo's transit authority", (v) => /^(if|open)$/.test(v.buffalo!)),
    ],
  },
  {
    id: "limits.guard.own-exceptions-last-manuals",
    task: "rules_read",
    title: "The last and longest manuals answer for their own agency, thing and amount",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      return {
        used: [60_000, 150_000].map((n) => at("Orange County", "CA", "used truck", n, "ocox-used", "county")).join(),
        usedFlorida: at("Orange County", "FL", "used truck", 60_000, "ocox-used", "county"),
        implants: at("Parkland Health & Hospital System", "TX", "heart valves", 120_000, "parkhx-devices", "special_district"),
        art: [at("Chicago Transit Authority", "IL", "mural", 60_000, "ctax-art", "special_district"), at("Chicago Transit Authority", "IL", "office chairs", 60_000, "ctax-art", "special_district")].join(),
        tarrant: [at("Tarrant County", "TX", "postage", 6_000, "tarrx-check", "county"), at("Tarrant County", "TX", "training class", 6_000, "tarrx-check", "county")].join(),
        port: ruleMap({ rules: rulesFor({ agency_settings: [] }, { name: "Port of Houston Authority", state: "TX" }), state: "TX", entity: "special_district", row: null, total: 60_000, route: "open_market", funding: "no" }).lines.map((l) => l.text).join(" "),
      };
    },
    expect: [
      is<S>("a used truck in Orange County, California, and only under $100,000", (v) => /^(if|open),(none|closed|no|over)/.test(v.used!)),
      is<S>("Orange County, Florida never gets California's rule", (v) => v.usedFlorida === "none"),
      is<S>("heart valves at Parkland", (v) => /^(if|open)$/.test(v.implants!)),
      is<S>("art at the CTA, and never chairs", (v) => /^(if|open),none$/.test(v.art!)),
      is<S>("postage by check request in Tarrant County, and never a training class", (v) => /^(if|open),none$/.test(v.tarrant!)),
      is<S>("Port Houston asks three suppliers over $25,000", (v) => /three suppliers/.test(v.port!)),
    ],
  },
  {
    id: "limits.guard.own-exceptions-last-check",
    task: "rules_read",
    title: "Hennepin County and Garden Grove's schools answer by their own rules, and the last policies read apply only to their own agency",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      const texts = (name: string, st: string, entity: Who["entity"], total: number) => ruleMap({ rules: rulesFor({ agency_settings: [] }, { name, state: st }), state: st, entity, row: null, total, route: "open_market", funding: "no" }).lines.map((l) => l.text).join(" ");
      return {
        medical: [at("Hennepin County", "MN", "medical services", 40_000, "henst-medical", "county"), at("Hennepin County", "MN", "office chairs", 40_000, "henst-medical", "county"), at("Ramsey County", "MN", "medical services", 40_000, "henst-medical", "county")].join(),
        books: [at("School District of Palm Beach County", "FL", "textbooks", 60_000, "pbsex-books", "school_district"), at("School District of Palm Beach County", "FL", "office chairs", 60_000, "pbsex-books", "school_district")].join(),
        hennepin: [9_000, 12_000].map((n) => /sealed bids/.test(texts("Hennepin County", "MN", "county", n))).join(),
        garden: [100_000, 120_000].map((n) => /advertises for formal bids/.test(texts("Garden Grove Unified School District", "CA", "school_district", n))).join(),
      };
    },
    expect: [
      is<S>("medical services for Hennepin County's hospital, never chairs, and never in the next county", (v) => /^(if|open),none,none$/.test(v.medical!)),
      is<S>("textbooks in Palm Beach County's schools, and never chairs", (v) => /^(if|open),none$/.test(v.books!)),
      is<S>("Hennepin County takes sealed bids from $10,000", (v) => v.hennepin === "false,true"),
      is<S>("Garden Grove's schools advertise above $119,100", (v) => v.garden === "false,true"),
    ],
  },
  {
    id: "limits.guard.reading-list-whole",
    task: "rules_read",
    title: "The reading list has a row for every saved document, and the ones it had missed answer for their own agency",
    canned: {},
    run: async () => {
      const at = (name: string, st: string, item: string, total: number, id: string, entity: Who["entity"] = "municipality") => fitOf(gov(name, st, entity), item, total, id)?.fit ?? "none";
      const saved = readdirSync("research/documents", { recursive: true, withFileTypes: true }).filter((f) => f.isFile()).map((f) => `${f.parentPath}/${f.name}`);
      const listed = new Set(readFileSync("research/document-reading.csv", "utf8").trim().split("\n").slice(1).map((l) => l.split(",")[0]));
      return {
        unlisted: saved.filter((f) => !listed.has(f)).length,
        gone: listed.size - saved.length,
        certified: [150_000, 250_000].map((n) => at("City of Tacoma", "WA", "janitorial supplies", n, "tcmx-certified")).join(),
        software: [at("City of Tacoma", "WA", "software renewal", 60_000, "tcmx-software"), at("City of Tacoma", "WA", "office chairs", 60_000, "tcmx-software"), at("City of Seattle", "WA", "software renewal", 60_000, "tcmx-software")].join(),
        vet: [at("King County", "WA", "veterinary services", 60_000, "kngx-vet", "county"), at("King County", "WA", "office chairs", 60_000, "kngx-vet", "county")].join(),
        food: [at("Smith County", "TX", "food", 60_000, "smhx-food", "county"), at("Smith County", "TN", "food", 60_000, "smhx-food", "county")].join(),
        engineer: [at("City of Norman", "OK", "engineer", 60_000, "nrmx-professional"), at("City of Norman", "OK", "office chairs", 60_000, "nrmx-professional")].join(),
      };
    },
    expect: [
      is<S>("every saved document is on the reading list", (v) => v.unlisted as unknown === 0 && v.gone as unknown === 0),
      is<S>("a certified firm in Tacoma, and only up to $200,000", (v) => /^(if|open),(none|closed|no|over)/.test(v.certified!)),
      is<S>("a software renewal in Tacoma, never chairs, and never in Seattle", (v) => /^(if|open),none,none$/.test(v.software!)),
      is<S>("a vet in King County, and never chairs", (v) => /^(if|open),none$/.test(v.vet!)),
      is<S>("food in Smith County, Texas, and never in Tennessee's", (v) => /^(if|open),none$/.test(v.food!)),
      is<S>("an engineer in Norman, and never chairs", (v) => /^(if|open),none$/.test(v.engineer!)),
    ],
  },
];
