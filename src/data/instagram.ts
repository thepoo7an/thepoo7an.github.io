import initialInstagramData from './instagram.json';

export interface InstagramReel {
  id: string;
  code: string;
  mediaId?: string;
  title: string;
  titleEn: string;
  caption: string;
  url: string;
  embedUrl: string;
  thumbnailUrl: string;
  fallbackThumbnailUrl?: string;
  cdnThumbnailUrl?: string;
  localVideoUrl?: string;
  publishedAt?: string;
  viewCount?: number;
  likeCount?: number;
}

export interface InstagramData {
  username: string;
  profileUrl: string;
  latestReelId?: string;
  mostViewedReelId?: string;
  reels: InstagramReel[];
  lastUpdated: string;
}

export const INITIAL_INSTAGRAM_DATA: InstagramData = initialInstagramData as InstagramData;

/**
 * Attempts to revalidate and fetch newest Instagram cached metadata from static JSON.
 */
export async function fetchLiveInstagramData(): Promise<InstagramData | null> {
  try {
    const base = import.meta.env.BASE_URL || '/';
    // Revalidate via ETag/Last-Modified (304 when unchanged) instead of
    // cache-busting every visit with a timestamp + no-store.
    const jsonPath = `${base.replace(/\/$/, '')}/data/instagram.json`;
    const localRes = await fetch(jsonPath, { cache: 'no-cache' });
    if (localRes.ok) {
      const data = await localRes.json();
      if (data && data.username && Array.isArray(data.reels) && data.reels.length > 0) {
        return data as InstagramData;
      }
    }
  } catch {
    // Ignore and fallback gracefully
  }

  return null;
}
