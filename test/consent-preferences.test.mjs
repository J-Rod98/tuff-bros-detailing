import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
const source = readFileSync(new URL('../consent.js',import.meta.url),'utf8');
function run(choice,gpc=false){
 const scripts=[],data=new Map();
 const localStorage={getItem:()=>choice?JSON.stringify({choice,at:Date.now()}):null};
 const sessionStorage={removeItem:k=>data.set(k,true)};
 const document={currentScript:{dataset:{meta:'yes'}},cookie:'',addEventListener(){},
   createElement:()=>({}),head:{append:el=>scripts.push(el.src)}};
 const window={addEventListener(){}};
 runInNewContext(source,{window,document,navigator:{globalPrivacyControl:gpc},localStorage,sessionStorage,Date});
 return {scripts,data,window};
}
test('unset, rejected and GPC choices do not request third-party tags',()=>{
 for(const [choice,gpc] of [['',false],['reject',false],['accept',true]]){
  const r=run(choice,gpc);assert.equal(r.scripts.length,0);assert.equal(r.window.TuffConsent.allows(),false);
  assert.equal(r.data.has('tuffBrosAttribution'),true);assert.equal(r.data.has('tuff-bros:google-ad-visit'),true);
 }
});
test('an accepted choice loads both vendors and keeps ad personalization denied',()=>{
 const r=run('accept');assert.equal(r.scripts.length,2);assert.equal(r.window.TuffConsent.allows(),true);
 const consent=r.window.dataLayer[0];assert.equal(consent[0],'consent');assert.equal(consent[2].ad_personalization,'denied');
});
test('critical entry pages have a working consent control and no eager external analytics tag',()=>{
 for(const page of ['index.html','book/index.html','privacy/index.html','mobile-detailing-quote/index.html','ceramic-coating-little-rock-ar/index.html','paint-correction-little-rock-ar/index.html']){
  const html=readFileSync(new URL('../'+page,import.meta.url),'utf8');
  assert.match(html,/src="\/consent\.js/);assert.doesNotMatch(html,/googletagmanager\.com\/gtag\/js|connect\.facebook\.net\/en_US\/fbevents/);
 }
 for(const page of ['appointment/index.html','gift-cards/thank-you/index.html']){
  const html=readFileSync(new URL('../'+page,import.meta.url),'utf8');
  assert.doesNotMatch(html,/consent\.js|attribution\.js|googletagmanager\.com\/gtag\/js|connect\.facebook\.net\/en_US\/fbevents/);
 }
});
