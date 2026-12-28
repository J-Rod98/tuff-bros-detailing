import {bookingStore,json} from './booking-security.mjs';
export async function readCalendarHolds(value,{store=()=>bookingStore('booking-holds'),now=Date.now}={}){
 const dates=value?.dates;
 if(!Array.isArray(dates)||dates.length<1||dates.length>22||new Set(dates).size!==dates.length||dates.some(date=>typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||!Number.isFinite(Date.parse(date))||new Date(date).toISOString().slice(0,10)!==date))return json({error:'Invalid calendar dates.'},422);
 const records=await Promise.all(dates.map(async date=>({date,hold:await store().getWithMetadata(date+'/morning',{type:'json',consistency:'strong'})})));
 return json({heldDates:records.filter(r=>Number(r.hold?.data?.expiresAt)>now()).map(r=>r.date)});
}
