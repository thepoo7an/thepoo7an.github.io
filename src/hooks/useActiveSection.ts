import { useState, useEffect } from 'react';

export type PageSectionId =
  | ''
  | 'portfolio'
  | 'services'
  | 'workflow'
  | 'pricing'
  | 'faq';

const SECTION_IDS: Exclude<PageSectionId, ''>[] = [
  'portfolio',
  'services',
  'workflow',
  'pricing',
  'faq',
];

/**
 * Shared active-section store: a single rAF-throttled scroll/resize listener
 * feeds every subscriber (Screen2 header + MobileTabBar), instead of each
 * hook instance attaching its own unthrottled listeners.
 */
let currentSection: PageSectionId = '';
const subscribers = new Set<(section: PageSectionId) => void>();
let rafId = 0;
let attached = false;

function computeActiveSection(): PageSectionId {
  const scrollY = window.scrollY;
  const triggerY = scrollY + 240;

  const firstEl = document.getElementById(SECTION_IDS[0]);
  if (firstEl) {
    const firstTop = firstEl.getBoundingClientRect().top + scrollY;
    if (triggerY < firstTop) return '';
  }

  const docBottom = document.documentElement.scrollHeight;
  if (scrollY + window.innerHeight >= docBottom - 24) {
    return 'faq';
  }

  let current: PageSectionId = '';
  for (const id of SECTION_IDS) {
    const el = document.getElementById(id);
    if (!el) continue;
    const top = el.getBoundingClientRect().top + scrollY;
    if (triggerY >= top) {
      current = id;
    }
  }
  return current;
}

function publish() {
  const next = computeActiveSection();
  if (next === currentSection) return;
  currentSection = next;
  subscribers.forEach((fn) => fn(next));
}

function scheduleUpdate() {
  if (rafId) return;
  rafId = window.requestAnimationFrame(() => {
    rafId = 0;
    publish();
  });
}

function attach() {
  if (attached || typeof window === 'undefined') return;
  attached = true;
  window.addEventListener('scroll', scheduleUpdate, { passive: true });
  window.addEventListener('resize', scheduleUpdate, { passive: true });
  window.addEventListener('hashchange', scheduleUpdate);
  publish();
}

function detach() {
  if (!attached) return;
  attached = false;
  window.removeEventListener('scroll', scheduleUpdate);
  window.removeEventListener('resize', scheduleUpdate);
  window.removeEventListener('hashchange', scheduleUpdate);
  if (rafId) {
    window.cancelAnimationFrame(rafId);
    rafId = 0;
  }
}

export function useActiveSection(): PageSectionId {
  const [activeSection, setActiveSection] = useState<PageSectionId>(currentSection);

  useEffect(() => {
    subscribers.add(setActiveSection);
    if (subscribers.size === 1) {
      attach();
    } else {
      setActiveSection(currentSection);
    }
    return () => {
      subscribers.delete(setActiveSection);
      if (subscribers.size === 0) detach();
    };
  }, []);

  return activeSection;
}
