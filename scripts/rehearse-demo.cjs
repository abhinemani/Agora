const { chromium } = require('playwright');
const args = process.argv.slice(2);
const B = args.find((a) => !a.startsWith('--')) || 'http://localhost:3000';
// --easy runs only the three-minute demo: EB-1, EB-3 and EB-5 (steps 18, 20 and 22).
// --steps=18-25 runs a range. Steps 1–17 build on each other; 18 onward stand alone, so the two halves can run at once on two servers.
const range = (args.find((a) => a.startsWith('--steps=')) || '').match(/=(\d+)-(\d+)$/);
if (!range && args.some((a) => a.startsWith('--steps'))) { console.error('Write the range as --steps=18-25.'); process.exit(1); }
const ONLY = args.includes('--easy') ? new Set([18, 20, 22]) : range ? { has: (n) => n >= +range[1] && n <= +range[2] } : null;
// Runs the README demo path (steps 1–29) in a real browser against a running
// server and reports PASS/FAIL per step. Usage: npm run build && npm start, then
// node scripts/rehearse-demo.cjs [base-url]. Failure screenshots go to ./rehearsal/.
const OUT = require('path').join(process.cwd(), 'rehearsal') + '/';
require('fs').mkdirSync(OUT, { recursive: true });
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const errors = [];
  p.on('pageerror', (e) => errors.push(e.message));
  p.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const results = [];
  const step = async (n, name, fn) => {
    if (ONLY && !ONLY.has(n)) return;
    try { const note = await fn(); results.push(`PASS ${n}. ${name}${note ? ' — ' + note : ''}`); }
    catch (e) { results.push(`FAIL ${n}. ${name} — ${e.message.split('\n')[0]}`); await p.screenshot({ path: `${OUT}fail-${n}.png`, fullPage: true }).catch(() => {}); }
    console.log(results.at(-1));
  };
  const menu = async () => { await p.locator('button[aria-haspopup="menu"]').click(); };
  const role = async (r) => { await menu(); await p.getByRole('menuitemradio', { name: new RegExp(r) }).click(); await p.waitForTimeout(800); };
  const agency = async (name) => { await menu(); await p.getByRole('menuitem', { name: /Your agency/ }).click(); await p.locator(`button:has-text("${name}")`).first().click(); await p.waitForTimeout(800); };
  // The homepage narrows product requests in place (the front door); contract-shaped ones go straight to results.
  // Either way this lands on the results page: from the front door, by "See full results". With no product to
  // narrow, the front door goes there by itself.
  const search = async (q) => { await p.goto(B + '/'); await p.locator('input[aria-label="What are you looking to buy?"]').fill(q); await p.keyboard.press('Enter'); await p.waitForFunction(() => location.pathname.startsWith('/request/') || location.search.startsWith('?q='), null, { timeout: 60000 }); if (!new URL(p.url()).pathname.startsWith('/request/')) { await Promise.race([p.locator('button:has-text("See full results")').click().catch(() => {}), p.waitForURL(/\/request\//, { timeout: 60000 })]); } await p.waitForURL(/\/request\//, { timeout: 60000 }); await p.waitForTimeout(1500); const yes = p.locator('button:has-text("Yes")'); if (await yes.count()) { await yes.first().click(); } await p.waitForTimeout(1500); };
  // The other sources on a results page are folded; open one before reading it.
  const openFold = async (id) => { const b = p.locator(`#${id} > h3 > button[aria-expanded="false"]`); if (await b.count()) { await b.click(); await p.waitForTimeout(400); } };
  const ledgerOpts = async () => p.evaluate(() => fetch('/api/state').then(r => r.json()).then(j => [...new Set(j.db.revenue.map(e => e.option))].sort((a,b)=>a-b)));

  // Buying, uploads and the purchasing pages need an account, so the walkthrough signs in first (creating the account on a fresh server).
  await p.goto(B + '/');
  // Outside the page, through the context's request client (it shares the page's cookies), so the
  // expected 400 from signing up an account that already exists isn't counted as a page error.
  const auth = (op) => p.context().request.post(B + '/api/auth', { data: { op, name: 'Rehearsal', email: 'rehearsal@example.gov', password: 'rehearsal-walkthrough', role: 'buyer' } });
  if (!(await auth('signup')).ok()) await auth('signin');
  await p.evaluate(() => fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{"action":"reset"}' })); await p.goto(B + '/');

  await step(1, 'Riverbend folding tables, local/MBE yes', async () => {
    await p.goto(B + '/marketplaces/riverbend'); await p.waitForTimeout(1500);
    const box = p.locator('input[placeholder^="Search Riverbend"]');
    await box.fill('40 folding tables for the Eastside rec center, delivered before March'); await p.keyboard.press('Enter');
    await p.waitForURL(/\/request\//); await p.waitForTimeout(1500);
    await p.locator('button:has-text("Yes")').first().click();
    // The first search loads the catalog on a cold server: wait for the options rather than a fixed time.
    await p.locator('#options a[href^="/storefronts/"]').first().waitFor({ timeout: 30000 }); await p.waitForTimeout(1000);
    const makers = await p.locator('#options a[href^="/storefronts/"]').allInnerTexts();
    const peer = await p.locator('text=Harper County').count();
    if (!/riverside/i.test(makers[0] ?? '')) throw new Error('first is ' + makers[0]);
    return `order: ${makers.slice(0,4).join(', ')}; Harper County peer shown: ${peer > 0}`;
  });
  await step(2, 'Buy from Riverside, send PO for approval', async () => {
    await p.locator('#options a:has-text("Buy")').first().click(); await p.waitForURL(/checkout/); await p.waitForTimeout(1200);
    await p.locator('button:has-text("Send for approval")').click(); await p.waitForURL(/\/orders\//); await p.waitForTimeout(1000);
    return (await p.locator('h1').innerText()) + ' · options ' + (await ledgerOpts()).join(',');
  });
  await step(3, 'Procurement approves PO, opens Spend', async () => {
    await role('Procurement'); await p.goto(B + '/procurement'); await p.waitForTimeout(1200);
    await p.locator('button:has-text("Approve PO")').first().click(); await p.waitForTimeout(800);
    await p.goto(B + '/procurement/spend'); await p.waitForTimeout(1200);
    return 'spend heading: ' + (await p.locator('h1').first().innerText());
  });
  await step(4, 'Pencils, P-card checkout', async () => {
    await role('Buyer'); await search('a box of pencils for the front desk');
    const n = await p.locator('#options > div').count();
    await p.locator('#options a:has-text("Buy")').first().click(); await p.waitForURL(/checkout/); await p.waitForTimeout(1000);
    await p.locator('main button:has-text("Place"), main button:has-text("Buy"), main button:has-text("Order")').first().click(); await p.waitForURL(/\/orders\//);
    return `${n} option(s) · options ${(await ledgerOpts()).join(',')}`;
  });
  await step(5, 'LED retrofit, publish solicitation', async () => {
    await search('LED retrofit for the ice rink');
    await p.locator('a:has-text("Build it")').click(); await p.waitForSelector('text=Draft solicitation');
    await p.locator('button:has-text("Publish")').click(); await p.waitForURL(/\/solicitations$/);
    return 'options ' + (await ledgerOpts()).join(',');
  });
  await step(6, 'Supplier upload: State office supplies', async () => {
    await role('Supplier'); await p.goto(B + '/contracts/upload?as=supplier'); await p.waitForTimeout(1200);
    await p.locator('button:has-text("State office supplies")').click();
    await p.waitForSelector('text=Accept all above 90%', { timeout: 60000 });
    const two = p.locator('tr:has-text("Two prices")').first();
    if (await two.count()) { const row = p.locator('tr', { has: p.locator('text=Looks right') }).filter({ hasText: '' }); }
    // fix the two-price row: accept its first price
    const flagged = await p.locator('text=/Two prices in one cell/').count();
    if (flagged) {
      const idx = await p.evaluate(() => { const rows=[...document.querySelectorAll('tbody tr')]; return rows.findIndex(r => /Two prices/.test(r.innerText)); });
      await p.locator('tbody tr').nth(idx - 1).locator('button:has-text("Looks right")').click();
    }
    const merges = p.locator('button:has-text("Merge into row")'); const m = await merges.count(); for (let i = 0; i < m; i++) await merges.first().click();
    await p.locator('button:has-text("Accept all above 90%")').click();
    const pub = p.locator('button:has-text("Publish")').last(); const label = await pub.innerText();
    await pub.click(); await p.waitForTimeout(2500);
    const body = await p.locator('main').innerText();
    return `${label}; two-price fixed: ${flagged > 0}; merged ${m}; after: ${(body.match(/\d+ items? listed[^.\n]*/i) || body.match(/\d+[^.\n]{0,30}attention/i) || ['(no summary found)'])[0]}`;
  });
  await step(7, 'Supplier insights, list in Harper, PO financing, review reply', async () => {
    await p.goto(B + '/supplier?tab=insights'); await p.waitForTimeout(1000);
    const led = await p.locator('text=/LED/').count();
    await p.goto(B + '/supplier'); await p.waitForTimeout(800);
    await p.locator('button:has-text("City marketplaces")').click(); await p.waitForTimeout(500);
    await p.locator('div:has-text("Harper County") >> button:has-text("List here")').first().click(); await p.waitForTimeout(600);
    await p.locator('button:has-text("Apps")').click(); await p.waitForTimeout(500);
    await p.locator('div:has-text("PO financing") >> button:has-text("Get started")').first().click(); await p.waitForTimeout(600);
    await p.locator('button:has-text("Reviews")').click(); await p.waitForTimeout(500);
    await p.locator('input[placeholder^="Respond"]').first().fill('Thank you, glad the chairs worked out.'); await p.locator('button:has-text("Respond")').first().click(); await p.waitForTimeout(600);
    return `LED in insights: ${led > 0} · options ${(await ledgerOpts()).join(',')}`;
  });
  await step(8, 'Ledger totals: all ten options', async () => {
    const o = await ledgerOpts(); if (o.length < 10) throw new Error('only options ' + o.join(','));
    return o.join(',');
  });
  await step(9, 'Crested Butte laptops: co-ops it is on, a catalog co-op it could join, ask purchasing', async () => {
    await role('Buyer'); await agency('Town of Crested Butte'); await search('laptops for the town hall');
    await openFold('coops'); const sec = p.locator('#coops'); const txt = await sec.innerText();
    // Colorado signed NASPO's addendum for Dell 23004 (not Apple 23003), and Sourcewell's roster lists the town.
    const [on, join] = txt.split("Co-ops you could join");
    if (!/23004/.test(on) || !/Sourcewell/.test(on)) throw new Error('Dell 23004 and Sourcewell should be under Co-ops you\'re on');
    if (!/Equalis/.test(join)) throw new Error('no catalog co-op under Co-ops you could join');
    // Crested Butte is a real town, so an account that isn't its staff can't confirm its co-ops, and the page says why.
    const before = errors.length;
    await sec.locator('button:has-text("Confirm")').first().click(); await sec.locator('text=Confirm your email address first').waitFor({ timeout: 15000 });
    // The browser logs that one refusal as a failed request.
    const logged = errors.splice(before); errors.push(...logged.filter((e) => !/status of 400/.test(e)));
    await p.locator('#coops li:has-text("Equalis") button:has-text("Ask purchasing")').first().click(); await p.waitForTimeout(800);
    await role('Procurement'); await p.goto(B + '/procurement'); await p.waitForTimeout(1000);
    const req = await p.locator('text=Requests to join a co-op contract').count();
    const equalis = await p.locator('text=/Equalis Group COG-/').count();
    return `join request on procurement page: ${req > 0}, for an Equalis catalog contract: ${equalis > 0}`;
  });
  await step(10, 'Harmon Lake register + vests', async () => {
    await p.goto(B + '/procurement/setup'); await p.waitForTimeout(800); await agency('Harmon Lake Township'); await p.goto(B + '/procurement/setup'); await p.waitForTimeout(1000);
    // Harmon Lake is invented, so any account can add a co-op for it, and take it off again.
    const added = await p.evaluate(() => fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'setMembership', coopId: 'coop_sourcewell', op: 'add' }) }).then((r) => r.status));
    if (added !== 200) throw new Error('Harmon Lake could not add a co-op');
    await p.evaluate(() => fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ action: 'setMembership', coopId: 'coop_sourcewell', op: 'remove' }) }));
    await p.locator('button:has-text("Try the sample register")').click(); await p.waitForSelector("text=couldn't be read");
    const rep = await p.locator("text=/added, \\d+ couldn't be read/").innerText();
    await role('Buyer'); await search('bulletproof vests for patrol');
    const own = await p.locator('#own-contracts').innerText();
    return `${rep} · own contract first: ${/body armor/i.test(own)}`;
  });
  await step(11, 'Harmon Lake free tier: 5th RFP, 6th blocked, Euna handoff', async () => {
    await search('LED retrofit for the ice rink'); await p.locator('a:has-text("Build it")').click(); await p.waitForSelector('text=Draft solicitation');
    await p.locator('button:has-text("Publish")').click(); await p.waitForURL(/\/solicitations$/);
    await search('LED retrofit for the ice rink'); await p.locator('a:has-text("Build it")').click(); await p.waitForSelector('text=Draft solicitation'); await p.waitForTimeout(800);
    const limit = await p.locator('text=/used all 5 free RFPs/').count();
    await p.goBack(); await p.waitForTimeout(2000); await p.locator('button:has-text("Send it over")').click(); await p.waitForTimeout(800);
    const sent = await p.locator('text=/Sent to Euna/').count();
    return `limit shown: ${limit > 0} · Euna handoff: ${sent > 0}`;
  });
  await step(12, 'Riverbend cart, hand off, send back, revise, approve, reconcile', async () => {
    await agency('City of Riverbend'); await search('40 folding tables for the Eastside rec center, delivered before March');
    const tiles = p.locator('#options > div');
    await tiles.filter({ hasText: 'Riverside Office Supply' }).locator('button:has-text("Add to cart")').first().click(); await p.waitForTimeout(600);
    await tiles.filter({ hasText: 'Folding table, 6 ft, commercial' }).locator('button:has-text("Add to cart")').first().click(); await p.waitForTimeout(600);
    await p.goto(B + '/cart'); await p.waitForTimeout(1200);
    const split = await p.locator('aside').innerText();
    await p.locator('button:has-text("Hand this cart")').click(); await p.locator('button:has-text("Hand off")').click(); await p.waitForTimeout(600);
    await p.locator('button:has-text("Send for approval")').click(); await p.waitForTimeout(800);
    await role('Procurement'); await p.goto(B + '/procurement'); await p.waitForTimeout(1000);
    await p.locator('button:has-text("Send back")').first().click(); await p.locator('input[placeholder^="Why"]').fill('Use the state contract for the 6 ft tables'); await p.locator('form button:has-text("Send back")').click(); await p.waitForTimeout(800);
    await role('Buyer'); await p.goto(B + '/cart'); await p.waitForTimeout(800); await p.locator('button[role="tab"]:has-text("Sent back")').click();
    await p.locator('button:has-text("Revise and resubmit")').click(); await p.waitForTimeout(800); await p.locator('button:has-text("Send for approval")').click(); await p.waitForTimeout(800);
    await role('Procurement'); await p.goto(B + '/procurement'); await p.waitForTimeout(1000); await p.locator('button:has-text("Approve and order")').click(); await p.waitForTimeout(1000);
    await p.goto(B + '/procurement/orders'); await p.waitForTimeout(1200);
    const row = p.locator('tbody tr').filter({ hasText: '-PO-' }).first(); const id = (await row.locator('a').first().innerText()).trim();
    for (let i = 0; i < 4; i++) { await p.locator('tbody tr').filter({ hasText: id }).locator('button').first().click(); await p.waitForTimeout(500); }
    const status = await p.locator('tbody tr').filter({ hasText: id }).innerText();
    return `cart split: ${/PO/.test(split) && /P-card/.test(split)} · ${id} → ${/Reconciled/.test(status) ? 'Reconciled' : status.replace(/\s+/g,' ').slice(0,80)}`;
  });
  await step(13, 'Member list sample, Harmon Lake matched', async () => {
    await p.goto(B + '/coops'); await p.waitForTimeout(1000);
    await p.locator('button:has-text("Try the sample")').click(); await p.waitForSelector('text=/Matched in Agora/');
    const m = await p.locator('text=/Matched in Agora/').innerText();
    await role('Buyer'); await agency('Harmon Lake Township'); await search('laptops');
    await openFold('coops'); const coops = await p.locator('#coops').innerText().catch(() => '');
    return `${m} · Harmon Lake sees Sourcewell as its co-op: ${/Harmon Lake Township's co-ops:[\s\S]*Sourcewell/.test(coops)}`;
  });
  await step(14, 'Find a product: electric vehicles only, no gasoline', async () => {
    await p.goto(B + '/dive'); await p.waitForTimeout(1200);
    const box = p.locator('input[placeholder="Describe what you need"]'); await box.fill('small electric utility vehicle'); await box.press('Enter');
    await p.waitForSelector('text=/\\d+ OF \\d+ MATCH/i', { timeout: 60000 });
    const txt = await p.locator('main').innerText();
    if (/gasoline/i.test(txt)) throw new Error('a gasoline vehicle is on an electric shortlist');
    if (!/Electric/.test(txt)) throw new Error('no electric vehicle on the shortlist');
    return (txt.match(/\d+ OF \d+ MATCH/i) || ['matched'])[0];
  });
  await step(15, 'Ask a contract: agreements listed first, price files get price questions', async () => {
    await p.goto(B + '/ask'); await p.waitForSelector('text=Which contract?'); await p.waitForTimeout(1500);
    const first = await p.locator('main ul button, main li button').first().innerText();
    if (/^[^\n]*\n[^\n]*\nPrice file/.test(first)) throw new Error('a price file leads the list: ' + first.split('\n')[0]);
    await p.locator('#find-contract').fill('R220201'); await p.waitForTimeout(500);
    await p.locator('main button:has-text("R220201")').first().click(); await p.waitForTimeout(800);
    const q = p.locator('button:has-text("What date are these prices from?")');
    if (!(await q.count())) throw new Error('no price-file question offered for a price file');
    await q.click();
    await p.locator('main figcaption').or(p.locator('text=/Nothing in these documents|couldn\'t/i')).first().waitFor({ timeout: 90000 });
    return 'first listed: ' + first.split('\n')[0] + ' · Burke price file answered';
  });
  await step(16, 'Check a quote: the playground sample', async () => {
    await p.goto(B + '/quote-check'); await p.waitForTimeout(1000);
    await p.locator('main button:has-text("sample")').first().click();
    await p.waitForSelector('text=/Lines read/i', { timeout: 90000 });
    const txt = await p.locator('main').innerText();
    return (txt.match(/\d+ of \d+ checked lines[^.\n]*/i) || ['report shown'])[0];
  });
  await step(17, 'Front door: folding tables asked, narrowed, routed, with a way out', async () => {
    await p.goto(B + '/'); await p.waitForTimeout(800);
    await p.locator('input[aria-label="What are you looking to buy?"]').fill('40 folding tables for the rec center'); await p.keyboard.press('Enter');
    await p.waitForSelector('text=/\\d+ OF \\d+ MATCH/i', { timeout: 60000 });
    if (new URL(p.url()).pathname !== '/') throw new Error('a product request left the homepage: ' + p.url());
    const chips = await p.locator('section[aria-label=Shortlist]').innerText();
    if (!/\b40\b/.test(chips)) throw new Error('the quantity in the request was not read');
    if (!/40 × \$[\d,.]+ = \$/.test(chips)) throw new Error('no order total on the cards');
    const skip = p.locator('section[aria-label=Conversation] button:has-text("Skip: show every contract")'); if (await skip.count()) await skip.click();
    // The dive asks a question when the shortlist has enough to split; when the request's own requirements (read by the
    // model) already narrowed it, a filter from the request stands in for the answer.
    const opts = p.locator('section[aria-label=Conversation] div.flex-col > button');
    if (await opts.count()) { await opts.first().click(); await p.waitForTimeout(2500); }
    else if (!(await p.locator('section[aria-label=Shortlist] button[aria-label^="Remove "]').count())) throw new Error('nothing narrowed the shortlist: no question asked and no filter read from the request');
    if (!/[?&]f=/.test(p.url())) throw new Error('the answer is not kept in the address');
    const strip = p.locator('button:has-text("See the options")'); if (await strip.count()) await strip.click();
    const ramp = await p.locator('#none-fit').innerText();
    if (!/Recommended/i.test(ramp) || !/Draft a solicitation/i.test(ramp)) throw new Error('the way out is missing a path or a recommendation');
    await p.locator('button:has-text("Choose this one")').first().click();
    const route = await p.locator('section[aria-label=Route]').innerText();
    if (!/HOW IT.S BOUGHT/i.test(route)) throw new Error('no route for the chosen product');
    await p.locator('section[aria-label=Route] button:has-text("Start the purchase file"), section[aria-label=Route] button:has-text("Plan this purchase")').first().click();
    await p.waitForURL(/\/request\//, { timeout: 60000 });
    return (chips.match(/\d+ OF \d+ MATCH/i) || ['matched'])[0] + ' · ' + (ramp.match(/RECOMMENDED\s+([^\n]+)/i) || ['', 'a path'])[1].trim();
  });

  // ---- The six easy-button requests: each typed on the home page by Riverbend, each ending in one verdict and a packet.
  const call = (body) => p.evaluate((x) => fetch('/api/act', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(x) }).then((r) => r.json()), body);
  const RIVERBEND = { name: 'City of Riverbend', state: 'OR', entity_type: 'municipality', population: 58000 };
  /** The whole verdict card, with its folded rule and runners-up opened. */
  const wholeCard = async (card) => { await card.locator('details').evaluateAll((ds) => ds.forEach((d) => { d.open = true; })); return card.innerText(); };
  /** Type a request on the home page, read the verdict there or on the results page, and open its packet. */
  const easy = async (words, want, { funding, packet = [], pages, step: step_ } = {}) => {
    await call({ action: 'setBuyer', buyer: RIVERBEND });
    await p.goto(B + '/'); const t0 = Date.now();
    await p.locator('input[aria-label="What are you looking to buy?"]').fill(words); await p.keyboard.press('Enter');
    const card = p.locator('[data-verdict]').first();
    await card.or(p.getByRole('button', { name: 'Always ask' })).first().waitFor({ timeout: 60000 });
    const secs = Math.round((Date.now() - t0) / 1000);
    if (secs >= 60) throw new Error(`the verdict took ${secs} seconds`);
    const home = !new URL(p.url()).pathname.startsWith('/request/');
    // The home page and the results page have to give the same answer.
    if (home && !funding && !want.test(await wholeCard(card))) throw new Error('the home page says: ' + (await card.innerText()).slice(0, 200));
    if (home && !/Agora has done this[\s\S]*Drafted the paperwork[\s\S]*One step left/i.test(await card.innerText())) throw new Error('the home page does not show what is done and the step left');
    if (home) { await p.locator('button:has-text("See full results")').click(); await p.waitForURL(/\/request\//, { timeout: 60000 }); }
    // Riverbend asks about its local preference before it ranks some requests.
    const pref = p.getByRole('button', { name: 'No', exact: true }).and(p.locator('button:left-of(button:has-text("Always ask"))')).first();
    await card.or(pref).first().waitFor({ timeout: 60000 }); if (await pref.count()) { await pref.click(); await card.waitFor({ timeout: 60000 }); }
    if (funding) { await card.getByRole('button', { name: funding, exact: true }).click(); await p.waitForTimeout(1500); }
    if ((await p.locator('[data-verdict]').count()) !== 1) throw new Error('not exactly one verdict on the results page');
    const said = await wholeCard(card);
    if (step_ && (await card.locator('[data-step]').getAttribute('data-step')) !== step_) throw new Error('the step left is ' + (await card.locator('[data-step]').innerText()));
    if (!want.test(said)) throw new Error(`the verdict reads: ${said.slice(0, 200)}`);
    await p.locator('a[href$="/packet"]').first().click(); await p.locator('.packet').waitFor({ timeout: 60000 });
    const text = await p.locator('.packet').innerText();
    for (const re of packet) if (!re.test(text)) throw new Error(`the packet is missing ${re}`);
    for (const s of await p.locator('.packet-section').all()) if ((await s.innerText()).trim().split('\n').filter(Boolean).length < 2) throw new Error('an empty section in the packet: ' + (await s.innerText()));
    if (pages) { const n = ((await p.pdf({ preferCSSPageSize: true })).toString('latin1').match(/\/Type\s*\/Page\b(?!s)/g) || []).length; if (n > pages) throw new Error(`the packet prints on ${n} pages`); }
    return `${said.split('\n').filter(Boolean)[1]} in ${secs}s`;
  };
  await step(18, 'EB-1: 40 folding tables, staff can buy', () => easy('40 folding tables for the rec center', /Staff can buy this[\s\S]*\$10,560 from Riverside Office Supply under Riverbend RB-2024-117/, { packet: [/Order 40 folding tables from Riverside Office Supply/, /Every rule on this purchase/, /REQUISITION/, /\[Account code\]/, /Fee on this contract/, /demo/i], pages: 3, step: 'cart' }).then(async (note) => {
    // Page one the decision, page two the proof, page three the requisition. What the requester adds goes onto all of them.
    for (const [k, v] of [['purpose', 'Replaces broken tables'], ['needed_by', 'March 1'], ['deliver_to', '12 Elm Street'], ['account_code', '101-4200']]) await p.locator(`[data-details] input[name=${k}]`).fill(v);
    await p.locator('[data-details] button:text-is("No")').click(); await p.locator('button:has-text("Put them on the memo")').click(); await p.locator('[data-details]').waitFor({ state: 'detached', timeout: 30000 });
    const text = await p.locator('.packet').innerText();
    if (/\[Account code\]|\[Address\]/.test(text) || !/Account code: 101-4200/.test(text) || /Nobody has said/.test(text)) throw new Error('the details did not reach the memo and the requisition');
    const [file] = await Promise.all([p.waitForEvent('download', { timeout: 30000 }), p.locator('button:has-text("Download for Word")').click()]);
    if (!/^memo-.*\.docx$/.test(file.suggestedFilename())) throw new Error('no Word file');
    return note + '; details filled in, and a Word copy';
  }));
  await step(19, 'EB-2: a box of pencils, a quick buy', () => easy('a box of pencils for the front desk', /Staff can buy this[\s\S]*Riverbend lets staff buy under \$10,000[\s\S]*P-card/));
  await step(20, 'EB-3: between the thresholds, three quotes, and a changed threshold changes the verdict', async () => {
    const note = await easy('400 desk fans for the cooling centers', /Needs quotes[\s\S]*Riverbend requires three quotes from \$10,000 to \$50,000[\s\S]*asked and compared/, { packet: [/QUOTE/i, /hasn't used before/i], step: 'quotes' });
    const url = p.url().replace(/\/packet$/, '');
    await p.goto(B + '/procurement/setup'); await p.locator('#buying-rules').waitFor({ timeout: 30000 });
    const rules = (await call({ action: 'purchasePacket', requestId: url.split('/').pop() })).result.verdict.rule;
    const quotes = p.locator('#buying-rules input[name=quote_threshold]'); const was = await quotes.inputValue();
    await p.locator('#buying-rules input[name=quick_buy_limit]').fill('20000'); await quotes.fill('20000'); await p.locator('#buying-rules button:has-text("Save")').click(); await p.locator('#buying-rules [role=status]').waitFor({ timeout: 15000 });
    try { await p.goto(url); await p.locator('[data-verdict]').first().waitFor(); const now = await p.locator('[data-verdict]').first().innerText(); if (!/Staff can buy this/.test(now)) throw new Error('the verdict did not follow the new threshold: ' + now.slice(0, 160)); }
    finally { await call({ action: 'setBuyingRules', rules: null }); }
    return `${note}; ${rules} Raised from ${was} to 20000: staff can buy`;
  });
  await step(21, 'EB-4: the tables on grant money: a warning under the federal threshold, purchasing first over it', async () => {
    const note = await easy('40 folding tables for the rec center', /Staff can buy this[\s\S]*Federal or grant money[\s\S]*\$15,000 federal micro-purchase threshold[\s\S]*FAR 2\.101/, { funding: 'Yes', packet: [/Paid from grant or federal money: Yes/, /FAR 2\.101/] });
    const { request } = (await call({ action: 'createRequest', text: '60 folding tables for the rec center', funding: 'yes' })).result;
    await p.goto(B + '/request/' + request.id); const card = p.locator('[data-verdict]').first(); await card.waitFor({ timeout: 60000 }); const said = await wholeCard(card);
    if (!/Purchasing needs to act first[\s\S]*Federal or grant money[\s\S]*federal clauses/.test(said)) throw new Error('60 tables: ' + said.slice(0, 200));
    return `${note}; 60 tables: purchasing first`;
  });
  await step(22, 'EB-5: nothing covers it, to purchasing with a draft, and a link anyone can read', async () => {
    const note = await easy('a submersible drone for dam inspections', /Goes to purchasing[\s\S]*contracts other governments hold/, { packet: [/SOLICITATION/i, /Contracts other governments hold for this/i], step: 'send' });
    await p.locator('button:has-text("Share by link")').click(); const a = p.locator('a[data-share]'); await a.waitFor({ timeout: 30000 });
    const guest = await b.newContext(); const q = await guest.newPage();
    try {
      await q.goto(await a.getAttribute('href')); await q.locator('.packet').waitFor({ timeout: 30000 });
      const seen = await q.locator('main').innerText();
      if (!/Rehearsal/.test(seen) || !/Not without purchasing/.test(seen)) throw new Error('the shared packet does not say who made it, or lost its verdict');
      if (await q.locator('main textarea, main button:has-text("Share by link")').count()) throw new Error('the shared packet is not read-only');
      const others = await q.evaluate(() => fetch('/api/state').then((r) => r.json()).then((j) => j.db.shares.length + j.db.requests.filter((r) => /submersible/.test(r.raw_text)).length));
      if (others) throw new Error('the guest was sent records that are not theirs');
    } finally { await guest.close(); }
    return note + '; shared link read without an account';
  });
  await step(23, 'EB-6: a co-op Riverbend is not on, purchasing joins first', async () => {
    const note = await easy('LED retrofit for the ice rink', /Purchasing needs to act first[\s\S]*Equalis Group[\s\S]*participation agreement/, { packet: [/Note to purchasing/, /PARTICIPATION AGREEMENT/, /memo/i] });
    const url = p.url();
    await role('Procurement'); await p.goto(url); await p.locator('input[name=signedOn]').waitFor({ timeout: 60000 });
    try {
      await p.locator('input[name=signedOn]').fill('2026-12-01'); await p.locator('input[name=reference]').fill('EQ-100'); await p.locator('button:has-text("Record the agreement")').click();
      await p.locator('[data-agreement]').waitFor({ timeout: 60000 }); const said = await p.locator('.packet').innerText();
      if (!/agreement with Equalis Group is on file/i.test(said) || /isn't open to/.test(said)) throw new Error('the signed agreement did not open the contract: ' + said.slice(0, 200));
    } finally { await call({ action: 'setMembership', coopId: (await p.evaluate(() => fetch('/api/state').then((r) => r.json()).then((j) => j.db.coops.find((c) => c.name === 'Equalis Group').id))), op: 'remove' }); await role('Buyer'); }
    return note + '; the signed agreement opened the contract';
  });

  await step(24, 'EB-7: a grant purchase sent to purchasing, approved from the inbox, and reopened when who pays changes', async () => {
    const { request } = (await call({ action: 'createRequest', text: '60 folding tables for the rec center', funding: 'yes' })).result;
    await p.goto(B + `/request/${request.id}/packet`); await p.locator('.packet').waitFor({ timeout: 30000 });
    if (!/Federal clauses in the contract/.test(await p.locator('.packet').innerText())) throw new Error('the packet has no federal clauses section');
    await p.locator('textarea[name=purchasing-note]').fill('The grant closes in March.'); await p.locator('button:has-text("Send to purchasing")').click();
    await p.locator('[data-review=waiting]').waitFor({ timeout: 30000 });
    await p.goto(B + '/procurement'); const row = p.locator('[data-inbox] >> text=The grant closes in March.'); await row.first().waitFor({ timeout: 30000 });
    await p.locator(`[data-inbox] a[href="/request/${request.id}/packet"]`).click();
    await p.locator('textarea[name=purchasing-note]').fill('Terms confirmed with the supplier.'); await p.locator('button:text-is("Approve")').click();
    await p.locator('[data-review=approved]').waitFor({ timeout: 30000 });
    await p.goto(B + '/request/' + request.id); const said = p.locator('[data-review=approved]'); await said.waitFor({ timeout: 60000 });
    if (!/Terms confirmed with the supplier/.test(await said.innerText())) throw new Error('the requester does not see the reply');
    await call({ action: 'setFunding', requestId: request.id, answer: 'no' });
    const again = (await call({ action: 'purchasePacket', requestId: request.id })).result.purchasing;
    if (again.decision) throw new Error('a new answer on who pays kept the old approval');
    return 'sent, answered and read back; a new funding answer reopened it';
  });

  await step(25, 'EB-8: quotes from three suppliers, two by their own links and one written down, then one chosen', async () => {
    const { request } = (await call({ action: 'createRequest', text: '400 desk fans for the cooling centers', funding: 'no' })).result;
    await p.goto(B + `/request/${request.id}/quotes`); await p.locator('input[name=supplier]').waitFor({ timeout: 60000 });
    for (const box of await p.locator('ul input[type=checkbox]:checked').all()) await box.uncheck({ force: true });
    for (const name of ['Rehearsal Fans', 'Rehearsal Air', 'Rehearsal Breeze']) { await p.locator('input[name=supplier]').fill(name); await p.keyboard.press('Enter'); }
    await p.locator('button:has-text("Make the suppliers")').click(); await p.locator('[data-link]').first().waitFor({ timeout: 30000 });
    const links = await p.locator('[data-link]').evaluateAll((xs) => xs.map((x) => x.dataset.link));
    if (links.length !== 3) throw new Error(`${links.length} links for three suppliers`);
    const guest = await b.newContext(); const q = await guest.newPage(); q.on('pageerror', (e) => errors.push(e.message));
    try {
      for (const [i, price] of [[0, '31'], [1, '29.50']]) {
        await q.goto(links[i]); await q.locator('input[name=unitPrice]').fill(price); await q.locator('input[name=name]').fill('Sam Seller'); await q.locator('button:has-text("Send the quote")').click();
        await q.locator('text=Your quote is in').waitFor({ timeout: 30000 });
        if (/Rehearsal Fans/.test(await q.locator('main').innerText()) && i) throw new Error("a supplier can see another's name");
      }
    } finally { await guest.close(); }
    await p.reload(); await p.locator('tr[data-ask="Rehearsal Breeze"] button:has-text("Write down a quote")').click();
    await p.locator('input[name=unitPrice]').fill('33'); await p.locator('button:has-text("Save the quote")').click();
    await p.locator('text=3 of 3 quotes in').waitFor({ timeout: 30000 });
    await p.locator('tr[data-ask="Rehearsal Air"] button:text-is("Choose")').click(); await p.locator('button:has-text("Choose this quote")').click();
    await p.locator('a:has-text("Open the purchase packet")').click(); await p.locator('.packet').waitFor({ timeout: 60000 }); const text = await p.locator('.packet').innerText();
    for (const re of [/\bYes\. Three quotes are in/, /Three quotes are in with a price, and Rehearsal Air's comes to \$11,800/, /Rehearsal Breeze/, /Supplier: Rehearsal Air/, /None\. Bought on quotes/]) if (!re.test(text)) throw new Error(`the packet is missing ${re}`);
    return 'three answers compared, the lowest chosen, and the requisition names it';
  });

  await step(26, 'PB-1: past spending checked against usable contracts, and the contracts ending within a year', async () => {
    await p.goto(B + '/spend-check'); await p.locator('button:has-text("Try sample purchases"):not([disabled])').click();
    const report = p.locator('[data-spend]'); await report.waitFor({ timeout: 60000 }); const said = await report.innerText();
    for (const re of [/no contract named/, /Another supplier has a contract for this/, /Paid more than a contract price on file/, /Riverside Office Supply/, /a credit or refund/]) if (!re.test(said)) throw new Error(`the report is missing ${re}`);
    if (/Sample Person/.test(said)) throw new Error('a cardholder name reached the page');
    await p.goto(B + '/procurement'); const radar = p.locator('[data-renewals]'); await radar.waitFor({ timeout: 60000 });
    if (!/RB-2023-042/.test(await radar.innerText())) throw new Error("Riverbend's custodial contract is not among the renewals");
    // The email and the memo for the first of them, for a replacement and then for a solicitation.
    await radar.locator('a:has-text("Write the email and the memo")').first().click(); const memo = p.locator('[data-brief]'); await memo.waitFor({ timeout: 60000 });
    const subject = memo.locator('input').first(); if (!/^Decision needed: .* contract ends on /.test(await subject.inputValue())) throw new Error('the renewal email has no subject');
    for (const re of [/RB-2023-042/, /Can the agency use the replacement\?/, /Not confirmed/, /the scopes have not been compared/]) if (!re.test(await memo.innerText())) throw new Error(`the renewal memo is missing ${re}`);
    const [doc] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), memo.locator('button:has-text("Download for Word")').click()]);
    if (!/Can the agency use the replacement\?[\s\S]*Competitively awarded/.test((await require('mammoth').extractRawText({ path: await doc.path() })).value)) throw new Error('the renewal document is missing the check');
    await p.locator('label:has-text("A new solicitation") input').check(); await p.locator('h1:has-text("Agree to start a solicitation")').waitFor({ timeout: 60000 });
    await role('Buyer');
    return 'spending grouped, one price compared, renewals listed, and a memo written for one';
  });

  await step(27, 'PB-2: a computed price: list less the contract discount, said to be computed, with the supplier to confirm it first', async () => {
    await call({ action: 'setBuyer', buyer: { name: 'Harmon Lake Township', state: 'NJ', entity_type: 'municipality', population: 9000 } });
    try {
      const { result } = await call({ action: 'createRequest', text: '10 commercial bike racks', funding: 'no' });
      await p.goto(B + '/request/' + result.request.id); await p.locator('[data-verdict]').first().waitFor({ timeout: 60000 });
      const said = await p.locator('body').innerText();
      for (const re of [/Staff can buy this/, /to confirm the price before ordering/, /The price is computed/, /less 1% for Kay Park Recreation \(contract line \d+\)/]) if (!re.test(said)) throw new Error(`the page is missing ${re}`);
      if (/No contract covers this yet/.test(said)) throw new Error('the page says no contract covers it, under a verdict that says one does');
      return 'bought on a computed price, with both figures shown';
    } finally { await call({ action: 'setBuyer', buyer: RIVERBEND }); }
  });

  await step(28, 'PB-3: notes in, an email and a Word document out, rewritten for another reader', async () => {
    await p.goto(B + '/'); await p.locator('a:has-text("Turn them into an email")').click(); await p.locator('#brief-notes').waitFor({ timeout: 60000 });
    await p.locator('#brief-notes').fill('Following up from Tuesday.\nThe rec center needs folding tables before the June camps. The old ones are cracked.');
    await p.locator('input[type=file]').setInputFiles({ name: 'budget.eml', mimeType: 'message/rfc822', buffer: Buffer.from('From: Parks\r\nSubject: Budget\r\n\r\nParks set aside money for tables this year.') });
    await p.locator('button:has-text("Write the email and document"):not([disabled])').click();
    await p.locator('[data-question=quantity] input').waitFor({ timeout: 90000 }); await p.locator('[data-question=quantity] input').fill('40'); await p.locator('button:has-text("Continue"):not([disabled])').click();
    const brief = p.locator('[data-brief]'); await brief.waitFor({ timeout: 90000 });
    const email = p.locator('section[aria-label=Email]'); const body = await email.locator('textarea').inputValue();
    for (const re of [/\$10,560/, /\[Your name|Rehearsal|Thank/]) if (!re.test(body)) throw new Error(`the email is missing ${re}`);
    if (body.split(/\s+/).length > 160) throw new Error('the email is too long');
    const link = await email.locator('a:has-text("Open in an email app")').getAttribute('href');
    if (!link.startsWith('mailto:?subject=') || !decodeURIComponent(link).includes('$10,560')) throw new Error('the email app would open without the email');
    // The draft holds the email and the document together. It opens unsent and names nobody.
    const [draft] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.locator('button:has-text("draft with the document attached")').click()]);
    const eml = require('fs').readFileSync(await draft.path(), 'latin1'); const pieces = eml.split('--agora-brief-7f3a1c9e');
    const inside = (piece) => Buffer.from(piece.split('\r\n\r\n')[1], 'base64');
    if (!/\.eml$/.test(draft.suggestedFilename()) || !/^X-Unsent: 1\r$/m.test(eml) || !inside(pieces[1]).toString('utf8').includes('$10,560')) throw new Error('the draft is missing the email');
    if (!/\$10,560/.test((await require('mammoth').extractRawText({ buffer: inside(pieces[2]) })).value)) throw new Error('the draft is missing the document');
    await p.locator('textarea[aria-label=Situation]').fill('The rec center opens its June camps with tables it can trust.');
    const [file] = await Promise.all([p.waitForEvent('download', { timeout: 60000 }), p.locator('button:has-text("Download for Word")').click()]);
    const { value: doc } = await require('mammoth').extractRawText({ path: await file.path() });
    for (const re of [/decision brief/, /tables it can trust/, /\$10,560/, /RB-2024-117/, /What is not known/, /Sources/]) if (!re.test(doc)) throw new Error(`the document is missing ${re}`);
    await p.locator('button:has-text("Finance")').click(); await p.locator('button[aria-pressed=true]:has-text("Finance")').waitFor({ timeout: 90000 });
    await p.locator('[data-brief] h1:has-text("Confirm the money is available")').waitFor({ timeout: 30000 });
    await p.reload(); await p.locator('[data-brief]').waitFor({ timeout: 60000 });
    return 'one question asked, an email with the cost, a draft with the document attached, a Word file with an edit in it, and a rewrite for finance';
  });

  await step(29, 'PB-4: the rules on a purchase, layer by layer, and a policy read and looked over', async () => {
    // The worked examples: one opens as a memo that says it is an example.
    // Can the City of Aurora buy this chair? From a person's own words, with the ways its rules allow.
    await p.goto(B + '/'); await p.locator('input[name=q]').first().fill('hey, I want to buy this chair for the City of Aurora, Colorado'); await p.keyboard.press('Enter');
    await p.locator('h2:has-text("Yes, if it costs under $25,000")').first().waitFor({ timeout: 60000 }); await p.locator('[data-ways]:has-text("Under $25,000, department buys")').waitFor({ timeout: 30000 });
    await p.goto(B + '/rules/co'); await p.locator('main a:has-text("City of Aurora")').first().click(); await p.waitForURL(/\/rules\/co\/city-of-aurora/, { timeout: 30000 });
    await p.locator('input[name=item]').fill('catering'); await p.locator('input[name=cost]').fill('30000'); await p.locator('[data-ask-rules] button').click(); await p.locator('[data-route-answer]:has-text("Yes")').waitFor({ timeout: 30000 });
    // What can I buy? One purchase by address, then the agency this browser named is the one it opens on.
    await p.goto(B + '/what-can-i-buy?who=co.city-of-aurora&item=office%20chairs&cost=20000&grant=1'); await p.locator('[data-lane=federal][data-decides]').waitFor({ timeout: 30000 });
    await p.goto(B + '/what-can-i-buy?who=tx.city-of-dallas'); await p.locator('[data-buy-ladder] li:has-text("Over $300,000"):has-text("City council")').waitFor({ timeout: 30000 });
    await p.locator('[data-every-rule]').click(); await p.locator('[data-topic=contract]').click(); await p.locator('[data-rule="policy:dallas-coop"]').waitFor({ timeout: 30000 });
    // The rules explorer: a metro area side by side, then a rule looked up in everyday words.
    await p.goto(B + '/what-can-i-buy/rules?region=dallas-fort-worth&cost=75000'); await p.locator('[data-region-spread]:has-text("different ways")').waitFor({ timeout: 30000 });
    await p.locator('#rule-who').selectOption('tx.dallas-county'); await p.locator('#rule-q').fill('piggyback'); await p.locator('[data-rule-search] button').click(); await p.locator('[data-rule="policy:dc-coop"]').waitFor({ timeout: 30000 }); await p.goto(B + '/what-can-i-buy?who=tx.city-of-dallas');
    await p.locator('[data-keep-agency]').click(); await p.waitForURL(/what-can-i-buy$/, { timeout: 30000 }); await p.locator('[data-buy-head]:has-text("The City of Dallas can buy up to $3,000")').waitFor({ timeout: 30000 });
    await p.goto(B + '/examples'); if (await p.locator('[data-example]').count() !== 6) throw new Error('six examples expected');
    await p.locator('[data-example=dallas-county]').click(); await p.locator('[data-example-note]:has-text("not a real request")').waitFor({ timeout: 30000 });
    if (!/by vote/.test(await p.locator('[data-memo]').first().innerText())) throw new Error('the Dallas County memo names no vote');
    await p.goto(B + '/rules/policy?for=Dallas%20County&state=TX&amount=75000&coop=1&grant=0'); const answer = p.locator('[data-rules-answer]');
    await answer.locator('text=Commissioners Court').waitFor({ timeout: 60000 });
    for (const re of [/The contract covers the bidding/, /The stricter figure governs/, /doesn't replace the vote/, /Form 1295/, /not customers/]) if (!re.test(await p.locator('main').innerText())) throw new Error(`the page is missing ${re}`);
    await p.locator('details:has-text("Read the words") summary').first().click(); await p.locator('blockquote:has-text("formal competitive solicitation")').first().waitFor({ timeout: 10000 });
    await p.locator('#rules-amount').fill('20000'); await p.locator('[role=group]:has-text("co-op contract") button:has-text("No")').click();
    await answer.locator('h2:text-is("Quotes")').waitFor({ timeout: 10000 });
    if (!/amount=20000&coop=0/.test(p.url())) throw new Error('the address does not hold the question');
    // Without a model on this server, the reading is stood in for: what the page does with one is what is tested.
    const words = 'Any purchase exceeding $15,000 shall be made by sealed competitive bids.';
    const policy = { agency: 'Dallas County', state: 'TX', read_on: '2026-12-25', missing: ['The amount where quotes start.'], notes: [], rules: [{ id: 'read-1', kind: 'formal', from: 15000, above: true, text: 'Over $15,000, the policy calls for a formal bid or proposal.', quote: words, source: { label: 'Pasted text', url: null, dated: null, how: 'upload' } }] };
    await p.route('**/api/rules', (r) => r.fulfill({ status: 202, json: { job: 'x' } })); await p.route('**/api/rules?job=*', (r) => r.fulfill({ json: { status: 'done', result: { reading: 'x', policy, log_id: null } } }));
    await p.route('**/api/state*', async (r) => { const res = await r.fetch(); r.fulfill({ response: res, json: { ...(await res.json()), llm: true } }); });
    try {
      await p.reload(); await p.locator('button:has-text("Attach or paste one")').click(); await p.locator('#policy-text').fill(words); await p.locator('button:text-is("Read it")').click();
      await answer.locator('h2:text-is("A formal bid")').waitFor({ timeout: 20000 });
      if (!(await p.locator('#read').innerText()).includes(words)) throw new Error('the reading does not show its words');
    } finally { await p.unroute('**/api/rules'); await p.unroute('**/api/rules?job=*'); await p.unroute('**/api/state*'); }
    return 'state, county and co-op rules laid out with their sources, and a pasted policy changed the answer';
  });

  console.log('page errors:', [...new Set(errors)].slice(0, 8));
  await b.close();
  // CI reads the exit code: a failed step or a page error fails the run.
  if (errors.length || results.some((r) => r.startsWith('FAIL'))) process.exit(1);
})();
