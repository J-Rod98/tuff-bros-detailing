import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import vm from 'node:vm';

const source = readFileSync(new URL('../script.js', import.meta.url), 'utf8');
function initializeQuote(search, pageService, defaultService) {
  const listeners = {};
  const fields = new Map();
  const field = (id) => {
    if (!fields.has(id)) fields.set(id, { value: '', hidden: true, textContent: '', addEventListener(type, handler) { listeners[`${id}:${type}`] = handler; } });
    return fields.get(id);
  };
  for (const id of ['service', 'ceramicInterest', 'ceramicPackage', 'quotePackageSummary', 'submitBtn']) field(id);
  field('ceramicInterest').value = 'No';
  fields.set('quoteForm', { getAttribute(name) { return { 'data-service': pageService, 'data-default-service': defaultService }[name] || null; }, addEventListener(type, handler) { listeners[`quoteForm:${type}`] = handler; } });
  const rows = [{ hidden: false, querySelectorAll() { return [{ value: 'No', disabled: false }]; } }];
  const links = ['protection', 'correct-protect', 'pro', 'made-up'].map((key) => ({ getAttribute() { return key; }, addEventListener(type, handler) { listeners[`${key}:${type}`] = handler; } }));
  const serviceLinks = ['full-detail', 'deep-interior', 'wash-clay-seal'].map((key) => ({ getAttribute() { return key; }, addEventListener(type, handler) { listeners[`${key}:${type}`] = handler; } }));
  const storage = { getItem() { throw new Error('Storage disabled'); }, setItem() { throw new Error('Storage disabled'); } };
  const doc = {
    addEventListener(type, handler) { if (type === 'DOMContentLoaded') handler(); },
    getElementById(id) { return fields.get(id) || null; },
    querySelectorAll(selector) { return selector === '[data-interior-question]' ? rows : selector === '[data-quote-package]' ? links : selector === '[data-quote-service]' ? serviceLinks : []; },
    createElement() { return {}; },
    getElementsByTagName() { return [{ parentNode: { insertBefore() {} } }]; },
    referrer: ''
  };
  const window = { location: { search, pathname: '/', origin: 'https://tuffbrosdetailing.com' }, sessionStorage: storage, fbq() {}, matchMedia() { return { matches: true }; } };
  vm.runInNewContext(source, { document: doc, window, sessionStorage: storage, URL, URLSearchParams });
  return { field, rows, listeners };
}

test('blocked storage still initializes quote submission and ceramic package context', () => {
  const { field, rows, listeners } = initializeQuote('?service=ceramic&package=correct-protect&utm_source=ad');
  assert.equal(typeof listeners['quoteForm:submit'], 'function');
  assert.equal(field('service').value, 'Ceramic Coating');
  assert.equal(field('ceramicInterest').value, 'Yes');
  assert.match(field('ceramicPackage').value, /Correct \+ Protect.*999/);
  assert.equal(field('quotePackageSummary').hidden, false);
  assert.equal(rows[0].hidden, true);
});

test('deep interior intent is selected and changing service clears stale ceramic intent', () => {
  const deep = initializeQuote('?service=deep-interior');
  assert.equal(deep.field('service').value, 'Deep Interior Clean');
  assert.equal(deep.rows[0].hidden, false);
  const ceramic = initializeQuote('?service=ceramic&package=pro');
  ceramic.field('service').value = 'Deep Interior Clean';
  ceramic.listeners['service:change']();
  assert.equal(ceramic.field('ceramicPackage').value, '');
  assert.equal(ceramic.field('quotePackageSummary').hidden, true);
  assert.equal(ceramic.rows[0].hidden, false);
});

test('unrecognized package text cannot populate a quote request', () => {
  const { field } = initializeQuote('?service=ceramic&package=%3Cscript%3E');
  assert.equal(field('ceramicPackage').value, '');
  assert.equal(field('quotePackageSummary').hidden, true);
});

