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

import {transactionalReceipt,serviceConsentWording} from '../netlify/functions/lib/sms-consent.mjs';
test('only explicit checked quote consent on an actual known form produces a selected receipt',()=>{
 const event={phone:'5015550199',path:'/mobile-detailing-quote/'},ref='https://tuffbrosdetailing.com/mobile-detailing-quote/';
 assert.equal(transactionalReceipt({sms_service:'yes'},event,ref).selected,true);
 assert.equal(transactionalReceipt({sms_service:true},event,ref).selected,false);
 assert.equal(transactionalReceipt({sms_followup:'yes'},event,ref).selected,false);
 assert.equal(transactionalReceipt({sms_service:'yes'},event,'https://other.test/mobile-detailing-quote/').selected,false);
 assert.equal(transactionalReceipt({sms_service:'yes'},event,'https://tuffbrosdetailing.com/').selected,false);
 assert.equal(transactionalReceipt({sms_service:'yes'},event,ref).wording,serviceConsentWording);
});

import {tickWebsiteFirstText} from '../netlify/functions/lib/os-delivery.mjs';
import {createHmac} from 'node:crypto';
test('dedicated minute tick signs only the first quote route, without any customer payload',async()=>{
 const timestamp=1760000000000,readSettings=async()=>({serviceToken:'mock-credential',hmacKey:'mock-secret'});
 let calls=0;
 const fetcher=async(url,options)=>{calls++;const path=new URL(url).pathname;assert.equal(path,'/api/twilio-messaging/first-quote-tick');assert.equal(options.body,'{}');assert.equal(options.headers['X-Website-Signature'],createHmac('sha256','mock-secret').update(['POST',path,String(timestamp),'{}'].join('\n')).digest('hex'));return Response.json({ok:true,enabled:false});};
 assert.deepEqual(await tickWebsiteFirstText({fetcher,readSettings,now:()=>timestamp}),{ok:true,enabled:false});assert.equal(calls,1);
 assert.deepEqual(await tickWebsiteFirstText({fetcher,readSettings:async()=>null}),{available:false});assert.equal(calls,1);
});
