(function () {
  'use strict';
  var keys=['utm_source','utm_medium','utm_campaign','utm_id','utm_term','utm_content',
    'campaign_id','adgroup_id','adset_id','ad_id','gclid','gbraid','wbraid','fbclid'];
  // Tags that mark a paid or campaign click. A stored visit without any of them can be
  // replaced by a later tagged arrival; a stored tagged visit stays the first touch.
  var adKeys=['gclid','gbraid','wbraid','fbclid','utm_source','utm_medium','utm_campaign','utm_id','campaign_id'];
  var landingKey='tb_landing';
  var key='tuffBrosFirstTouchV1', ttl=30*86400000;
  function known(v){return typeof v==='string'&&v.trim()&&!/^(not_set|\(not set\)|unknown|direct_or_unknown|\(direct\)|direct)$/i.test(v.trim())&&!/[{}]/.test(v);}
  function safePath(v){return typeof v==='string'&&/^\/[a-zA-Z0-9_./-]{0,200}$/.test(v)&&!/\/\//.test(v)?v:'';}
  function hasAdTags(value){return !!value&&adKeys.some(function(k){return known(value[k]);});}
  function load(storage){try{var entry=JSON.parse(storage.getItem(key)||'null');if(entry&&Number.isFinite(entry.at)&&entry.at<=Date.now()&&Date.now()-entry.at<ttl&&entry.value)return entry;}catch(_){}return null;}
  function save(storage,entry){try{storage.setItem(key,JSON.stringify(entry));return true;}catch(_){return false;}}
  function arrival(){
    var query=new URLSearchParams(location.search),value={landing_page:location.pathname,first_touch_version:'1'};
    keys.forEach(function(k){var tag=query.get(k);if(known(tag))value[k]=tag.trim().slice(0,250);});
    // Tags carried from the ad's landing page keep that page as the landing page.
    var carried=safePath(query.get(landingKey));
    if(carried&&hasAdTags(value))value.landing_page=carried;
    try{value.referrer_host=document.referrer?new URL(document.referrer).hostname:'';}catch(_){}
    return value;
  }
  var cached=null;
  function capture(){
    var prior=load(localStorage)||load(sessionStorage)||cached;
    var value=arrival();
    if(prior&&Date.now()-prior.at<ttl&&(hasAdTags(prior.value)||!hasAdTags(value)))return prior;
    var entry={at:Date.now(),value:value};
    if(!save(localStorage,entry))save(sessionStorage,entry);
    return entry;
  }
  // Before a choice is made, nothing is stored. Internal links instead carry the ad
  // tags in the address, so a visitor who accepts on a later page keeps them.
  // Nothing is carried once the visitor declines or their browser sends a privacy signal.
  function undecided(){var c=window.TuffConsent;return !!c&&!c.allows()&&!(typeof c.declined==='function'&&c.declined());}
  function carriedQuery(){
    if(!undecided())return null;
    var query=new URLSearchParams(location.search),carry=new URLSearchParams(),any=false;
    keys.forEach(function(k){var tag=query.get(k);if(known(tag)){carry.set(k,tag.trim().slice(0,250));if(adKeys.indexOf(k)>=0)any=true;}});
    if(!any)return null;
    carry.set(landingKey,safePath(query.get(landingKey))||location.pathname);
    return carry;
  }
  function decorate(anchor){
    var carry=carriedQuery();if(!carry)return;
    try{
      var url=new URL(anchor.getAttribute('href'),location.href);
      if(url.origin!==location.origin||!/^https?:$/.test(url.protocol)||url.pathname===location.pathname||/^\/\.netlify\//.test(url.pathname))return;
      carry.forEach(function(v,k){if(!url.searchParams.has(k))url.searchParams.set(k,v);});
      anchor.setAttribute('href',url.pathname+url.search+url.hash);
    }catch(_){}
  }
  window.TuffAttribution={read:function(){
    if(!window.TuffConsent?.allows()){cached=null;return {};}
    cached=capture();
    return Object.assign({},cached.value);
  }};
  if(window.TuffConsent?.allows())window.TuffAttribution.read();
  document.addEventListener('tuff-privacy-change',function(){window.TuffAttribution.read();});
  document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(a)decorate(a);},true);
})();
