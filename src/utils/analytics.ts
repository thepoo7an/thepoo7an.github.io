/**
 * Google Analytics 4 (gtag.js) Integration
 *
 * Supports dynamic initialization via VITE_GA_MEASUREMENT_ID,
 * pageview tracking for single-page hash navigation,
 * and key interaction events (Order, Instagram, Telegram, Portfolio preview).
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    GA_MEASUREMENT_ID?: string;
  }
}

let isInitialized = false;

export const getMeasurementId = (): string => {
  const envId = (import.meta.env.VITE_GA_MEASUREMENT_ID as string | undefined)?.trim();
  if (envId) return envId;
  if (typeof window !== 'undefined' && window.GA_MEASUREMENT_ID) {
    return window.GA_MEASUREMENT_ID.trim();
  }
  if (typeof document !== 'undefined') {
    const metaTag = document
      .querySelector('meta[name="ga-measurement-id"]')
      ?.getAttribute('content')
      ?.trim();
    if (metaTag) return metaTag;
  }
  // No hardcoded ID here: the default property lives in public/ga.js so there
  // is exactly one source of truth (see README — GA4 Setup).
  return '';
};

/** True when the browser sends a Do Not Track / Global Privacy Control signal. */
const hasPrivacySignal = (): boolean => {
  if (typeof navigator === 'undefined') return false;
  const nav = navigator as Navigator & { globalPrivacyControl?: boolean };
  const win = window as Window & { doNotTrack?: string };
  return nav.doNotTrack === '1' || win.doNotTrack === '1' || Boolean(nav.globalPrivacyControl);
};

export const initAnalytics = (): void => {
  if (typeof window === 'undefined' || isInitialized) return;

  // Respect browser-level privacy signals entirely (mirrors public/ga.js).
  if (hasPrivacySignal()) {
    isInitialized = true;
    return;
  }

  const measurementId = getMeasurementId();

  // Always ensure dataLayer and gtag are safely declared
  window.dataLayer = window.dataLayer || [];
  window.gtag =
    window.gtag ||
    function (...args: unknown[]) {
      window.dataLayer?.push(args);
    };

  if (!measurementId) {
    // No build-time override — load the shared default loader (public/ga.js).
    // It is a no-op when its DEFAULT_ID is empty, so analytics can be fully
    // disabled from a single place.
    isInitialized = true;
    if (!document.querySelector('script[data-ga-default]')) {
      const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
      const script = document.createElement('script');
      script.async = true;
      script.src = `${base}/ga.js`;
      script.setAttribute('data-ga-default', 'true');
      document.head.appendChild(script);
    }
    if (import.meta.env.DEV) {
      console.info(
        '[Analytics] Using default GA loader (public/ga.js). Set VITE_GA_MEASUREMENT_ID to override, or empty DEFAULT_ID in ga.js to disable.'
      );
    }
    return;
  }

  // Prevent duplicate script tags and redundant initial config
  const existingScript = document.querySelector(`script[src*="googletagmanager.com/gtag/js"]`);
  if (!existingScript) {
    const script = document.createElement('script');
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
    document.head.appendChild(script);

    // Consent Mode v2 defaults — analytics cookies stay denied until the
    // visitor opts in via window.setAnalyticsConsent(true) (see public/ga.js).
    let storedConsent: string | null = null;
    try {
      storedConsent = localStorage.getItem('analytics_consent');
    } catch {
      // storage unavailable
    }
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: storedConsent === 'granted' ? 'granted' : 'denied',
    });

    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      send_page_view: true,
    });
  }

  isInitialized = true;
};

export const trackSectionView = (sectionName: string): void => {
  if (typeof window === 'undefined') return;
  const cleanName = sectionName.replace(/^#/, '') || 'home';
  trackEvent('section_view', {
    section_name: cleanName,
    page_location: window.location.href,
  });
};

export const trackPageView = (path: string, title?: string): void => {
  if (typeof window === 'undefined') return;

  const measurementId = getMeasurementId();
  if (measurementId && window.gtag) {
    window.gtag('event', 'page_view', {
      page_path: path,
      page_title: title || document.title,
      page_location: window.location.href,
    });
  }
};

export const trackEvent = (
  eventName: string,
  params?: Record<string, string | number | boolean | undefined>
): void => {
  if (typeof window === 'undefined') return;

  if (window.gtag) {
    window.gtag('event', eventName, params);
  }

  if (import.meta.env.DEV) {
    console.debug(`[Analytics Event] ${eventName}:`, params);
  }
};

export const trackContactClick = (
  channel: 'instagram' | 'telegram' | 'order_page' | 'sticky_cta' | 'youtube' | 'tiktok'
): void => {
  trackEvent('contact_channel_click', {
    channel,
    page_location: typeof window !== 'undefined' ? window.location.hash || '#home' : '',
  });
};

export const trackWorkPreview = (workId: string, action: 'play' | 'pause' | 'lightbox'): void => {
  trackEvent('portfolio_interaction', {
    work_id: workId,
    action_type: action,
  });
};

export const trackSafeZoneToggled = (enabled: boolean, workId?: string): void => {
  trackEvent('safe_zone_toggled', {
    enabled,
    work_id: workId || '',
  });
};

export const trackPackageEstimated = (
  planId: string,
  durationChoice: string,
  assetsChoice: string
): void => {
  trackEvent('package_estimated', {
    plan_id: planId,
    duration_choice: durationChoice,
    assets_choice: assetsChoice,
  });
};

export const trackOrderStarted = (planId: string, planName: string, price?: number): void => {
  trackEvent('order_started', {
    plan_id: planId,
    plan_name: planName,
    value: price,
    currency: 'IRR',
  });
};
