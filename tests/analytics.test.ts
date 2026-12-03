import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  getMeasurementId,
  initAnalytics,
  trackEvent,
  trackSectionView,
} from '../src/utils/analytics';

afterEach(() => {
  vi.unstubAllEnvs();
});

describe('getMeasurementId', () => {
  it('returns empty string by default (no hardcoded fallback ID)', () => {
    expect(getMeasurementId()).toBe('');
  });

  it('prefers the build-time env override', () => {
    vi.stubEnv('VITE_GA_MEASUREMENT_ID', 'G-TEST12345');
    expect(getMeasurementId()).toBe('G-TEST12345');
  });

  it('trims whitespace from the env override', () => {
    vi.stubEnv('VITE_GA_MEASUREMENT_ID', '  G-TEST12345  ');
    expect(getMeasurementId()).toBe('G-TEST12345');
  });
});

describe('SSR safety', () => {
  it('never throws when window/document are unavailable', () => {
    expect(() => initAnalytics()).not.toThrow();
    expect(() => trackEvent('test_event', { a: 1 })).not.toThrow();
    expect(() => trackSectionView('#portfolio')).not.toThrow();
  });
});
