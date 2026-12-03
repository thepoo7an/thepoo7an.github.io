/**
 * Single source of truth for site content: pricing plans, pricing cards,
 * services, workflow steps, and FAQs (site + order page).
 *
 * Consumed by:
 * - React sections: PricingSection, ServicesAndWorkflowSection, FaqAndFooterSection
 * - scripts/prerender.js: generates JSON-LD structured data for index.html and
 *   /en/, and patches dist/order.html (priceMap, FAQ copy, option labels)
 *   at build time.
 *
 * To change a price, FAQ answer, or service description, edit it HERE.
 * Do not duplicate these strings in order.html or index.html.
 */

export type PlanId = 'lyric' | 'video' | 'monthly' | 'cover' | 'custom';

export interface Plan {
  id: PlanId;
  /** Exact <option value> in order.html — also the priceMap lookup key. */
  optionValueFa: string;
  /** Order-form select option label (fa / en). */
  optionLabelFa: string;
  optionLabelEn: string;
  /** Canonical short title (services grid, structured data). Absent for custom. */
  titleFa?: string;
  titleEn?: string;
  /** Order-form estimate title (en). */
  orderTitleEn: string;
  /** Base price in Tomans; null = custom quote. */
  priceToman: number | null;
  priceFa: string;
  priceEn: string;
  timeFa: string;
  timeEn: string;
  /** Services-grid description. Absent for custom. */
  descFa?: string;
  descEn?: string;
  serviceCtaFa?: string;
  serviceCtaEn?: string;
  /** Services-grid number ('01'…); absent for plans without a service card. */
  serviceNum?: string;
  /** Pricing-card content (only for featured packages). */
  pricing?: {
    popular?: boolean;
    badgeFa?: string;
    badgeEn?: string;
    titleFa: string;
    titleEn: string;
    subtitleFa: string;
    subtitleEn: string;
    turnaroundFa: string;
    turnaroundEn: string;
    featuresFa: string[];
    featuresEn: string[];
    ctaFa: string;
    ctaEn: string;
  };
  /** Structured-data overrides (JSON-LD Service entry). */
  jsonLd?: {
    nameFa: string;
    nameEn: string;
    serviceType: string;
    descFa: string;
    descEn: string;
    offerFa: string;
    offerEn: string;
  };
}

