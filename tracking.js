/* =====================================================================
   TRACKING SETUP: the only file to edit for analytics.

   1. Google Tag Manager (recommended): paste your container ID below,
      e.g. GTM_ID: "GTM-ABC1234". Then add GA4, Google Ads, Meta, etc.
      inside GTM (see TRACKING.md).
   2. No GTM? Paste a GA4 Measurement ID instead, e.g. GA4_ID: "G-XXXXXXX".
      If both are filled in, only GTM loads (put GA4 inside GTM so
      visits aren't counted twice).

   While both are empty, nothing is loaded and nothing leaves the
   browser. Events still go into window.dataLayer so you can see them
   in the browser console.
   ===================================================================== */
window.TRACKING_CONFIG = {
  GTM_ID: "",
  GA4_ID: ""
};

(function () {
  var cfg = window.TRACKING_CONFIG || {};
  var gtmId = /^GTM-[A-Z0-9]+$/i.test(cfg.GTM_ID || "") ? cfg.GTM_ID.toUpperCase() : "";
  var ga4Id = !gtmId && /^G-[A-Z0-9]+$/i.test(cfg.GA4_ID || "") ? cfg.GA4_ID.toUpperCase() : "";

  window.dataLayer = window.dataLayer || [];

  if (gtmId) {
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    var s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + gtmId;
    document.head.appendChild(s);
  } else if (ga4Id) {
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag("js", new Date());
    window.gtag("config", ga4Id);
    var g = document.createElement("script");
    g.async = true;
    g.src = "https://www.googletagmanager.com/gtag/js?id=" + ga4Id;
    document.head.appendChild(g);
  }

  /* track("event_name", { param: value }): one call for every event.
     With GTM it pushes to dataLayer (use a Custom Event trigger).
     With GA4 only, it is sent straight to GA4.
     Never pass names, phone numbers or emails: GA4 forbids personal info. */
  window.track = function (name, params) {
    params = params || {};
    if (ga4Id && window.gtag) {
      window.gtag("event", name, params);
    } else {
      var obj = { event: name };
      for (var k in params) obj[k] = params[k];
      window.dataLayer.push(obj);
    }
  };

  /* Where on the page a click happened, e.g. "header", "hero", "mobile_bar". */
  function locationOf(el) {
    if (el.closest(".mobile-call")) return "mobile_bar";
    if (el.closest("header")) return "header";
    if (el.closest("footer")) return "footer";
    if (el.closest(".hero")) return "hero";
    var sec = el.closest("section, aside");
    return (sec && (sec.id || sec.className.split(" ")[0])) || "page";
  }

  /* Automatic click tracking: phone taps, directions and quote buttons. */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href");
    var where = locationOf(a);
    if (href.indexOf("tel:") === 0) {
      window.track("phone_click", { link_location: where });
    } else if (/google\.com\/maps/.test(href)) {
      window.track("directions_click", { link_location: where });
    } else if (/contact\.html/.test(href)) {
      window.track("quote_cta_click", { link_location: where });
    }
  }, true);
})();
