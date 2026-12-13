(() => {
  "use strict";

  const adsTag = "AW-18509143532";
  const callAction = adsTag + "/e9YfCPL31csdEOy77PlE";
  const businessNumber = "(501) 500-4306";
  const directHref = "tel:+15015004306";
  const sessionKey = "tuff-bros:google-ad-visit";
  let initialized = false;
  function start() {
  if (initialized || !window.TuffConsent?.allows()) return;
  if (typeof window.gtag !== "function") return;
  const callLinks = [...document.querySelectorAll('a[href="tel:+15015004306"]')];
  if (!callLinks.length) return;

  // Only initialize for Google ad traffic. Persist eligibility, not the click ID.
  const params = new URLSearchParams(window.location.search);
  const clickedAd = ["gclid", "gbraid", "wbraid"].some((key) => Boolean(params.get(key)?.trim()));
  let eligible = clickedAd;
  try {
    if (clickedAd) window.sessionStorage.setItem(sessionKey, "1");
    eligible ||= window.sessionStorage.getItem(sessionKey) === "1";
  } catch {
    // Storage can be disabled. The current tagged page still works.
  }
  if (!eligible) return;

  initialized = true;
  const applyForwardingNumber = (formatted, mobile) => {
    if (!window.TuffConsent?.allows()) return;
    const display = typeof formatted === "string" ? formatted.trim() : "";
    const candidate = typeof mobile === "string" ? mobile.trim() : "";
    if (!/^\+?[0-9(). -]{10,22}$/.test(display) || !/^\+?\d{10,15}$/.test(candidate)) return;
    const digits = candidate.replace(/^\+/, "");
    const displayDigits = display.replace(/\D/g, "");
    const national = (number) => number.length === 11 && number.startsWith("1") ? number.slice(1) : number;
    if (national(digits) !== national(displayDigits)) return;
    const forwardHref = "tel:+" + (digits.length === 10 ? "1" : "") + digits;
    for (const link of callLinks) {
      // Do not touch SMS links, other numbers, or buttons rewritten by something else.
      if (link.getAttribute("href") !== directHref) continue;
      link.setAttribute("href", forwardHref);
      const label = link.getAttribute("aria-label");
      if (label?.includes(businessNumber)) link.setAttribute("aria-label", label.replaceAll(businessNumber, display));
      const walk = document.createTreeWalker(link, NodeFilter.SHOW_TEXT);
      for (let node = walk.nextNode(); node; node = walk.nextNode()) {
        if (node.nodeValue?.includes(businessNumber)) node.nodeValue = node.nodeValue.replaceAll(businessNumber, display);
      }
    }
  };

  window.gtag("config", adsTag, { send_page_view: false, allow_ad_personalization_signals: false });
  window.gtag("config", callAction, {
    phone_conversion_number: businessNumber,
    phone_conversion_callback: applyForwardingNumber,
  });
  }
  start();
  document.addEventListener("tuff-privacy-change",start);
})();