export const PLANS: Plan[] = [
  {
    id: 'lyric',
    optionValueFa: 'تایپوگرافی لیریک موزیک (۱۵ الی ۲۰ ثانیه)',
    optionLabelFa: 'تایپوگرافی لیریک موزیک (۱۵–۲۰ ثانیه / ۱ روزه)',
    optionLabelEn: 'Music Lyric Typography (15–20s / 1 Day)',
    titleFa: 'تایپوگرافی لیریک موزیک',
    titleEn: 'Lyric Typography',
    orderTitleEn: 'Music Lyric Typography (15–20s)',
    priceFa: 'از ۱۵۰٬۰۰۰ تومان',
    priceEn: 'From 150,000 Tomans',
    timeFa: 'تحویل ۱ روز کاری (۱۰ تا ۲۳)',
    timeEn: '1 business day (10:00–23:00)',
    descFa:
      'تایپوگرافی متحرک ریتمیک، انیمیشن فریم‌به‌فریم کلمات و بیت‌سینک دقیق با ضرب‌آهنگ و وکال.',
    descEn:
      'Kinetic typography, custom font direction, and exact syllable-to-beat synchronization.',
    serviceCtaFa: 'سفارش تایپوگرافی',
    serviceCtaEn: 'Order Lyric Typography',
    serviceNum: '01',
    priceToman: 150000,
    pricing: {
      titleFa: 'تایپوگرافی لیریک پایه',
      titleEn: 'Basic Lyric Typography',
      subtitleFa: 'یک ویدیوی ۱۵ تا ۲۰ ثانیه‌ای',
      subtitleEn: 'Single 15–20s vertical reel',
      turnaroundFa: 'تحویل معمولاً ۱ روز کاری (۱۰ تا ۲۳)',
      turnaroundEn: 'Turnaround: 1 business day',
      featuresFa: [
        'بیت‌سینک فریم‌به‌فریم با ریتم',
        'یک دور اصلاح جزئی',
        'خروجی استاندارد Reels و Shorts',
      ],
      featuresEn: [
        'Rhythmic beat-synced typography',
        '1 round of minor revisions',
        'Exported for Reels & Shorts (9:16)',
      ],
      ctaFa: 'سفارش تایپوگرافی لیریک',
      ctaEn: 'Select Lyric Package',
    },
    jsonLd: {
      nameFa: 'تایپوگرافی لیریک موزیک',
      nameEn: 'Music Lyric Typography',
      serviceType: 'Music Lyric Typography',
      descFa:
        'طراحی و انیمیشن متن آهنگ روی ویدیو، هماهنگ با ریتم و ضرب‌های موزیک؛ بهینه‌سازی شده برای ریلز و استوری اینستاگرام.',
      descEn:
        'Design and animation of song lyrics on video, synced to rhythm and beat; optimized for Instagram reels and stories.',
      offerFa: 'شروع از ۱۵۰٬۰۰۰ تومان با تحویل معمولاً همان روز',
      offerEn: 'From 150,000 Tomans with 1 business day (10:00–23:00)',
    },
  },
  {
    id: 'video',
    optionValueFa: 'ادیت ویدیو + تایپوگرافی لیریک',
    optionLabelFa: 'ادیت ویدیو + تایپوگرافی لیریک (۲–۳ روزه)',
    optionLabelEn: 'Video Edit + Lyric Typography (2–3 Days)',
    titleFa: 'ادیت ویدیو و ریلز',
    titleEn: 'Video Edit + Lyric',
    orderTitleEn: 'Video Edit + Lyric Typography',
    priceFa: 'از ۳۰۰٬۰۰۰ تومان',
    priceEn: 'From 300,000 Tomans',
    timeFa: 'تحویل ۲ الی ۳ روز کاری',
    timeEn: '2 to 3 business days',
    descFa:
      'اصلاح رنگ سینمایی، کات‌های ریتمیک، افکت‌های بصری متناسب با مود ترک و خروجی عمودی ۹:۱۶.',
    descEn: 'Color grading, rhythmic cuts, visual transitions, and vertical 9:16 mastering.',
    serviceCtaFa: 'سفارش ادیت + لیریک',
    serviceCtaEn: 'Order Video + Lyric',
    serviceNum: '02',
    priceToman: 300000,
    pricing: {
      popular: true,
      badgeFa: 'محبوب‌ترین انتخاب',
      badgeEn: 'Most Popular',
      titleFa: 'ادیت ویدیو + لیریک',
      titleEn: 'Video Edit + Lyric',
      subtitleFa: 'ترکیب کامل تدوین ویدیو، افکت و متن',
      subtitleEn: 'Full visual dynamic production',
      turnaroundFa: 'تحویل ۲ تا ۳ روز کاری',
      turnaroundEn: 'Turnaround: 2 to 3 business days',
      featuresFa: [
        'ادیت ویدیو + تایپوگرافی متحرک',
        'تنظیم دقیق بیت‌سینک و اصلاح جزئی',
        'خروجی عمودی ۱۰۸۰p بدون افت کیفیت',
      ],
      featuresEn: [
        'Dynamic editing + kinetic typography',
        'Fine-tuning timing & visual revisions',
        'Full HD 1080p 9:16 master',
      ],
      ctaFa: 'سفارش ادیت و لیریک',
      ctaEn: 'Select Video + Lyric',
    },
    jsonLd: {
      nameFa: 'ادیت ویدیو + تایپوگرافی لیریک',
      nameEn: 'Video Editing + Lyric Typography',
      serviceType: 'Music Video Editing and Lyric Typography',
      descFa:
        'ترکیب تدوین ویدیویی ریتمیک متناسب با استایل موزیک به همراه تایپوگرافی متن ترانه و بیت‌سینک دقیق.',
      descEn:
        'Rhythmic video editing matched to the track style, combined with lyric typography and precise beat-sync.',
      offerFa: 'شروع از ۳۰۰٬۰۰۰ تومان با تحویل ۲ تا ۳ روز کاری',
      offerEn: 'From 300,000 Tomans with 2 to 3 business days',
    },
  },
  {
    id: 'monthly',
    optionValueFa: 'پکیج ماهانه (۴ ریلز در ماه)',
    optionLabelFa: 'پکیج ماهانه (۴ ریلز در ماه)',
    optionLabelEn: 'Monthly Package (4 Reels / Month)',
    titleFa: 'پکیج ماهانه تولید محتوا',
    titleEn: 'Monthly Content Growth',
    orderTitleEn: 'Monthly Package (4 Reels)',
    priceFa: 'از ۱٬۰۰۰٬۰۰۰ تومان',
    priceEn: 'From 1,000,000 Tomans',
    timeFa: 'اولویت اختصاصی رندرینگ ماهانه',
    timeEn: 'Priority weekly release calendar',
    descFa: '۴ ریلز در ماه با تقویم تحویل منظم هفتگی و اولویت رندرینگ برای انتشار پیوسته آرتیست.',
    descEn: 'Consistent weekly reel production calendar ensuring steady release momentum.',
    serviceCtaFa: 'سفارش پکیج ماهانه',
    serviceCtaEn: 'Order Monthly Package',
    serviceNum: '04',
    priceToman: 1000000,
    pricing: {
      titleFa: 'پکیج ماهانه ۴ ریلز',
      titleEn: 'Monthly 4 Reels Package',
      subtitleFa: 'اولویت اختصاصی انتشار هفتگی',
      subtitleEn: 'Dedicated weekly release slot',
      turnaroundFa: 'اولویت رندرینگ و تحویل هفتگی',
      turnaroundEn: 'Scheduled weekly release calendar',
      featuresFa: [
        '۴ خروجی ویدیوی کامل در ماه',
        'تقویم تحویل منظم هفتگی',
        'پشتیبانی مستقیم تلگرام',
      ],
      featuresEn: [
        '4 full video outputs per month',
        'Structured release timeline',
        'Direct Telegram support',
      ],
      ctaFa: 'سفارش پکیج ماهانه',
      ctaEn: 'Select Monthly Plan',
    },
    jsonLd: {
      nameFa: 'پکیج ماهانه تولید محتوا',
      nameEn: 'Monthly Content Growth',
      serviceType: 'Monthly Content Growth',
      descFa: '۴ ریلز در ماه با تقویم تحویل منظم هفتگی و اولویت رندرینگ برای انتشار پیوسته آرتیست.',
      descEn:
        'Four reels per month with a structured weekly delivery calendar and priority rendering for steady release momentum.',
      offerFa: 'از ۱٬۰۰۰٬۰۰۰ تومان با اولویت اختصاصی رندرینگ ماهانه',
      offerEn: 'From 1,000,000 Tomans with Priority weekly release calendar',
    },
  },
  {
    id: 'cover',
    optionValueFa: 'طراحی کاور موزیک',
    optionLabelFa: 'طراحی کاور موزیک',
    optionLabelEn: 'Music Cover Artwork (3000×3000)',
    titleFa: 'طراحی کاور موزیک',
    titleEn: 'Music Cover Artwork',
    orderTitleEn: 'Music Cover Artwork',
    priceFa: 'از ۲۵۰٬۰۰۰ تومان',
    priceEn: 'From 250,000 Tomans',
    timeFa: 'تحویل فایل ۳۰۰۰×۳۰۰۰ پیکسل (۱ الی ۲ روز)',
    timeEn: '3000×3000 master (1–2 days)',
    descFa: 'طراحی پوستر و آرت‌ورک مربعی ۳۰۰۰×۳۰۰۰ با استاندارد پلتفرم‌های اسپاتیفای و اپل موزیک.',
    descEn:
      'High-resolution 3000x3000px artwork calibrated for Spotify, Apple Music, and SoundCloud.',
    serviceCtaFa: 'سفارش طراحی کاور',
    serviceCtaEn: 'Order Cover Artwork',
    serviceNum: '03',
    priceToman: 250000,
    jsonLd: {
      nameFa: 'طراحی کاور موزیک',
      nameEn: 'Music Cover Design',
      serviceType: 'Music Cover Design',
      descFa:
        'طراحی کاور آرت اختصاصی برای انتشار سینگل‌ترک و آلبوم در پلتفرم‌های پخش موزیک و شبکه‌های اجتماعی متناسب با کانسپت و سبک آهنگ.',
      descEn:
        'Custom cover artwork for single and album releases on music streaming platforms and social media, matched to the track concept and style.',
      offerFa: 'از ۲۵۰٬۰۰۰ تومان با تحویل فایل ۳۰۰۰×۳۰۰۰ پیکسل (۱ الی ۲ روز)',
      offerEn: 'From 250,000 Tomans with 3000×3000 master (1–2 days)',
    },
  },
  {
    id: 'custom',
    optionValueFa: 'پروژه ویژه / سفارشی',
    optionLabelFa: 'پروژه ویژه / سفارشی',
    optionLabelEn: 'Custom / Special Project',
    orderTitleEn: 'Custom / Special Project',
    priceFa: 'توافقی (بر اساس دامنه پروژه)',
    priceEn: 'Custom quote by scope',
    timeFa: 'هماهنگی زمان‌بندی بسته به دامنه کار',
    timeEn: 'Scheduled based on scope',
    priceToman: null,
  },
];

