import esbuild from 'esbuild';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.join(__dirname, '..');
const SITE_ORIGIN = 'https://thepoo7an.github.io';

/** Escape a value for embedding inside a single-quoted JS string literal. */
function jsStr(value) {
  return String(value).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\n/g, '\\n');
}

/** Escape a value for embedding inside an HTML attribute / text node. */
function htmlEscape(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function injectJsonLd(html, { graph, faqPage }) {
  const graphJson = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2);
  const faqJson = JSON.stringify(faqPage, null, 2);
  let out = html.replace(
    /<script type="application\/ld\+json" data-ld="graph">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" data-ld="graph">\n${graphJson}\n</script>`
  );
  out = out.replace(
    /<script type="application\/ld\+json" data-ld="faq">[\s\S]*?<\/script>/,
    `<script type="application/ld+json" data-ld="faq">\n${faqJson}\n</script>`
  );
  return out;
}

/** Build the English variant of the prerendered index.html head + body. */
function buildEnglishPage(template, enAppHtml, meta, structuredData) {
  const headEnd = template.indexOf('</head>');
  if (headEnd === -1) throw new Error('No </head> found in dist/index.html');
  let head = template.slice(0, headEnd);
  let rest = template.slice(headEnd);

  head = head
    .replace('<html lang="fa" dir="rtl"', '<html lang="en" dir="ltr"')
    .replace(
      '<meta property="og:locale" content="fa_IR">',
      '<meta property="og:locale" content="en_US">'
    )
    .replace(
      `<link rel="canonical" href="${SITE_ORIGIN}/">`,
      `<link rel="canonical" href="${SITE_ORIGIN}/en/">`
    )
    .replace(
      `<meta property="og:url" content="${SITE_ORIGIN}/">`,
      `<meta property="og:url" content="${SITE_ORIGIN}/en/">`
    );

  // Swap FA copy for EN copy (title, description, og/twitter mirrors, image alt)
  head = head
    .split(meta.titleFa)
    .join(meta.titleEn)
    .split(htmlEscape(meta.descriptionFa))
    .join(htmlEscape(meta.descriptionEn))
    .split(meta.descriptionFa)
    .join(meta.descriptionEn)
    .split(meta.ogImageAltFa)
    .join(meta.ogImageAltEn);

  let html = head + rest;
  html = injectJsonLd(html, structuredData);
  html = html.replace('<div id="root"></div>', `<div id="root">${enAppHtml}</div>`);
  return html;
}

/**
 * Patch dist/order.html (static Persian FAQ markup) so its copy comes from
 * src/data/content.ts (single source of truth).
 */
function patchOrderHtml(html, { orderFaqs }) {
  for (const f of orderFaqs) {
    const qRe = new RegExp(`(<span id="faq-q-${f.id}">)[^<]*(</span>)`);
    const aRe = new RegExp(`(<p id="faq-a-${f.id}">)[^<]*(</p>)`);
    if (!qRe.test(html) || !aRe.test(html)) {
      throw new Error(`order.html: FAQ markup for "${f.id}" not found`);
    }
    html = html.replace(qRe, `$1${htmlEscape(f.qFa)}$2`);
    html = html.replace(aRe, `$1${htmlEscape(f.aFa)}$2`);
  }
  return html;
}

/**
 * Patch dist/order.js (form logic) so its pricing/FAQ/option copy comes
 * from src/data/content.ts instead of drifting hardcoded duplicates.
 */
