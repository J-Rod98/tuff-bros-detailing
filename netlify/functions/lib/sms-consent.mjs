// Explicit website checkbox selections only. No inference from phone or terms.
export const version = 'sms-consent-v1';
export function smsConsent(input) {
  const choices = Object.fromEntries(['service','followup','review'].map(key => [key,input['sms_'+key] === 'yes']));
  return { version, choices };
}
export function consentEvidence(input) {
  const {choices} = smsConsent(input);
  return 'Website SMS consent ('+version+'): '+Object.entries(choices).map(([key,value])=>key+'='+ (value?'yes':'no')).join('; ')+'. Owner verification required before enabling SMS.';
}