export interface PricingPackage {
  planId: PlanId;
  popular?: boolean;
  badgeFa?: string;
  badgeEn?: string;
  titleFa: string;
  titleEn: string;
  subtitleFa: string;
  subtitleEn: string;
  turnaroundFa: string;
  turnaroundEn: string;
  featuresFa: string[];
  featuresEn: string[];
  ctaFa: string;
  ctaEn: string;
}

export const PRICING_PACKAGES: PricingPackage[] = PLANS.flatMap((p) =>
  p.pricing
    ? [
        {
          planId: p.id,
          popular: p.pricing.popular,
          badgeFa: p.pricing.badgeFa,
          badgeEn: p.pricing.badgeEn,
          titleFa: p.pricing.titleFa,
          titleEn: p.pricing.titleEn,
          subtitleFa: p.pricing.subtitleFa,
          subtitleEn: p.pricing.subtitleEn,
          turnaroundFa: p.pricing.turnaroundFa,
          turnaroundEn: p.pricing.turnaroundEn,
          featuresFa: p.pricing.featuresFa,
          featuresEn: p.pricing.featuresEn,
          ctaFa: p.pricing.ctaFa,
          ctaEn: p.pricing.ctaEn,
        },
      ]
    : []
);

export interface Service {
  num: string;
  planId: PlanId;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
  ctaFa: string;
  ctaEn: string;
}

