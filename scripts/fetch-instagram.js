/**
 * Sync Instagram Reels metadata & cached WebP covers for @thepoo7an.
 *
 * Strategies (tried in order, never fabricating view counts):
 * 1. Official Meta Instagram Graph API when INSTAGRAM_ACCESS_TOKEN +
 *    INSTAGRAM_USER_ID are configured (full auto-discovery + insights).
 * 2. Zero-token public Reel cover sync for any shortcode/URL listed in
 *    `src/data/instagram-reels.txt` (or already in `src/data/instagram.json`):
 *    fetches OG metadata (`facebookexternalhit/1.1`, fallback `/embed/captioned/`),
 *    verifies `@thepoo7an` ownership, extracts caption + cover image, and caches
 *    it permanently as an optimized WebP under `public/images/portfolio/instagram/`
 *    so Meta CDN URL expiration never breaks thumbnails.
 */

import fs from 'fs';
import path from 'path';

const USERNAME = 'thepoo7an';
const PRIMARY_PATH = path.resolve(process.cwd(), 'src/data/instagram.json');
const PUBLIC_PATH = path.resolve(process.cwd(), 'public/data/instagram.json');
const REELS_LIST_PATH = path.resolve(process.cwd(), 'src/data/instagram-reels.txt');
const COVERS_DIR = path.resolve(process.cwd(), 'public/images/portfolio/instagram');

const BROWSER_UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36';
const OG_UA = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)';

