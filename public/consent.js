/**
 * THEPOO7AN — Cookie consent banner (bilingual, shared by all pages).
 *
 * Works with Google Consent Mode v2 (see public/ga.js):
 * - Analytics cookies stay DENIED until the visitor accepts here.
 * - The banner is skipped when the browser sends DNT/GPC, or when a choice
 *   was already stored ('analytics_consent' in localStorage).
 * - Accept/decline calls window.setAnalyticsConsent (defined by ga.js) and
 *   persists the choice itself as a fallback when ga.js hasn't loaded yet.
 */
(function () {
  var CONSENT_KEY = 'analytics_consent';

  // Browser-level privacy signal → no analytics at all, no banner needed.
  var dnt =
    navigator.doNotTrack === '1' || window.doNotTrack === '1' || navigator.globalPrivacyControl;
  if (dnt) return;

  try {
    if (localStorage.getItem(CONSENT_KEY)) return; // already decided
  } catch (e) {
    return; // no storage → choice can't persist; stay in cookieless mode silently
  }

  var isEn =
    (document.documentElement.getAttribute('lang') || '').toLowerCase().indexOf('en') === 0 ||
    /[?&]lang=en\b/.test(location.search) ||
    location.pathname.indexOf('/en/') === 0 ||
    (function () {
      try {
        return localStorage.getItem('app_lang') === 'en';
      } catch (e) {
        return false;
      }
    })();

  var T = isEn
    ? {
        text: 'We use anonymous visit statistics to improve this site. Analytics cookies are enabled only with your consent.',
        accept: 'Accept',
        decline: 'No thanks',
        aria: 'Cookie consent',
      }
    : {
        text: 'برای بهبود سایت از آمار بازدید ناشناس استفاده می‌کنیم. کوکی آنالیتیکس فقط با اجازه شما فعال می‌شود.',
        accept: 'موافقم',
        decline: 'نه، ممنون',
        aria: 'رضایت کوکی',
      };

  function decide(granted) {
    try {
      localStorage.setItem(CONSENT_KEY, granted ? 'granted' : 'denied');
    } catch (e) {
      /* storage unavailable */
    }
    if (typeof window.setAnalyticsConsent === 'function') {
      window.setAnalyticsConsent(granted);
    }
    var el = document.getElementById('consent-banner');
    if (el && el.parentNode) el.parentNode.removeChild(el);
  }

  function applyBannerTheme(banner, decline) {
    var isLight = document.documentElement.getAttribute('data-theme') === 'light';
    banner.style.background = isLight ? '#ffffff' : '#18181b';
    banner.style.color = isLight ? '#09090b' : '#fafafa';
    banner.style.borderColor = isLight ? 'rgba(9,9,11,0.14)' : '#3f3f46';
    banner.style.boxShadow = isLight
      ? '0 12px 32px rgba(9,9,11,0.14)'
      : '0 12px 32px rgba(0,0,0,0.45)';
    decline.style.color = isLight ? '#3f3f46' : '#d4d4d8';
    decline.style.borderColor = isLight ? 'rgba(9,9,11,0.2)' : '#3f3f46';
  }

  function show() {
    if (document.getElementById('consent-banner')) return;

    // Clear the SPA's fixed mobile tab bar when present on small screens.
    var hasTabBar = !!document.querySelector('[data-mobile-tabbar]');
    var isNarrow = window.matchMedia && window.matchMedia('(max-width: 767px)').matches;
    var bottom = hasTabBar && isNarrow ? 'calc(76px + env(safe-area-inset-bottom,0px))' : '12px';

    var banner = document.createElement('div');
    banner.id = 'consent-banner';
    banner.setAttribute('role', 'region');
    banner.setAttribute('aria-label', T.aria);
    banner.dir = isEn ? 'ltr' : 'rtl';
    banner.style.cssText =
      'position:fixed;bottom:' +
      bottom +
      ';left:12px;right:12px;z-index:9999;' +
      'max-width:560px;margin-inline:auto;box-sizing:border-box;' +
      'border:1px solid #3f3f46;border-radius:16px;' +
      'padding:16px 18px;' +
      'font:14px/1.7 Vazirmatn,system-ui,sans-serif;' +
      'display:flex;flex-wrap:wrap;align-items:center;gap:12px;';

    var p = document.createElement('p');
    p.textContent = T.text;
    p.style.cssText = 'margin:0;flex:1 1 260px;min-width:0;';

    var btnWrap = document.createElement('div');
    btnWrap.style.cssText = 'display:flex;gap:8px;flex:0 0 auto;margin-inline-start:auto;';

    var btnBase =
      'min-height:44px;padding:8px 18px;border-radius:12px;cursor:pointer;' +
      'font:inherit;font-weight:600;border:0;white-space:nowrap;';

    var accept = document.createElement('button');
    accept.type = 'button';
    accept.textContent = T.accept;
    accept.style.cssText = btnBase + 'background:#2563eb;color:#fff;';
    accept.onclick = function () {
      decide(true);
    };

    var decline = document.createElement('button');
    decline.type = 'button';
    decline.textContent = T.decline;
    decline.style.cssText = btnBase + 'background:transparent;border:1px solid #3f3f46;';
    decline.onclick = function () {
      decide(false);
    };

    applyBannerTheme(banner, decline);

    var observer = null;
    if (typeof MutationObserver !== 'undefined') {
      observer = new MutationObserver(function () {
        if (!document.body.contains(banner)) {
          observer.disconnect();
          return;
        }
        applyBannerTheme(banner, decline);
      });
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['data-theme'],
      });
    }

    btnWrap.appendChild(accept);
    btnWrap.appendChild(decline);
    banner.appendChild(p);
    banner.appendChild(btnWrap);
    document.body.appendChild(banner);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', show);
  } else {
    show();
  }
})();