export const SERVICES: Service[] = PLANS.flatMap((p) =>
  p.serviceNum && p.titleFa && p.titleEn && p.descFa && p.descEn && p.serviceCtaFa && p.serviceCtaEn
    ? [
        {
          num: p.serviceNum,
          planId: p.id,
          titleFa: p.titleFa,
          titleEn: p.titleEn,
          descFa: p.descFa,
          descEn: p.descEn,
          ctaFa: p.serviceCtaFa,
          ctaEn: p.serviceCtaEn,
        },
      ]
    : []
).sort((a, b) => a.num.localeCompare(b.num));

export interface WorkflowStep {
  step: string;
  titleFa: string;
  titleEn: string;
  descFa: string;
  descEn: string;
}

export const WORKFLOW_STEPS: WorkflowStep[] = [
  {
    step: '01',
    titleFa: 'ارسال فایل و بریف',
    titleEn: 'Send Track & Brief',
    descFa:
      'ارسال فایل صوتی، مشخص کردن بخش موردنظر لیریک، و هماهنگی سبک بصری در تلگرام یا فرم سفارش.',
    descEn:
      'Share your audio track, lyric section, and visual references via order form or Telegram.',
  },
  {
    step: '02',
    titleFa: 'طراحی و بیت‌سینک',
    titleEn: 'Design & Beat-Sync',
    descFa:
      'انتخاب فونت و کانسپت متناسب با موزیک، ساخت موشن تایپوگرافی و سینک دقیق کلمات با ضرب آهنگ.',
    descEn: 'Custom font pairing, kinetic motion design, and sub-frame beat alignment.',
  },
  {
    step: '03',
    titleFa: 'تحویل فایل نهایی ۱۰۸۰p',
    titleEn: 'Lossless 1080p Master',
    descFa:
      'ارسال پیش‌نمایش برای بررسی نهایی و تحویل فایل استاندارد ۹:۱۶ بدون واترمارک آماده انتشار.',
    descEn: 'Preview review followed by uncompressed 9:16 master export ready for release.',
  },
];

