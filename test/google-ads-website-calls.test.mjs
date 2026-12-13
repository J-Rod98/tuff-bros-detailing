import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import test from "node:test";
import {runInNewContext} from "node:vm";

const source = readFileSync(new URL("../google-ads-website-calls.js", import.meta.url), "utf8");
const direct = "tel:+15015004306";
const sms = "sms:+15015004306";
function scenario(search, retained = new Map(), {blocked = false, allowed = true} = {}) {
  const logs = [];
  function anchor(href, text) {
    const data = new Map([["href", href], ["aria-label", text]]);
    return {text: [{nodeValue:text}], getAttribute: data.get.bind(data), setAttribute: data.set.bind(data)};
  }
  const links = [anchor(direct,"Call (501) 500-4306"), anchor(direct,"Call"), anchor(sms,"Text (501) 500-4306"), anchor("tel:+15015550199","Other")];
  const document = {
    addEventListener() {},
    querySelectorAll: (selector) => {
      assert.equal(selector, 'a[href="tel:+15015004306"]');
      return links.filter((link) => link.getAttribute("href") === direct);
    },
    createTreeWalker: (link) => ({nextNode: () => (link._i = (link._i ?? -1) + 1, link.text[link._i] ?? null)})
  };
  runInNewContext(source, {window:{TuffConsent:{allows:()=>allowed},gtag:(...args)=>logs.push(args),location:{search},get sessionStorage() {
    if(blocked) throw new Error("Storage blocked");
    return {getItem:retained.get.bind(retained),setItem:retained.set.bind(retained)};
  }},document,URLSearchParams,NodeFilter:{SHOW_TEXT:4}});
  return {logs, links};
}
test("organic and Facebook visitors keep the original call link and no Ads setup", () => {
  for (const url of ["", "?fbclid=123&utm_source=facebook", "?gclid="]) {
    const {logs,links}=scenario(url);
    assert.equal(logs.length, 0);
    assert.equal(links[0].getAttribute("href"), direct);
  }
});
test("an Ads visit keeps the original call path until a valid forwarding number arrives", () => {
  const saved=new Map();
  const {logs, links} = scenario("?gclid=synthetic",saved);
  assert.deepEqual([...saved.values()],["1"]);
  assert.equal(logs.length,2);
  assert.equal(logs[0][2].allow_ad_personalization_signals,false);
  const config=logs[1][2];
  assert.equal(config.phone_conversion_number,"(501) 500-4306");
  assert.equal(links[0].getAttribute("href"), direct);
  config.phone_conversion_callback("(501) 555-0111","+15015550112");
  assert.equal(links[0].getAttribute("href"), direct);
  config.phone_conversion_callback("(501) 555-0111","5015550111");
  assert.equal(links[0].getAttribute("href"),"tel:+15015550111");
  assert.equal(links[0].getAttribute("aria-label"),"Call (501) 555-0111");
  assert.equal(links[0].text[0].nodeValue,"Call (501) 555-0111");
  assert.equal(links[1].getAttribute("href"),"tel:+15015550111");
  assert.equal(links[2].getAttribute("href"),sms);
  assert.equal(links[3].getAttribute("href"),"tel:+15015550199");
  assert.equal(scenario("",saved).logs.length,2);
  assert.equal(scenario("?wbraid=synthetic",new Map(),{blocked:true}).logs.length,2);
});
test("critical marketing entry points carry the tag but private and checkout routes do not", () => {
  for(const html of ["index.html","book/index.html","mobile-detailing-quote/index.html","full-service-car-detailing-little-rock-ar/index.html","ceramic-coating-little-rock-ar/index.html"]) {
    const page=readFileSync(new URL("../"+html,import.meta.url),"utf8");
    assert.match(page,/google-ads-website-calls\.js\?v=2/);
    assert.match(page,/href="tel:\+15015004306"/);
  }
  for(const html of ["privacy/index.html","gift-cards/thank-you/index.html","appointment/index.html","quote-received/index.html"]) {
    assert.doesNotMatch(readFileSync(new URL("../"+html,import.meta.url),"utf8"), /google-ads-website-calls\.js/);
  }
});

test("declining passes no click ID or Ads config and leaves the regular call link",()=>{const store=new Map();const {logs,links}=scenario("?gclid=synthetic",store,{allowed:false});assert.equal(store.size,0);assert.equal(logs.length,0);assert.equal(links[0].getAttribute("href"),direct);});
