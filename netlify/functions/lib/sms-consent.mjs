// Explicit website checkbox selections only. No inference from phone or terms.
export const version = 'sms-consent-v1';
export function smsConsent(input) {
  const choices = Object.fromEntries(['service','followup','review'].map(key => [key,input['sms_'+key] === 'yes']));
  return { version, choices };
}
export function consentEvidence(input) {
  const {choices} = smsConsent(input);
  return 'Website SMS consent ('+version+'): '+Object.entries(choices).map(([key,value])=>key+'='+ (value?'yes':'no')).join('; ')+'. Service-text permission is verified separately; follow-up and review texts are not activated by this record.';
}

// Server-issued receipt, never a client-supplied consent statement. event.at is
// the immutable original receipt time, event.id the idempotency key.
export const serviceConsentWording = 'I agree to receive texts from Tuff Bros Mobile Detailing about my requested quote, appointment confirmations, reminders, service updates and payment reminders.';
const quotePages = new Set(['/', '/mobile-detailing-quote/', '/ceramic-coating-little-rock-ar/', '/paint-correction-little-rock-ar/', '/book/']);
export function transactionalReceipt(input,event,referer) {
  let page = '';
  try { const url=new URL(referer); if(url.origin==='https://tuffbrosdetailing.com'||url.origin==='https://www.tuffbrosdetailing.com') page=url.pathname; } catch {}
  const selected=input.sms_service==='yes' && quotePages.has(page) && page===event.path;
  return {version:'website-transactional-v2',selected,wording:serviceConsentWording,page: event.path,phone:event.phone};
}
