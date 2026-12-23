(function () {
  'use strict';
  const options = document.currentScript.dataset;
  const key = 'tuffbros:privacy-choice:v1';
  const maxAge = 180 * 86400000;
  const globalPrivacy = navigator.globalPrivacyControl === true;
  function savedChoice() {
    if (globalPrivacy) return 'reject';
    try {
      const saved = JSON.parse(localStorage.getItem(key));
      if (saved && ['accept','reject'].includes(saved.choice) && Number.isFinite(saved.at) &&
          saved.at <= Date.now() && Date.now() - saved.at < maxAge) return saved.choice;
    } catch (_) {}
    return '';
  }
  let choice = savedChoice(), started = false, banner, settings, previousFocus;
  const allows = () => !globalPrivacy && choice === 'accept';
  window.TuffConsent = {allows, declined: () => globalPrivacy || choice === 'reject'};
  function load(src) {
    const element = document.createElement('script');
    element.src = src;
    element.async = true;
    document.head.append(element);
  }
  function start() {
    if (!allows() || started) return;
    started = true;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'granted',ad_user_data:'granted',ad_personalization:'denied'});
    window.gtag('js', new Date());
    window.gtag('config', 'G-30PYXCXW4W', {allow_google_signals:false, allow_ad_personalization_signals:false});
    load('https://www.googletagmanager.com/gtag/js?id=G-30PYXCXW4W');
    if (options.meta === 'yes') {
      const fbq = function () { if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments); else fbq.queue.push(arguments); };
      fbq.queue = []; fbq.loaded = true; fbq.version = '2.0'; fbq.push = fbq;
      window.fbq = window._fbq = fbq;
      fbq('init', '1360494595482934');
      fbq('track', 'PageView');
      load('https://connect.facebook.net/en_US/fbevents.js');
    }
  }
  function clearOptionalStorage() {
    try {
      sessionStorage.removeItem('tuffBrosAttribution');
      sessionStorage.removeItem('tuffBrosFirstTouchV1');
      sessionStorage.removeItem('tuff-bros:google-ad-visit');
    } catch (_) {}
    try {localStorage.removeItem('tuffBrosFirstTouchV1');} catch (_) {}
    for (const pair of document.cookie.split(';')) {
      const name = pair.split('=')[0].trim();
      if (!/^(_ga(?:_\w+)?|_gcl_\w+|_fbp|_fbc|_gid|_gat(?:_\w+)?)$/.test(name)) continue;
      const cleared = name + '=; Max-Age=0; Path=/; SameSite=Lax';
      document.cookie = cleared;
      if (/(^|\.)tuffbrosdetailing\.com$/.test(location.hostname)) {
        document.cookie = cleared + '; Domain=tuffbrosdetailing.com';
      }
    }
  }
  function update(next, persist, moveFocus) {
    const hadTracking = started;
    choice = globalPrivacy ? 'reject' : next;
    if (persist) try {localStorage.setItem(key, JSON.stringify({choice,at:Date.now()}));} catch (_) {}
    if (!allows()) {
      clearOptionalStorage();
      if (hadTracking) {
        window['ga-disable-G-30PYXCXW4W'] = true;
        if (typeof window.fbq === 'function') window.fbq('consent','revoke');
        if (typeof window.gtag === 'function') window.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
        location.reload(); // unload third-party listeners and restore the direct phone number
        return;
      }
    } else start();
    document.dispatchEvent(new Event('tuff-privacy-change'));
    if (banner && choice) banner.hidden = true;
    if (moveFocus && previousFocus?.isConnected) previousFocus.focus();
  }
  if (allows()) start(); else clearOptionalStorage();
  window.addEventListener('storage',function (event) {
    if (event.key === key || event.key === null) {
      const next=savedChoice();
      if(next!==choice) {
        update(next,false,false);
        if (banner && !next) banner.hidden=false;
      }
    }
  });
  document.addEventListener('DOMContentLoaded',function () {
    const css = document.createElement('link');
    css.rel = 'stylesheet'; css.href = '/consent.css?v=1'; document.head.append(css);
    banner = document.createElement('section');
    banner.id = 'tuff-consent'; banner.setAttribute('aria-labelledby','tuff-consent-title');
    banner.hidden = Boolean(choice);
    banner.innerHTML = '<h2 id="tuff-consent-title">Cookies and tracking</h2><p>Optional tracking helps us measure site visits and ads with Google and Meta. You can decline and still call, request a quote, or book. <a href="/privacy/#website-cookies">Privacy policy</a></p><p id="tuff-privacy-signal" hidden>Your browser’s privacy signal keeps optional tracking off.</p><div><button type="button" data-privacy="reject">Reject nonessential</button><button type="button" data-privacy="accept">Accept</button></div>';
    document.body.append(banner);
    const accept = banner.querySelector('[data-privacy=accept]');
    accept.disabled = globalPrivacy;
    banner.querySelector('#tuff-privacy-signal').hidden = !globalPrivacy;
    banner.addEventListener('click',function (event) {
      const button = event.target.closest('button[data-privacy]');
      if (button) update(button.dataset.privacy,true,true);
    });
    settings = document.createElement('button');
    settings.type = 'button'; settings.className = 'tuff-privacy-settings'; settings.textContent = 'Cookie settings';
    settings.setAttribute('aria-controls','tuff-consent');
    settings.addEventListener('click',function () {
      previousFocus = settings; banner.hidden = false; banner.querySelector('[data-privacy=reject]').focus();
    });
    (document.querySelector('footer.site-footer, body > footer') || document.body).append(settings);
    banner.addEventListener('keydown',function (event) {
      if (event.key === 'Escape' && choice) { banner.hidden = true; settings.focus(); }
    });
  });
})();
