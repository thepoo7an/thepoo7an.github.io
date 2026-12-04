import { describe, expect, it, vi } from 'vitest';
import {
  toPersianDigits,
  formatViewCount,
  formatShortDate,
  resolveMediaUrl,
  buildMergedWorkItems,
  buildPlatformHighlights,
  instagramReelToWorkItem,
  tiktokVideoToWorkItem,
  WORK_ITEMS,
} from '../src/data/works';
import { INITIAL_INSTAGRAM_DATA } from '../src/data/instagram';
import { INITIAL_TIKTOK_DATA } from '../src/data/tiktok';

describe('toPersianDigits', () => {
  it('converts latin digits to Persian digits', () => {
    expect(toPersianDigits('1234567890')).toBe('۱۲۳۴۵۶۷۸۹۰');
    expect(toPersianDigits(42)).toBe('۴۲');
  });
});

describe('formatViewCount', () => {
  it('formats small counts with separators', () => {
    expect(formatViewCount(999, true)).toBe('999 views');
    expect(formatViewCount(999, false)).toBe('۹۹۹ بازدید');
    expect(formatViewCount(9999, true)).toBe('9,999 views');
    expect(formatViewCount(9999, false)).toBe('۹٬۹۹۹ بازدید');
  });

  it('formats thousands from 10K upward', () => {
    expect(formatViewCount(10_000, true)).toBe('10K views');
    expect(formatViewCount(25_500, true)).toBe('25.5K views');
    expect(formatViewCount(150_700, false)).toBe('۱۵۰.۷ هزار بازدید');
  });

  it('formats millions', () => {
    expect(formatViewCount(1_000_000, true)).toBe('1M views');
    expect(formatViewCount(1_500_000, true)).toBe('1.5M views');
    expect(formatViewCount(2_000_000, false)).toBe('۲ میلیون بازدید');
  });
});

describe('formatShortDate', () => {
  it('formats ISO dates in English', () => {
    expect(formatShortDate('2026-11-19T00:00:00Z', true)).toBe('Nov 19, 2026');
  });

  it('formats ISO dates in Persian with zero padding', () => {
    expect(formatShortDate('2026-01-05T00:00:00Z', false)).toBe('۲۰۲۶/۰۱/۰۵');
  });

  it('returns empty string for missing or invalid dates', () => {
    expect(formatShortDate(undefined)).toBe('');
    expect(formatShortDate('not-a-date')).toBe('');
  });
});

describe('resolveMediaUrl', () => {
  it('passes through absolute URLs and undefined', () => {
    expect(resolveMediaUrl(undefined)).toBeUndefined();
    expect(resolveMediaUrl('https://cdn.example.com/a.webp')).toBe(
      'https://cdn.example.com/a.webp'
    );
    expect(resolveMediaUrl('http://x.dev/v.mp4')).toBe('http://x.dev/v.mp4');
  });

  it('rewrites relative paths to root-absolute (works from / and /en/)', () => {
    expect(resolveMediaUrl('./images/portfolio/instagram/a.webp')).toBe(
      '/images/portfolio/instagram/a.webp'
    );
  });

  it('rewrites relative paths against a configured CDN base', async () => {
    vi.resetModules();
    vi.stubEnv('VITE_MEDIA_BASE_URL', 'https://media.thepoo7an.com/');
    const mod = await import('../src/data/works');
    expect(mod.resolveMediaUrl('./videos/portfolio/a.mp4')).toBe(
      'https://media.thepoo7an.com/videos/portfolio/a.mp4'
    );
    vi.unstubAllEnvs();
    vi.resetModules();
  });
});

