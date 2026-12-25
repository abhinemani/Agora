# Agora: notes for Claude

Agora is a procurement marketplace prototype for local governments. A buyer describes what they need, and Agora shows options across their own contracts, state contracts, co-op contracts and suppliers. It also knows which co-ops each government belongs to, what those co-ops have under contract, and what the buyer's state law allows. The README is the full product and data reference. This file covers how to work in the repo; `HANDOFF.md` covers where things stand.

## Commands

```bash
npm install
npm run dev            # http://localhost:3000
npm run typecheck      # tsc --noEmit
npm run build
npm run rehearse       # 28-step demo walkthrough in Playwright (-- --easy runs the three-minute demo); needs a server on :3000. It resets the demo: never run it against the live site
npm run smoke          # read-only check of search and the shopper tools; safe on the live site (npm run smoke -- <url>)
npm run eval           # the fixed test set for the prompts and their checks (evals/cases.ts)
```

Run `rehearse` against a production build: `npm run build`, then `npx next start -p 3000`, then `npm run rehearse`. All 28 steps must pass, with no page errors, before anything merges. To halve the wait, run `npm run rehearse -- --steps=1-17` and `-- http://localhost:3001 --steps=18-28` at once against two servers: steps 1 to 17 build on each other, the rest stand alone. Run it once per merge, on the branch's final state, not once per commit. CI (`.github/workflows/gate.yml`) runs typecheck, build, the guard evals and the rehearsal on every PR; one that changes only root-level Markdown skips the last two. To stop the server, run `pkill -f next-server` (`pkill -f "next start"` doesn't stop it).

## How the app is built

The product is Agora. It was briefly called Loci (November 2026) and has been renamed back; nothing a visitor or the model reads should say Loci. Code identifiers (`buy_in_agora`, `__agora*` globals), the `agora_*` cookies, the `AGORA_*` environment variables, the package name, the repository and the `agora.ethoslabs.us` domain all say agora. The wordmark is Newsreader Semibold (`font-logo`), nudged down 0.15em in `components/Logo.tsx` so the letters sit on the mark's center line. The mark's colors are the `--mark-*` tokens in `app/globals.css`, with pale blues in dark mode.

