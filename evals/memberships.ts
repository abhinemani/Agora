// Guard cases for the co-op table and the contracts agencies hold: the facts stay apart, a lead never counts as a yes, a
// name missing from a list is never read as "not a member", and a short contract list is never read as a full one.

import type { Bought } from "../lib/can-buy";
import { canBuy } from "../lib/can-buy";
import { catalogIndex } from "../lib/catalog";
import { contractsOf, CONTRACT_LISTS, hasEnded, HELD_CONTRACTS } from "../lib/agency-contracts";
import { getDb } from "../lib/db";
import { getGovernment } from "../lib/directory";
import { FACTS, MEMBER_LISTS, MEMBERSHIP_DATA, membershipsOf, metroAgencies, shownToBelong, stateListCounts, stateLists, type MembershipRow } from "../lib/memberships";
import { programOf } from "../lib/shared-routes";
import { today } from "../lib/route-facts";
import { stackOf, type Asker, type Stack } from "../lib/rule-lanes";
import type { EntityType } from "../lib/types";
import { waysToGet, type Ways } from "../lib/ways-to-get";
import txshare from "../seed/catalog/source/txshare/contracts.json";
import type { Case, Check } from "./cases";

const is = <T>(what: string, test: (v: T) => boolean): Check => (r) => (test(r.result as T) ? null : `expected ${what}`);
const of = (name: string, state = "TX", entity: EntityType = "municipality") => membershipsOf({ name, state, entity });
const row = (rows: MembershipRow[], id: string) => rows.find((r) => r.coop.id === id);
type Rows = Record<string, MembershipRow[]>;
type Offers = { chandler: ReturnType<typeof contractsOf> } & Record<"plano" | "glendale" | "douglas" | "jefferson", Ways>;