export interface FaqItem {
  id: string;
  qFa: string;
  qEn: string;
  aFa: string;
  aEn: string;
}

export const SITE_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    qFa: 'هزینه لیریک ویدیو از چقدر است؟',
    qEn: 'How much does a lyric video cost?',
    aFa: 'تایپوگرافی لیریک پایه از ۱۵۰٬۰۰۰ تومان، ادیت ویدیو + لیریک از ۳۰۰٬۰۰۰ تومان و پکیج ماهانه ۴ ریلز از ۱٬۰۰۰٬۰۰۰ تومان. قیمت نهایی پس از بررسی فایل و توافق، قبل از شروع کار مشخص می‌شود و تا تحویل بدون تغییر خواهد بود.',
    aEn: 'Basic lyric typography starts from 150,000 Tomans, Video Edit + Lyric from 300,000 Tomans, and the Monthly 4 Reels Package from 1,000,000 Tomans. The exact final price is agreed upon and confirmed after reviewing the file prior to project kick-off, remaining unchanged until delivery.',
  },
  {
    id: 'faq-2',
    qFa: 'تحویل چند روز طول می‌کشد؟',
    qEn: 'How many days does delivery take?',
    aFa: 'پروژه‌های تایپوگرافی لیریک معمولاً همان روز (یا حداکثر ۱ روز کاری) در ساعت کاری ۱۰ صبح تا ۱۱ شب تحویل می‌شوند. پروژه‌های سنگین‌تر و ادیت ویدیو بین ۲ تا ۳ روز کاری.',
    aEn: 'Lyric typography projects are usually delivered the same day (or up to 1 business day) during working hours (10 AM to 11 PM). Heavier video editing projects take between 2 to 3 business days.',
  },
  {
    id: 'faq-3',
    qFa: 'برای سفارش چه چیزهایی لازم است؟',
    qEn: 'What is needed to place an order?',
    aFa: 'فایل آهنگ، متن لیریک (ارسال متن اولویت دارد؛ استخراج هم ممکن است)، و اگر ادیت روی ویدیو می‌خواهید فایل ویدیو.',
    aEn: 'The music track file, lyric text (providing the text is preferred; extraction is also possible), and the video file if you would like video editing.',
  },
  {
    id: 'faq-4',
    qFa: 'چطور سفارش بدهم؟',
    qEn: 'How can I place an order?',
    aFa: 'از فرم ثبت سفارش سایت، دایرکت اینستاگرام یا تلگرام @thepoo7an. همکاری آنلاین است.',
    aEn: 'Via the website order form, Instagram DM, or Telegram @thepoo7an. Collaboration is online.',
  },
  {
    id: 'faq-5',
    qFa: 'آیا امکان ویرایش و اصلاح بعد از تحویل وجود دارد؟',
    qEn: 'Is there a revision policy after delivery?',
    aFa: 'بله؛ پس از آماده‌سازی نسخه پیش‌نمایش اولیه (Preview)، تا ۱ مرحله اصلاح جزئی (شامل تنظیم تایمینگ و بیت‌سینک، جابجایی سایز یا فونت، و تصحیح املای کلمات لیریک) انجام می‌شود. تغییر کلی سناریو، سبک بصری یا تعویض قطعه موزیک پس از تایید اولیه، شامل بازبینی و توافق جداگانه خواهد بود.',
    aEn: 'Yes; once the initial preview draft is prepared, up to 1 round of fine-tuning revisions (such as adjusting rhythm sync, sizing/positioning, or correcting lyric spelling) is included. A complete overhaul of visual direction or replacing the track after initial approval requires a separate agreement.',
  },
  {
    id: 'faq-6',
    qFa: 'نحوه پرداخت و تسویه هزینه به چه صورت است؟',
    qEn: 'How does payment and project settlement work?',
    aFa: 'پس از بررسی فایل پروژه و توافق بر سر هزینه و زمان‌بندی، ۵۰٪ به عنوان پیش‌پرداخت (جهت ثبت نوبت و شروع کار) و مابقی ۵۰٪ پس از آماده‌سازی و تایید نسخه پیش‌نمایش نهایی (Preview) و پیش از ارسال فایل اصلی بدون واترمارک تسویه می‌شود.',
    aEn: 'After reviewing project requirements and agreeing on scope and timeline, a 50% deposit is required to secure the production slot. The remaining 50% is settled upon reviewing and approving the final preview draft before uncompressed master delivery.',
  },
];

