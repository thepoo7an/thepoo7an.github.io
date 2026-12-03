import { describe, expect, it } from 'vitest';
import { getBilingualDisplayTitle, getDisplayTitle } from '../src/data/titleOverrides';

describe('getBilingualDisplayTitle', () => {
  it('returns curated overrides for known captions', () => {
    const result = getBilingualDisplayTitle('#فوریو', 'tiktok');
    expect(result.fa).toBe('تایپوگرافی لیریک موزیک');
    expect(result.en).toBe('Music Lyric Typography Reel');
  });

  it('matches after trimming whitespace', () => {
    const result = getBilingualDisplayTitle('  #فوریو  ', 'tiktok');
    expect(result.fa).toBe('تایپوگرافی لیریک موزیک');
  });

  it('falls back per platform for empty titles', () => {
    expect(getBilingualDisplayTitle('', 'youtube').en).toBe('YouTube Shorts — Lyric Typography');
    expect(getBilingualDisplayTitle('', 'instagram').fa).toBe('ریلز اینستاگرام — تایپوگرافی لیریک');
    expect(getBilingualDisplayTitle('', 'unknown').fa).toBe('تایپوگرافی لیریک موزیک');
  });

  it('never leaks Persian captions into the English UI without an override', () => {
    const result = getBilingualDisplayTitle('سلام دنیا این یک تست طولانی است', 'tiktok');
    expect(result.fa).toBe('سلام دنیا این یک تست طولانی است');
    expect(result.en).toBe('TikTok Release — Lyric Typography');
  });

  it('passes English captions through to the English UI', () => {
    const result = getBilingualDisplayTitle('Hello World Release', 'youtube');
    expect(result.en).toBe('Hello World Release');
  });

  it('strips hashtags and rejects placeholder titles', () => {
    expect(getBilingualDisplayTitle('Video #1234', 'tiktok').fa).toBe(
      'ویدیو تیک‌تاک — تایپوگرافی لیریک'
    );
    expect(getBilingualDisplayTitle('#fyp #foryou', 'tiktok').fa).toBe(
      'ویدیو تیک‌تاک — تایپوگرافی لیریک'
    );
  });

  it('getDisplayTitle returns the Persian variant', () => {
    expect(getDisplayTitle('#فوریو', 'tiktok')).toBe('تایپوگرافی لیریک موزیک');
  });
});