export const MEMBERSHIP_CASES: Case[] = [
  {
    id: "memberships.guard.facts-apart",
    task: "rules_read",
    title: "Each co-op fact stands on its own proof",
    canned: {},
    run: async () => ({ dallas: of("City of Dallas"), fw: of("City of Fort Worth"), bedford: of("City of Bedford"), none: of("City of Nowhere At All") }),
    expect: [
      is<Rows>("Dallas to have bought through TIPS without being shown as a member", (v) => {
        const t = row(v.dallas, "coop_tips");
        return t?.bought.status === "yes" && t.listed.status === "not_checked" && !shownToBelong(t);
      }),
      is<Rows>("Dallas's TXShare item, seen on an agenda only, to stay a lead", (v) => row(v.dallas, "coop_txshare")?.bought.status === "lead"),
      is<Rows>("a council vote to count over a pending award", (v) => row(v.dallas, "coop_hgacbuy")?.bought.status === "yes"),
      is<Rows>("the OMNIA purchase to count, though the co-op has no open list", (v) => row(v.dallas, "coop_omnia")?.bought.status === "yes" && row(v.dallas, "coop_omnia")?.listed.status === "not_checked"),
      is<Rows>("Fort Worth to be on the 1GPA list, dated 2023", (v) => row(v.fw, "coop_1gpa")?.listed.as_of === "2023-08-28" && row(v.fw, "coop_1gpa")?.listed.status === "yes"),
      is<Rows>("Texas DIR to come with who reported the sales", (v) => /Suppliers reported/.test(row(v.fw, "route_dir")?.bought.proof ?? "")),
      is<Rows>("an unknown government to be unchecked, not missing from the lists", (v) => v.none.every((r) => r.listed.status !== "not_found" && !shownToBelong(r))),
      is<Rows>("nobody to be shown as ordering correctly without a check", (v) => Object.values(v).flat().every((r) => r.ordered.status === "not_checked")),
    ],
  },
  {
    id: "memberships.guard.not-found",
    task: "rules_read",
    title: "A name missing from a list is never called a non-member",
    canned: {},
    run: async () => ({ dallas: of("City of Dallas"), arlington: of("City of Arlington"), aurora: of("City of Aurora", "CO"), austin: of("City of Austin"), wylie: of("Wylie ISD-Collin County", "TX", "school_district"), abilene: of("Wylie ISD-Taylor County", "TX", "school_district"), tarrant: of("Tarrant County", "TX", "county") }),
    expect: [
      is<Rows>("a city outside the metro to be found on Tarrant County's whole list", (v) => row(v.austin, "coop_tarrant")?.listed.status === "yes"),
      is<Rows>("a name two school districts share to stay a lead unless a person settled it", (v) => row(v.wylie, "coop_tarrant")?.listed.status === "yes" && row(v.abilene, "coop_tarrant")?.listed.status === "lead"),
      is<Rows>("Tarrant County not to be missing from its own program", (v) => row(v.tarrant, "coop_tarrant")?.listed.status === "not_checked"),
      is<Rows>("not found on Choice Partners' list, with the date and the caution", (v) => {
        const f = row(v.arlington, "coop_choice")?.listed;
        return f?.status === "not_found" && f.as_of === "2026-11-14" && /doesn't show that it isn't a member/.test(f.proof);
      }),
      is<Rows>("Dallas not found on Tarrant County's list", (v) => row(v.dallas, "coop_tarrant")?.listed.status === "not_found"),
      is<Rows>("a Colorado city to see no Texas programs", (v) => v.aurora.every((r) => !["route_dir", "route_smartbuy", "coop_txshare", "coop_tarrant", "coop_buyboard"].includes(r.coop.id))),
      is<Rows>("no Texas law cited to a Colorado city", (v) => v.aurora.every((r) => !/Texas/.test(r.eligible.proof))),
    ],
  },
  {
    id: "memberships.guard.data",
    task: "rules_read",
    title: "Every recorded co-op fact has its proof and points at a real government",
    canned: {},
    run: async () => MEMBERSHIP_DATA,
    expect: [
      is<typeof MEMBERSHIP_DATA>("a link and a proof on every fact", (d) => d.facts.every((f) => /^https:\/\//.test(f.url) && f.proof.length > 5 && (FACTS as readonly string[]).includes(f.fact))),
      is<typeof MEMBERSHIP_DATA>("only the five statuses, and leads marked as leads", (d) => d.facts.every((f) => ["yes", "no", "not_found", "lead"].includes(f.status) && (f.status === "lead") === (f.check === "lead"))),
      is<typeof MEMBERSHIP_DATA>("no purchase counted when only the agenda was seen", (d) => d.facts.every((f) => f.status !== "yes" || !/vote (wasn't|not) checked/i.test(f.proof))),
      is<typeof MEMBERSHIP_DATA>("every co-op and agency to exist", (d) => d.facts.every((f) => d.programs.some((p) => p.id === f.coop) && d.agencies.some((a) => a.id === f.agency))),
      is<typeof MEMBERSHIP_DATA>("every directory record to exist", (d) => d.agencies.every((a) => a.directory.every((id) => getGovernment(id)))),
      is<unknown>("Tarrant County's 593 names, each match in the directory", () => MEMBER_LISTS.coop_tarrant.members.length === 593 && MEMBER_LISTS.coop_tarrant.members.every((m) => !m.id || getGovernment(m.id))),
      is<typeof MEMBERSHIP_DATA>("the 268 agencies checked by hand to be among the metro's", () => metroAgencies("dallas-fort-worth").length > 268),
      is<typeof MEMBERSHIP_DATA>("TXShare never to be offered as a way into Sourcewell", (d) => /isn't a way into Sourcewell/.test(d.programs.find((p) => p.id === "coop_txshare")?.note ?? "")),
    ],
  },
  {
    id: "memberships.guard.contracts",
    task: "rules_read",
    title: "A short contract list always says what it leaves out",
    canned: {},
    run: async () => ({ county: contractsOf({ name: "Dallas County", state: "TX" }), plano: contractsOf({ name: "City of Plano", state: "TX" }), bedford: contractsOf({ name: "City of Bedford", state: "TX" }), arlington: contractsOf({ name: "City of Arlington", state: "TX" }, "2026-12-26"), water: contractsOf({ name: "North Texas Municipal Water District", state: "TX" }, "2026-12-26") }),
    expect: [
      is<Record<string, ReturnType<typeof contractsOf>>>("Dallas County's fuel contract with its supplier and dates", (v) => v.county.contracts.some((c) => c.number === "2026-021-7106" && c.end === "2031-09-14" && c.supplier === "Pinnacle Petroleum, Inc.")),
      is<Record<string, ReturnType<typeof contractsOf>>>("Dallas County's list to be called partial", (v) => /isn't every contract/.test(v.county.caution)),
      is<Record<string, ReturnType<typeof contractsOf>>>("Plano's empty list not to mean it has none", (v) => v.plano.contracts.length === 0 && /doesn't mean it has none/.test(v.plano.caution)),
      is<Record<string, ReturnType<typeof contractsOf>>>("agenda items to say they are single items", (v) => v.bedford.contracts.length > 0 && /single agenda items/.test(v.bedford.caution)),
      is<Record<string, ReturnType<typeof contractsOf>>>("Arlington's published list, with the ones past their end date last and said so", (v) => v.arlington.contracts.some((c) => c.number === "26-0140" && c.status === "listed" && c.award === "sole source") && !hasEnded(v.arlington.contracts[0], "2026-12-26") && /past the end date on file/.test(v.arlington.caution)),
      is<Record<string, ReturnType<typeof contractsOf>>>("the water district's contracts open to other agencies", (v) => v.water.contracts.length === 88 && v.water.contracts.every((c) => c.others_may_use === "yes" && c.supplier && c.number && c.end)),
      is<unknown>("a proposed contract never to read as approved", () => HELD_CONTRACTS.every((c) => !/vote not (checked|shown)/.test(c.vote) || c.status !== "approved")),
      is<unknown>("a link on every contract and list, and none called complete", () => [...HELD_CONTRACTS, ...CONTRACT_LISTS].every((c) => /^https:\/\//.test(c.url)) && CONTRACT_LISTS.every((l) => l.complete !== "complete")),
    ],
  },
  {
    id: "memberships.guard.offers",
    task: "rules_read",
    title: "A contract that has ended, or that nobody can say what it is for, is never offered as a way to buy",
    canned: {},
    run: async () => {
      const ways = (name: string, state: string, entity: EntityType, item: string) => waysToGet(getDb(), { asker: { state, name, key: "", said: "it", read: true, entity, population: null, named: true } as Asker, item, total: 40_000, grant: false });
      return {
        chandler: contractsOf({ name: "City of Chandler", state: "AZ" }, "2026-12-26"),
        // Tarrant County's list is from July 2024 and every end date on it has passed. Its members may use its contracts.
        plano: await ways("City of Plano", "TX", "municipality", "body scanner"),
        // Chandler, Maricopa County and Mesa's schools are in Arizona, so no Texas agency is shown them.
        glendale: await ways("City of Glendale", "AZ", "municipality", "traffic signs"),
        douglas: await ways("Douglas County", "CO", "county", "public works"),
        jefferson: await ways("Jefferson County", "CO", "county", "chilled water system replacement"),
      };
    },
    expect: [
      is<Offers>("Chandler's whole list, with more than half of it past its end date and said so", (v) => v.chandler.contracts.length === 461 && /past the end date on file/.test(v.chandler.caution)),
      is<Offers>("nothing offered that has ended", (v) => [v.plano, v.glendale, v.douglas, v.jefferson].every((w) => [...w.own.map((o) => o.contract), ...w.neighbors].every((c) => !hasEnded(c, today())))),
      is<Offers>("a county's ended contracts not offered to its neighbors", (v) => v.plano.neighbors.every((c) => c.agency !== "tx-county-tarrant")),
      is<Offers>("other agencies' contracts only from the same state", (v) => v.plano.neighbors.every((c) => c.agency.startsWith("tx-")) && v.glendale.neighbors.every((c) => c.agency.startsWith("az-"))),
      is<Offers>("a department's name never taken for what a contract covers", (v) => v.douglas.own.length === 0),
      is<Offers>("a 2019 list with no end dates not offered in 2026", (v) => v.jefferson.own.length === 0),
      is<unknown>("a supplier or a caution on every contract nobody can describe", () => HELD_CONTRACTS.every((c) => !/^not (stated|shown)/i.test(c.covers) || c.covers_unknown)),
      is<unknown>("an old list, an agenda or an agency's own word never counted as a yes", () => MEMBERSHIP_DATA.facts.every((f) => f.status !== "yes" || !/an old list|a search result|staff memo/.test(f.how))),
    ],
  },
  {
    id: "memberships.guard.txshare",
    task: "rules_read",
    title: "TXShare offers only its own current contracts, with no price, and its member list is matched with care",
    canned: {},
    run: async () => ({ dallas: of("City of Dallas"), county: of("Denton County", "TX", "county"), denver: of("City and County of Denver", "CO"), reno: of("City of Reno"), lakeside: of("City of Lakeside") }),
    expect: [
      is<Rows>("Dallas, Denton County and Denver to be on TXShare's list", (v) => [v.dallas, v.county, v.denver].every((r) => row(r, "coop_txshare")?.listed.status === "yes")),
      is<Rows>("a name two Texas cities share to stay a lead", (v) => row(v.reno, "coop_txshare")?.listed.status === "lead"),
      is<Rows>("a city the list doesn't name to be not found, never called a non-member", (v) => row(v.lakeside, "coop_txshare")?.listed.status === "not_found"),
      is<unknown>("every match on the list to be in the directory", () => MEMBER_LISTS.coop_txshare.members.length === 369 && MEMBER_LISTS.coop_txshare.members.every((m) => !m.id || getGovernment(m.id))),
      is<unknown>("only contracts whose page shows them as current", () => {
        const status = new Map(txshare.contracts.map((c) => [c.url, c.status]));
        const held = catalogIndex().contracts.filter((c) => c.coop === "TXShare");
        return held.length === 486 && held.every((c) => c.url && status.get(c.url) === "Current by its page's date" && c.number && c.coop_id === "coop_txshare" && !c.state_contract);
      }),
      is<unknown>("no TXShare price, since nobody has opened its price sheets", () => catalogIndex().offerings.every((o) => o.coop !== "TXShare")),
      is<unknown>("Sourcewell's suppliers never listed as TXShare's", () => catalogIndex().contracts.every((c) => c.coop !== "TXShare" || !/sourcewell/i.test(catalogIndex().supplierById.get(c.supplier)?.name ?? ""))),
      is<unknown>("its contracts to follow Texas's legal routes", () => programOf("TX", "coop_txshare")?.id === "txshare"),
    ],
  },
  {
    id: "memberships.guard.all-states",
    task: "rules_read",
    title: "The 50-state co-op lists keep each kind of proof apart, and none counts for more than it shows",
    canned: {},
    run: async () => ({ burlingame: of("City of Burlingame", "CA"), tucson: of("City of Tucson", "AZ"), addison: of("Addison", "IL"), anniston: of("City of Anniston", "AL"), warren: of("Warren County", "MS", "county"), dallas: of("City of Dallas") }),
    expect: [
      is<Rows>("a signed agreement on the state's list to count", (v) => row(v.warren, "route_dir")?.agreed.status === "yes" && shownToBelong(row(v.warren, "route_dir")!)),
      is<Rows>("a bid participant never shown as a member", (v) => row(v.burlingame, "coop_ca_bacc")?.bought.status === "lead" && !shownToBelong(row(v.burlingame, "coop_ca_bacc")!)),
      is<Rows>("running bids for a co-op not read as buying through it", (v) => /doesn't make it a buying member/.test(row(v.tucson, "coop_omnia")?.listed.proof ?? "")),
      is<Rows>("a list from 2017 to stay a lead and give its year", (v) => row(v.anniston, "coop_al_eacpa")?.listed.status === "lead" && /2017/.test(row(v.anniston, "coop_al_eacpa")?.listed.proof ?? "")),
      is<Rows>("a name a city and a township share to stay a lead, with the reason", (v) => v.addison.some((r) => r.listed.status === "lead" && /city or the township/.test(r.listed.proof)) && v.addison.every((r) => !/city or the township/.test(r.listed.proof) || r.listed.status !== "yes")),
      is<Rows>("a row checked by hand to stand", (v) => row(v.dallas, "coop_hgacbuy")?.bought.status === "yes" && row(v.dallas, "coop_txshare")?.bought.status === "lead"),
      is<unknown>("only member lists and agreements ever a yes", () => stateLists().data.facts.every((f) => f.status === "lead" || (["member", "signed", "two_way"].includes(f.kind) && !f.old))),
      is<unknown>("a link on every listing, and every co-op and agency to exist", () => {
        const { data } = stateLists();
        const [coops, agencies] = [new Set(data.programs.map((p) => p.id)), new Set(data.agencies.map((a) => a.id))];
        return data.facts.every((f) => /^https?:\/\//.test(f.url) && coops.has(f.coop) && agencies.has(f.agency)) && data.agencies.every((a) => a.directory.every((id) => getGovernment(id)));
      }),
      is<unknown>("no email address or phone number kept", () => !/[\w.]+@[\w-]+\.\w|\(\d{3}\) ?\d{3}-\d{4}/.test(JSON.stringify(stateLists().data))),
      is<unknown>("the kinds to add up to every pair", () => {
        const c = stateListCounts();
        return c.pairs === 28_676 && c.member + c.signed + c.two_way + c.bidders + c.leads === c.pairs;
      }),
    ],
  },
  {
    id: "memberships.guard.state-first",
    task: "rules_read",
    title: "Being on a co-op's list never gets past a state's limit on using one",
    canned: {},
    run: async () => {
      const ask = (name: string, state: string, entity: EntityType, item: string, amount: number) => canBuy({ who: { name, state, entity, population: null }, item, amount: { amount }, money: "local", by: { programs: [] } });
      return {
        ms: ask("Warren County", "MS", "county", "office furniture", 90_000),
        hi: ask("Maui County", "HI", "county", "office furniture", 120_000),
        roof: ask("Clark County", "NV", "county", "roof replacement", 200_000),
        chairs: ask("Clark County", "NV", "county", "office furniture", 200_000),
        paving: ask("Town of Babylon", "NY", "municipality", "road paving", 60_000),
        page: stackOf({ asker: { state: "NV", name: "Clark County", key: "", said: "it", read: false, entity: "county", population: null, named: true } as Asker, item: "roof replacement", total: 200_000, grant: false, coop: false }),
        ways: await waysToGet(getDb(), { asker: { state: "NV", name: "Clark County", key: "", said: "it", read: false, entity: "county", population: null, named: true } as Asker, item: "roof replacement", total: 200_000, grant: false }),
      };
    },
    expect: [
      is<unknown>("every one of them to be on a co-op's list or agreement", () => [of("Warren County", "MS", "county"), of("Maui County", "HI", "county"), of("Clark County", "NV", "county"), of("Town of Babylon", "NY")].every((r) => r.some(shownToBelong))),
      is<Record<string, Bought>>("Mississippi to turn on the state's approval of the co-op", (v) => v.ms.answer.word === "Can't tell yet" && /state purchasing office has opened/.test(v.ms.answer.why)),
      is<Record<string, Bought>>("Hawaii's agreement and policy board rules on the page", (v) => v.hi.answer.word !== "Yes" && v.hi.map.lines.some((l) => /policy board/.test(l.text))),
      is<Record<string, Bought>>("Nevada to close a co-op for work that needs a contractor's license", (v) => v.roof.answer.word === "No"),
      is<{ page: Stack }>("the page not to offer a contract already bid where the state bars one", (v) => v.page.shared_closed),
      is<{ ways: Ways }>("nothing listed for a roof but roofing, and all of it closed", (v) => v.ways.shared.every((w) => /roof/i.test(w.title) && w.answer.word === "No")),
      is<Record<string, Bought>>("Nevada to leave it open for goods", (v) => v.chairs.answer.word === "Yes, if"),
      is<Record<string, Bought>>("New York not to pass road paving", (v) => !v.paving.answer.word.startsWith("Yes")),
    ],
  },
];
