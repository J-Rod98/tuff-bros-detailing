// Separate minute tick; normal website inquiry delivery stays receive-only.
import {tickWebsiteFirstText} from './lib/os-delivery.mjs';
export default async()=>{try{await tickWebsiteFirstText();}catch{console.error('Website first-text tick unavailable; no automatic customer send retry.');}};
export const config={schedule:'* * * * *'};
