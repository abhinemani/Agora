// Guard cases for how one purchase is answered when federal, state and local rules all reach it (lib/can-buy.ts): the
// invented test purchases from the owner's Texas handoff, its 64 real ones, and the legal routes behind shared contracts.

import type { AnswerWord } from "../lib/answers";
import { allRoutes } from "../lib/buy-routes";
import { canBuy, type Bought, type Purchase } from "../lib/can-buy";
import { EXTRA_RULES } from "../lib/extra-rules";
import { STATE_LAW } from "../lib/local-rules";
import { askerOf, askersIn, ladderOf, stackOf } from "../lib/rule-lanes";
import type { Who } from "../lib/route-facts";
import { rulesReaching } from "../lib/rulebook";
import { allStateRules } from "../lib/state-rules";
import { legalRoutesOf, legalStates, programsOf } from "../lib/shared-routes";
import type { EntityType } from "../lib/types";
import west from "../seed/rules/handoff/colorado-arizona.json";
import handoff from "../seed/rules/handoff/texas.json";
import type { Case, Check } from "./cases";
import real from "./fixtures/texas-purchases.json";

const is = <T>(what: string, test: (v: T) => boolean): Check => (r) => (test(r.result as T) ? null : `expected ${what}`);
const DAY = "2026-12-26";
const who = (name: string, entity: EntityType): Who => ({ state: "TX", name, entity, population: null });
const CITY = who("City of Example", "municipality");
const SCHOOL = who("Example Independent School District", "school_district");
const COUNTY = who("Example County", "county");
const WATER = who("a Texas water district under chapter 49", "special_district");
const buy = (w: Who, item: string, amount: number, x: Partial<Purchase> = {}) => canBuy({ who: w, item, amount: { amount }, money: "local", by: "open", on: DAY, ...x });
const through = (...programs: string[]) => ({ by: { programs } });
type B = Record<string, Bought>;
const has = (b: Bought, re: RegExp) => b.answer.needs.some((n) => re.test(n));
type Bans = { works: string; goods: string; unnamed: Bought["answer"]; virginia: Bought["answer"]; left_out: string; vehicles: string; services: string; schools: string; real: string };
const line = (b: Bought, id: string) => b.map.lines.some((l) => l.id === `also-${id}`);
const BID = /^Run a formal bid/;

/** Where Agora and the method the purchases came with give different answers, and why. A new one is a finding, not a fix. */
const DIFFER: Record<string, string> = {
  P44: "The method asks whether the contract itself passes the federal test. The federal transit circular lets a grant buy buses from another state's contract with the federal terms added to the order, so Agora names that as a step.",
  P61: "The method can't tell without knowing whether inspectors count as a professional service. At $72,000 no state bid is required either way, so Agora says what is left to do.",
};

