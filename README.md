# THEPOO7AN — Official Website & Portfolio

وب‌سایت و پورتفولیوی رسمی **THEPOO7AN (پویان کریمی)** — متخصص تایپوگرافی لیریک موزیک، تدوین و ادیت ویدیویی و طراحی کاور موزیک.

The official website and portfolio for **THEPOO7AN (Pooyan Karimi)** — Music Lyric Typography, Video Editing, and Cover Artwork.

---

## 🌟 استک فنی (Tech Stack)

- **Frontend:** React 19, TypeScript
- **Bundler & Tooling:** Vite 6
- **Styling:** Tailwind CSS 4, Custom Modern Theme Tokens (`#050506` Obsidian Dark / `#fafafa` Light)
- **Icons:** Lucide React
- **Analytics:** Google Analytics 4 (GA4) with client privacy and safe fallbacks (`src/utils/analytics.ts`)
- **SSG & QA:** Static Prerender (`scripts/prerender.js`) + Smoke Test Suite (`scripts/smoke-test.js`)
- **Hosting & CI/CD:** GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`) + scheduled social feed sync (`.github/workflows/update-youtube.yml`)

---

## 🚀 اسکریپت‌های پروژه (Available Scripts)

```bash
# اجرای سرور توسعه روی پورت ۳۰۰۰
npm run dev

# بررسی کامل تایپ‌های تایپ‌اسکریپت بدون تولید خروجی
npm run typecheck

# اعتبارسنجی کدها با تایپ‌اسکریپت
npm run lint

# بیلد پروداکشن + پیش‌رندرینگ استاتیک HTML و به‌روزرسانی sitemap
npm run build

# اجرای تست‌های دود (Smoke Tests) روی خروجی dist و فیدهای JSON
npm test

# پیش‌نمایش بیلد پروداکشن به صورت محلی
npm run preview

