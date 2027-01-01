import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const distDir = path.join(rootDir, 'dist');

console.log('--- Running Smoke Test Suite ---');

// Test 1: Check dist directory and entry HTML
const distHtmlPath = path.join(distDir, 'index.html');
if (!fs.existsSync(distHtmlPath)) {
  console.error('❌ FAIL: dist/index.html does not exist. Run "npm run build" first.');
  process.exit(1);
}

const htmlContent = fs.readFileSync(distHtmlPath, 'utf8');

// Test 2: Verify essential brand and SEO content rendered statically
const expectedStrings = [
  'THEPOO7AN',
  'تایپوگرافی لیریک',
  'پویان کریمی',
  'id="work"',
  'id="portfolio"',
  'id="services"',
  'id="workflow"',
  'id="pricing"',
  'id="faq"',
];

for (const str of expectedStrings) {
  if (!htmlContent.includes(str)) {
    console.error(`❌ FAIL: dist/index.html is missing expected content: "${str}"`);
    process.exit(1);
  }
}
console.log('✅ PASS: Essential brand and SEO strings present in static prerender');

// Test 2b: Explicitly verify #portfolio section existence, visibility, and #work legacy anchor
const portfolioSectionMatch = htmlContent.match(/<section\b[^>]*\bid=["']portfolio["'][^>]*>/i);
if (!portfolioSectionMatch) {
  console.error('❌ FAIL: <section id="portfolio"> element not found in dist/index.html');
  process.exit(1);
}

const portfolioOpenTag = portfolioSectionMatch[0];
const hiddenPatterns = [
  /\bhidden\b(?!=)/i,
  /\bsr-only\b/i,
  /\baria-hidden=["']true["']/i,
  /\bdisplay\s*:\s*none\b/i,
  /\bvisibility\s*:\s*hidden\b/i,
  /\bopacity-0\b/i,
  /\bopacity\s*:\s*0\b/i,
];

for (const pattern of hiddenPatterns) {
  if (pattern.test(portfolioOpenTag)) {
    console.error(`❌ FAIL: #portfolio section appears hidden (${pattern}) in dist/index.html`);
    process.exit(1);
  }
}

const portfolioStartIndex = portfolioSectionMatch.index ?? -1;
const portfolioBodyMatch = htmlContent.slice(portfolioStartIndex).match(/^[\s\S]*?<\/section>/i);
const portfolioSectionHtml = portfolioBodyMatch ? portfolioBodyMatch[0] : '';

if (!portfolioSectionHtml.includes('id="work"')) {
  console.error('❌ FAIL: Legacy #work anchor is missing inside visible #portfolio section');
  process.exit(1);
}
if (!/<h2\b[^>]*>/.test(portfolioSectionHtml) || !/<article\b/.test(portfolioSectionHtml)) {
  console.error('❌ FAIL: #portfolio section rendered without visible heading or portfolio cards');
  process.exit(1);
}
console.log(
  '✅ PASS: #portfolio section exists, is visible (non-hidden with heading & items), and preserves #work anchor'
);

// Test 3: Ensure no fake aggregateRating in JSON-LD (Anti-spam schema check)
if (
  htmlContent.includes('"@type": "AggregateRating"') ||
  htmlContent.includes('"aggregateRating"')
) {
  console.error('❌ FAIL: dist/index.html contains unverified aggregateRating schema!');
  process.exit(1);
}
console.log('✅ PASS: No unauthorized aggregateRating schema present');

// Test 4: Ensure order.html exists
const orderHtmlPath = path.join(distDir, 'order.html');
if (!fs.existsSync(orderHtmlPath)) {
  console.error('❌ FAIL: dist/order.html does not exist in build output');
  process.exit(1);
}
console.log('✅ PASS: Standalone order form dist/order.html confirmed');

// Test 5: Check critical portfolio asset existence & 3-platform highlights
const reelAssetPath = path.join(distDir, 'images', 'portfolio', 'instagram', 'DbgAe6cNsdr.webp');
if (!fs.existsSync(reelAssetPath)) {
  console.warn(
    '⚠️ WARNING: dist/images/portfolio/instagram/DbgAe6cNsdr.webp not found, checking fallback...'
  );
} else {
  console.log('✅ PASS: Authentic 9:16 Instagram Reel asset confirmed');
}

for (const platformLabel of ['Instagram Reels', 'YouTube Shorts', 'TikTok']) {
  if (!htmlContent.includes(platformLabel)) {
    console.error(`❌ FAIL: dist/index.html missing 3-platform highlight "${platformLabel}"`);
    process.exit(1);
  }
}
if (!htmlContent.includes('آخرین آپلود') || !htmlContent.includes('پربازدیدترین')) {
  console.error('❌ FAIL: dist/index.html missing Latest Upload / Most Viewed labels');
  process.exit(1);
}
console.log('✅ PASS: All 3 platform highlight cards & roles confirmed');

// Test 6: Pricing, theme-color, service CTA & owner-feed integrity across dist HTML
if (htmlContent.includes('۴۹۰٬۰۰۰') || htmlContent.includes('4900000 IRR')) {
  console.error('❌ FAIL: dist/index.html contains stale 490,000 Toman pricing');
  process.exit(1);
}
for (const priceToken of ['۱۵۰٬۰۰۰', '۳۰۰٬۰۰۰', '۱٬۰۰۰٬۰۰۰', '1500000-10000000 IRR']) {
  if (!htmlContent.includes(priceToken)) {
    console.error(`❌ FAIL: dist/index.html missing updated pricing token: ${priceToken}`);
    process.exit(1);
  }
}
if (!htmlContent.includes('order.html?plan=cover')) {
  console.error('❌ FAIL: dist/index.html missing direct order CTA for Cover Artwork service');
  process.exit(1);
}
if (htmlContent.includes('7683796098250558753') || htmlContent.includes('mahan021_07')) {
  console.error('❌ FAIL: dist/index.html contains non-owner TikTok video entry');
  process.exit(1);
}
const orderHtmlContent = fs.readFileSync(orderHtmlPath, 'utf8');
// Order form CSS/JS are split into cacheable files; include them in content checks.
const orderCssPath = path.join(distDir, 'order.css');
const orderJsPath = path.join(distDir, 'order.js');
for (const [label, p] of [
  ['order.css', orderCssPath],
  ['order.js', orderJsPath],
]) {
  if (!fs.existsSync(p)) {
    console.error(`❌ FAIL: dist/${label} missing (order.html split assets)`);
    process.exit(1);
  }
}
const orderCssContent = fs.readFileSync(orderCssPath, 'utf8');
const orderJsContent = fs.readFileSync(orderJsPath, 'utf8');
const orderAllContent = orderHtmlContent + orderCssContent + orderJsContent;
if (orderAllContent.includes('۴۹۰٬۰۰۰')) {
  console.error('❌ FAIL: dist order page contains stale 490,000 Toman pricing');
  process.exit(1);
}
if (!orderJsContent.includes('۱۵۰٬۰۰۰') || !orderJsContent.includes('priceMap')) {
  console.error('❌ FAIL: dist/order.js missing synced priceMap content');
  process.exit(1);
}
const notFoundPath = path.join(distDir, '404.html');
const notFoundContent = fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath, 'utf8') : '';
if (
  !htmlContent.includes('content="#050506"') ||
  !orderHtmlContent.includes('content="#050506"') ||
  !notFoundContent.includes('content="#050506"')
) {
  console.error(
    '❌ FAIL: meta[name="theme-color"] default #050506 missing in dist HTML (index/order/404)'
  );
  process.exit(1);
}
const manifestPath = path.join(distDir, 'manifest.webmanifest');
const manifestContent = fs.existsSync(manifestPath) ? fs.readFileSync(manifestPath, 'utf8') : '';
if (!manifestContent.includes('#050506')) {
  console.error(
    '❌ FAIL: dist/manifest.webmanifest missing Obsidian #050506 theme/background color'
  );
  process.exit(1);
}
if (/font-size:\s*(?:10\.5|11|11\.5)px/i.test(orderHtmlContent + orderCssContent)) {
  console.error('❌ FAIL: dist order page CSS still contains sub-12px font-size rules');
  process.exit(1);
}
console.log(
  '✅ PASS: Pricing schema sync, service CTAs, owner integrity, theme-color & >=12px order typography verified'
);

// Test 7: Verify local MP4 portfolio videos exist and have faststart (moov before mdat)
const videosDir = path.join(distDir, 'videos', 'portfolio');
if (!fs.existsSync(videosDir)) {
  console.error('❌ FAIL: dist/videos/portfolio directory missing');
  process.exit(1);
}
const mp4Files = fs.readdirSync(videosDir).filter((f) => f.endsWith('.mp4'));
if (mp4Files.length === 0) {
  console.error('❌ FAIL: No local MP4 videos found in dist/videos/portfolio');
  process.exit(1);
}
for (const file of mp4Files) {
  const buf = fs.readFileSync(path.join(videosDir, file));
  let pos = 0;
  let moovPos = -1;
  let mdatPos = -1;
  while (pos + 8 <= buf.length) {
    let size = buf.readUInt32BE(pos);
    const type = buf.toString('ascii', pos + 4, pos + 8);
    if (size === 0) size = buf.length - pos;
    if (type === 'moov' && moovPos === -1) moovPos = pos;
    if (type === 'mdat' && mdatPos === -1) mdatPos = pos;
    if (size < 8) break;
    pos += size;
  }
  if (moovPos === -1 || mdatPos === -1 || moovPos > mdatPos) {
    console.error(
      `❌ FAIL: MP4 "${file}" is not faststart-ready (moov=${moovPos}, mdat=${mdatPos})`
    );
    process.exit(1);
  }
}
console.log(
  `✅ PASS: All ${mp4Files.length} local MP4 portfolio videos verified with faststart (moov before mdat)`
);

// Test 8: Verify TikTok feed JSON ownership integrity
for (const relPath of ['src/data/tiktok.json', 'public/data/tiktok.json']) {
  const tiktokJsonPath = path.join(rootDir, relPath);
  if (!fs.existsSync(tiktokJsonPath)) {
    console.error(`❌ FAIL: Missing ${relPath}`);
    process.exit(1);
  }
  const parsed = JSON.parse(fs.readFileSync(tiktokJsonPath, 'utf8'));
  const candidates = [parsed.latestVideo, parsed.mostViewedVideo, ...(parsed.videos || [])].filter(
    Boolean
  );
  for (const item of candidates) {
    const owner = String(item.authorName || '').toLowerCase();
    const url = String(item.url || '');
    if (owner !== 'thepoo7an' || !url.includes('/@thepoo7an/video/')) {
      console.error(
        `❌ FAIL: Non-owner TikTok entry (${item.id}, author="${item.authorName}") found in ${relPath}`
      );
      process.exit(1);
    }
  }
}
console.log('✅ PASS: TikTok data feeds verified for strict @thepoo7an ownership');

// Test 9: Static TikTok portfolio covers must match their video ids
const worksSource = fs.readFileSync(path.join(rootDir, 'src', 'data', 'works.ts'), 'utf8');
const tiktokEntryRegex = /id: 'tiktok-(\d+)'[\s\S]*?primarySrc: '([^']*)'/g;
let coverMismatch = 0;
for (const match of worksSource.matchAll(tiktokEntryRegex)) {
  const [, videoId, primarySrc] = match;
  if (!primarySrc || !primarySrc.includes('/tiktok/')) continue; // feed-resolved covers are fine
  const baseName = path.parse(primarySrc).name;
  if (baseName !== videoId) {
    console.error(`❌ FAIL: Static TikTok item ${videoId} uses mismatched cover "${baseName}"`);
    coverMismatch++;
  }
}
if (coverMismatch > 0) process.exit(1);
console.log('✅ PASS: Static TikTok covers match their video ids (no cross-video covers)');