export const ORDER_FAQS: FaqItem[] = [
  {
    id: 'audio',
    qFa: 'کیفیت فایل صوتی موردنیاز چقدر است؟',
    qEn: 'What audio quality should I provide?',
    aFa: 'برای دستیابی به بالاترین وضوح و هماهنگی دقیق تصویر با بیت، ترجیحاً فایل نهایی یا مستر با فرمت WAV (۲۴ بیت یا ۱۶ بیت) یا فایل باکیفیت MP3 (320kbps) ارسال شود تا وکال، درامز و ترنزیشن‌ها با بالاترین دقت سینک شوند.',
    aEn: 'To ensure sub-frame beat accuracy, send a mastered WAV (24-bit or 16-bit) or 320kbps MP3 file so vocals, transients, and cuts stay tightly synchronized.',
  },
  {
    id: 'delivery',
    qFa: 'زمان تحویل پروژه چطور محاسبه می‌شود؟',
    qEn: 'How is turnaround calculated?',
    aFa: 'محاسبه زمان تحویل از لحظه دریافت فایل صوتی، تأیید متن لیریک و مشخص شدن کانسپت بصری آغاز می‌شود. پروژه‌های تایپوگرافی معمولاً ۱ روز کاری (ساعات ۱۰ صبح تا ۱۱ شب) و پروژه‌های ادیت ویدیویی و تلفیقی بین ۲ تا ۳ روز کاری زمان می‌برند.',
    aEn: 'Turnaround begins once your audio file, confirmed lyrics, and visual direction are received. Standard lyric reels take 1 business day (10:00–23:00 Tehran time) and full video edits take 2–3 business days.',
  },
  {
    id: 'concept',
    qFa: 'اگر کانسپت یا سبک خاصی مد نظرم نباشد چطور؟',
    qEn: 'What if I do not have a specific concept yet?',
    aFa: 'هیچ مشکلی وجود ندارد؛ بر اساس حس و حال موزیک، ریتم و ژانر اثر، استایل‌های بصری و پالت‌های رنگی مناسب به شما پیشنهاد داده می‌شود و پس از تأیید سلیقه شما، فرآیند تولید نهایی آغاز خواهد شد.',
    aEn: 'No problem—matching visual styles, font pairings, and color palettes are proposed based on your track mood and genre before production starts.',
  },
  {
    id: 'revisions',
    qFa: 'آیا امکان ویرایش و اصلاح بعد از تحویل وجود دارد؟',
    qEn: 'Are revisions included after preview delivery?',
    aFa: 'بله؛ پس از آماده‌سازی نسخه پیش‌نمایش اولیه (Preview Draft)، تا ۱ مرحله اصلاح جزئی (شامل تنظیم تایمینگ و بیت‌سینک، جابجایی سایز یا فونت، و تصحیح املای کلمات لیریک) انجام می‌شود. تغییر کلی کانسپت بصری یا تعویض آهنگ پس از تایید اولیه، شامل توافق جداگانه خواهد بود.',
    aEn: 'Yes—after the Preview Draft is delivered, 1 round of minor revisions (timing tweaks, lyric spelling fixes, or typography adjustments) is included.',
  },
  {
    id: 'payment',
    qFa: 'نحوه پرداخت و تسویه هزینه به چه صورت است؟',
    qEn: 'How do payments and deposits work?',
    aFa: 'پس از بررسی فایل پروژه و توافق بر سر هزینه و زمان‌بندی، ۵۰٪ به عنوان پیش‌پرداخت (جهت ثبت نوبت و شروع کار) و مابقی ۵۰٪ پس از آماده‌سازی و تایید نسخه پیش‌نمایش نهایی (Preview) و پیش از ارسال فایل نهایی بدون واترمارک تسویه می‌شود.',
    aEn: 'Once scope and pricing are agreed, 50% deposit reserves production slot and the remaining 50% is settled after approving the final preview before the clean lossless master is sent.',
  },
];

