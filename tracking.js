/* =====================================================================
   TRACKING SETUP: the only file to edit for analytics, ads and cookies.
   Every slot is OFF until you paste an ID. Full steps: TRACKING.md

   GTM_ID            Google Tag Manager container, e.g. "GTM-ABC1234" (recommended hub)
   GA4_ID            Google Analytics 4, e.g. "G-ABC123XYZ" (only if NOT using GTM;
                     with GTM, add GA4 inside GTM instead)
   CLARITY_ID        Microsoft Clarity project ID, e.g. "abcd1234ef" (recordings + heatmaps)
   META_PIXEL_ID     Meta (Facebook/Instagram) Pixel ID, e.g. "123456789012345"
   GOOGLE_ADS_ID     Google Ads tag ID, e.g. "AW-123456789"
   ADS_LEAD_LABEL    Google Ads conversion label for quote requests, e.g. "AbCdEfGhIj"
   ADS_CALL_LABEL    Google Ads conversion label for phone taps

   CONSENT_MODE      "notice"  (default) banner informs visitors; tracking runs unless they decline
                     "opt-in"  nothing that sets cookies runs until visitors click Accept
                     "off"     no banner

   Don't add the same tool both here and inside GTM, or it will count twice.
   ===================================================================== */
window.TRACKING_CONFIG = {
  GTM_ID: "",
  GA4_ID: "",
  CLARITY_ID: "",
  META_PIXEL_ID: "",
  GOOGLE_ADS_ID: "",
  ADS_LEAD_LABEL: "",
  ADS_CALL_LABEL: "",
  CONSENT_MODE: "notice"
};

