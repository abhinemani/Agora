// Guard cases for finding, reading, checking and looking up rules: the reader's word-for-word check (lib/rule-reader.ts),
// what is kept and what a person decides (lib/found-rules.ts, lib/found-review.ts), the watch on their sources
// (lib/rule-watch.ts), and the explorer's search and region view (lib/rule-search.ts, lib/region.ts).

import { gatherDocs, sitesOf, toSeek, wantedNow } from "../lib/agency-docs";
import { DESCRIBES, DRAFT, namedIn, namedWanted, standingOf, withDoubts } from "../lib/found-checks";
import { heldPolicy } from "../lib/local-rules";
import { answer, policyOf } from "../lib/found-review";
import { foundFiles, foundFor, mergeFound, type FoundFile, type FoundRule } from "../lib/found-rules";
import { METROS } from "../lib/metros";
import { outcomesIn, regionOf, rulesIn, type Outcome, type Region } from "../lib/region";
import { askerOf, stackOf } from "../lib/rule-lanes";
import { readAllRules, type Reading } from "../lib/rule-reader";
import { bearsOn, searchRules } from "../lib/rule-search";
import { allowedBy, look, type Seen } from "../lib/rule-watch";
import { rulesReaching } from "../lib/rulebook";
import { fromResearch, MAIN_LINK, readResearch, UNCHECKED, type Research } from "../lib/research-load";
import type { Case, Check } from "./cases";

const is = <T>(what: string, test: (v: T) => boolean): Check => (r) => (test(r.result as T) ? null : `expected ${what}`);

const TOWN = [
  "TOWN OF EXAMPLE PURCHASING POLICY",
  "Section 4. For purchases over $5,000, the department shall obtain three written quotations.",
  "Section 5. The town manager may approve the following without a council vote:",
  "(a) any purchase of goods not exceeding $40,000;",
  "(b) the renewal of a software license.",
  "Section 6. A purchase above $90,000 is advertised for sealed bids.",
].join("\n");
const raw = (x: Record<string, unknown>) => ({ does: "requires", about: "amount", name: "A rule", says: "A rule.", quote: "", lead: null, cite: null, from: null, to: null, quotes: null, approver: null, way: "any", federal: false, things: [], ...x });
const LEAD = "The town manager may approve the following without a council vote:";
const READ = {
  is_ours: true,
  dated: null,
  rules: [
    raw({ name: "Three quotes", quote: "For purchases over $5,000, the department shall obtain three written quotations.", from: 5000, quotes: 3 }),
    raw({ name: "Manager", does: "adds", about: "approve", quote: "any purchase of goods not exceeding $40,000;", lead: LEAD, to: 40000, approver: "town manager" }),
    raw({ name: "Wrong figure", does: "exempts", about: "exempt", quote: "the renewal of a software license.", lead: LEAD, to: 25000 }),
    raw({ name: "Made up", quote: "The mayor signs every purchase.", approver: "mayor" }),
  ],
};
const NOW = "2026-12-26";
const file = (rules: Partial<FoundRule>[]): FoundFile => ({
  id: "gov_co_example", agency: "Town of Example", state: "CO", entity: "municipality", read_on: NOW,
  docs: [{ id: "d1", label: "Purchasing policy", url: null, file: null, sha: "x", chars: 1, dated: null, read_on: NOW, kind: "manual", unturned: [], dropped: 0, unread_parts: 0 }],
  rules: rules.map((r, i) => ({ id: `r${i}`, does: "requires", about: "amount", name: "A rule", says: null, quote: "", lead: null, cite: null, amount: null, quotes: null, approver: null, way: "any", federal: false, things: [], doubts: [], doc: "d1", review: null, seen_on: NOW, ...r }) as FoundRule),
  wanted: wantedNow("municipality", [{ kind: "manual", url: null }], null),
});
const QUOTES = { id: "q", quote: "For purchases over $5,000, the department shall obtain three written quotations.", amount: { from: 5000, above: true, to: null, through: false }, quotes: 3 };
const refused = (f: () => unknown) => {
  try {
    f();
    return "";
  } catch (e) {
    return (e as Error).message;
  }
};