describe('buildMergedWorkItems', () => {
  const items = buildMergedWorkItems();

  it('produces unique ids with highlights first', () => {
    const ids = items.map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(items[0].showcaseRole).toBeDefined();
  });

  it('keeps curated local covers for static items', () => {
    const hero = items.find((i) => i.id === 'instagram-DbgAe6cNsdr');
    expect(hero?.primarySrc).toBe('/images/portfolio/instagram/DbgAe6cNsdr.webp');
    expect(hero?.videoSrc).toBe('/videos/portfolio/DbgAe6cNsdr.mp4');
  });

  it('resolves covers from the synced feed for the 5 corrected TikTok items', () => {
    const fixedIds = [
      'tiktok-7601941689380408590',
      'tiktok-7657172874528328973',
      'tiktok-7649831737417157902',
      'tiktok-7648725433076223245',
      'tiktok-7649444431690517773',
    ];
    for (const id of fixedIds) {
      const item = items.find((i) => i.id === id);
      expect(item, id).toBeDefined();
      expect(item!.primarySrc.length).toBeGreaterThan(0);
      // A local cover is fine (the auto-sync regenerates them) — but it must
      // never point at ANOTHER video's cover again.
      const local = item!.primarySrc.match(/\/tiktok\/(\d+)\.(webp|jpg)$/);
      if (local) {
        expect(`tiktok-${local[1]}`, `${id} cover belongs to another video`).toBe(id);
      }
    }
  });
});

describe('buildPlatformHighlights', () => {
  it('returns three platforms with latest + most-viewed roles', () => {
    const highlights = buildPlatformHighlights();
    expect(highlights.map((h) => h.platform)).toEqual(['instagram', 'youtube', 'tiktok']);
    for (const h of highlights) {
      expect(h.latest.showcaseRole).toBe('latest');
      expect(h.mostViewed.showcaseRole).toBe('most-viewed');
      expect(h.latest.primarySrc.length).toBeGreaterThan(0);
    }
  });

  it('falls back to curated items when the Instagram feed is empty (no crash)', () => {
    const highlights = buildPlatformHighlights({ ...INITIAL_INSTAGRAM_DATA, reels: [] });
    const ig = highlights.find((h) => h.platform === 'instagram')!;
    expect(ig.latest.id).toMatch(/^instagram-/);
    expect(ig.mostViewed.id).toMatch(/^instagram-/);
  });

  it('falls back to curated items when the TikTok feed is empty (no crash)', () => {
    const highlights = buildPlatformHighlights(undefined, undefined, {
      ...INITIAL_TIKTOK_DATA,
      latestVideo: undefined,
      mostViewedVideo: undefined,
      videos: [],
    });
    const tt = highlights.find((h) => h.platform === 'tiktok')!;
    expect(tt.latest.id).toMatch(/^tiktok-/);
    expect(tt.mostViewed.id).toMatch(/^tiktok-/);
  });
});

describe('feed item mappers', () => {
  it('maps an Instagram reel to a work item', () => {
    const reel = {
      id: 'TESTCODE123',
      code: 'TESTCODE123',
      title: 'تست',
      titleEn: 'Test',
      caption: '',
      url: 'https://www.instagram.com/reel/TESTCODE123/',
      embedUrl: 'https://www.instagram.com/reel/TESTCODE123/embed/',
      thumbnailUrl: './images/portfolio/instagram/DbgAe6cNsdr.webp',
    };
    const item = instagramReelToWorkItem(reel, 'latest');
    expect(item.id).toBe('instagram-TESTCODE123');
    expect(item.platform).toBe('instagram');
    expect(item.showcaseRole).toBe('latest');
    expect(item.externalUrl).toBe(reel.url);
    expect(item.primarySrc).toBe('/images/portfolio/instagram/DbgAe6cNsdr.webp');
  });

  it('derives publishedAt from TikTok createTime', () => {
    const item = tiktokVideoToWorkItem({
      id: '7549569804462476558',
      url: 'https://www.tiktok.com/@thepoo7an/video/7549569804462476558',
      title: 'test',
      authorName: 'thepoo7an',
      createTime: 1_700_000_000,
      viewCount: 100,
    });
    expect(item.publishedAt).toBe(new Date(1_700_000_000 * 1000).toISOString());
    expect(item.viewCount).toBe(100);
  });

  it('keeps the featured hero reel pointing at the first curated work', () => {
    expect(WORK_ITEMS[0].id).toBe('instagram-DbgAe6cNsdr');
  });
});
