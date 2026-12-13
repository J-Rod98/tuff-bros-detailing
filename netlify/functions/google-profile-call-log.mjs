import {syncGoogleProfileCallLog} from './lib/os-delivery.mjs';
export default async ()=>{await syncGoogleProfileCallLog();};
export const config={schedule:'*/5 * * * *'};
