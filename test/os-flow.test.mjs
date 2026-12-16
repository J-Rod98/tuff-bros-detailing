import {test,mock} from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
const stores=new Map();let revision=0;
function getStore({name}){if(!stores.has(name))stores.set(name,new Map());const map=stores.get(name);return {async set(k,v,o={}){return this.setJSON(k,JSON.parse(v),o);},async get(k){return structuredClone(map.get(k)?.data||null);},async getWithMetadata(k){return structuredClone(map.get(k)||null);},async setJSON(k,v,opts={}){const old=map.get(k);if(opts.onlyIfNew&&old||opts.onlyIfMatch&&old?.etag!==opts.onlyIfMatch)return {modified:false};map.set(k,{data:structuredClone(v),etag:String(++revision)});return {modified:true};},async delete(k){map.delete(k);},list({prefix=''}={}){return (async function*(){yield {blobs:[...map.keys()].filter(k=>k.startsWith(prefix)).map(key=>({key}))};})();}};}
mock.module('@netlify/blobs',{namedExports:{getStore}});
const {default:publicAPI}=await import('../netlify/functions/os-event.mjs');
const {default:ownerAPI}=await import('../netlify/functions/os-bridge.mjs');

const origin='https://tuffbrosdetailing.com',pair=crypto.generateKeyPairSync('ed25519');process.env.TUFF_OS_PUBLIC_KEY=pair.publicKey.export({format:'der',type:'spki'}).toString('base64');process.env.URL=origin;
const post=(v,cookie='',other=origin)=>new Request(origin+'/.netlify/functions/os-event',{method:'POST',headers:{Origin:other,'Content-Type':'application/json',cookie},body:JSON.stringify(v)});
const lead={id:crypto.randomUUID(),kind:'quote',name:'Disposable Test',phone:'5015550100',service:'Interior detail',city:'Little Rock',vehicle:'Test vehicle',path:'/book/',utm_source:'google'};
const owner=(path,method='GET',v)=>{const timestamp=String(Date.now()),body=v?JSON.stringify(v):'',url=origin+'/.netlify/functions/os-bridge'+path,hash=crypto.createHash('sha256').update(body).digest('hex'),data=[method,new URL(url).pathname,timestamp,hash].join('\n'),signature=crypto.sign(null,Buffer.from(data),pair.privateKey).toString('base64');return new Request(url,{method,headers:{'X-OS-Timestamp':timestamp,'X-OS-Signature':signature},...(v?{body}:{})});};
test('durable quote queue survives delivery outage, rejects cross-origin writes, and supports authenticated recovery',async()=>{const accepted=await publicAPI(post(lead));assert.equal(accepted.status,200);assert.equal((await publicAPI(post(lead))).status,200);const data=await (await ownerAPI(owner(''))).json();assert.equal(data.events.length,1);assert.equal(data.events[0].source,'google');assert.equal((await publicAPI(post({...lead,id:crypto.randomUUID()},'','https://attacker.example'))).status,403);assert.equal((await ownerAPI(new Request(origin+'/.netlify/functions/os-bridge'))).status,401);await ownerAPI(owner('/ack','POST',{ids:[lead.id]}));assert.equal((await (await ownerAPI(owner(''))).json()).events.length,0);});
test('a separate visit survives the intake queue and retries keep one receipt',async()=>{
 const quote={...lead,id:crypto.randomUUID(),newOpportunity:'yes'};
 assert.equal((await publicAPI(post(quote))).status,200);
 assert.equal((await publicAPI(post(quote))).status,200);
 const {events}=await (await ownerAPI(owner(''))).json();
 assert.equal(events.filter(event=>event.id===quote.id).length,1);
 assert.equal(events.find(event=>event.id===quote.id).newOpportunity,true);
 assert.equal((await publicAPI(post({...quote,newOpportunity:'no'}))).status,409);
 await ownerAPI(owner('/ack','POST',{ids:[quote.id]}));
});
test('chat replies are accessible only with the customer conversation cookie',async()=>{const response=await publicAPI(post({...lead,id:crypto.randomUUID(),kind:'chat',body:'Can you quote my car?'}));assert.equal(response.status,200);const cookie=response.headers.get('Set-Cookie').split(';')[0];const events=(await (await ownerAPI(owner(''))).json()).events;const chat=events.find(e=>e.kind==='chat');const reply={id:crypto.randomUUID(),conversationId:chat.conversationId,body:'Yes, please send your vehicle details.'};assert.equal((await ownerAPI(owner('/reply','POST',reply))).status,200);assert.equal((await ownerAPI(owner('/reply','POST',reply))).status,200);const url=origin+'/.netlify/functions/os-event?chat=1';assert.equal((await (await publicAPI(new Request(url,{headers:{cookie}}))).json()).replies.length,1);assert.equal((await (await publicAPI(new Request(url))).json()).replies.length,0);});
test('signed owner requests reject body tampering and expired timestamps',async()=>{const request=owner('/reply','POST',{id:crypto.randomUUID(),conversationId:'a'.repeat(64),body:'Original'});const changed=new Request(request.url,{method:'POST',headers:request.headers,body:'{}'});assert.equal((await ownerAPI(changed)).status,401);const expired=owner('');expired.headers.set('X-OS-Timestamp',String(Date.now()-600000));assert.equal((await ownerAPI(expired)).status,401);});

