(function () {
  'use strict';
  var keys=['utm_source','utm_medium','utm_campaign','utm_id','utm_term','utm_content',
    'campaign_id','adgroup_id','adset_id','ad_id','gclid','gbraid','wbraid','fbclid'];
  var key='tuffBrosFirstTouchV1', ttl=30*86400000;
  function known(v){return typeof v==='string'&&v.trim()&&!/^(not_set|\(not set\)|unknown|direct_or_unknown|\(direct\)|direct)$/i.test(v.trim())&&!/[{}]/.test(v);}
  function load(storage){try{var entry=JSON.parse(storage.getItem(key)||'null');if(entry&&Number.isFinite(entry.at)&&entry.at<=Date.now()&&Date.now()-entry.at<ttl&&entry.value)return entry;}catch(_){}return null;}
  function save(storage,entry){try{storage.setItem(key,JSON.stringify(entry));return true;}catch(_){return false;}}
  var cached=null;
  function capture(){
    var prior=load(localStorage)||load(sessionStorage)||cached;
    if(prior&&Date.now()-prior.at<ttl)return prior;
    var query=new URLSearchParams(location.search),value={landing_page:location.pathname,first_touch_version:'1'};
    keys.forEach(function(k){var tag=query.get(k);if(known(tag))value[k]=tag.trim().slice(0,250);});
    try{value.referrer_host=document.referrer?new URL(document.referrer).hostname:'';}catch(_){}
    var entry={at:Date.now(),value:value};
    if(!save(localStorage,entry))save(sessionStorage,entry);
    return entry;
  }
  window.TuffAttribution={read:function(){
    if(!window.TuffConsent?.allows()){cached=null;return {};}
    cached=capture();
    return Object.assign({},cached.value);
  }};
  if(window.TuffConsent?.allows())window.TuffAttribution.read();
  document.addEventListener('tuff-privacy-change',function(){window.TuffAttribution.read();});
})();
