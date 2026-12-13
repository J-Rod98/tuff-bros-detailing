(function () {
  'use strict';
  var keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_id', 'utm_term', 'utm_content',
    'campaign_id', 'adgroup_id', 'adset_id', 'ad_id', 'gclid', 'gbraid', 'wbraid', 'fbclid'];
  function capture() {
  var query = new URLSearchParams(location.search), saved = {}, arrival = {}, value = {};
  function known(v) {
    return typeof v === 'string' && v.trim() && !/^(not_set|\(not set\)|unknown|direct_or_unknown|\(direct\)|direct)$/i.test(v.trim()) && !/[{}]/.test(v);
  }
  try { saved = JSON.parse(sessionStorage.getItem('tuffBrosAttribution') || '{}') || {}; } catch (_) {}
  keys.forEach(function (key) {
    var tag = query.get(key);
    if (known(tag)) arrival[key] = tag.trim().slice(0, 250);
    if (known(saved[key])) value[key] = saved[key];
  });
  // Keep each tagged arrival intact. Untagged navigation carries the whole saved touch.
  if (Object.keys(arrival).length) {
    value = Object.assign(arrival, { landing_page: location.pathname });
  } else {
    value.landing_page = saved.landing_page || location.pathname;
    value.referrer_host = saved.referrer_host || '';
  }
  if (!value.referrer_host) {
    try { value.referrer_host = document.referrer ? new URL(document.referrer).hostname : ''; } catch (_) {}
  }
  try {
    sessionStorage.setItem('tuffBrosAttribution', JSON.stringify(value));
  } catch (_) {
    // Preserve a tagged arrival across the two intake pages when storage is blocked.
    if (keys.some(function (key) { return value[key]; }) && typeof document !== 'undefined') document.querySelectorAll('a[href]').forEach(function (link) {
      var url;
      try { url = new URL(link.href, location.origin); } catch (_) { return; }
      if (url.origin !== location.origin || !['/', '/book/'].includes(url.pathname) || url.pathname === location.pathname) return;
      if (keys.some(function (key) { return known(url.searchParams.get(key)); })) return;
      keys.forEach(function (key) { if (value[key]) url.searchParams.set(key, value[key]); });
      link.href = url.href;
    });
  }
  return value;
  }
  var value = null;
  window.TuffAttribution = { read: function () {
    if (!window.TuffConsent?.allows()) { value = null; return {}; }
    if (!value) value = capture();
    return Object.assign({}, value);
  } };
  // Preserve a consented campaign even when navigating without submitting a form.
  if (window.TuffConsent?.allows()) window.TuffAttribution.read();
  document.addEventListener('tuff-privacy-change', function () { window.TuffAttribution.read(); });
})();
