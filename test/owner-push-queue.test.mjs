import test from 'node:test';import assert from 'node:assert/strict';
import {queueFacebookAlert,relayFacebookAlerts} from '../netlify/functions/lib/owner-push-queue.mjs';
function memory(){const m=new Map;return {m,async setJSON(k,v){if(!m.has(k))m.set(k,v);},async *list(){yield {blobs:[...m.keys()].map(key=>({key}))};},async get(k){return m.get(k);},async delete(k){m.delete(k);}};}
test('Messenger alert receipts are per inbound event, deduped, private and independently retried',async()=>{
 const s=memory(),e={key:'messenger:fake-mid',channel:'messenger',at:12345,psid:'111111111',body:'SENSITIVE MOCK'};
 await queueFacebookAlert(e,s);await queueFacebookAlert(e,s);await queueFacebookAlert({...e,key:'echo',echo:true},s);await queueFacebookAlert({...e,key:'form',channel:'facebook-email'},s);
 assert.equal(s.m.size,1);let rows=[...s.m.values()];assert.deepEqual(Object.keys(rows[0]),['id','at']);assert.equal(rows[0].id.length,64);
 await assert.rejects(relayFacebookAlerts(async()=>{throw Error('unavailable')},s));assert.equal(s.m.size,1);
 await assert.rejects(relayFacebookAlerts(async()=>({accepted:[]}),s));assert.equal(s.m.size,1);
 assert.deepEqual(await relayFacebookAlerts(async a=>({accepted:a.map(r=>r.id)}),s),{healthy:true,remaining:false});assert.equal(s.m.size,0);
});
