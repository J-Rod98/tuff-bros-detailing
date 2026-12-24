import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {smsConsent,consentEvidence} from '../netlify/functions/lib/sms-consent.mjs';
test('consent is optional and scoped, never inferred from phone or booking terms',()=>{
 assert.deepEqual(smsConsent({phone:'5015550100',agree:true}).choices,{service:false,followup:false,review:false});
 assert.deepEqual(smsConsent({sms_service:'yes',sms_followup:true,sms_review:'yes'}).choices,{service:true,followup:false,review:true});
 assert.match(consentEvidence({sms_followup:'yes'}),/service=no; followup=yes; review=no/);
});
test('all five public intake forms have separate unchecked optional controls',()=>{
 for(const path of ['index.html','book/index.html','mobile-detailing-quote/index.html','ceramic-coating-little-rock-ar/index.html','paint-correction-little-rock-ar/index.html']){
  const html=readFileSync(new URL('../'+path,import.meta.url),'utf8');
  for(const key of ['service','followup','review']){
   const tag=html.match(new RegExp('<input[^>]*name="sms_'+key+'"[^>]*>'))?.[0];
   assert.ok(tag,path+' '+key);
   assert.doesNotMatch(tag,/\b(?:checked|required)\b/);
  }
 }
});