test('wash clay and seal quote links select the service and hide interior questions', () => {
  const { field, rows } = initializeQuote('?service=wash-clay-seal');
  assert.equal(field('service').value, 'Wash, Clay & Seal');
  assert.equal(rows[0].hidden, true);
  assert.equal(field('ceramicPackage').value, '');
});

test('paint correction quote links select the service', () => {
  assert.equal(initializeQuote('?service=paint-correction').field('service').value, 'Paint Correction');
});

test('the ceramic page form stays on ceramic and package buttons pick a listed package', () => {
  const html = readFileSync(new URL('../ceramic-coating-little-rock-ar/index.html', import.meta.url), 'utf8');
  assert.match(html, /<form id="quoteForm"[^>]*data-service="ceramic"/);
  assert.doesNotMatch(html, /href="\/(\?[^"]*)?#quote"/, 'quote buttons stay on the ceramic page');
  const { field, listeners } = initializeQuote('?gclid=abc&utm_source=google', 'ceramic');
  assert.equal(field('service').value, 'Ceramic Coating');
  assert.equal(field('ceramicInterest').value, 'Yes');
  const select = html.match(/<select id="ceramicPackage"[\s\S]*?<\/select>/)[0];
  for (const key of ['protection', 'correct-protect', 'pro']) {
    assert.ok(html.includes(`href="#quote" data-quote-package="${key}"`), key);
    listeners[`${key}:click`]();
    assert.ok(select.includes(`value="${field('ceramicPackage').value}"`), key);
  }
  const before = field('ceramicPackage').value;
  listeners['made-up:click']();
  assert.equal(field('ceramicPackage').value, before);
  assert.equal(initializeQuote('?service=full-detail', 'ceramic').field('service').value, 'Ceramic Coating');
});

