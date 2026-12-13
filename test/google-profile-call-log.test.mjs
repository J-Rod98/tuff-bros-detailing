import test from 'node:test';
import assert from 'node:assert/strict';
import {createHmac} from 'node:crypto';
const verifyWebsiteSignature=(opts,key)=>createHmac('sha256',key).update('POST\n/api/website/profile-call-sync\n'+opts.headers['X-Website-Timestamp']+'\n{}').digest('hex');
import {syncGoogleProfileCallLog} from '../netlify/functions/lib/os-delivery.mjs';

test('schedule signs only the empty profile sync request and receives metadata only', async()=>{
 const fake={serviceToken:'test',hmacKey:'test secret'};
 const result=await syncGoogleProfileCallLog({readSettings:async()=>fake,fetcher:async (url,options)=>{
  assert.equal(new URL(url).pathname,'/api/website/profile-call-sync');assert.equal(options.method,'POST');assert.equal(options.body,'{}');
  assert.equal(options.headers['OAI-Sites-Authorization'],'Bearer test');
  assert.equal(options.headers['X-Website-Signature'],verifyWebsiteSignature(options,fake.hmacKey));
  return Response.json({checkedAt:'2026-12-13T23:00:00Z',added:1});
 }});
 assert.equal(result.added,1);
});
test('failure cannot look like a successful sync',async()=>{
 await assert.rejects(syncGoogleProfileCallLog({readSettings:async()=>null}),/not configured/);
 await assert.rejects(syncGoogleProfileCallLog({readSettings:async()=>({serviceToken:'test',hmacKey:'test'}),fetcher:async()=>new Response(null,{status:401})}),/401/);
});