export const COMBINE_CASES: Case[] = [
  {
    id: "combine.guard.test-purchases",
    task: "rules_read",
    title: "The 14 invented Texas purchases get the answers their laws give, on each side of each amount",
    canned: {},
    run: async () => ({
      city100: buy(CITY, "office chairs", 100000),
      city100c: buy(CITY, "office chairs", 100000.01),
      city20: buy(CITY, "office chairs", 20000),
      school: buy(SCHOOL, "furniture", 100000),
      schoolUnder: buy(SCHOOL, "furniture", 99999.99),
      bus: buy(SCHOOL, "school buses", 20000),
      split: buy(COUNTY, "office chairs", 60000, { amount: { amount: 60000, parts: [60000] } }),
      emergency: buy(COUNTY, "generator", 150000, { claim: "emergency" }),
      water25: buy(WATER, "pumps", 25000),
      water150: buy(WATER, "pumps", 150000),
      water150c: buy(WATER, "pumps", 150000.01),
      truck: buy(CITY, "fire truck", 400000, through("buyboard")),
      architect: buy(CITY, "architect", 80000, through("buyboard")),
      architect271: buy(CITY, "architect", 80000, through("sourcewell")),
      roof: buy(CITY, "roof construction", 60000, through("buyboard")),
      roofAt50: buy(CITY, "roof construction", 50000, through("buyboard")),
      roofCity: buy(CITY, "roof construction", 60000, through("local-contract")),
      transit: buy(who("Example Transit Authority", "special_district"), "radios", 300000, { ...through("omnia"), money: "transit" }),
      agency: buy(who("a Texas state agency", "state_agency"), "software", 4000000, { amount: { amount: 4000000, years: 1, renewals: 3 } }),
    }),
    expect: [
      is<B>("a city at exactly $100,000 owes no state bid, and a cent more does", (v) => !has(v.city100, BID) && has(v.city100c, BID)),
      is<B>("a city at exactly $100,000 is still told to check its own rules", (v) => has(v.city100, /own rules/) && v.city100.answer.word === "Yes, if"),
      is<B>("a $20,000 city purchase contacts two certified small businesses", (v) => has(v.city20, /two certified small businesses/) && !has(v.city100c, /two certified/)),
      is<B>("a school at $100,000 needs a listed method, and a cent under doesn't", (v) => has(v.school, BID) && !has(v.schoolUnder, BID)),
      is<B>("a $20,000 school bus needs competitive bidding", (v) => has(v.bus, BID)),
      is<B>("two $60,000 county orders count as $120,000", (v) => v.split.counted === 120000 && has(v.split, BID)),
      is<B>("a county emergency still needs the court's order", (v) => has(v.emergency, /commissioners court must grant/i)),
      is<B>("a water district needs nothing at $25,000, three bids at $150,000 and a formal bid above it", (v) => !has(v.water25, /bid|Get three/i) && has(v.water150, /^Get three/) && has(v.water150c, BID)),
      is<B>("a co-op contract stands in for the state's bid, with local rules still to check", (v) => v.truck.answer.word === "Yes, if" && !has(v.truck, BID) && has(v.truck, /own rules on co-ops/)),
      is<B>("an architect can't be bought through an interlocal co-op", (v) => v.architect.answer.word === "No"),
      is<B>("a program joined only under chapter 271 is an open question, not a no", (v) => v.architect271.answer.word === "Can't tell yet"),
      is<B>("building work over $50,000 through a co-op needs the certificate, and at $50,000 doesn't", (v) => has(v.roof, /^A certificate for building work/) && !has(v.roofAt50, /certificate for building/)),
      is<B>("a city's own contract with no fee only has to check whether the certificate applies", (v) => has(v.roofCity, /^Check whether this applies/) && !has(v.roofCity, /^A certificate/)),
      is<B>("federal transit money on a co-op contract can't be told yet", (v) => v.transit.answer.word === "Can't tell yet"),
      is<B>("a year and three renewals at $4 million count as $16 million", (v) => v.agency.counted === 16000000 && has(v.agency, BID)),
    ],
  },
  {
    id: "combine.guard.real-purchases",
    task: "rules_read",
    title: "The 64 real Dallas-Fort Worth purchases get the method's answer, except where a difference is explained",
    canned: {},
    run: async () => {
      const got = real.purchases.map((p) => {
        const r = canBuy({ who: who(p.agency, (p.law ?? p.entity) as EntityType), item: p.item, amount: p.amount, money: p.money as Purchase["money"], by: p.by as Purchase["by"], claim: (p.claim ?? undefined) as Purchase["claim"], on: p.date });
        return { id: p.id, want: p.method as AnswerWord, word: r.answer.word, missing: r.answer.missing };
      });
      return { read: got.length, differ: got.filter((g) => g.word !== g.want).map((g) => g.id), silent: got.filter((g) => g.word === "Can't tell yet" && !g.missing.every((m) => m.fact && m.who)).map((g) => g.id) };
    },
    expect: [
      is<{ read: number }>("all 64 read", (v) => v.read === 64),
      is<{ differ: string[] }>(`only the explained differences (${Object.keys(DIFFER).join(", ")})`, (v) => v.differ.join() === Object.keys(DIFFER).join()),
      is<{ silent: string[] }>("every “can't tell yet” names the missing fact and who has it", (v) => !v.silent.length),
    ],
  },
  {
    id: "combine.guard.own-exceptions-keep-state-limits",
    task: "rules_read",
    title: "An agency's own exceptions go beside the state's dollar limits and never hide them",
    canned: {},
    run: async () => {
      const at = (state: string, name: string, entity: EntityType, item: string) => canBuy({ who: { state, name, entity, population: null }, item, amount: { amount: 40_000 }, money: "local", by: "open", on: DAY }).map.lines.map((l) => `${l.layer}:${l.id}`);
      return { water: at("TX", "Tarrant Regional Water District", "special_district", "office chairs"), school: at("TX", "Dallas Independent School District", "school_district", "office chairs"), lawyer: at("AR", "City of Little Rock", "municipality", "attorney") };
    },
    expect: [
      is<Record<string, string[]>>("the state's limit still shown for a water district and a school district with exceptions of their own", (v) => v.water.includes("state:state-limit") && v.school.includes("state:state-limit")),
      is<Record<string, string[]>>("the city's exception for lawyers and the state's rule on choosing them, each under its own layer", (v) => v.lawyer.includes("agency:thing-exempt") && v.lawyer.includes("state:thing-closed")),
    ],
  },
  {
    id: "combine.guard.state-coop-bans",
    task: "rules_read",
    title: "What a state bars from a shared contract is a no, and one that turns on who ran the bid asks first",
    canned: {},
    run: async () => {
      const ask = (state: string, item: string, amount: number, via = "Sourcewell", entity: EntityType = "municipality", name = "City of Example") => canBuy({ who: { state, name, entity, population: null }, item, amount: { amount }, money: "local", by: { programs: [via] }, on: DAY }).answer;
      const words = (rows: [string, string, number, string?, EntityType?][]) => rows.map((r) => ask(...r).word).join();
      const station = "construction of a new fire station";
      return {
        works: ["NV", "NY", "TN", "OR", "NJ", "MA", "WI"].map((s) => ask(s, station, 900_000).word).join(),
        goods: ["NV", "NY", "TN", "OR", "NJ", "MA", "WI"].map((s) => ask(s, "office chairs", 60_000).word).join(),
        unnamed: ask("TN", station, 900_000, "OMNIA Partners"),
        virginia: ask("VA", station, 900_000),
        left_out: words([["VA", "roof replacement", 200_000], ["TN", "ambulance", 200_000], ["WI", "paving", 30_000]]),
        vehicles: ask("TN", "patrol cars", 60_000).word,
        services: ask("MA", "janitorial services", 80_000).word,
        schools: words([["AR", "school construction", 1_500_000, "Sourcewell", "school_district"], ["AR", "school construction", 500_000, "Sourcewell", "school_district"], ["OK", "construction of a new school", 900_000, "Sourcewell", "school_district"], ["OK", "roof replacement", 200_000, "Sourcewell", "school_district"]]),
        real: [ask("NV", "roof replacement", 200_000, "Sourcewell", "county", "Clark County").word, ask("NY", "road paving", 60_000, "Sourcewell", "municipality", "Town of Babylon").word].join(),
      };
    },
    expect: [
      is<Bans>("building work through a national co-op refused in all seven states", (v) => v.works === Array(7).fill("No").join()),
      is<Bans>("the same co-op still open for goods there", (v) => v.goods === Array(7).fill("Yes, if").join()),
      is<Bans>("a co-op whose lead agency nobody has named to be asked about, not refused", (v) => v.unnamed.word === "Can't tell yet" && /^Which state's government ran the bid/.test(v.unnamed.why) && !v.unnamed.why.includes("..")),
      is<Bans>("Virginia to ask whether the locality runs on its own rules", (v) => v.virginia.word === "Can't tell yet" && /own buying rules/.test(v.virginia.why)),
      is<Bans>("the things each ban leaves out to stay open", (v) => v.left_out === "Yes, if,Yes, if,Yes, if"),
      is<Bans>("ordinary new cars refused in Tennessee", (v) => v.vehicles === "No"),
      is<Bans>("services refused in Massachusetts", (v) => v.services === "No"),
      is<Bans>("Arkansas's yearly cap and Oklahoma's ban on new school buildings", (v) => v.schools === "No,Yes, if,No,Yes, if"),
      is<Bans>("a Las Vegas roof and a Long Island road both refused", (v) => v.real === "No,No"),
    ],
  },
  {
    id: "combine.guard.federal",
    task: "rules_read",
    title: "Federal money adds its own rules to a purchase, by amount and by thing, and takes nothing away",
    canned: {},
    run: async () => {
      const at = (item: string, amount: number, x: Partial<Purchase> = {}) => buy(who("City of Phoenix", "municipality"), item, amount, { who: { state: "AZ", name: "City of Phoenix", entity: "municipality", population: null }, money: "federal", ...x });
      return { small: at("office chairs", 5000), edge: at("office chairs", 350000), large: at("office chairs", 350001), shared: at("office chairs", 350001, through("omnia")), roof: at("roof repair", 400000), camera: at("security cameras", 5000), local: at("security cameras", 400000, { money: "local" }) } as B;
    },
    expect: [
      is<B>("the over-$350,000 rules start above $350,000", (v) => !line(v.edge, "fedx-formal") && !line(v.edge, "fedx-cost") && line(v.large, "fedx-formal") && line(v.large, "fedx-cost")),
      is<B>("a shared contract is asked for its own bid file", (v) => line(v.shared, "fedx-formal-shared") && !line(v.shared, "fedx-formal")),
      is<B>("bonds only on building work, and the camera rule only on cameras", (v) => line(v.roof, "fedx-bonds") && !line(v.large, "fedx-bonds") && line(v.camera, "fedx-telecom") && !line(v.small, "fedx-telecom")),
      is<B>("none of them without federal money", (v) => !v.local.map.lines.some((l) => l.id.startsWith("also-fed"))),
      is<B>("Phoenix's own council vote still stands beside them", (v) => v.large.map.lines.some((l) => l.id === "phx-council" && l.status === "needed")),
    ],
  },
  {
    id: "combine.guard.transit",
    task: "rules_read",
    title: "A federal transit grant follows its own circular on shared contracts, on top of every other rule",
    canned: {},
    run: async () => {
      const at = (item: string, lead: string | null, x: Partial<Purchase> = {}) => buy(who("Denton County Transportation Authority", "special_district"), item, 300000, { money: "transit", by: { programs: ["omnia"], facts: { lead } }, ...x });
      return {
        buses: at("buses", "WA"), charger: at("electric bus chargers", "WA"), farebox: at("fareboxes for buses", "WA"), shelter: at("bus shelters", "WA"),
        radios: at("radios", "WA"), texas: at("radios", "TX"), unnamed: at("radios", null), local: at("radios", "WA", { money: "local" }), federal: at("radios", "WA", { money: "federal" }),
        taken: at("radios", "TX", { by: { programs: ["local-contract"] } }), alone: at("buses", null, { by: "open" }),
      } as B;
    },
    expect: [
      is<B>("buses and their chargers can come from another state's contract", (v) => v.buses.answer.word === "Yes, if" && v.charger.answer.word === "Yes, if" && line(v.buses, "ftax-rolling")),
      is<B>("radios and fareboxes can't", (v) => v.radios.answer.word === "No" && v.farebox.answer.word === "No"),
      is<B>("a part nobody has placed is an open question", (v) => v.shelter.answer.word === "Can't tell yet" && /runs?\b|needs to run/.test(v.shelter.answer.missing[0].fact)),
      is<B>("a Texas agency's contract is open, and one nobody has named isn't settled", (v) => v.texas.answer.word === "Yes, if" && v.unnamed.answer.word === "Can't tell yet"),
      is<B>("the federal terms are a step, since the order can carry them", (v) => has(v.texas, /^Federal terms on a transit order/) && !v.texas.answer.missing.length),
      is<B>("without a transit grant none of it applies", (v) => ![v.local, v.federal].some((b) => b.map.lines.some((l) => /^also-(ftax|fedx-transit)/.test(l.id)))),
      is<B>("the general federal rules stay beside it", (v) => line(v.texas, "fedx-procedures") && line(v.texas, "fedx-domestic")),
      is<B>("another agency's own contract asks whether quantities are being taken over", (v) => line(v.taken, "ftax-piggyback") && !line(v.texas, "ftax-piggyback")),
      is<B>("fewer than five buses on its own bid may need explaining", (v) => line(v.alone, "ftax-five") && !line(v.buses, "ftax-five")),
    ],
  },
  {
    id: "combine.guard.transit-law",
    task: "rules_read",
    title: "Each Texas transit authority is answered by its own chapter, on each side of its limit, and never by a water district's law",
    canned: {},
    run: async () => {
      const at = (name: string, amount: number, x: Partial<Purchase> = {}) => buy(who(name, "special_district"), "office chairs", amount, x);
      return {
        dart: at("Dallas Area Rapid Transit (DART)", 50000), dartOver: at("Dallas Area Rapid Transit (DART)", 50000.01), dartBig: at("Dallas Area Rapid Transit", 200000),
        dcta: at("Denton County Transportation Authority", 99999), dctaOver: at("Denton County Transportation Authority", 100000), fort: at("Fort Worth Transportation Authority", 60000),
        coop: at("Dallas Area Rapid Transit", 200000, through("buyboard")), water: buy(WATER, "office chairs", 200000), other: at("Capital Metropolitan Transportation Authority", 200000),
      } as B;
    },
    expect: [
      is<B>("Dallas's authority needs no state bid at $50,000 and a bid a cent above", (v) => !v.dart.answer.missing.length && !has(v.dart, BID) && has(v.dartOver, BID)),
      is<B>("state law asks Denton County's authority for a bid from $100,000, and its own manual from $50,000", (v) => has(v.dcta, BID) && !v.dcta.map.lines.some((l) => l.layer === "state" && l.label === "Competitive bids" && l.status === "needed") && v.dctaOver.map.lines.some((l) => l.layer === "state" && l.status === "needed")),
      is<B>("Trinity Metro is found by its legal name, with its own approver", (v) => has(v.fort, /^Board of directors votes/)),
      is<B>("a co-op contract stands in for the bid", (v) => v.coop.answer.word === "Yes, if" && !has(v.coop, BID)),
      is<B>("a water district's notice stays with water districts", (v) => line(v.water, "txwx-notice") && !line(v.dartBig, "txwx-notice")),
      is<B>("the page answers Dallas's authority, and a grant to it follows the transit rules", () => {
        const asker = askerOf("gov_tx_dallas-area-rapid-transit");
        return Boolean(asker) && stackOf({ asker: asker!, item: "radios", total: 80000, grant: true, coop: true, via: "sourcewell" }).answer.word === "No" && stackOf({ asker: asker!, item: "buses", total: 80000, grant: true, coop: true, via: "sourcewell" }).answer.word === "Yes, if";
      }),
      is<B>("nor does its list of rules carry a water district's", () => !rulesReaching(who("Dallas Area Rapid Transit", "special_district")).rules.some((r) => /^txwx?-/.test(r.id)) && rulesReaching(WATER).rules.some((r) => r.id === "txwx-notice")),
      is<B>("an authority under a chapter nobody has read still can't be told", (v) => v.other.answer.word === "Can't tell yet"),
    ],
  },
  {
    id: "combine.guard.own",
    task: "rules_read",
    title: "One government's own added rule reaches that government and no other, and stays off a shared contract it exempts",
    canned: {},
    run: async () => {
      const at = (city: string, x: Partial<Purchase> = {}, amount = 150000) => buy(who(city, "municipality"), "office chairs", amount, x);
      return { dallas: at("City of Dallas"), edge: at("City of Dallas", {}, 100000), shared: at("City of Dallas", through("omnia")), plano: at("City of Plano") } as B;
    },
    expect: [
      is<B>("Dallas's small-business goal starts above $100,000", (v) => line(v.dallas, "dax-drive") && !line(v.edge, "dax-drive")),
      is<B>("not on a co-op contract, which the policy exempts", (v) => !line(v.shared, "dax-drive")),
      is<B>("and never in Plano", (v) => !line(v.plano, "dax-drive")),
      is<B>("it stands as Dallas's rule, beside the state's notice", (v) => v.dallas.map.lines.some((l) => l.id === "also-dax-drive" && l.layer === "agency") && v.dallas.map.lines.some((l) => l.label === "A city's bid notice")),
    ],
  },
  {
    id: "combine.guard.pile",
    task: "rules_read",
    title: "The picture keeps every layer in view at every amount, in every state, and a contract meets a rule without hiding it",
    canned: {},
    run: async () => {
      const grids = allStateRules().flatMap((s) => askersIn(s.code)).flatMap((asker) => [false, true].flatMap((grant) => [false, true].map((coop) => ({ key: `${asker.key}${grant ? "+grant" : ""}${coop ? "+coop" : ""}`, g: ladderOf({ asker, grant, coop }).grid }))));
      const dallas = ladderOf({ asker: askerOf("tx.city-of-dallas")!, grant: false, coop: false }).grid;
      const shared = ladderOf({ asker: askerOf("tx.city-of-dallas")!, grant: false, coop: true }).grid;
      const row = (g: typeof dallas, id: string) => g.rows.find((r) => r.id === id)!.cells.map((c) => `${c.text}${c.met ? " (met)" : ""} x${c.span}`).join("; ");
      return {
        gaps: grids.filter(({ g }) => g.rows.length !== 4 || g.rows.some((r) => r.cells.some((c) => !c.text) || r.cells.reduce((n, c) => n + c.span, 0) !== g.columns.length)).map((x) => x.key).join(),
        state: row(dallas, "state"),
        local: row(dallas, "local"),
        added: dallas.added.map((a) => `${a.label}, ${a.amount}`).join("; "),
        met: row(shared, "state"),
      };
    },
    expect: [
      is<Record<string, string>>("four rows that each cover every amount, everywhere", (v) => v.gaps === ""),
      is<Record<string, string>>("Dallas shows the state's bid and its own together", (v) => v.state === "No state bid x2; Formal bid x2" && v.local === "No quotes x1; Three quotes x1; Formal bid x2"),
      is<Record<string, string>>("added steps carry their amounts", (v) => v.added === "Contact two certified small businesses, over $3,000, under $100,000; A city's bid notice, over $100,000; Dallas's small-business goal, over $100,000; Form 1295, from $1,000,000"),
      is<Record<string, string>>("on a contract the state's bid is still there, met by the contract", (v) => v.met.endsWith("Formal bid (met) x2")),
    ],
  },
  {
    id: "combine.guard.handoff-two",
    task: "rules_read",
    title: "The second handoff's invented purchases: who must approve a co-op purchase, whose limit applies, and what silence means",
    canned: {},
    run: async () => {
      const az = (entity: EntityType, amount: number, on = DAY) => buy(who("", entity), "office chairs", amount, { who: { state: "AZ", name: `an Arizona ${entity === "county" ? "county" : "school district"}`, entity, population: null }, on });
      const co = (name: string) => buy(CITY, "office chairs", 40000, { who: { state: "CO", name, entity: "municipality", population: null }, ...through("sourcewell") });
      const special = (name: string, amount: number, x: Partial<Purchase> = {}) => buy(who(name, "special_district"), "office chairs", amount, x);
      return {
        fw: buy(who("City of Fort Worth", "municipality"), "office chairs", 60000, through("buyboard")), fwSmall: buy(who("City of Fort Worth", "municipality"), "office chairs", 2000, through("buyboard")),
        court: buy(who("Tarrant County", "county"), "office chairs", 75000, through("buyboard")), agent: buy(who("Tarrant County", "county"), "office chairs", 49000, through("buyboard")),
        dart: special("Dallas Area Rapid Transit", 75000), dcta: special("Denton County Transportation Authority", 75000),
        school26: az("school_district", 12000, "2026-05-15"), school27: az("school_district", 12000), school15: az("school_district", 15000), county: az("county", 40000),
        silent: co("a Colorado city"), says: co("City of Lakewood"),
        council: special("Central Texas Council of Governments", 100000), councilOver: special("Central Texas Council of Governments", 100000.01), councilOld: special("Central Texas Council of Governments", 60000, { on: "2025-08-01" }), nctcog: special("North Central Texas Council of Governments", 60000),
        airport: special("Dallas Fort Worth International Airport", 100000.01), hospital: special("Tarrant County Hospital District", 500000), other: special("Harris County Hospital District", 500000),
        vizient: special("Tarrant County Hospital District", 500000, { by: { programs: ["local-contract"], facts: { legal: ["H"], public_bid: false } } }), hospitalShared: special("Tarrant County Hospital District", 500000, through("buyboard")),
      } as B;
    },
    expect: [
      is<B>("Fort Worth's waiver comes before a co-op purchase over $3,000, and not at $2,000", (v) => has(v.fw, /City Manager's Office waiver before ordering/) && !has(v.fwSmall, /waiver/)),
      is<B>("Tarrant County's court votes on a co-op purchase over $50,000, and not under", (v) => has(v.court, /Commissioners Court votes/) && has(v.agent, /Purchasing agent approves/)),
      is<B>("a regional transit authority keeps its $50,000 bid line, whatever the city limit is", (v) => has(v.dart, BID)),
      is<B>("an Arizona school's $12,000 purchase needs three quotes before July 1, 2026 and none after, and $15,000 still does", (v) => has(v.school26, /^Get three quotes/) && !has(v.school27, /^Get three/) && has(v.school15, /^Get three quotes/)),
      is<B>("an Arizona county at $40,000 needs a bid unless its board adopted the higher figure", (v) => has(v.county, BID)),
      is<B>("a Colorado city whose rules nobody has read can't be told yet, and one whose rules allow co-ops can", (v) => v.silent.answer.word === "Can't tell yet" && /own purchasing rules allow/.test(v.silent.answer.why) && v.says.answer.word === "Yes, if"),
      is<B>("a regional council buys by the city limit, $50,000 before September 2025", (v) => !has(v.council, BID) && has(v.councilOver, BID) && has(v.councilOld, BID)),
      is<B>("DCTA and NCTCOG keep a $50,000 line of their own below the state's, and both lines are shown", (v) => [v.dcta, v.nctcog].every((b) => has(b, BID) && b.map.lines.some((l) => l.layer === "state" && l.label === "Competitive bids" && l.status === "met"))),
      is<B>("the airport bids over $100,000", (v) => has(v.airport, BID)),
      is<B>("Tarrant County's hospital district sets its own rules, and another county's is still unread", (v) => v.hospital.answer.word === "Yes, if" && !has(v.hospital, BID) && v.other.answer.word === "Can't tell yet"),
      is<B>("the court's approval stands before the hospital's shared contract, and a private buying group is an open question", (v) => has(v.hospitalShared, /county's approval/i) && v.vizient.answer.word === "Can't tell yet"),
    ],
  },
  {
    id: "combine.guard.handoff",
    task: "rules_read",
    title: "All 122 handoff rules are on file under a record or say why not, and every shared contract has its legal route",
    canned: {},
    run: async () => {
      const all = [...handoff.rules, ...west.rules] as { id: string; records: string[]; note?: string }[];
      const ids = new Set([...allRoutes().map((r) => r.id), ...EXTRA_RULES.map((r) => r.id), ...["TX", "CO", "AZ"].flatMap((s) => STATE_LAW[s].map((l) => `law:${l.id}`)), "home:TX", "home:AZ"]);
      const asker = askerOf("tx.city")!;
      return {
        rules: all.length,
        lost: all.flatMap((r) => (r.records.length || r.note ? r.records.filter((id) => !ids.has(id)) : [r.id])),
        unquoted: EXTRA_RULES.filter((r) => r.status !== "lead" && !(r.quote && r.cite && r.source.url)).map((r) => r.id),
        stray: legalStates().flatMap((s) => programsOf(s).flatMap((p) => p.routes.filter((x) => !legalRoutesOf(s).some((l) => l.id === x)))),
        bare: legalStates().flatMap((s) => legalRoutesOf(s).filter((l) => l.status === "confirmed" && !(l.quote && l.cite && l.source?.url)).map((l) => l.id)),
        routes: legalRoutesOf("TX").map((l) => l.id).join(""),
        page: stackOf({ asker, item: "architect", total: 80000, grant: false, coop: true, via: "buyboard" }).answer.word,
      };
    },
    expect: [
      is<{ rules: number; lost: string[] }>("122 rules, each with a record or a reason", (v) => v.rules === 122 && !v.lost.length),
      is<{ unquoted: string[]; bare: string[] }>("nothing confirmed without its words", (v) => !v.unquoted.length && !v.bare.length),
      is<{ stray: string[]; routes: string }>("routes A to H, and no program on one that isn't there", (v) => v.routes === "ABCDEFGH" && !v.stray.length),
      is<{ page: string }>("the page gives the same no", (v) => v.page === "No"),
    ],
  },
  {
    id: "combine.guard.school-meals",
    task: "rules_read",
    title: "Federal school meal money brings its own rules to food and to meal companies, and to nothing else",
    canned: {},
    run: async () => ({
      milk: buy(SCHOOL, "milk", 60_000, { money: "federal" }),
      local: buy(SCHOOL, "milk", 60_000),
      city: buy(CITY, "milk", 60_000, { money: "federal" }),
      food: buy(SCHOOL, "food", 60_000, { money: "federal" }),
      company: buy(SCHOOL, "food service management", 60_000, { money: "federal" }),
      chairs: buy(SCHOOL, "office chairs", 60_000, { money: "federal" }),
    }),
    expect: [
      is<B>("the limit on foreign food on a school's milk", (v) => has(v.milk!, /limit on foreign food/)),
      is<B>("not with local money, for a city, or for chairs", (v) => ![v.local!, v.city!, v.chairs!].some((b) => has(b, /^School meal/))),
      is<B>("the state's review only for a company that runs the meals", (v) => has(v.company!, /the state checks the contract/) && !has(v.milk!, /the state checks the contract/)),
      is<B>("food itself doesn't bring the company's rules", (v) => !has(v.food!, /School meal companies/)),
    ],
  },
  {
    id: "combine.guard.supplier-laws",
    task: "rules_read",
    title: "State laws on which suppliers and products are allowed add a step where they apply, and only there",
    canned: {},
    run: async () => {
      const at = (state: string, entity: EntityType, item: string, amount: number, on = DAY) => buy({ state, name: `Example of ${state}`, entity, population: null }, item, amount, { on });
      return {
        florida: at("FL", "county", "office chairs", 100_000), under: at("FL", "county", "office chairs", 99_999),
        drone: at("MS", "municipality", "drones", 20_000), chairs: at("MS", "municipality", "office chairs", 20_000),
        nebraska: at("NE", "state_agency", "drones", 20_000), january: at("NE", "state_agency", "drones", 20_000, "2027-01-01"),
        software: at("NE", "school_district", "software", 20_000), ohio: at("OH", "state_agency", "office chairs", 20_000), city: at("OH", "municipality", "office chairs", 20_000),
        texas: at("TX", "municipality", "drones", 20_000),
      };
    },
    expect: [
      is<B>("Florida's boycott list starts at $100,000", (v) => has(v.florida!, /Israel boycott list/) && !has(v.under!, /Israel boycott list/)),
      is<B>("Mississippi's American-made rule reaches drones and not chairs", (v) => has(v.drone!, /American-made drones/) && !has(v.chairs!, /American-made drones/)),
      is<B>("Nebraska's list binds a state agency from January 1, 2027", (v) => !has(v.nebraska!, /Only drones on/) && has(v.january!, /Only drones on/)),
      is<B>("a Nebraska school asks a software seller for its certification", (v) => has(v.software!, /foreign adversary/)),
      is<B>("Ohio's required programs come first for its agencies, not its cities", (v) => has(v.ohio!, /required programs/) && !has(v.city!, /required programs/)),
      is<B>("no state's rule reaches another state", (v) => !has(v.texas!, /American-made|secure list|foreign adversary/)),
    ],
  },
  {
    id: "combine.guard.state-guides",
    task: "rules_read",
    title: "What a state's guides and opinions say about co-ops, bonds and building work is shown where it applies",
    canned: {},
    run: async () => {
      const at = (state: string, entity: EntityType, item: string, amount: number, x: Partial<Purchase> = {}) => buy({ state, name: `Example of ${state}`, entity, population: null }, item, amount, { on: DAY, ...x });
      const coop = through("Sourcewell");
      return {
        roof: at("OH", "municipality", "roof replacement", 200_000, coop), chairs: at("OH", "municipality", "office chairs", 200_000, coop),
        washington: at("WA", "municipality", "office chairs", 200_000, coop), own: at("WA", "municipality", "office chairs", 200_000), modular: at("CA", "school_district", "modular classrooms", 200_000, coop),
        bond: at("NH", "municipality", "roof replacement", 35_000), under: at("NH", "municipality", "roof replacement", 34_999),
        connecticut: at("CT", "municipality", "roof replacement", 1_000_001), million: at("CT", "municipality", "roof replacement", 1_000_000),
        montana: at("MT", "county", "roof replacement", 200_000),
      };
    },
    expect: [
      is<B>("Ohio's co-op law stops at construction", (v) => line(v.roof!, "ohx-coop-works") && !line(v.chairs!, "ohx-coop-works") && v.roof!.answer.word !== "Yes"),
      is<B>("a Washington city signs an agreement with the government whose contract it uses", (v) => has(v.washington!, /agreement with the government whose contract/) && !has(v.own!, /agreement with the government whose contract/)),
      is<B>("a caution about a contract doesn't close it", (v) => v.washington!.answer.word !== "No" && v.modular!.answer.word !== "No" && line(v.modular!, "cax-modular")),
      is<B>("New Hampshire's bond starts at $35,000", (v) => has(v.bond!, /bond on New Hampshire/) && !has(v.under!, /bond on New Hampshire/)),
      is<B>("Connecticut's approved builders start above $1,000,000", (v) => has(v.connecticut!, /state-approved builder/) && !has(v.million!, /state-approved builder/)),
      is<B>("Montana asks bidders about conflicts", (v) => has(v.montana!, /Conflicts disclosed/)),
    ],
  },
];