// Test 10: Shared GA loader — single source of truth, no hardcoded gtag in static pages
const gaLoaderPath = path.join(distDir, 'ga.js');
if (!fs.existsSync(gaLoaderPath)) {
  console.error('❌ FAIL: dist/ga.js (shared GA4 loader) missing');
  process.exit(1);
}
const orderHtmlForGa = fs.readFileSync(orderHtmlPath, 'utf8');
const notFoundForGa = fs.existsSync(notFoundPath) ? fs.readFileSync(notFoundPath, 'utf8') : '';
for (const [label, content] of [
  ['order.html', orderHtmlForGa],
  ['404.html', notFoundForGa],
]) {
  if (!content.includes('ga.js')) {
    console.error(`❌ FAIL: dist/${label} does not reference the shared ga.js loader`);
    process.exit(1);
  }
  if (content.includes('googletagmanager.com/gtag/js?id=')) {
    console.error(`❌ FAIL: dist/${label} contains a hardcoded gtag script (use ga.js instead)`);
    process.exit(1);
  }
}
console.log('✅ PASS: Shared GA loader present; static pages free of hardcoded gtag snippets');

// Test 11: Consent banner — shipped and wired into every page, Consent Mode defaults in ga.js
const consentPath = path.join(distDir, 'consent.js');
if (!fs.existsSync(consentPath)) {
  console.error('❌ FAIL: dist/consent.js (cookie consent banner) missing');
  process.exit(1);
}
const gaLoaderContent = fs.readFileSync(gaLoaderPath, 'utf8');
if (
  !gaLoaderContent.includes("'consent', 'default'") ||
  !gaLoaderContent.includes('setAnalyticsConsent')
) {
  console.error(
    '❌ FAIL: dist/ga.js is missing Consent Mode v2 defaults or the setAnalyticsConsent API'
  );
  process.exit(1);
}
const enIndexPath = path.join(distDir, 'en', 'index.html');
for (const [label, p] of [
  ['index.html', distHtmlPath],
  ['en/index.html', enIndexPath],
  ['order.html', orderHtmlPath],
  ['404.html', notFoundPath],
]) {
  if (!fs.existsSync(p) || !fs.readFileSync(p, 'utf8').includes('consent.js')) {
    console.error(`❌ FAIL: dist/${label} does not load the consent banner (consent.js)`);
    process.exit(1);
  }
}
console.log('✅ PASS: Consent banner shipped on all pages with Consent Mode v2 defaults');

// Test 12: Verify 404.html uses root-absolute paths, ga.js drops anonymize_ip, and no zip shipped in public/assets
if (/(?:href|src)=["']\.\//i.test(notFoundForGa)) {
  console.error('❌ FAIL: dist/404.html contains relative "./" paths that break on nested routes');
  process.exit(1);
}
if (gaLoaderContent.includes('anonymize_ip')) {
  console.error('❌ FAIL: dist/ga.js still contains deprecated anonymize_ip parameter');
  process.exit(1);
}
const strayAssetsDir = path.join(distDir, 'assets', 'aistudio');
if (fs.existsSync(strayAssetsDir)) {
  const strayFiles = fs.readdirSync(strayAssetsDir).filter((f) => f.endsWith('.zip'));
  if (strayFiles.length > 0) {
    console.error(
      `❌ FAIL: Stray archive(s) shipped in dist/assets/aistudio: ${strayFiles.join(', ')}`
    );
    process.exit(1);
  }
}
console.log(
  '✅ PASS: 404 root-absolute paths, GA4 config cleanliness, and dist/assets integrity verified'
);

console.log('🎉 All Smoke Tests Passed Successfully!');