test('invalid quote fields and honeypot are rejected before durable acceptance',async()=>{for(const fields of [{name:''},{phone:'abc'},{city:''},{vehicle:''},{service:''},{_gotcha:'bot'}]){const r=await publicAPI(post({...lead,id:crypto.randomUUID(),...fields}));assert.equal(r.status,400);}});
test('queue receipts survive acknowledgements and conflicting retries fail without overwriting',async()=>{const v={...lead,id:crypto.randomUUID(),utm_term:'car detail',utm_content:'ad A',referrer_host:'www.google.com',gclid:'click_test',message:'Original',petHair:'Yes'};assert.equal((await publicAPI(post(v))).status,200);const event=(await (await ownerAPI(owner(''))).json()).events.find(e=>e.id===v.id);assert.equal(event.utmTerm,'car detail');assert.equal(event.referrerHost,'www.google.com');await ownerAPI(owner('/delivery/restore','POST',{id:v.id,event:Object.fromEntries(Object.entries(event).reverse())}));assert.equal((await publicAPI(post(v))).status,200);assert.ok(!(await (await ownerAPI(owner(''))).json()).events.some(e=>e.id===v.id));assert.equal((await publicAPI(post({...v,message:'Changed'}))).status,409);});
test('server delivery signs exact payload, survives outages, and exposes no service credentials',async()=>{
 process.env.BOOKING_SESSION_SECRET='test-secure-storage-secret-'.repeat(3);
 const {deliverEvent,deliveryStatus}=await import('../netlify/functions/lib/os-delivery.mjs');
 const v={...lead,id:crypto.randomUUID()};assert.equal((await publicAPI(post(v))).status,200);
 const key='b'.repeat(96),serviceToken='test-service-token';
 assert.equal((await ownerAPI(owner('/delivery/config','POST',{hmacKey:key,serviceToken}))).status,200);
 const event=(await (await ownerAPI(owner(''))).json()).events.find(e=>e.id===v.id);
 assert.equal(await deliverEvent(event,{fetcher:async()=>new Response('{}',{status:502})}),false);
 assert.ok((await (await ownerAPI(owner(''))).json()).events.some(e=>e.id===v.id));
 assert.equal(await deliverEvent(event,{fetcher:async(url,opts)=>{assert.equal(opts.headers['OAI-Sites-Authorization'],'Bearer '+serviceToken);const timestamp=opts.headers['X-Website-Timestamp'];assert.equal(opts.headers['X-Website-Signature'],crypto.createHmac('sha256',key).update(['POST','/api/website/receive',timestamp,opts.body].join('\n')).digest('hex'));return Response.json({id:event.id});}}),true);
 assert.ok(!(await (await ownerAPI(owner(''))).json()).events.some(e=>e.id===v.id));
 const status=JSON.stringify(await deliveryStatus());assert.ok(!status.includes(serviceToken));assert.ok(!status.includes(key));assert.equal((await deliveryStatus()).configured,true);
});
test('live appointment lookup uses existing encrypted credentials, hash-only scope and exact-body signing',async()=>{
 process.env.BOOKING_SESSION_SECRET='test-secure-storage-secret-'.repeat(3);const key='c'.repeat(96),serviceToken='test-service-token';assert.equal((await ownerAPI(owner('/delivery/config','POST',{hmacKey:key,serviceToken}))).status,200);
 const {readLiveAppointment}=await import('../netlify/functions/lib/os-delivery.mjs'),tokenHash='a'.repeat(64),snapshot={appointment:{status:'Confirmed'},updatedAt:'2026-11-15T02:00:00Z',expiresAt:'2027-01-01T00:00:00Z'};
 const result=await readLiveAppointment(tokenHash,{fetcher:async(url,opts)=>{assert.equal(new URL(url).pathname,'/api/website/appointment-view');assert.deepEqual(JSON.parse(opts.body),{tokenHash});assert.equal(opts.headers['OAI-Sites-Authorization'],'Bearer '+serviceToken);assert.equal(opts.headers['X-Website-Signature'],crypto.createHmac('sha256',key).update(['POST','/api/website/appointment-view',opts.headers['X-Website-Timestamp'],opts.body].join('\n')).digest('hex'));assert.equal(opts.redirect,'error');return Response.json(snapshot);}});assert.deepEqual(result,snapshot);
 assert.deepEqual(await readLiveAppointment(tokenHash,{fetcher:async()=>new Response('',{status:410})}),{revoked:true});assert.equal(await readLiveAppointment(tokenHash,{fetcher:async()=>new Response('',{status:503})}),null);assert.equal(await readLiveAppointment(tokenHash,{fetcher:async()=>{throw Error('offline');}}),null);
});

