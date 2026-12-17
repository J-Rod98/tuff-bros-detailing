import test from 'node:test';
import assert from 'node:assert/strict';
import {websiteBookingEvent} from '../netlify/functions/lib/website-booking-event.mjs';
const payload={customer:{firstName:'Test',lastName:'Only',phone:'+12025550100',email:'test@example.invalid'},address:{city:'Little Rock',street:'1 Test Street',zip:'72201'},vehicle:{year:'2020',make:'Example',model:'Car',notes:''},conditions:{},appointment:{date:'2026-12-10',window:'morning'},addOnIds:[]};
const build=p=>websiteBookingEvent({...payload,...p},{id:'test-booking',at:'2026-12-08T12:00:00Z',service:'Test',attribution:{}});
test('booking preserves each explicit consent separately and remains pending review',()=>{const r=build({sms_service:'yes',sms_followup:'no',sms_review:'yes'});assert.match(r.notes,/service=yes; followup=no; review=yes/);assert.match(r.notes,/pending owner review/);assert.match(r.notes,/Owner verification required/);});
test('missing or nonexact consent fails closed',()=>assert.match(build({sms_service:true,sms_followup:'YES'}).notes,/service=no; followup=no; review=no/));