test('the ceramic page form sends the same tracking and consent fields as the homepage form', () => {
  const names = (path) => {
    const html = readFileSync(new URL('../' + path, import.meta.url), 'utf8');
    const form = html.match(/<form id="quoteForm"[\s\S]*?<\/form>/)[0];
    return new Set([...form.matchAll(/ name="([^"]+)"/g)].map((m) => m[1]));
  };
  const home = names('index.html'), ceramic = names('ceramic-coating-little-rock-ar/index.html');
  // Pet hair and odor are interior questions; everything else must match.
  assert.deepEqual([...home].filter((name) => !ceramic.has(name)).sort(), ['_subject', 'odor', 'petHair'].filter((n) => !ceramic.has(n)).sort());
});

test('pages ad visitors land on lead with main packages, not maintenance prices', () => {
  const read = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');
  const cities = ['north-little-rock', 'little-rock', 'sherwood', 'maumelle', 'jacksonville', 'conway', 'cabot', 'bryant', 'benton'].map((c) => `service-areas/${c}-ar/index.html`);
  for (const path of ['mobile-detailing-little-rock-ar/index.html', 'interior-detailing-little-rock-ar/index.html', 'full-service-car-detailing-little-rock-ar/index.html', ...cities]) {
    assert.doesNotMatch(read(path), /\$(75|80|95|105|150)\b/, path);
  }
  const home = read('index.html');
  const fold = home.match(/<details class="maint-details" id="maintenance">[\s\S]*?\n    <\/details>/)[0];
  for (const key of ['basic-in-out', 'quick-interior', 'basic-wash-wax']) assert.ok(fold.includes(`/book/?service=${key}&amp;returning=1`), key);
  const outside = home.replace(fold, '');
  // The one-time fold is left out here: its $145 is a real one-time price that matches a maintenance one.
  const oneTime = home.match(/<details class="maint-details" id="one-time">[\s\S]*?\n    <\/details>/)[0];
  assert.doesNotMatch(oneTime, /from \$(75|80|95|105|150|180|230)\b/);
  assert.doesNotMatch(outside.replace(oneTime, ''), /from \$(80|95|105|145|150)\b|\$75-|visits from \$75|Wax from \$75/);
  // One-time basic prices sit in their own fold, below every main package.
  assert.ok(outside.indexOf('id="one-time"') > outside.indexOf('<h3>Ceramic Coating</h3>'));
  assert.ok(outside.indexOf('<h3>Full Detail Package</h3>') < outside.indexOf('<h3>Interior Detailing</h3>'));
});

const readPage = (path) => readFileSync(new URL('../' + path, import.meta.url), 'utf8');

test('each ad funnel page has its own quote form with its service already chosen', () => {
  const paint = readPage('paint-correction-little-rock-ar/index.html');
  assert.match(paint, /<form id="quoteForm"[^>]*data-service="paint-correction"/);
  assert.match(paint, /name="service" id="service" value="Paint Correction"/);
  assert.doesNotMatch(paint, /href="\/(\?[^"]*)?#quote"/);
  assert.equal(initializeQuote('?gclid=abc', 'paint-correction').field('service').value, 'Paint Correction');

  const regular = readPage('mobile-detailing-quote/index.html');
  assert.match(regular, /<form id="quoteForm"[^>]*data-default-service="full-detail"/);
  assert.match(regular, /<meta name="robots" content="noindex, follow">/);
  const options = [...regular.match(/<select id="service"[\s\S]*?<\/select>/)[0].matchAll(/<option(?: value="([^"]*)")?>([^<]*)/g)].map((m) => (m[1] ?? m[2]).replace('&amp;', '&'));
  const start = initializeQuote('?gclid=abc', '', 'full-detail');
  assert.equal(start.field('service').value, 'Full Detail');
  for (const key of ['full-detail', 'deep-interior', 'wash-clay-seal']) {
    assert.ok(regular.includes(`href="#quote" data-quote-service="${key}"`), key);
    start.listeners[`${key}:click`]();
    assert.ok(options.includes(start.field('service').value), key);
  }
  assert.equal(initializeQuote('?service=deep-interior', '', 'full-detail').field('service').value, 'Deep Interior Clean');
});

test('ad funnel pages load the shared tracking, consent and quote scripts', () => {
  for (const path of ['mobile-detailing-quote/index.html', 'ceramic-coating-little-rock-ar/index.html', 'paint-correction-little-rock-ar/index.html']) {
    const html = readPage(path);
    for (const src of ['/attribution.js?v=5', '/consent.js?v=3', '/os-client.js?v=5', '/script.js?v=18', '/google-ads-website-calls.js?v=2']) assert.ok(html.includes(`src="${src}"`), path + ' ' + src);
    assert.equal(html.match(/id="quoteForm"/g).length, 1, path);
    assert.match(html, /name="_gotcha"/);
    assert.doesNotMatch(html, /gift-cards\/">Gift Cards<\/a>\n      <a/, path + ' top menu');
  }
});

test('pages use the current review count and no coating brand or old lifespan', () => {
  const root = new URL('../', import.meta.url);
  const pages = readdirSync(root, { recursive: true }).filter((path) => path.endsWith('.html') && !path.includes('node_modules'));
  assert.ok(pages.length > 30);
  for (const path of pages) assert.doesNotMatch(readPage(path), /gyeon|pure evo|36 (Google )?Reviews|up to 3 years/i, path);
});

test('every ad page form accepts a vehicle without its year but not a blank one', () => {
  for (const path of ['mobile-detailing-quote/index.html', 'ceramic-coating-little-rock-ar/index.html', 'paint-correction-little-rock-ar/index.html']) {
    const input = readPage(path).match(/<input[^>]*id="vehicle"[^>]*>/)[0];
    const pattern = new RegExp(`^(?:${input.match(/pattern="([^"]*)"/)?.[1] ?? '.*'})$`, 'v');
    for (const value of ['Honda Accord', '2020 Honda Accord', 'F-150', 'Accord 2020']) assert.match(value, pattern, path);
    assert.match(input, / required>/, path);
  }
});