function decodeHtmlEntities(input) {
  if (!input) return '';
  return String(input)
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#039;|&#x27;|&apos;/g, "'")
    .replace(/&#064;/g, '@')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)));
}

function compareMediaIdsDesc(a, b) {
  try {
    const ba = BigInt(a?.mediaId || '0');
    const bb = BigInt(b?.mediaId || '0');
    return bb > ba ? 1 : bb < ba ? -1 : 0;
  } catch {
    return 0;
  }
}

function extractShortcode(raw) {
  const value = String(raw || '').trim();
  if (!value || value.startsWith('#')) return null;
  const urlMatch = value.match(/instagram\.com\/(?:[^/\s]+\/)?(?:reel|p)\/([A-Za-z0-9_-]{8,15})/i);
  if (urlMatch) return urlMatch[1];
  if (/^[A-Za-z0-9_-]{8,15}$/.test(value)) return value;
  return null;
}

function loadConfiguredShortcodes() {
  if (!fs.existsSync(REELS_LIST_PATH)) return [];
  const raw = fs.readFileSync(REELS_LIST_PATH, 'utf-8');
  const codes = [];
  const seen = new Set();
  for (const line of raw.split(/\r?\n/)) {
    const code = extractShortcode(line);
    if (code && !seen.has(code)) {
      seen.add(code);
      codes.push(code);
    }
  }
  return codes;
}

function resolveLocalThumb(code) {
  const webpAbs = path.join(COVERS_DIR, `${code}.webp`);
  if (fs.existsSync(webpAbs)) return `./images/portfolio/instagram/${code}.webp`;
  const jpgAbs = path.join(COVERS_DIR, `${code}.jpg`);
  if (fs.existsSync(jpgAbs)) return `./images/portfolio/instagram/${code}.jpg`;
  return undefined;
}

function resolveLocalFallbackJpg(code) {
  const jpgAbs = path.join(COVERS_DIR, `${code}.jpg`);
  return fs.existsSync(jpgAbs) ? `./images/portfolio/instagram/${code}.jpg` : undefined;
}

async function cacheCoverImage(code, imageUrl) {
  const existingWebp = path.join(COVERS_DIR, `${code}.webp`);
  if (fs.existsSync(existingWebp)) {
    return `./images/portfolio/instagram/${code}.webp`;
  }
  if (!imageUrl || !/^https?:\/\//i.test(imageUrl)) {
    return resolveLocalThumb(code);
  }

  fs.mkdirSync(COVERS_DIR, { recursive: true });
  try {
    const res = await fetch(imageUrl, {
      headers: { 'User-Agent': BROWSER_UA },
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.warn(`Could not download Instagram cover for ${code}: HTTP ${res.status}`);
      return resolveLocalThumb(code);
    }
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.startsWith('image/')) {
      console.warn(`Skipping non-image response for Instagram ${code}: ${contentType}`);
      return resolveLocalThumb(code);
    }
    const buf = Buffer.from(await res.arrayBuffer());

    let sharpMod = null;
    try {
      sharpMod = (await import('sharp')).default;
    } catch {
      sharpMod = null;
    }

    if (sharpMod) {
      await sharpMod(buf)
        .resize(640, 800, { fit: 'cover', position: 'center' })
        .webp({ quality: 82 })
        .toFile(existingWebp);
      console.log(`Cached Instagram WebP cover: ${code}`);
      return `./images/portfolio/instagram/${code}.webp`;
    }

    console.warn(`sharp not installed — saving raw JPG cover for Instagram ${code}.`);
    const jpgAbs = path.join(COVERS_DIR, `${code}.jpg`);
    fs.writeFileSync(jpgAbs, buf);
    return `./images/portfolio/instagram/${code}.jpg`;
  } catch (err) {
    console.warn(`Could not cache Instagram cover for ${code}:`, err.message);
    return resolveLocalThumb(code);
  }
}

function extractMeta(html, propertyName) {
  const re = new RegExp(
    `<meta[^>]+(?:property|name)=["']${propertyName}["'][^>]+content=["']([^"']+)["']`,
    'i'
  );
  const reverseRe = new RegExp(
    `<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["']${propertyName}["']`,
    'i'
  );
  const match = html.match(re) || html.match(reverseRe);
  return match ? decodeHtmlEntities(match[1]) : '';
}

function extractCaptionFromOgTitle(ogTitle) {
  if (!ogTitle) return '';
  const quoted = ogTitle.match(/on Instagram:\s*"([\s\S]+)"\s*$/i);
  if (quoted) return quoted[1].trim();
  return '';
}

async function fetchPublicReelMetadata(code) {
  const reelUrl = `https://www.instagram.com/reel/${code}/`;
  let ownerVerified = false;
  let cdnThumbnailUrl = '';
  let caption = '';

  // Primary public strategy: OG tags via crawler user-agent
  try {
    const res = await fetch(reelUrl, {
      headers: {
        'User-Agent': OG_UA,
        'Accept-Language': 'en-US,en;q=0.9',
      },
      signal: AbortSignal.timeout(8000),
    });
    if (res.ok) {
      const html = await res.text();
      const ogUrl = extractMeta(html, 'og:url');
      const ogImage = extractMeta(html, 'og:image');
      const ogTitle = extractMeta(html, 'og:title');
      if (ogUrl && new RegExp(`instagram\\.com\\/${USERNAME}\\/`, 'i').test(ogUrl)) {
        ownerVerified = true;
      } else if (ogUrl && /instagram\.com\/[^/]+\/(?:reel|p)\//i.test(ogUrl)) {
        console.warn(`Filtered out non-owner Instagram reel ${code} (og:url="${ogUrl}")`);
        return { rejected: true };
      }
      if (ogImage && /^https?:\/\//i.test(ogImage)) {
        cdnThumbnailUrl = ogImage;
      }
      caption = extractCaptionFromOgTitle(ogTitle);
    }
  } catch (err) {
    console.warn(`OG metadata fetch skipped for ${code}:`, err.message);
  }

  // Secondary fallback: public embed page if OG image was missing
  if (!cdnThumbnailUrl) {
    try {
      const embedRes = await fetch(`https://www.instagram.com/reel/${code}/embed/captioned/`, {
        headers: {
          'User-Agent': BROWSER_UA,
          'Accept-Language': 'en-US,en;q=0.9',
        },
        signal: AbortSignal.timeout(8000),
      });
      if (embedRes.ok) {
        const html = await embedRes.text();
        if (new RegExp(`@${USERNAME}|instagram\\.com\\/${USERNAME}`, 'i').test(html)) {
          ownerVerified = true;
        }
        const imgMatch = html.match(
          /<img[^>]+class=["'][^"']*EmbeddedMediaImage[^"']*["'][^>]+src=["']([^"']+)["']/i
        );
        if (imgMatch) {
          cdnThumbnailUrl = decodeHtmlEntities(imgMatch[1]);
        }
      }
    } catch (err) {
      console.warn(`Embed fetch skipped for ${code}:`, err.message);
    }
  }

  return { rejected: false, ownerVerified, cdnThumbnailUrl, caption };
}

async function fetchGraphInsights(mediaId, token) {
  try {
    const url = `https://graph.instagram.com/v21.0/${mediaId}/insights?metric=views,plays&access_token=${encodeURIComponent(token)}`;
    const res = await fetch(url, { signal: AbortSignal.timeout(5000) });
    if (!res.ok) return {};
    const json = await res.json();
    const metrics = Array.isArray(json.data) ? json.data : [];
    const viewsMetric = metrics.find((m) => m.name === 'views' || m.name === 'plays');
    const val = viewsMetric?.values?.[0]?.value;
    return typeof val === 'number' && val > 0 ? { viewCount: val } : {};
  } catch {
    return {};
  }
}

async function syncFromGraphApi(existingData) {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const userId = process.env.INSTAGRAM_USER_ID;
  if (!token || !userId) return null;

  console.log('INSTAGRAM_ACCESS_TOKEN detected — syncing via Instagram Graph API...');
  const fields =
    'id,caption,media_type,media_product_type,thumbnail_url,media_url,permalink,shortcode,timestamp,like_count';
  const url = `https://graph.instagram.com/v21.0/${encodeURIComponent(userId)}/media?fields=${fields}&limit=25&access_token=${encodeURIComponent(token)}`;

  const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
  if (!res.ok) {
    console.warn(`Instagram Graph API returned ${res.status}; falling back to public cover sync.`);
    return null;
  }

  const json = await res.json();
  const items = Array.isArray(json.data) ? json.data : [];
  const reelsOnly = items.filter(
    (m) => m.media_type === 'VIDEO' || m.media_product_type === 'REELS'
  );
  if (reelsOnly.length === 0) return null;

  const existingByCode = new Map((existingData.reels || []).map((r) => [r.code, r]));
  const updatedReels = await Promise.all(
    reelsOnly.map(async (m) => {
      const codeMatch = m.permalink?.match(/\/(?:reel|p)\/([^/?#]+)/);
      const code = m.shortcode || (codeMatch ? codeMatch[1] : m.id);
      const prev = existingByCode.get(code);
      const insights = await fetchGraphInsights(m.id, token);
      const cdnThumb = m.thumbnail_url || m.media_url || prev?.cdnThumbnailUrl || '';
      const localThumb = await cacheCoverImage(code, cdnThumb);
      const fallbackJpg = resolveLocalFallbackJpg(code);

      return {
        ...(prev || {}),
        id: code,
        code,
        mediaId: m.id,
        title:
          prev?.title ||
          (m.caption ? m.caption.split('\n')[0].slice(0, 64) : `ریلز اینستاگرام · ${code}`),
        titleEn: prev?.titleEn || `Instagram Reel · ${code}`,
        caption: m.caption || prev?.caption || '',
        url: m.permalink || prev?.url || `https://www.instagram.com/reel/${code}/`,
        embedUrl: `https://www.instagram.com/reel/${code}/embed/`,
        thumbnailUrl: localThumb || prev?.thumbnailUrl || cdnThumb,
        ...(fallbackJpg
          ? { fallbackThumbnailUrl: fallbackJpg }
          : prev?.fallbackThumbnailUrl
            ? { fallbackThumbnailUrl: prev.fallbackThumbnailUrl }
            : {}),
        ...(cdnThumb ? { cdnThumbnailUrl: cdnThumb } : {}),
        ...(prev?.localVideoUrl ? { localVideoUrl: prev.localVideoUrl } : {}),
        publishedAt: m.timestamp || prev?.publishedAt,
        ...(typeof insights.viewCount === 'number'
          ? { viewCount: insights.viewCount }
          : typeof prev?.viewCount === 'number'
            ? { viewCount: prev.viewCount }
            : {}),
        ...(typeof m.like_count === 'number'
          ? { likeCount: m.like_count }
          : typeof prev?.likeCount === 'number'
            ? { likeCount: prev.likeCount }
            : {}),
      };
    })
  );

  // Merge any older archived local reels not present in the latest 25
  const seen = new Set(updatedReels.map((r) => r.code));
  for (const prev of existingData.reels || []) {
    if (!seen.has(prev.code)) updatedReels.push(prev);
  }

  return updatedReels;
}

async function syncPublicReelCovers(existingData) {
  const existingReels = existingData.reels || [];
  const existingByCode = new Map(existingReels.map((r) => [r.code, r]));
  const configuredCodes = loadConfiguredShortcodes();
  const orderedCodes = [];
  const seen = new Set();

  // Configured codes come first (top line = newest reel)
  for (const code of configuredCodes) {
    if (!seen.has(code)) {
      seen.add(code);
      orderedCodes.push(code);
    }
  }
  for (const prev of existingReels) {
    if (prev?.code && !seen.has(prev.code)) {
      seen.add(prev.code);
      orderedCodes.push(prev.code);
    }
  }

  let changedAny = false;
  const updatedReels = [];

  for (const code of orderedCodes) {
    const prev = existingByCode.get(code);
    const localExisting = resolveLocalThumb(code);

    // Existing reel with a cached local WebP/JPG cover: keep untouched without unnecessary requests
    if (prev && localExisting) {
      updatedReels.push(
        prev.thumbnailUrl === localExisting ? prev : { ...prev, thumbnailUrl: localExisting }
      );
      if (prev.thumbnailUrl !== localExisting) changedAny = true;
      continue;
    }

    // New reel code or reel missing a cached local cover: fetch public OG/embed metadata & cache WebP
    const meta = await fetchPublicReelMetadata(code);
    if (meta.rejected) {
      continue;
    }
    if (!prev && !meta.ownerVerified) {
      console.warn(`Skipped unverified Instagram reel ${code} (owner could not be confirmed).`);
      continue;
    }

    const cdnThumb = meta.cdnThumbnailUrl || prev?.cdnThumbnailUrl || '';
    const cachedThumb = await cacheCoverImage(code, cdnThumb);
    const fallbackJpg = resolveLocalFallbackJpg(code);
    const caption = prev?.caption || meta.caption || '';
    const firstLine = caption ? caption.split('\n')[0].trim().slice(0, 64) : '';

    const nextReel = {
      ...(prev || {}),
      id: code,
      code,
      ...(prev?.mediaId ? { mediaId: prev.mediaId } : {}),
      title: prev?.title || firstLine || `ریلز اینستاگرام · ${code}`,
      titleEn: prev?.titleEn || `Instagram Reel · ${code}`,
      caption,
      url: prev?.url || `https://www.instagram.com/reel/${code}/`,
      embedUrl: prev?.embedUrl || `https://www.instagram.com/reel/${code}/embed/`,
      thumbnailUrl: cachedThumb || prev?.thumbnailUrl || cdnThumb,
      ...(fallbackJpg
        ? { fallbackThumbnailUrl: fallbackJpg }
        : prev?.fallbackThumbnailUrl
          ? { fallbackThumbnailUrl: prev.fallbackThumbnailUrl }
          : {}),
      ...(cdnThumb ? { cdnThumbnailUrl: cdnThumb } : {}),
      ...(prev?.localVideoUrl ? { localVideoUrl: prev.localVideoUrl } : {}),
      ...(prev?.publishedAt ? { publishedAt: prev.publishedAt } : {}),
    };

    if (!nextReel.thumbnailUrl) {
      console.warn(`No cover available yet for Instagram reel ${code}; skipping.`);
      continue;
    }

    changedAny = true;
    updatedReels.push(nextReel);
  }

  return { reels: updatedReels, changedAny, configuredTopCode: configuredCodes[0] };
}

async function main() {
  if (!fs.existsSync(PRIMARY_PATH)) {
    throw new Error('src/data/instagram.json not found');
  }

  const current = JSON.parse(fs.readFileSync(PRIMARY_PATH, 'utf-8'));
  const apiReels = await syncFromGraphApi(current);
  const publicSync = apiReels ? null : await syncPublicReelCovers(current);
  const reels = apiReels || publicSync.reels;
  const didUpdate = Boolean(apiReels || publicSync?.changedAny);

  const sortedByLatest = [...reels].sort((a, b) => {
    const ta = a.publishedAt ? Date.parse(a.publishedAt) : 0;
    const tb = b.publishedAt ? Date.parse(b.publishedAt) : 0;
    if (tb !== ta) return tb - ta;
    return compareMediaIdsDesc(a, b);
  });

  // Prefer Graph API/timestamp latest; when using zero-token list, respect top entry in instagram-reels.txt
  const configuredTop =
    !apiReels &&
    publicSync?.configuredTopCode &&
    reels.some((r) => r.code === publicSync.configuredTopCode)
      ? publicSync.configuredTopCode
      : null;

  const latestReelId =
    configuredTop || sortedByLatest[0]?.code || current.latestReelId || 'Dc5pgATNmAk';
  const withViews = reels.filter((r) => typeof r.viewCount === 'number' && r.viewCount > 0);
  const mostViewedReelId =
    withViews.length > 0
      ? [...withViews].sort((a, b) => (b.viewCount || 0) - (a.viewCount || 0))[0].code
      : current.mostViewedReelId || 'DbgAe6cNsdr';

  const nextData = {
    ...current,
    latestReelId,
    mostViewedReelId,
    reels,
    lastUpdated: didUpdate ? new Date().toISOString() : current.lastUpdated,
  };

  const prevComparable = JSON.stringify({
    latestReelId: current.latestReelId,
    mostViewedReelId: current.mostViewedReelId,
    reels: current.reels,
  });
  const nextComparable = JSON.stringify({
    latestReelId: nextData.latestReelId,
    mostViewedReelId: nextData.mostViewedReelId,
    reels: nextData.reels,
  });

  if (prevComparable === nextComparable && fs.existsSync(PUBLIC_PATH)) {
    console.log(
      `Instagram metadata already up to date (latest=${latestReelId}, flagship/top=${mostViewedReelId}). Skipping write.`
    );
    return;
  }

  for (const filePath of [PRIMARY_PATH, PUBLIC_PATH]) {
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(filePath, JSON.stringify(nextData, null, 2) + '\n', 'utf-8');
    console.log(`Updated: ${filePath}`);
  }
}

main().catch((err) => {
  console.error('Error in fetch-instagram:', err);
  process.exit(1);
});