function patchOrderJs(html, { plans, orderFaqs }) {
  // --- 1. priceMap (keys are the Persian <option value> strings) ---
  const priceMapEntries = plans
    .map(
      (p) =>
        `        '${jsStr(p.optionValueFa)}': {\n` +
        `          titleEn: '${jsStr(p.orderTitleEn)}',\n` +
        `          priceFa: '${jsStr(p.priceFa)}',\n` +
        `          priceEn: '${jsStr(p.priceEn)}',\n` +
        `          timeFa: '${jsStr(p.timeFa)}',\n` +
        `          timeEn: '${jsStr(p.timeEn)}'\n` +
        `        }`
    )
    .join(',\n');
  const priceMapRe = /var priceMap = \{[\s\S]*?\n {6}\};/;
  if (!priceMapRe.test(html)) throw new Error('order.js: priceMap block not found');
  html = html.replace(priceMapRe, `var priceMap = {\n${priceMapEntries}\n      };`);

  // --- 2. I18N dictionary FAQ strings (fa block first, en block second) ---
  const i18nKeyByFaqId = {
    audio: 'faqAudio',
    delivery: 'faqDelivery',
    concept: 'faqConcept',
    revisions: 'faqRev',
    payment: 'faqPay',
  };
  for (const f of orderFaqs) {
    const key = i18nKeyByFaqId[f.id];
    if (!key) throw new Error(`order.js: no I18N key mapping for FAQ "${f.id}"`);
    for (const [suffix, faVal, enVal] of [
      ['Q', f.qFa, f.qEn],
      ['A', f.aFa, f.aEn],
    ]) {
      let occurrence = 0;
      const re = new RegExp(`${key}${suffix}: '(?:[^'\\\\]|\\\\.)*'`, 'g');
      html = html.replace(re, () => {
        occurrence += 1;
        return `${key}${suffix}: '${jsStr(occurrence === 1 ? faVal : enVal)}'`;
      });
      if (occurrence !== 2) {
        throw new Error(
          `order.js: expected 2 occurrences of ${key}${suffix}, found ${occurrence}`
        );
      }
    }
  }

  // --- 4. typeOpts arrays (fa first, en second); keep each placeholder row ---
  {
    let occurrence = 0;
    const re = /typeOpts: \[[\s\S]*?\]/g;
    html = html.replace(re, (match) => {
      occurrence += 1;
      const placeholderMatch = match.match(/'(?:[^'\\]|\\.)*'/);
      if (!placeholderMatch) throw new Error('order.js: typeOpts placeholder not found');
      const labels = plans.map((p) => (occurrence === 1 ? p.optionLabelFa : p.optionLabelEn));
      const rows = [placeholderMatch[0], ...labels.map((l) => `'${jsStr(l)}'`)]
        .map((row) => `        ${row}`)
        .join(',\n');
      return `typeOpts: [\n${rows}\n      ]`;
    });
    if (occurrence !== 2) {
      throw new Error(`order.js: expected 2 typeOpts arrays, found ${occurrence}`);
    }
  }

  return html;
}