test('driveway quote preserves ZIP and campaign through the existing OS queue', async () => {
  const path = '/mobile-detailing-quote/';
  const quote = { ...lead, id: crypto.randomUUID(), city: '', zip: '72201',
    path, landing_page: path, utm_source: 'instagram', utm_campaign: 'busy-owners' };
  assert.equal((await publicAPI(post({ ...quote, zip: '7220x' }))).status, 400);
  assert.equal((await publicAPI(post(quote))).status, 200);
  assert.equal((await publicAPI(post(quote))).status, 200);
  const { events } = await (await ownerAPI(owner(''))).json();
  const saved = events.filter(event => event.id === quote.id);
  assert.equal(saved.length, 1);
  assert.equal(saved[0].address, 'ZIP 72201');
  assert.equal(saved[0].landingPath, path);
  assert.equal(saved[0].source, 'instagram');
  assert.equal(saved[0].campaign, 'busy-owners');
});

test('quote answers survive the queue without campaign tracking or SMS consent', async () => {
  const quote = { ...lead, id: crypto.randomUUID(), utm_source: '', reportedSource: 'Referral' };
  assert.equal((await publicAPI(post(quote))).status, 200);
  assert.equal((await publicAPI(post(quote))).status, 200);
  const { events } = await (await ownerAPI(owner(''))).json();
  const saved = events.find(event => event.id === quote.id);
  assert.equal(saved.source, 'unknown');
  assert.equal(saved.reportedSource, 'Referral');
  assert.match(saved.notes, /service=no; followup=no; review=no/);
  await ownerAPI(owner('/ack', 'POST', { ids: [quote.id] }));
});
