import test from 'node:test';
import assert from 'node:assert/strict';
import {readOpsBookingAvailability} from '../netlify/functions/lib/os-delivery.mjs';
import {isCurrentMorningAvailable} from '../netlify/functions/booking-availability.mjs';
const dates=['2026-12-31','2027-01-01'],settings={serviceToken:'fake',hmacKey:'fake'};
test('signed calendar read exposes only morning availability and fails closed',async()=>{
 const options={readSettings:async()=>settings,fetcher:async(url,request)=>{
  assert.ok(url.endsWith('/api/website/booking-availability'));
  assert.deepEqual(JSON.parse(request.body),{dates});
  return new Response(JSON.stringify({timezone:'America/Chicago',days:[{date:dates[0],morningAvailable:true},{date:dates[1],morningAvailable:false}]}),{status:200});
 }};
 assert.deepEqual([...await readOpsBookingAvailability(dates,options)],[dates[0]]);
 await assert.rejects(readOpsBookingAvailability(dates,{...options,fetcher:async()=>new Response('{}',{status:200})}),/Incomplete/);
});
test('website request must pass both calendars',async()=>{
 const readOps=async()=>new Set([dates[0]]),readJobber=async()=>new Set();
 assert.equal(await isCurrentMorningAvailable(dates[0],{readOps,readJobber}),true);
 assert.equal(await isCurrentMorningAvailable(dates[1],{readOps,readJobber}),false);
 assert.equal(await isCurrentMorningAvailable(dates[0],{readOps,readJobber:async()=>new Set([dates[0]])}),false);
 await assert.rejects(isCurrentMorningAvailable(dates[0],{readOps:async()=>{throw Error('unavailable')},readJobber}));
});

import {readCalendarHolds} from '../netlify/functions/lib/calendar-holds.mjs';
test('signed bridge holds read returns only dates for unexpired holds',async()=>{
 const r=await readCalendarHolds({dates},{now:()=>1000,store:()=>({async getWithMetadata(key){return {data:{expiresAt:key.startsWith(dates[0])?2000:500,requestId:'private'}}}})});
 assert.deepEqual(await r.json(),{heldDates:[dates[0]]});
});
