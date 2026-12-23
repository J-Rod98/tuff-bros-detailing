import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
const consentCode = readFileSync(new URL('../consent.js', import.meta.url), 'utf8');
const attributionCode = readFileSync(new URL('../attribution.js', import.meta.url), 'utf8');
const ORIGIN = 'https://tuffbrosdetailing.com', CHOICE = 'tuffbros:privacy-choice:v1';
const AD = '/ceramic-coating-little-rock-ar/?utm_source=google&utm_medium=cpc&utm_campaign=spring&gclid=click_1';
const QUOTE = '/?service=ceramic&package=correct-protect#quote';

function storage() { const m = new Map(); return { getItem: k => m.has(k) ? m.get(k) : null, setItem: (k, v) => m.set(k, String(v)), removeItem: k => m.delete(k), map: m }; }
function browser(gpc = false) { return { local: storage(), session: storage(), gpc }; }
// Loads one page with the real consent and attribution scripts.
function open(b, url, referrer = '') {
  const u = new URL(url, ORIGIN), doc = {}, win = {};
  Object.assign(doc, { currentScript: { dataset: {} }, cookie: '', referrer, head: { append() {} }, body: { append() {} },
    createElement: () => ({}), querySelector: () => null,
    addEventListener: (t, f) => { (doc[t] = doc[t] || []).push(f); }, dispatchEvent: e => (doc[e.type] || []).forEach(f => f(e)) });
  const ctx = { document: doc, navigator: { globalPrivacyControl: b.gpc }, localStorage: b.local, sessionStorage: b.session,
    location: { pathname: u.pathname, search: u.search, href: u.href, origin: ORIGIN, hostname: u.hostname, reload() {} },
    URL, URLSearchParams, Event: class { constructor(t) { this.type = t; } },
    addEventListener: (t, f) => { (win[t] = win[t] || []).push(f); } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(consentCode, ctx); vm.runInContext(attributionCode, ctx);
  return {
    choose(choice) { b.local.setItem(CHOICE, JSON.stringify({ choice, at: Date.now() })); (win.storage || []).forEach(f => f({ key: CHOICE })); },
    click(href) { let h = href; const a = { getAttribute: () => h, setAttribute: (_, v) => { h = v; } }; (doc.click || []).forEach(f => f({ target: { closest: () => a } })); return h; },
    read: () => ctx.TuffAttribution.read()
  };
}

test('ad tags survive when the visitor accepts on a later page', () => {
  const b = browser(); const next = open(b, AD, 'https://www.google.com/').click(QUOTE);
  assert.match(next, /gclid=click_1/); assert.match(next, /tb_landing=%2Fceramic-coating-little-rock-ar%2F/); assert.match(next, /#quote$/);
  assert.equal(b.local.map.size, 0, 'nothing stored before a choice');
  const form = open(b, next, ORIGIN + AD); form.choose('accept');
  const saved = form.read();
  assert.equal(saved.gclid, 'click_1'); assert.equal(saved.utm_campaign, 'spring');
  assert.equal(saved.landing_page, '/ceramic-coating-little-rock-ar/'); assert.equal(saved.tb_landing, undefined);
});

test('a new ad click replaces an earlier visit that had no tags', () => {
  const b = browser(); open(b, '/quote-received/', ORIGIN + '/').choose('accept');
  const saved = open(b, AD, 'https://www.google.com/').read();
  assert.equal(saved.gclid, 'click_1'); assert.equal(saved.landing_page, '/ceramic-coating-little-rock-ar/');
});

test('declining sends nothing even when tags are already in the address', () => {
  const b = browser(); const next = open(b, AD).click(QUOTE);
  const form = open(b, next); form.choose('reject');
  assert.equal(Object.keys(form.read()).length, 0); assert.equal(b.local.map.has('tuffBrosFirstTouchV1'), false);
});

test('links are not decorated after a decline, under a privacy signal, or once tracking is on', () => {
  const declined = browser(); const p = open(declined, AD); p.choose('reject'); assert.equal(p.click(QUOTE), QUOTE);
  assert.equal(open(browser(true), AD).click(QUOTE), QUOTE);
  const accepted = browser(); const q = open(accepted, AD); q.choose('accept'); assert.equal(q.click(QUOTE), QUOTE);
});

test('same-page, outside, phone and untagged links are left alone', () => {
  const p = open(browser(), AD);
  for (const href of ['#quote', '/ceramic-coating-little-rock-ar/#ceramic-menu', 'https://www.google.com/maps', 'tel:+15015004306', '/.netlify/functions/os-event']) assert.equal(p.click(href), href);
  assert.equal(open(browser(), '/?service=ceramic').click('/book/'), '/book/');
});

test('a forged landing page is ignored and an untagged carry is not trusted', () => {
  const b = browser(); const p = open(b, '/?gclid=click_9&tb_landing=//evil.example/x'); p.choose('accept');
  assert.equal(p.read().landing_page, '/');
  const c = browser(); const q = open(c, '/?tb_landing=/ceramic-coating-little-rock-ar/'); q.choose('accept');
  assert.equal(q.read().landing_page, '/');
});

test('a visitor who never answers the banner sends and stores nothing, even with tags in the address', () => {
  const b = browser(); const next = open(b, AD, 'https://www.google.com/').click(QUOTE);
  assert.match(next, /gclid=click_1/);
  const form = open(b, next, ORIGIN + AD);
  assert.equal(Object.keys(form.read()).length, 0);
  assert.equal(b.local.map.size, 0); assert.equal(b.session.map.size, 0);
});