async function prerender() {
  const distDir = path.join(rootDir, 'dist');
  const distHtmlPath = path.join(distDir, 'index.html');
  if (!fs.existsSync(distHtmlPath)) {
    console.error('Error: dist/index.html not found. Run vite build first.');
    process.exit(1);
  }

  const ssrDir = path.join(rootDir, 'node_modules', '.cache', 'prerender-ssr');
  if (!fs.existsSync(ssrDir)) {
    fs.mkdirSync(ssrDir, { recursive: true });
  }

  const ssrBundlePath = path.join(ssrDir, 'entry-server.js');

  console.log('--- Bundling SSR entry point ---');
  await esbuild.build({
    entryPoints: [path.join(rootDir, 'src', 'entry-server.tsx')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    packages: 'external',
    loader: {
      '.png': 'empty',
      '.webp': 'empty',
      '.svg': 'empty',
      '.css': 'empty',
    },
    define: {
      'import.meta.env.VITE_MEDIA_BASE_URL': JSON.stringify(process.env.VITE_MEDIA_BASE_URL || ''),
      'import.meta.env.VITE_GA_MEASUREMENT_ID': JSON.stringify(
        process.env.VITE_GA_MEASUREMENT_ID || ''
      ),
      'import.meta.env.DEV': 'false',
      'import.meta.env.PROD': 'true',
      'import.meta.env': '{}',
    },
    outfile: ssrBundlePath,
  });

  // Cache busting query param for dynamic import
  const { render, buildStructuredData, SITE_META, PLANS, ORDER_FAQS } = await import(
    `${ssrBundlePath}?t=${Date.now()}`
  );

  const template = fs.readFileSync(distHtmlPath, 'utf8');
  if (!template.includes('<div id="root"></div>')) {
    console.warn('Warning: <div id="root"></div> placeholder not found in dist/index.html');
  }

  // --- Persian home page (/) ---
  console.log('--- Rendering home page (fa) ---');
  const faAppHtml = render('fa');
  let faHtml = injectJsonLd(template, buildStructuredData('fa'));
  faHtml = faHtml.replace('<div id="root"></div>', `<div id="root">${faAppHtml}</div>`);
  fs.writeFileSync(distHtmlPath, faHtml, 'utf8');
  console.log(
    `✓ Prerendered index.html (${(faAppHtml.length / 1024).toFixed(1)} KB static markup)`
  );
  console.log(
    `✓ Static SEO validation: Persian keyword verified = ${faHtml.includes('تایپوگرافی لیریک موزیک')}`
  );

  // --- English home page (/en/) ---
  console.log('--- Rendering home page (en) ---');
  const enAppHtml = render('en');
  const enHtml = buildEnglishPage(template, enAppHtml, SITE_META, buildStructuredData('en'));
  const enDir = path.join(distDir, 'en');
  fs.mkdirSync(enDir, { recursive: true });
  fs.writeFileSync(path.join(enDir, 'index.html'), enHtml, 'utf8');
  console.log(
    `✓ Prerendered en/index.html (${(enAppHtml.length / 1024).toFixed(1)} KB static markup)`
  );
  console.log(`✓ EN SEO validation: keyword verified = ${enHtml.includes('Lyric Typography')}`);

  // --- order page content sync from src/data/content.ts ---
  const orderHtmlPath = path.join(distDir, 'order.html');
  if (fs.existsSync(orderHtmlPath)) {
    const orderHtml = fs.readFileSync(orderHtmlPath, 'utf8');
    fs.writeFileSync(orderHtmlPath, patchOrderHtml(orderHtml, { orderFaqs: ORDER_FAQS }), 'utf8');
    console.log('✓ order.html FAQ markup synced from src/data/content.ts');
  } else {
    console.warn('Warning: dist/order.html not found — skipping content sync');
  }
  const orderJsPath = path.join(distDir, 'order.js');
  if (fs.existsSync(orderJsPath)) {
    const orderJs = fs.readFileSync(orderJsPath, 'utf8');
    fs.writeFileSync(
      orderJsPath,
      patchOrderJs(orderJs, { plans: PLANS, orderFaqs: ORDER_FAQS }),
      'utf8'
    );
    console.log('✓ order.js priceMap/I18N/type options synced from src/data/content.ts');
  } else {
    console.warn('Warning: dist/order.js not found — skipping content sync');
  }

  // Clean up cache
  try {
    fs.rmSync(ssrDir, { recursive: true, force: true });
  } catch {
    // Ignore cleanup error
  }

  // Auto-sync sitemap.xml lastmod with build date (dist only — never mutate
  // source files during a build, so local working trees stay clean).
  try {
    const today = new Date().toISOString().split('T')[0];
    const sitemapPaths = [path.join(distDir, 'sitemap.xml')];
    for (const p of sitemapPaths) {
      if (fs.existsSync(p)) {
        let content = fs.readFileSync(p, 'utf8');
        content = content.replace(
          /<lastmod>\d{4}-\d{2}-\d{2}<\/lastmod>/g,
          `<lastmod>${today}</lastmod>`
        );
        fs.writeFileSync(p, content, 'utf8');
      }
    }
    console.log(`✓ Sitemap lastmod auto-updated to ${today}`);
  } catch (err) {
    console.warn('Warning: Could not auto-sync sitemap.xml lastmod:', err.message);
  }
}

prerender().catch((err) => {
  console.error('Prerender failed:', err);
  process.exit(1);
});