/** Page title / meta description per language (mirrors index.html head). */
export const SITE_META = {
  titleFa: 'تایپوگرافی لیریک و ادیت موزیک | THEPOO7AN',
  titleEn: 'THEPOO7AN | Music Lyric Typography & Video Editing — Pooyan Karimi',
  descriptionFa:
    'سفارش تایپوگرافی لیریک موزیک، ادیت ویدیو با متن آهنگ و طراحی کاور موزیک — پویان کریمی (@thepoo7an).',
  descriptionEn:
    'Pooyan Karimi (@thepoo7an) — Specialized music lyric typography, reels video editing, and beat-synced visual production for artists and release marketing teams.',
  ogImageAltFa: 'THEPOO7AN — تایپوگرافی لیریک و ادیت موزیک',
  ogImageAltEn: 'THEPOO7AN — Music Lyric Typography & Video Editing',
};

/** Static parts of the JSON-LD @graph (Person / WebSite / ProfessionalService). */
export const SITE_STRUCTURED_DATA = {
  person: {
    name: 'پویان کریمی',
    alternateName: 'THEPOO7AN',
    url: 'https://thepoo7an.github.io/',
    sameAs: ['https://instagram.com/thepoo7an', 'https://t.me/thepoo7an'],
    jobTitleFa: 'تایپوگرافی لیریک و ادیت ویدیویی موزیک',
    jobTitleEn: 'Music Lyric Typography & Music Video Editing',
    descriptionFa:
      'تایپوگرافی لیریک روی ویدیو، ادیت ویدیو با متن ترانه و طراحی کاور موزیک برای ریلز و شبکه‌های اجتماعی',
    descriptionEn:
      'Lyric typography on video, music video editing with lyrics, and music cover design for reels and social media',
  },
  website: {
    url: 'https://thepoo7an.github.io/',
    nameFa: 'تایپوگرافی لیریک و ادیت موزیک | THEPOO7AN',
    nameEn: 'Music Lyric Typography & Video Editing | THEPOO7AN',
    descriptionFa:
      'سفارش تایپوگرافی لیریک موزیک، ادیت ویدیو با متن آهنگ و طراحی کاور موزیک — پویان کریمی (@thepoo7an).',
    descriptionEn:
      'Pooyan Karimi (@thepoo7an) — Specialized music lyric typography, reels video editing, and beat-synced visual production for artists and release marketing teams.',
  },
  professionalService: {
    name: 'THEPOO7AN',
    image: 'https://thepoo7an.github.io/images/hero/logo.png',
    url: 'https://thepoo7an.github.io/',
    openingHours: 'Mo-Su 10:00-23:00',
    sameAs: ['https://instagram.com/thepoo7an', 'https://t.me/thepoo7an'],
    areaServed: ['IR', 'Worldwide'],
    descriptionFa: 'استودیو تایپوگرافی لیریک موزیک، ادیت ویدیو و طراحی کاور — پویان کریمی',
    descriptionEn: 'Music lyric typography, video editing, and cover design studio — Pooyan Karimi',
  },
};