- Next.js 15 App Router. State is an in-memory `Db` (`lib/db.ts`, seeded by `lib/seed.ts`), changed only through `lib/actions.ts` via `/api/act`. With `DATABASE_URL` set it is saved to Postgres after each change (`lib/persist.ts`); without it, nothing is saved.
- Every route that reads or changes the store is wrapped in `withSession()` (`lib/session.ts`), which binds the visitor's agency and account to the request. A new action needs its arguments described in `lib/act-input.ts`, which checks them before the action runs. It is account-only unless it is added to `OPEN` in `app/api/act/route.ts`; one that changes the demo for everyone goes in `ADMIN` there (`lib/admin.ts` says who is an admin). A step that needs an account must finish by itself once the person is in: `act()` retries it (`components/store.tsx`), so put no screen between the form and the step. Site management lives at `/admin` (`app/api/admin/route.ts`); record each admin change there with `logAdmin()` (`lib/admin-log.ts`).
- `/api/state` sends the `Db` to the browser, cut to what the visitor's agency may see (`app/api/state/route.ts`). A new collection that holds an agency's or a person's records needs a line there. Large datasets stay server-only and are read lazily: the co-op directory (`lib/directory.ts`), the co-op catalog (`lib/catalog.ts`) and state rules (`lib/state-rules.ts`). Results carry only the slice a page needs. Never import those modules or their JSON into a `"use client"` component.
- The home page's search is a guided one for products (`components/FrontDoor.tsx`, rules in `lib/front-door.ts`): it narrows with the product dive in place and keeps its state in the address. Software, services and construction requests go straight to the results page. Its copy speaks as Agora, in the third person.
- Everything under that search is the marketing page (`components/HomeStory.tsx`). Its first promise is the easy button: one press, Agora does the legwork (contract, paperwork, order), and one step is left to a person. Agora does more than search, so copy that only sells finding a contract undersells it. Each band is a headline, one picture and one button: the owner finds more text than that heavy. Design and check it at phone width first: every picture on it must be readable and say something at 375px. The server sends the page whole, before the store loads, with its data worked out in `lib/story.ts`, so nothing in it may wait for `db`. A statistic on it needs a source read first-hand, linked, with who paid for it. Its counts come from the data, invented records are labelled, and it makes no claim the product can't show. Its letter (`LETTER`) is the owner's own signed words: don't change them without the owner's yes.
- A contract that is ending gets the same email and document as a brief (`lib/renewal-brief.ts`, `components/BriefView.tsx`), by rules only. It never calls a switch ready while a line of the contract check isn't a yes, or before the scopes are compared.
- Every request ends in exactly one verdict (`decide()` in `lib/verdict.ts`), from the agency's own buying rules (`lib/buying-rules.ts`). State rules only warn. Its card ends in one step for a person (`lib/legwork.ts`), on the guided search and the results page alike: give it one button, and fold anything that explains rather than acts. The $15,000 federal micro-purchase threshold comes from FAR 2.101 through 2 CFR 200.1 (checked December 24, 2026); keep the note that gives its source and its lower limits (`FEDERAL_NOTE`). Never seed another threshold, a fee or a "Yes" on the contract check (`lib/contract-check.ts`) without a source.
- The results page (`app/request/[id]/page.tsx`) reads as a record: the request as fields, the verdict, one recommended route (`components/Shopper.tsx`), every priced option in one table (`components/results/OptionsTable.tsx`), then the other sources folded (`components/results/Fold.tsx`). Its copy is formal and third-person: no "your shopper", no "I". Keep new text on it that way.
- The spend check (`lib/spend-check.ts`) keeps nothing: the uploaded file isn't saved or logged, and only the columns it names are read, so cardholder names never reach the report. Keep it that way. Whether a contract covers something, for the spend check, the renewals and other governments' contracts, goes through `matchingContracts()` or `closedContracts()` (`lib/contracts.ts`), which need the title to name the thing.
- A brief (`/brief`) turns whatever a person pastes or attaches into an email and a Word document. The model reads the notes (`brief_read`) and writes the prose (`brief_write`), and never supplies a fact: every point must quote the notes word for word, and every figure, contract, date and name in the prose must be on file or said to be the requester's (`lib/brief-ai.ts`). The rule-based version (`lib/brief.ts`) must stay good enough to send. The notes and files aren't kept or logged, the Word file and the draft that carries it are built in the browser (`lib/brief-docx.ts`, `lib/brief-eml.ts`), and Agora doesn't send the email. Files are read by `lib/brief-files.ts`; what comes from a scan or photo carries a caution for the writer. A caution about reading must contain the word "read": that is how `lib/brief.ts` keeps it off the document.
- Every route that takes a file reads its form with `uploadForm()` (`lib/uploads.ts`), which holds the size limits.
- `xlsx` is installed from `vendor/`: npm's copy stopped at 0.18.5, which has known vulnerabilities, and SheetJS publishes fixes only on its own site. To update it, put the new file there and `npm install` it.
- Contract uploads are read in the background: `/api/contracts/parse` answers with a job id and the page polls for the result (`lib/parse-jobs.ts`).
- TRX documents' text lives in Postgres (`lib/doc-store.ts`), filled on the server by `lib/doc-ingest.ts` from `instrumentation.ts`; fetching and reading a document is `lib/doc-fetch.ts`. Search results, the explorer and Ask a contract use it when `DATABASE_URL` is set; without it they work as before. Scanned PDFs are read by Claude in the same job (`lib/doc-ocr.ts`, task `scan_text`), on the smaller `SCAN_MODEL` in `lib/llm.ts`; each records the model that read it (`read_by`), and the main model's readings are the reference set. Watch `/api/docs/status` after a deploy. Ingest stops at `AGORA_DOC_DB_LIMIT_MB` (4,000 by default); raise it when the Postgres volume grows.
- GSA's schedule contracts are stashed, not served: `scripts/import-catalog.ts` leaves them out unless `AGORA_INCLUDE_GSA=1`, and their own files are in `seed/stash/gsa/`.
- Most catalog products are stashed too: `scripts/product-stash.ts` says which are served (a price or labelled list price, a name that says what it is, bought by the unit), and the importer leaves the rest out unless `AGORA_INCLUDE_STASHED=1`. Counts are in `seed/stash/products/`. Contracts are never stashed. A new price source should pass that rule, not go round it.
- Every served product carries a kind, a role and aliases from the AI review (task `product-kind`, `scripts/product-kind.ts`), and search ranks a product that is the kind asked for first. The role also decides the stash where the answer is confident. After adding products, build the catalog with `AGORA_INCLUDE_STASHED=1`, run `npx tsx scripts/cleanup/prepare-shards.ts product-kind` (it only queues names not yet coded; `AGORA_KIND_CONTRACTS=<ids>` limits it to those contracts, and nothing read from a price sheet is served until it is coded), have review agents answer, run `collect.ts product-kind` (it adds to the answers on file), then the catalog importer without the flag. Service lines then go through `package-check` the same way: a service sold as a fixed package is served, a time-based rate, goods mixed with labor, or one agency's project line is not. Specs go through `product-specs` on the served catalog (keys in `lib/specs.ts`, check in `scripts/product-specs.ts`).
- The dive has two model steps around its rules (`lib/dive-ai.ts`): `dive_understand` reads the request into the catalog's kinds, other words, must-haves and exclusions, and `dive_fit` judges the top 16 products' fit with a short reason. Neither sees or states a price. Pages call `dive` with `judge: false` for the shortlist, then again with `judge: true` for the verdicts; a new turn marks a judgment in flight stale. The results page does the same for its products: `getResults`, then `judgeResultProducts`. Readings and verdicts are kept by the request's item and the product's line as the judge read it, shared by both pages, in memory and in Postgres when `DATABASE_URL` is set (`lib/dive-memo.ts`), under the version of the prompt that made them. In `npm run eval`, a guard case's canned output answers only its own task.
- The homepage examples (`EXAMPLES` in `lib/front-door.ts`) are chosen to end in different answers. Each must find something for any buyer, except the one that is there to show a request going to purchasing; the eval case `front-door.guard.examples` checks both as several states. Check a new one that way before adding it.
- A helper used by both a server page and a client component can't live in a `"use client"` file (see `components/StateRuleBits.tsx`).
- TRX state contracts (`lib/trx.ts`) are the preferred route: NJSTART, Hawaii SPO, Arkansas OSP, NYS OGS (with New York's preferred sources), Empire Procure Connect and OregonBuys contracts lead results for their own state's buyers. Keep that preference when changing search or ranking.
- The UI uses USWDS-based Tailwind tokens (`tailwind.config.ts`). The theme has `error-*`, `warning-*` and `success-*` colors, plus emerald and amber; it has no `red-*`. Use `primary` for every button and selected state, `brand`/`onbrand` for the navy bands, `.eyebrow` for small labels (sentence case), and nothing smaller than `ui-4xs` (12px). Don't write hex colors or pixel text sizes in a component.

## Changing a prompt or a check

Every model call goes through `structured()` in `lib/llm.ts` with a `task` name, and its caller reports what became of the output with `kept()`, `partly()`, `discarded()` or `pieces()`. That is what `/quality` counts, so a new call site needs both. Text the model wrote carries a `log_id` to the page, which shows `<Feedback id={...} />` under it.

Before changing a prompt, a schema or a check, run `npm run eval` with `ANTHROPIC_API_KEY` set, make the change, and run it again. Nothing that passed before may fail. Add a case to `evals/cases.ts` for whatever the change was meant to fix, then save the new baseline with `npm run eval -- --save` and commit `evals/baseline.json`. Without a key only the guard cases run: they test the checks, not the prompts. In a Claude Code cloud session, `ANTHROPIC_API_KEY` never reaches the shell (the session reserves it), so the environment must set the key as `AGORA_ANTHROPIC_API_KEY`; `lib/api-key.ts` reads either name. The Claude API can still refuse that key from a cloud session (a 403 that mentions a network policy); run the evals from GitHub instead, with the hand-started `evals` workflow (`.github/workflows/evals.yml`), which can also make the new baseline to commit.

The log holds what people typed. Keep it server-only, and keep the recent-calls list on `/quality` behind a signed-in account.

## The data pipeline

Generated data is committed so builds need no network. Re-run the importers after changing a source file or a review decision, in this order:

1. `npm run fetch:federal`, `fetch:gsa`, `fetch:rosters` download sources (these need network access to their hosts). `npm run fetch:njstart-discounts` reads the discounts NJSTART prints on the lines of every contract with a price sheet (about twenty minutes, one page at a time) into `seed/catalog/source/discounts/`. `npm run fetch:oregon` downloads OregonBuys' DAS price agreements, each agreement's page (about an hour, one page at a time) and the OrCPP member list into a gitignored cache.
2. `npm run import:coops` builds the co-op directory (`seed/coops/directory.json.gz`, `insights.json`).
3. `npm run import:price-files` reads item price files into `seed/catalog/price-rows.json`. PDFs need `pdftotext` (poppler-utils). SitOnIt's 43 MB book is downloaded into a gitignored cache when missing.
4. `npm run import:njstart` rebuilds NJSTART's records from `seed/catalog/source/njstart/` (pass the unzipped folder of a new NJSTART export to read it in first).
   `npm run import:hawaii` rebuilds Hawaii's records from `seed/catalog/source/hawaii/` (a new download goes through `--read`, a review, then `--collect`; see the README).
   `npm run import:arkansas` rebuilds Arkansas's records from `seed/catalog/source/arkansas/` (a new download goes through `--read`, a review, `--collect` and `--prices`; see the README).
   `npm run import:doctext -- --hawaii <dir> --arkansas <dir> --ny <dir> --njstart <dir> --epc <dir> --oregon seed/catalog/source/oregon/cache` rebuilds the held document text from the programs' collections (any subset; the others' text is kept).
   `npm run import:epc` rebuilds Empire Procure Connect's records from `seed/catalog/source/epc/` (a new download goes through `--read`).
   `npm run import:ny` rebuilds New York's records from `seed/catalog/source/ny/` (a new download goes through `--read`).
   `npm run import:oregon` rebuilds Oregon's records from `seed/catalog/source/oregon/` (after `fetch:oregon`, pass `--read`).
   `npm run import:doc-prices` pulls the item prices the server read from the state programs' price sheets (`lib/price-sheets.ts`, run with `AGORA_PRICE_SHEETS`) into `seed/catalog/source/doc-prices/`.