# بهینه‌سازی و فشرده‌سازی تصاویر پورتفولیو (با Sharp)
npm run compress-images
```

---

## ⚙️ پیکربندی گوگل آنالیتیکس (GA4 Setup)

شناسه پیش‌فرض GA4 در فایل **`public/ga.js`** (متغیر `DEFAULT_ID`) نگهداری می‌شود و **تنها منبع حقیقت** است:
- صفحات استاتیک (`order.html` و `404.html`) همین لودر را بارگذاری می‌کنند.
- صفحه اصلی (SPA) نیز در نبود override، همین فایل را از طریق `src/utils/analytics.ts` بارگذاری می‌کند.
- رویدادهای کلیدی واقعی: `section_view`، `contact_channel_click` (تلگرام/اینستاگرام/یوتیوب/تیک‌تاک/فرم سفارش)، `portfolio_interaction` (لایت‌باکس/پخش/مکث) و در فرم سفارش `order_started` و `generate_lead`.

### ۱. تغییر شناسه در همه صفحات
مقدار `DEFAULT_ID` را در `public/ga.js` ویرایش کنید.

### ۲. Override فقط برای صفحه اصلی (اختیاری)
فایل `.env.example` را به `.env` کپی کنید (یا سکرت `VITE_GA_MEASUREMENT_ID` را در **Settings > Secrets and variables > Actions** تعریف کنید):
```env
VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX
```
این مقدار فقط SPA را override می‌کند؛ صفحات استاتیک همچنان از `ga.js` پیروی می‌کنند.

### ۳. غیرفعال‌سازی کامل
`DEFAULT_ID` را در `public/ga.js` خالی (`''`) کنید و env را تنظیم نکنید — هیچ اسکریپتی تزریق نمی‌شود.

*توجه:* آنالیتیکس به‌صورت پیش‌فرض **فعال** است (تا وقتی `DEFAULT_ID` مقدار دارد). برای بازدیدکنندگان EU/UK افزودن consent gate یا مهاجرت به آنالیتیکس cookieless پیشنهاد می‌شود.

### ۴. استقرار خودکار روی گیت‌هاب پیجز (GitHub Actions)
در هر پوش به برنچ `main` یا `master`، پایپ‌لاین CI به ترتیب `npm ci`، `npm run typecheck`، `npm run build` و `npm test` را اجرا کرده و در صورت قبولی، خروجی `dist/` را روی GitHub Pages منتشر می‌کند. برای Pull Requestها نیز ورک‌فلوی `ci.yml` همین اعتبارسنجی‌ها را اجرا می‌کند.

---

## 🌐 تحویل ابری ویدیوها (Media CDN Setup - اختیاری)

پروژه به صورت پیش‌فرض از ویدیوهای محلی MP4 (`faststart`- بهینه‌شده) در مسیر `public/videos/portfolio/` (مانند `DbgAe6cNsdr.mp4`، `DavRKRKNwhu.mp4` و ...) و تصاویر WebP محلی استفاده می‌کند. برای میزبانی روی CDN:
1. فایل‌های پوشه `public/videos/portfolio/` و `public/images/portfolio/` را روی CDN دلخواه (نظیر **Cloudflare R2**، **Bunny.net** یا **Cloudinary**) آپلود کنید.
2. متغیر `VITE_MEDIA_BASE_URL` را در فایل `.env` یا سکرت‌های GitHub Actions تنظیم کنید:
   ```env
   VITE_MEDIA_BASE_URL=https://media.thepoo7an.com
   ```
3. تابع `resolveMediaUrl()` در `src/data/works.ts` مسیرهای نسبی (`./...`) را با `VITE_MEDIA_BASE_URL` بازنویسی می‌کند؛ همچنین کارت‌های پورتفولیو ابتدا کاورهای سبک WebP را بارگذاری کرده و پلیر ویدیو (`WorkLightbox.tsx`) تنها هنگام بازشدن لایت‌باکس با `preload="metadata"` بارگذاری می‌شود.

---

## ⚡ پیش‌رندرینگ، سئو و فیدهای خودکار (SSG, SEO & Feed Sync)

- **پیش‌رندرینگ (`scripts/prerender.js`):** هنگام `npm run build`، محتوای کامل فارسی از `src/entry-server.tsx` داخل `dist/index.html` رندر شده و `lastmod` در `public/sitemap.xml` و `dist/sitemap.xml` همگام‌سازی می‌شود تا خزنده‌ها و کاربران در لود اولیه محتوای کامل را دریافت کنند و هیدریشن روی `hydrateRoot` انجام شود.
- **همگام‌سازی شبکه‌ها (`scripts/fetch-*.js`):** ورک‌فلو `.github/workflows/update-youtube.yml` به صورت زمان‌بندی‌شده هر ۶ ساعت فیدهای یوتیوب، تیک‌تاک (با اعتبارسنجی مالکیت `@thepoo7an`) و اینستاگرام را بررسی و متادیتا/کاورهای جدید را ذخیره می‌کند. وابستگی‌ها (`sharp`) در همین ورک‌فلو نصب می‌شوند تا کاورها به‌صورت WebP عمودی بهینه ذخیره شوند؛ در صورت تغییر داده، کامیت sync **دیپلوی خودکار سایت را تریگر می‌کند** (بدون `[skip ci]`) تا سایت زنده همیشه به‌روز بماند.
- **تست‌های خودکار (`scripts/smoke-test.js`):** پس از بیلد، وجود سکشن `#portfolio` (و انکر `#work`)، متون کلیدی سئو، صحت ساختار قیمت‌ها، یکپارچگی مالکیت تیک‌تاک و `faststart` (`moov` پیش از `mdat`) بودن همه ویدیوهای `MP4` را بررسی می‌کند.

---

## 📷 اتصال Instagram Graph API برای sync واقعی ریلزها (اختیاری)

اسکریپت `scripts/fetch-instagram.js` از قبل آماده است و در ورک‌فلوی sync اجرا می‌شود؛ فقط دو سکرت لازم دارد. بدون آن‌ها، فید اینستاگرام از داده دستی (`src/data/instagram.json`) استفاده می‌کند.