export const IRR_PER_TOMAN = 10;

export function planById(id: string): Plan | undefined {
  return PLANS.find((p) => p.id === id);
}

export function planPriceIrr(plan: Plan): number | null {
  return plan.priceToman === null ? null : plan.priceToman * IRR_PER_TOMAN;
}

/**
 * Build the JSON-LD structured data (graph + FAQPage) for a language.
 * Used by scripts/prerender.js to inject into index.html and /en/index.html.
 */
export function buildStructuredData(lang: 'fa' | 'en'): {
  graph: Record<string, unknown>[];
  faqPage: Record<string, unknown>;
} {
  const isFa = lang === 'fa';
  const sd = SITE_STRUCTURED_DATA;
  const priced = PLANS.filter((p) => p.priceToman !== null);
  const minIrr = Math.min(...priced.map((p) => (p.priceToman as number) * IRR_PER_TOMAN));
  const maxIrr = Math.max(...priced.map((p) => (p.priceToman as number) * IRR_PER_TOMAN));

  const person = {
    '@type': 'Person',
    '@id': 'https://thepoo7an.github.io/#person',
    name: sd.person.name,
    alternateName: sd.person.alternateName,
    url: sd.person.url,
    jobTitle: isFa ? sd.person.jobTitleFa : sd.person.jobTitleEn,
    description: isFa ? sd.person.descriptionFa : sd.person.descriptionEn,
    sameAs: sd.person.sameAs,
  };

  const website = {
    '@type': 'WebSite',
    '@id': 'https://thepoo7an.github.io/#website',
    url: sd.website.url,
    name: isFa ? sd.website.nameFa : sd.website.nameEn,
    description: isFa ? sd.website.descriptionFa : sd.website.descriptionEn,
    inLanguage: isFa ? ['fa-IR', 'en-US'] : ['en-US', 'fa-IR'],
    publisher: { '@id': 'https://thepoo7an.github.io/#person' },
  };

  const professionalService = {
    '@type': 'ProfessionalService',
    '@id': 'https://thepoo7an.github.io/#professional-service',
    name: sd.professionalService.name,
    image: sd.professionalService.image,
    url: sd.professionalService.url,
    priceRange: `${minIrr}-${maxIrr} IRR`,
    openingHours: sd.professionalService.openingHours,
    sameAs: sd.professionalService.sameAs,
    areaServed: sd.professionalService.areaServed,
    description: isFa ? sd.professionalService.descriptionFa : sd.professionalService.descriptionEn,
  };

  const services = priced
    .filter((p) => p.jsonLd)
    .map((p) => {
      const jl = p.jsonLd as NonNullable<Plan['jsonLd']>;
      return {
        '@type': 'Service',
        '@id': `https://thepoo7an.github.io/#service-${p.id}`,
        name: isFa ? jl.nameFa : jl.nameEn,
        alternateName: isFa ? jl.nameEn : jl.nameFa,
        serviceType: jl.serviceType,
        provider: { '@id': 'https://thepoo7an.github.io/#person' },
        description: isFa ? jl.descFa : jl.descEn,
        areaServed: ['IR', 'Worldwide'],
        offers: {
          '@type': 'Offer',
          price: String((p.priceToman as number) * IRR_PER_TOMAN),
          priceCurrency: 'IRR',
          description: isFa ? jl.offerFa : jl.offerEn,
        },
      };
    });

  const faqPage = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: SITE_FAQS.map((f) => ({
      '@type': 'Question',
      name: isFa ? f.qFa : f.qEn,
      acceptedAnswer: { '@type': 'Answer', text: isFa ? f.aFa : f.aEn },
    })),
  };

  return { graph: [person, website, professionalService, ...services], faqPage };
}
