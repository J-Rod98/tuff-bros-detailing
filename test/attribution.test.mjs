import test from 'node:test';import assert from 'node:assert/strict';import vm from 'node:vm';import {readFileSync} from 'node:fs';
import {attribution} from '../netlify/functions/lib/os-bridge.mjs';
const code=readFileSync(new URL('../attribution.js',import.meta.url),'utf8');
function arrive(search,storage=new Map(),blocked=false,path='/',allowed=true){const sessionStorage={getItem:k=>{if(blocked)throw Error('blocked');return storage.get(k);},setItem:(k,v)=>{if(blocked)throw Error('blocked');storage.set(k,v);}};const context={window:{TuffConsent:{allows:()=>allowed}},document:{referrer:'',querySelectorAll:()=>[],addEventListener(){}},URLSearchParams,localStorage:sessionStorage,sessionStorage,location:{search,pathname:path}};vm.runInNewContext(code,context);return context.window.TuffAttribution.read();}
test('paid click attribution persists through untagged navigation without leaking query strings',()=>{const store=new Map();arrive('?utm_source=google&utm_medium=cpc&utm_campaign=123&gclid=click_1',store,false,'/ceramic/');const saved=arrive('',store,false,'/');assert.equal(saved.gclid,'click_1');const bridged=attribution(saved);assert.equal(bridged.medium,'cpc');assert.equal(bridged.campaign,'123');assert.equal(bridged.landingPath,'/ceramic/');});
test('a subsequent tagged touch cannot overwrite the first touch',()=>{const store=new Map();arrive('?gclid=paid_click&utm_campaign=123',store);const saved=arrive('?utm_source=facebook&utm_medium=social',store);assert.equal(saved.gclid,'paid_click');assert.equal(saved.utm_campaign,'123');assert.equal(saved.utm_source,undefined);});
test('blocked storage still captures current arrival and placeholders stay unknown',()=>{assert.equal(arrive('?wbraid=click_2',new Map(),true).wbraid,'click_2');assert.equal(attribution({utm_source:'not_set',utm_campaign:'not_set'}).source,'unknown');assert.equal(attribution({gclid:'click_1'}).medium,'cpc');assert.equal(attribution({gclid:'<script>'}).gclid,'script');});

test('campaign and ad identifiers travel together and unexpanded macros stay absent',()=>{
 const store=new Map();
 arrive('?utm_source=fb&utm_medium=paid_social&utm_campaign=Fall+detail&campaign_id=234&adset_id=345&ad_id=456&fbclid=click_7',store);
 const bridged=attribution(arrive('',store,false,'/book/'));
 assert.equal(bridged.source,'fb');
 assert.equal(bridged.medium,'paid_social');
 assert.equal(bridged.attribution.campaign_id,'234');
 assert.equal(bridged.attribution.adset_id,'345');
 assert.equal(bridged.attribution.ad_id,'456');
 assert.equal(bridged.attribution.fbclid,'click_7');
 const bad=attribution({utm_source:'{{site_source_name}}',campaign_id:'{campaignid}'});
 assert.equal(bad.source,'unknown');
 assert.equal(bad.attribution.campaign_id,undefined);
});

test('no attribution storage or click IDs when tracking is declined',()=>{const store=new Map();const result=arrive('?gclid=click_1&utm_source=google',store,false,'/',false);assert.equal(Object.keys(result).length,0);assert.equal(store.size,0);});

test('first touch expires after 30 days and the next arrival replaces it',()=>{const store=new Map();arrive('?gclid=old',store);const entry=JSON.parse(store.get('tuffBrosFirstTouchV1'));entry.at-=30*86400000;store.set('tuffBrosFirstTouchV1',JSON.stringify(entry));assert.equal(arrive('?fbclid=new',store).fbclid,'new');assert.equal(arrive('',store).gclid,undefined);});
