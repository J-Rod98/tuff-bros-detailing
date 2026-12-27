import {bookingStore} from './booking-security.mjs';
import {hash} from './facebook-core.mjs';
const queue=()=>bookingStore('owner-push-facebook');
export async function queueFacebookAlert(e,store=queue()){
 if(e.channel!=='messenger'||e.echo||!Number.isInteger(e.at)||e.at<=0)return;
 const id=hash(e.key);
 // Store only hashed event ID + original timestamp. No sender ID or message.
 await store.setJSON(id,{id,at:e.at},{onlyIfNew:true});
}
export async function relayFacebookAlerts(send,store=queue()){
 const rows=[];let more=false;
 for await(const page of store.list({paginate:true})){
  for(const b of page.blobs){if(rows.length===50){more=true;break;}const v=await store.get(b.key,{type:'json'});if(v)rows.push(v);}
  if(more)break;
 }
 if(!rows.length)return {healthy:true,remaining:false};
 const result=await send(rows);
 if(!Array.isArray(result?.accepted)||result.accepted.length!==rows.length||!rows.every(r=>result.accepted.includes(r.id)))throw Error('Facebook alert receipt was incomplete');
 // Lost response is safe to re-deliver: Ops de-duplicates by original hash.
 for(const r of rows)await store.delete(r.id);
 return {healthy:!more,remaining:more};
}