5. `npm run import:catalog-coops` builds the co-op catalog (`seed/catalog/catalog.json.gz`) and attaches the price rows. Then `npm run import:brand-awards` reads BuyBoard's discount award reports into `seed/catalog/brand-awards.json`, which names contracts by their catalog id (`-- --audit` lists the vendors it couldn't match).
6. `npm run import:state-rules` builds `lib/state-rules.json` from `seed/states/source/`.

**AI review.** Judgments too fuzzy for rules go through a review loop:

1. The importers write tasks to `seed/cleanup/tasks/`, each with real candidates.
2. `scripts/cleanup/prepare-shards.ts` splits them into batches.
3. Review agents write answers to `seed/cleanup/out/`.
4. `scripts/cleanup/collect.ts` checks every answer and writes `seed/cleanup/decisions/`, which is committed.
5. `scripts/cleanup/audit.ts` prints a sample for a person to check.

The importers apply only high- and medium-confidence decisions.

## Data rules

- A price sheet read on the server or imported is dropped whole when it prices an item more than ten times off the same item's awarded price on the same contract (`lib/price-check.ts`): it read the wrong column.
- Never invent a price. Every price must appear in the line it was read from (the importers enforce this). Keep each price's vintage, and label what it is: awarded bid, base price or list price. A list price is never shown as a contract price.
- A price sheet on a contract that prices by a discount or a markup is the maker's list until shown otherwise. The importer keeps its prices out (`sheetPriceIs()`) unless a person has read the sheet's heading and recorded it in `seed/catalog/source/doc-prices/basis.json`. A fuel markup or a figure marked "QUOTE" is never a price (`notAPrice()`).
- A contract's discount off list becomes a computed price only by the rules in `lib/discounts.ts`: the list price and the discount come from the same contract, and exactly one stated discount fits the price list it was read from. A computed price always says it is computed, shows both figures and their sources, and its verdict asks the supplier to confirm it first. Never compute one from another contract's discount, an average or an unread sheet, and never show a discount without its list price as if it were a price. BuyBoard's discounts by brand (`lib/brands.ts`) are such terms: they help a brand search find the contract, and nothing is computed from them.
- Drop personal contact details (officials' names, phone numbers, emails, street addresses) from every public dataset. The one exception, at the product owner's instruction: contract documents' own text (`seed/catalog/doctext/`) keeps the contacts they print, so buyers can reach the contract manager.
- Respect each site's robots rules and bot walls. OMNIA Partners' robots.txt disallows ClaudeBot. TIPS sits behind a Cloudflare challenge. GSA Advantage disallows `/advantage/rs/`. Files from those sites come in only when a person downloads them. The state programs' document hosts were checked on November 14, 2026 (see `DOCUMENT_HOSTS` in `lib/docs.ts`); check again before adding a host.
- Real data and demo data stay labelled: Riverbend, Cedar Bend and Harmon Lake are fictional, and the demo suppliers' verification results are marked as demo.
- State rules are research findings with source flags (`[mirror]`, `[secondary]`, …), not legal advice. Keep the flags visible.

## Shipping

- The site runs on Railway, which auto-deploys `main` (at `agora.ethoslabs.us`; Railway's own address is `riverbend-storefront-production.up.railway.app`). Check deploys with the Railway tools; the deployment's status should read SUCCESS.
- Each shipped batch: typecheck, build and rehearse, update the README (and `/data` when numbers change), commit, open a PR, merge, confirm the deploy, and run `npm run smoke -- https://agora.ethoslabs.us`.
- Don't put model names or IDs in commits, PRs or code.
- In cloud sessions, outbound hosts are allowlisted per environment. A refused connection usually means the host needs adding.

## Writing

Copy and docs are plain and direct, in prose, with numbers that come from the data files rather than being typed by hand where the page can read them.
