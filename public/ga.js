/**
 * THEPOO7AN — Default GA4 loader (single source of truth for the default ID).
 *
 * - Used by order.html and 404.html (static pages), and loaded by the SPA's
 *   analytics module when no VITE_GA_MEASUREMENT_ID override is configured.
 * - To change the property everywhere: edit DEFAULT_ID below (and optionally
 *   set VITE_GA_MEASUREMENT_ID to override the SPA at build time).
 * - To disable analytics entirely: set DEFAULT_ID to '' and leave the env unset.
 *
 * Privacy / consent:
 * - Honors Do Not Track and Global Privacy Control: gtag is not loaded at all.
 * - Uses Google Consent Mode v2 with analytics_storage DENIED by default
 *   (cookieless pings only) until the visitor grants consent.
 * - Call window.setAnalyticsConsent(true|false) to grant/withdraw consent;
 *   the choice persists in localStorage ('analytics_consent').
 */
(function () {
  var DEFAULT_ID = 'G-DR4R3304S3';
  if (!DEFAULT_ID) return;

  // Respect browser-level privacy signals entirely.
  var dnt =
    navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl;
  if (dnt) return;

  var CONSENT_KEY = 'analytics_consent';
  var storedConsent = null;
  try {
    storedConsent = localStorage.getItem(CONSENT_KEY);
  } catch (e) {
    /* storage unavailable */
  }

  window.GA_MEASUREMENT_ID = window.GA_MEASUREMENT_ID || DEFAULT_ID;
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };

  // Consent Mode v2 defaults — must be set before any config call.
  window.gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: storedConsent === 'granted' ? 'granted' : 'denied',
  });

  window.setAnalyticsConsent = function (granted) {
    try {
      localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied');
    } catch (e) {
      /* storage unavailable */
    }
    window.gtag('consent', 'update', {
      analytics_storage: granted ? 'granted' : 'denied',
    });
  };

  if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(DEFAULT_ID);
    document.head.appendChild(s);
  }

  window.gtag('js', new Date());
  window.gtag('config', DEFAULT_ID, { anonymize_ip: true });
})();