(function () {
  var cfg = window.TRACKING_CONFIG || {};
  var ok = function (v, re) { return re.test(v || "") ? String(v).trim() : ""; };
  var GTM = ok(cfg.GTM_ID, /^GTM-[A-Z0-9]+$/i).toUpperCase();
  var GA4 = GTM ? "" : ok(cfg.GA4_ID, /^G-[A-Z0-9]+$/i).toUpperCase();
  var CLARITY = ok(cfg.CLARITY_ID, /^[a-z0-9]{6,20}$/i);
  var META = ok(cfg.META_PIXEL_ID, /^\d{8,20}$/);
  var ADS = ok(cfg.GOOGLE_ADS_ID, /^AW-\d+$/i).toUpperCase();
  var MODE = /^(notice|opt-in|off)$/.test(cfg.CONSENT_MODE) ? cfg.CONSENT_MODE : "notice";
  var anyTool = !!(GTM || GA4 || CLARITY || META || ADS);

  var KEY = "tm_consent";
  var stored = null;
  try { stored = localStorage.getItem(KEY); } catch (e) {}
  // Is tracking allowed right now?
  var granted = MODE === "off" ? true : MODE === "opt-in" ? stored === "granted" : stored !== "denied";

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;

  /* Google Consent Mode v2: tells GTM/GA4/Ads what the visitor allowed. */
  var state = granted ? "granted" : "denied";
  window.gtag("consent", "default", {
    ad_storage: state, analytics_storage: state, ad_user_data: state, ad_personalization: state,
    functionality_storage: "granted", security_storage: "granted", wait_for_update: 500
  });

  function addScript(src) {
    var s = document.createElement("script"); s.async = true; s.src = src;
    document.head.appendChild(s);
  }

  /* Google: GTM, or GA4 directly. Both respect the consent state above. */
  if (GTM) {
    window.dataLayer.push({ "gtm.start": new Date().getTime(), event: "gtm.js" });
    addScript("https://www.googletagmanager.com/gtm.js?id=" + GTM);
  }
  var gtagLoaded = false;
  function loadGtag(id) {
    if (!gtagLoaded) { gtagLoaded = true; window.gtag("js", new Date()); addScript("https://www.googletagmanager.com/gtag/js?id=" + id); }
    window.gtag("config", id);
  }
  if (GA4) loadGtag(GA4);

  /* Tools that set their own cookies load only when tracking is allowed. */
  var toolsLoaded = false;
  function loadTools() {
    if (toolsLoaded) return; toolsLoaded = true;
    if (ADS) loadGtag(ADS);
    if (CLARITY) {
      (function (c, l, a, r, i) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        var t = l.createElement(r); t.async = 1; t.src = "https://www.clarity.ms/tag/" + i;
        var y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, document, "clarity", "script", CLARITY);
    }
    if (META) {
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("init", META);
      window.fbq("track", "PageView");
    }
  }
  if (granted) loadTools();

  /* track("event_name", { param: value }): one call for every event.
     Goes to GTM/GA4 (dataLayer or gtag), plus Meta and Google Ads for key events.
     Never pass names, phone numbers or emails. */
  window.track = function (name, params) {
    params = params || {};
    if (GA4) {
      window.gtag("event", name, params);
    } else {
      var obj = { event: name };
      for (var k in params) obj[k] = params[k];
      window.dataLayer.push(obj);
    }
    if (!granted) return;
    if (META && window.fbq) {
      if (name === "generate_lead") window.fbq("track", "Lead", { content_category: params.service_type || "" });
      if (name === "phone_click") window.fbq("track", "Contact");
    }
    if (ADS) {
      if (name === "generate_lead" && cfg.ADS_LEAD_LABEL) window.gtag("event", "conversion", { send_to: ADS + "/" + cfg.ADS_LEAD_LABEL });
      if (name === "phone_click" && cfg.ADS_CALL_LABEL) window.gtag("event", "conversion", { send_to: ADS + "/" + cfg.ADS_CALL_LABEL });
    }
  };

  /* Visitor's choice from the cookie banner. */
  function setConsent(choice) {
    try { localStorage.setItem(KEY, choice); } catch (e) {}
    var wasGranted = granted;
    granted = choice === "granted";
    var s = granted ? "granted" : "denied";
    window.gtag("consent", "update", { ad_storage: s, analytics_storage: s, ad_user_data: s, ad_personalization: s });
    window.track("cookie_consent", { consent: choice });
    if (granted) loadTools();
    else if (wasGranted && toolsLoaded) location.reload(); // fully stop tools that already loaded
  }

  /* Where on the page a click happened, e.g. "header", "hero", "mobile_bar". */
  function locationOf(el) {
    if (el.closest(".mobile-call")) return "mobile_bar";
    if (el.closest("header")) return "header";
    if (el.closest("footer")) return "footer";
    if (el.closest(".hero")) return "hero";
    var sec = el.closest("section, aside");
    return (sec && (sec.id || sec.className.split(" ")[0])) || "page";
  }

  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href], button[data-cookie-settings]");
    if (!a) return;
    if (a.hasAttribute("data-cookie-settings")) { e.preventDefault(); showBanner(true); return; }
    var href = a.getAttribute("href");
    var where = locationOf(a);
    if (href.indexOf("tel:") === 0) window.track("phone_click", { link_location: where, location: /7342228/.test(href) ? "Goldsboro" : /7727979/.test(href) ? "Raleigh" : "" });
    else if (/google\.com\/maps/.test(href)) window.track("directions_click", { link_location: where });
    else if (/contact\.html/.test(href)) window.track("quote_cta_click", { link_location: where });
  }, true);

  /* Cookie banner. Shown once (until the visitor chooses), and again from "Cookie settings". */
  function showBanner(force) {
    var old = document.getElementById("cookieBanner");
    if (old) old.remove();
    var text = MODE === "opt-in"
      ? "We'd like to use cookies to understand how people use this site and to improve our ads. Nothing is tracked unless you accept."
      : "We use cookies to understand how people use this site and to improve our ads.";
    var div = document.createElement("div");
    div.id = "cookieBanner"; div.className = "cookie-banner"; div.setAttribute("role", "dialog"); div.setAttribute("aria-label", "Cookie notice");
    div.innerHTML = '<p>' + text + ' <a href="privacy.html">Privacy policy</a></p>' +
      '<div class="cookie-actions"><button type="button" class="btn btn-ghost cookie-decline">Decline</button>' +
      '<button type="button" class="btn btn-primary cookie-accept">' + (MODE === "opt-in" ? "Accept" : "OK") + '</button></div>';
    div.querySelector(".cookie-accept").onclick = function () { setConsent("granted"); div.remove(); };
    div.querySelector(".cookie-decline").onclick = function () { setConsent("denied"); div.remove(); };
    document.body.appendChild(div);
  }
  // Only ask when a tool that sets cookies is actually turned on.
  if (MODE !== "off" && anyTool && !stored) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", function () { showBanner(); });
    else showBanner();
  }
})();
