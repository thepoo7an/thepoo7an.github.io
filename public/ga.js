/**
 * THEPOO7AN — Default GA4 loader (single source of truth for the default ID).
 *
 * - Used by order.html and 404.html (static pages), and loaded by the SPA's
 *   analytics module when no VITE_GA_MEASUREMENT_ID override is configured.
 * - To change the property everywhere: edit DEFAULT_ID below (and optionally
 *   set VITE_GA_MEASUREMENT_ID to override the SPA at build time).
 * - To disable analytics entirely: set DEFAULT_ID to '' and leave the env unset.
 */
(function () {
  var DEFAULT_ID = 'G-DR4R3304S3';
  if (!DEFAULT_ID) return;

  window.GA_MEASUREMENT_ID = window.GA_MEASUREMENT_ID || DEFAULT_ID;
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function () {
      window.dataLayer.push(arguments);
    };

  if (!document.querySelector('script[src*="googletagmanager.com/gtag/js"]')) {
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(DEFAULT_ID);
    document.head.appendChild(s);
  }

  window.gtag('js', new Date());
  window.gtag('config', DEFAULT_ID);
})();