export const RULE_READER_CASES: Case[] = [
  {
    id: "reader.guard.words",
    task: "rules_extract",
    title: "A rule is kept only with its own words, and a figure they don't show becomes a doubt",
    canned: READ,
    run: async () => readAllRules(TOWN, { name: "Town of Example", state: "CO" }, "Purchasing policy"),
    expect: [
      is<Reading>("the made-up quote dropped", (v) => v.rules.length === 3 && v.dropped.length > 0 && v.rules.every((r) => r.name !== "Made up")),
      is<Reading>("the starting amount and the count kept", (v) => v.rules[0].amount?.from === 5000 && v.rules[0].amount.above && v.rules[0].quotes === 3),
      is<Reading>("an approver named in the line above kept", (v) => v.rules[1].approver === "town manager" && v.rules[1].amount?.to === 40000 && v.rules[1].amount.through && !v.rules[1].doubts.length),
      is<Reading>("$25,000 taken off and said", (v) => v.rules[2].amount === null && v.rules[2].doubts.some((d) => d.includes("$25,000"))),
      is<Reading>("the sentence with $90,000 left for a person", (v) => v.unturned.some((s) => s.includes("$90,000"))),
    ],
  },
  {
    id: "reader.guard.barred-site",
    task: "rules_gather",
    title: "A document a site bars from programs is named with its link, for a person to save",
    canned: { seen: [{ url: "https://www.example.gov/purchasing-policy.pdf", title: "Purchasing policy" }] },
    run: async () => {
      const g = await gatherDocs({ name: "Town of Example", state: "CO", domain: "example.gov", entity: "municipality" }, [], [], undefined, async () => ({ state: "person", why: "Its robots.txt bars this page." }));
      return wantedNow("municipality", [], g!.leads);
    },
    expect: [is<FoundFile["wanted"]>("the manual found, with why it is shut, and the rest missing", (v) => v[0].status === "found" && /person has to save it/.test(v[0].why ?? "") && v[0].url !== null && v.slice(1).every((w) => w.status === "missing"))],
  },
  {
    id: "reader.guard.own-site",
    task: "rules_gather",
    title: "What turns up on an agency's real site is opened and read if it states amounts for buying; a page elsewhere is only named",
    canned: {
      seen: [
        { url: "https://examplecityhall.com/docs/Purchasing%20Policy.pdf", title: "Memorandum" },
        { url: "https://examplecityhall.com/procurement/default.aspx", title: "Procurement" },
        { url: "https://examplecityhall.com/held.pdf", title: "Purchasing manual, 2019" },
        { url: "https://vendor-blog.com/example-purchasing", title: "Example purchasing" },
        { url: "https://www.congress.gov/grants.html", title: "Federal grants in brief" },
      ],
    },
    run: async () => {
      const sites = sitesOf(["example.gov"], ["https://examplecityhall.com/council/briefing.pdf", "https://library.municode.com/co/example", "https://statutes.capitol.texas.gov/x"]);
      const opened: string[] = [];
      const g = await gatherDocs({ name: "Town of Example", state: "CO", domain: "example.gov", entity: "municipality" }, [], ["https://www.examplecityhall.com/held.pdf"], sites, async (u) => {
        opened.push(u);
        return { state: "open", body: Buffer.from(""), pdf: false, text: /Policy/.test(u) ? `${TOWN}\n${"More of the policy. ".repeat(20)}` : "Office hours and staff. ".repeat(30) };
      });
      return { sites: sites.join(), opened: opened.length, pages: g!.pages.map((p) => `${p.kind}: ${p.title}`).join(), passed: g!.passed.length, elsewhere: g!.elsewhere.join(), leads: g!.leads.length };
    },
    expect: [
      is<Record<string, string>>("its second site known from its own documents", (v) => v.sites === "example.gov,examplecityhall.com"),
      is<Record<string, unknown>>("its policy taken under the file's own name, and its menu page left", (v) => v.pages === "manual: Purchasing Policy" && v.passed === 1),
      is<Record<string, unknown>>("one already read, one elsewhere and another government's not opened", (v) => v.opened === 2 && v.elsewhere === "https://vendor-blog.com/example-purchasing" && v.leads === 0),
    ],
  },
  {
    id: "reader.guard.review",
    task: "rules_extract",
    title: "Nothing found counts until a person accepts it, a doubtful rule can't be accepted, and a new reading drops nothing",
    canned: {},
    run: async () => {
      const f = file([QUOTES, { id: "d", quote: "Something else entirely here.", doubts: ["$9 isn't in its words."] }, { ...QUOTES, id: "s", things: ["software"] }]);
      const ok = answer(f, "q", { ok: true, as: "quotes", on: NOW });
      const dallas = askerOf("tx.city-of-dallas")!;
      const merged = mergeFound(ok, file([{ id: "new", quote: "A second reading found this one." }]));
      return {
        before: policyOf(f), after: policyOf(ok)?.rules.map((r) => `${r.kind} ${r.from} ${r.above} ${r.quotes}`),
        doubt: refused(() => answer(f, "d", { ok: true, on: NOW })), narrow: refused(() => answer(f, "s", { ok: true, as: "quotes", on: NOW })), silent: refused(() => answer(f, "q", { ok: false, on: NOW })),
        merged: merged.rules.map((r) => `${r.id}${r.review?.ok ? "+" : ""}`).join(),
        waiting: foundFiles().some((x) => x.rules.some((r) => !r.review)),
        leaked: rulesReaching({ state: "TX", name: "City of Dallas", entity: "municipality", population: null }).rules.filter((r) => r.key.startsWith("found:")).length - (foundFiles().find((x) => x.id === "gov_tx_dallas")?.rules.filter((r) => r.review?.ok).length ?? 0),
        dallas: stackOf({ asker: dallas, item: "", total: 45_000, grant: false, coop: false }).takes.title,
      };
    },
    expect: [
      is<Record<string, unknown>>("no policy before, and one line after", (v) => v.before === null && JSON.stringify(v.after) === '["quotes 5000 true 3"]'),
      is<Record<string, string>>("a doubt, a rule about one thing and a bare no refused", (v) => /doubt/.test(v.doubt) && /only software/.test(v.narrow) && /why/.test(v.silent)),
      is<Record<string, unknown>>("every rule kept, with the person's answer", (v) => v.merged === "new,q+,d,s"),
      is<Record<string, unknown>>("waiting rules out of the rulebook", (v) => v.leaked === 0 || Number(v.leaked) < 0),
      is<Record<string, unknown>>("Dallas's answer unchanged", (v) => v.dallas === "Three quotes"),
    ],
  },
  {
    id: "reader.guard.standing",
    task: "rules_extract",
    title: "A draft, a briefing and a figure that disagrees with one on file each carry a doubt, and don't fill the gap for the real document",
    canned: {},
    run: async () => {
      const dallas = heldPolicy({ name: "City of Dallas", state: "TX" });
      const [vote, bid, order] = file([
        { about: "approve", approver: "Dallas City Council", quote: "If the procurement exceeds $100,000, Dallas City Council approval is required.", amount: { from: 100000, above: true, to: null, through: false } },
        { quote: "A purchase over $100,000 needs competitive sealed bids.", amount: { from: 100000, above: true, to: null, through: false } },
        { about: "approve", approver: "city council", quote: "A change order over $50,000 needs approval by the city council.", amount: { from: 50000, above: true, to: null, through: false } },
      ]).rules;
      const doubts = (r: FoundRule, standing?: "draft" | "describes") => withDoubts(withDoubts(r, { standing }, dallas), { standing }, dallas).doubts;
      const audit = "tested against Administrative Directive 4-15, Purchasing Card Policy, and Administrative Directive 4-07, Reimbursement for Travel";
      const names = namedIn(audit);
      const docs = [{ kind: "card", label: "Audit of Purchasing Card Usage", url: null, standing: standingOf("Audit of Purchasing Card Usage") ?? undefined, names }];
      return {
        standing: [standingOf("Living Wage Policy, revised draft"), standingOf("Living Wage Policy", "Adopted: DATE"), standingOf("Bid threshold, council briefing"), standingOf("Purchasing manual"), standingOf("Resolution 9", "BE IT RESOLVED: that a contract for trucks is authorized in an estimated amount of $90,000")].join(),
        vote: doubts(vote, "describes"), bid: doubts(bid), order: doubts(order), draft: doubts(bid, "draft"),
        card: wantedNow("municipality", docs, null).find((w) => w.kind === "card")!.status, names: names.join(),
        wanted: namedWanted(docs, true)[0].status, found: namedWanted([...docs, { label: "AD 4-15 Purchasing Card Policy", url: null }], true)[0].status,
      };
    },
    expect: [
      is<Record<string, unknown>>("drafts and papers about a rule told from the rule", (v) => v.standing === "draft,draft,describes,,purchase"),
      is<Record<string, string[]>>("the old council figure doubted once for each reason", (v) => v.vote.length === 2 && v.vote[0] === DESCRIBES && v.vote[1].includes("$300,000")),
      is<Record<string, string[]>>("the figure on file, and a change order, left alone", (v) => !v.bid.length && !v.order.length && v.draft.join() === DRAFT),
      is<Record<string, string>>("the card policy still to find, and asked for by name until it is read", (v) => v.card === "unsearched" && v.names === "Administrative Directive 4-15" && v.wanted === "missing" && v.found === "read"),
    ],
  },
  {
    id: "reader.guard.research",
    task: "rules_extract",
    title: "Somebody else's research loads in the same shape: only its quotes become rules, unchecked ones say so, and the gaps lead the next search",
    canned: {},
    run: async () => {
      const link = "https://www.example.gov/policy.pdf";
      const row: Research["agencies"][number] = {
        agency: "Town of Example", document_title: "Purchasing policy", source_link: link,
        exact_quotes: [
          { topic: "Quotes", section: "4", page: 2, text: "For purchases over $5,000, the department shall obtain three written quotations.", link },
          { topic: "Who approves", section: "5", page: 2, text: "The council approves a purchase between $40,000 and $90,000.", link },
          { topic: "Formal bid", section: "6", page: 3, text: "Words that are nowhere in the policy, above $90,000.", link },
        ],
        save_by_hand: [{ link: "https://www.example.gov/p-card.pdf", reason: "Purchasing card policy. The site turned the reader away; save by hand." }],
      };
      const r: Research = { metro: "Example", read_date: NOW, agencies: [row] };
      const gov = { id: "gov_co_example", name: "Town of Example", state: "CO", entity: "municipality" as const };
      const bare = fromResearch(r, row, gov);
      const copy = fromResearch(r, row, gov, new Map([[link, { file: "example.pdf", text: `${TOWN}\nThe council approves a purchase between $40,000 and $90,000.` }]]));
      return {
        bare: bare.rules.every((x) => x.doubts.includes(UNCHECKED) && !x.review), copy: copy.rules.map((x) => x.doubts.length).join(),
        amounts: bare.rules.map((x) => (x.amount ? `${x.amount.above ? ">" : ""}${x.amount.from}` : "none")).join(),
        card: bare.wanted.find((w) => w.kind === "card"), seek: toSeek("municipality", bare.wanted).map((k) => k.kind).join(),
      };
    },
    expect: [
      is<Record<string, unknown>>("each quote unchecked until the document's own copy has it", (v) => v.bare === true && v.copy === "0,0,1"),
      is<Record<string, unknown>>("one amount read, and two left for a person", (v) => v.amounts === ">5000,none,>90000"),
      is<{ card: FoundFile["wanted"][number]; seek: string }>("the card policy a lead with its address, and the manual not searched for again", (v) => v.card.status === "found" && v.card.url !== null && v.seek === "code,signers,coop,grants,card"),
    ],
  },
  {
    id: "reader.guard.workbook",
    task: "rules_extract",
    title: "Research kept as a workbook loads too, says its links may name the wrong document, and every research file is found under its agency's own name",
    canned: {},
    run: async () => {
      const link = "https://www.example.gov/manual.pdf";
      const r = readResearch({
        "Buying rules": [{ Agency: "Town of Example", Document: "Purchasing manual", "Effective or revised": 2024, "Source link": link, "Date read": NOW }],
        "Exact quotes": [{ Agency: "Town of Example", Topic: "Quotes", Section: "Council memo", Page: 2, "Exact words": "For purchases over $5,000, the department shall obtain three written quotations.", "Main document link; section or notes name any other source": link }],
        "Documents to save": [{ Agency: "Town of Example", Document: "To save by hand", Date: null, "Direct link": "https://www.example.gov/code", "How to get it": "Save by hand. The site bars automated readers" }],
      });
      const f = fromResearch(r, r.agencies[0], { id: "gov_co_example", name: "Town of Example", state: "CO", entity: "municipality" });
      return {
        doubts: f.rules[0].doubts, lead: f.wanted.some((w) => w.status === "found" && w.url === "https://www.example.gov/code"),
        lost: foundFiles().filter((x) => foundFor(x.state, heldPolicy({ name: x.agency, state: x.state })?.agency ?? x.agency) !== x).map((x) => x.id),
      };
    },
    expect: [
      is<{ doubts: string[] }>("the quote unchecked, with the caution about its link", (v) => v.doubts.includes(UNCHECKED) && v.doubts.includes(MAIN_LINK)),
      is<{ lead: boolean }>("the page to save by hand kept as a lead", (v) => v.lead),
      is<{ lost: string[] }>("no research file out of reach of its agency's page", (v) => v.lost.length === 0),
    ],
  },
  {
    id: "reader.guard.watch",
    task: "rules_extract",
    title: "The watch keeps to robots.txt, and tells a changed quote from a page that moved",
    canned: {},
    run: async () => {
      const robots = "User-agent: *\nDisallow: /private/\nAllow: /private/rules.pdf\n\nUser-agent: ClaudeBot\nDisallow: /codes";
      const page = `${TOWN}\n${"Records are kept for seven years. ".repeat(20)}`;
      const w = (...quotes: string[]) => ({ url: "", label: "", quotes: quotes.map((quote, i) => ({ id: `q${i}`, quote })) });
      return {
        robots: ["/a.pdf", "/private/x", "/private/rules.pdf", "/codes/1"].map((p) => allowedBy(robots, p)).join(),
        same: look(page.replace(/quotations/, "quota-\ntions"), w("three written quotations")).state,
        changed: look(page, w("three written quotations", "over $7,500")) as Seen,
        moved: look(page, w("one", "zebra crossing", "yellow submarine", "purple rain").quotes.length ? w("zebra crossing", "yellow submarine", "purple rain") : w()).state,
        scan: look("Page 1", w("anything")).state,
      };
    },
    expect: [is<{ robots: string; same: string; changed: { state: string; gone?: string[] }; moved: string; scan: string }>("each told apart", (v) => v.robots === "true,false,true,false" && v.same === "same" && v.changed.state === "changed" && v.changed.gone?.join() === "q1" && v.moved === "person" && v.scan === "person")],
  },
  {
    id: "explorer.guard.search",
    task: "rules_extract",
    title: "A rule is found by the words people use, and by the amount of a purchase",
    canned: {},
    run: async () => {
      const dallas = rulesReaching({ state: "TX", name: "City of Dallas", entity: "municipality", population: null }).rules;
      const county = rulesReaching({ state: "TX", name: "Dallas County", entity: "county", population: null }).rules;
      const keys = (rules: typeof dallas, q: string) => searchRules(rules, q).rules.map((r) => r.key);
      const a = { from: 5000, above: true, to: 40000, through: true };
      return {
        coop: keys(dallas, "can we use a coop, does council vote").includes("policy:dallas-coop"),
        piggyback: keys(county, "piggyback").includes("policy:dc-coop"),
        none: keys(dallas, "zeppelin").length,
        loose: searchRules(dallas, "zeppelin emergency"),
        all: keys(dallas, "").length === dallas.length,
        edges: [5000, 5001, 40000, 40001].map((n) => bearsOn(a, n)).join(),
      };
    },
    expect: [is<{ coop: boolean; piggyback: boolean; none: number; loose: { rules: unknown[]; loose: boolean }; all: boolean; edges: string }>("found, and a miss said", (v) => v.coop && v.piggyback && v.none === 0 && v.loose.loose && v.loose.rules.length > 0 && v.all && v.edges === "false,true,true,false")],
  },
  {
    id: "explorer.guard.region",
    task: "rules_extract",
    title: "Each metro area compares its agencies with the same engine, keeps every rule, and names what is missing",
    canned: {},
    run: async () =>
      METROS.map((m) => {
        const r = regionOf(m.id)!;
        const rules = rulesIn(m);
        const keys = new Set(rules.map((x) => x.key));
        // A research row can be joined to a record here and stand alone for an agency that record doesn't reach.
        const held = new Set(rules.flatMap((x) => [x.key, ...x.also.map((y) => y.key)]));
        const lost = r.agencies.filter((a) => a.local === "read").flatMap((a) => rulesReaching({ state: a.in, name: heldPolicy({ name: a.name, state: a.in })!.agency, entity: a.entity, population: null }).rules).filter((x) => !held.has(x.key));
        const odd = [40_000, 250_000].flatMap((n) => outcomesIn(m, n, false).filter((o) => stackOf({ asker: askerOf(o.key)!, item: "", total: n, grant: false, coop: false }).takes.title !== o.takes));
        return { id: m.id, region: r, twice: rules.length - keys.size, lost: lost.map((x) => x.key), odd: odd.length, at75: outcomesIn(m, 75_000, false) };
      }),
    expect: [
      is<{ twice: number; lost: string[]; odd: number }[]>("no rule lost or repeated, and the agency pages' own answers", (v) => v.length === METROS.length && v.every((m) => !m.twice && !m.lost.length && !m.odd)),
      is<{ region: Region }[]>("every agency not read lists what to find, and a regional body is read only when its own rules are on file", (v) => v.every((m) => m.region.agencies.every((a) => a.local === "read" || a.gaps.length > 0) && m.region.bodies.every((b) => !b.state && (b.local === "read" ? b.key !== null : b.gaps.length > 0)))),
      is<{ id: string; at75: Outcome[] }[]>("Dallas and Dallas County part ways at $75,000", (v) => v[0].at75.find((o) => o.key === "tx.city-of-dallas")!.takes === "Three quotes" && v[0].at75.find((o) => o.key === "tx.dallas-county")!.vote),
    ],
  },
];