۱. در [Meta for Developers](https://developers.facebook.com) یک اپ بسازید و محصول **Instagram Graph API** را اضافه کنید (اکانت باید Professional/Creator باشد و به یک صفحه فیسبوک متصل شود).
۲. یک **Long-Lived Access Token** با مجوزهای `instagram_basic` و `pages_read_engagement` بگیرید (توکن ۶۰ روزه است؛ تمدید خودکار آن با یک call ساده `GET /refresh_access_token` ممکن است).
۳. شناسه عددی کاربر اینستاگرام (IG User ID) را از `GET /me/accounts → instagram_business_account` بردارید.
۴. در ریپازیتوری GitHub: **Settings → Secrets and variables → Actions** دو سکرت بسازید:
   - `INSTAGRAM_ACCESS_TOKEN`
   - `INSTAGRAM_USER_ID`
۵. تمام — اجرای بعدی ورک‌فلوی sync (هر ۶ ساعت یا دستی با workflow_dispatch) آمار واقعی ریلزها را می‌کشد و در صورت تغییر، دیپلوی خودکار انجام می‌شود.

---

## 📁 ساختار پروژه (Project Structure)

```text
├── .github/workflows/
│   ├── deploy.yml                 # CI/CD گیت‌هاب پیجز (typecheck + build + smoke test + deploy)
│   ├── ci.yml                     # اعتبارسنجی Pull Requestها (typecheck + build + smoke test)
│   └── update-youtube.yml         # همگام‌سازی خودکار فیدها + تریگر دیپلوی هنگام تغییر
├── public/                        # دارایی‌های استاتیک، PWA، فونت، تصویر و ویدیو
│   ├── data/                      # نسخه‌های استاتیک JSON (instagram, latest-youtube, tiktok)
│   ├── fonts/                     # فونت‌های محلی Vazirmatn و Unbounded
│   ├── icons/                     # آیکون‌های اپلیکیشن و PWA
│   ├── images/portfolio/          # کاورهای بهینه‌شده WebP/JPG بر اساس پلتفرم
│   ├── videos/portfolio/          # فایل‌های MP4 بهینه‌شده (faststart) برای پخش در لایت‌باکس
│   ├── 404.html                   # صفحه خطای دوزبانه با همگام‌سازی تم
│   ├── ga.js                      # لودر مشترک GA4 (تنها منبع شناسه پیش‌فرض)
│   ├── manifest.webmanifest       # مانیفست PWA
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   ├── compress-images.js         # فشرده‌سازی تصاویر با Sharp
│   ├── fetch-instagram.js         # همگام‌سازی متادیتای اینستاگرام
│   ├── fetch-latest-youtube.js    # دریافت آخرین ویدیوی یوتیوب از RSS
│   ├── fetch-tiktok.js            # دریافت و اعتبارسنجی مالکیت ویدیوهای تیک‌تاک (@thepoo7an)
│   ├── generate-icons.js          # تولید آیکون‌های PWA
│   ├── prerender.js               # پیش‌رندرینگ استاتیک dist/index.html
│   └── smoke-test.js              # تست‌های دود بعد از بیلد
├── src/
│   ├── components/
│   │   ├── sections/              # PortfolioSection, ServicesAndWorkflowSection, PricingSection, FaqAndFooterSection
│   │   ├── FAQ.tsx                # بخش پرسش‌های متداول
│   │   ├── MobileTabBar.tsx       # نوار ناوبری پایین موبایل با وضعیت بخش فعال
│   │   ├── PortfolioMedia.tsx     # نمایش تصاویر و فال‌بک‌های پورتفولیو
│   │   ├── Screen2.tsx            # هدر، هیرو و ارکستراسیون کامل لندینگ
│   │   └── WorkLightbox.tsx       # لایت‌باکس پخش ویدیو/امبد با تله فوکوس کیبورد
│   ├── context/                   # ThemeContext و LanguageContext (FA RTL / EN LTR)
│   ├── data/                      # works.ts, titleOverrides.ts و فیدهای JSON/TS
│   ├── hooks/                     # useActiveSection.ts (تشخیص سکشن فعال هنگام اسکرول)
│   ├── utils/                     # analytics.ts و instagram.ts
│   ├── App.tsx                    # ریشه اپلیکیشن
│   ├── entry-server.tsx           # نقطه ورود رندر استاتیک (SSG)
│   ├── main.tsx                   # نقطه ورود کلاینت (hydrateRoot)
│   ├── index.css                  # توکن‌های طراحی Obsidian و قوانین واکنش‌گرا
│   └── harmony.css                # استایل‌های مکمل
├── index.html                     # سند اصلی تک‌صفحه‌ای با متاتگ‌ها و JSON-LD
├── order.html                     # فرم مستقل و دوزبانه ثبت سفارش (FA/EN)
├── package.json
├── tsconfig.json
└── vite.config.ts
```

---

## 🏷️ تنظیمات پیشنهادی ریپازیتوری (Repository About & Topics)

- **About:**
  > Official website & portfolio for THEPOO7AN (Pooyan Karimi) — Music Lyric Typography, Video Editing, and Cover Artwork.
- **Website URL:**
  > `https://thepoo7an.github.io`
- **Topics:**
  `lyric-video` `lyric-typography` `music-video` `cover-art` `motion-graphics` `react` `vite` `tailwindcss` `persian` `portfolio`

---

## 📄 لایسنس (License)

کد این پروژه تحت مجوز [MIT](LICENSE) منتشر شده است.
محتوا، نمونه‌کارها، ویدیوها و هویت بصری برند © 2026 Pooyan Karimi (THEPOO7AN) — تمامی حقوق محفوظ است.
