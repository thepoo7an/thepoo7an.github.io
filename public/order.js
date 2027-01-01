/* THEPOO7AN — order form logic (extracted from order.html for caching).
   NOTE: priceMap / I18N FAQ strings / typeOpts in dist/order.js are
   synced from src/data/content.ts by scripts/prerender.js at build time. */
(function(){
  'use strict';
  var rootEl = document.documentElement;
  var DRAFT_KEY = 'tp7-order-draft';

  /* Theme */
  var metaTheme = document.getElementById('metaTheme');
  function syncMeta(){ if(metaTheme){ metaTheme.setAttribute('content', rootEl.getAttribute('data-theme')==='light' ? '#fafafa' : '#050506'); } }
  syncMeta();
  document.getElementById('themeBtn').addEventListener('click', function(){
    var next = rootEl.getAttribute('data-theme')==='light' ? 'dark' : 'light';
    rootEl.setAttribute('data-theme', next);
    try{ localStorage.setItem('tp7-theme', next); }catch(e){}
    syncMeta();
  });

  /* Language state & full bilingual translation map */
  var currentLang = rootEl.getAttribute('lang') === 'en' ? 'en' : 'fa';
  var langBtn = document.getElementById('langBtn');

  var I18N = {
    fa: {
      title: 'ثبت سفارش | thepoo7an',
      skipLink: 'پرش به فرم ثبت سفارش',
      backLink: 'بازگشت به سایت',
      backAria: 'بازگشت به صفحه اصلی',
      langBtnText: 'EN',
      langBtnAria: 'Switch to English',
      eyebrow: 'فرم ثبت سفارش · THEPOO7AN',
      h1Html: 'پروژه‌ات را <span class="chrome">استارت بزن.</span>',
      pageSub: 'اطلاعات پروژه‌ات را وارد کن؛ بریف آماده شده و مستقیم به تلگرام یا دایرکت اینستاگرام هدایت می‌شود.',
      info1Title: 'تحویل همان روز تا ۳ روز',
      info1Sub: 'معمولاً همان روز برای لیریک / ۲–۳ روز ادیت',
      info2Title: 'هماهنگی کانسپت قبل از شروع',
      info2Sub: 'تعیین دقیق سبک بصری و بدون ابهام',
      info3Title: 'ارسال مستقیم به دایرکت',
      info3Sub: '@thepoo7an در اینستاگرام و تلگرام',
      formTitle: 'مشخصات سفارش',
      formLead: 'اطلاعات اولیه اثر را بنویسید تا بررسی و هماهنگی دقیق‌تر انجام شود.',
      draftReset: 'پاک‌سازی فرم',
      styleBadgeTag: '🎨 سبک بصری انتخاب‌شده:',
      lblName: 'نام / نام هنری',
      phName: 'مثلاً: آرتین',
      errName: 'لطفاً نام یا نام هنری خود را وارد کنید.',
      lblContact: 'آیدی اینستاگرام یا تلگرام',
      errContact: 'لطفاً یک راه ارتباطی (آیدی) وارد کنید.',
      lblType: 'نوع خدمت',
      errType: 'لطفاً نوع خدمت را انتخاب کنید.',
      lblTrack: 'نام قطعه / پروژه <span class="opt">(اختیاری)</span>',
      phTrack: 'مثلاً: شب سرد',
      lblStyle: 'سبک بصری پیشنهادی <span class="opt">(اختیاری)</span>',
      lblTime: 'زمان‌بندی تحویل <span class="opt">(اختیاری)</span>',
      lblLyrics: 'متن ترانه (لیریک) <span class="opt">(اختیاری)</span>',
      phLyrics: 'متن بخش مورد نظر آهنگ را اینجا وارد کنید (ارسال متن توسط شما اولویت دارد، اما در صورت نیاز استخراج لیریک توسط ما نیز امکان‌پذیر است)…',
      lblDesc: 'توضیحات و کانسپت مدنظر',
      phDesc: 'سبک و حس بصری مدنظرتان، رنگ‌ها، و توضیحات اولیه (کانسپت و استایل قبل از شروع تولید به طور کامل هماهنگ و نهایی می‌شود)…',
      errDesc: 'لطفاً توضیحات یا ایده اولیه‌تان را بنویسید.',
      lblRef: 'لینک فایل / رفرنس <span class="opt">(اختیاری — گوگل‌درایو، دراپ‌باکس یا تلگرام)</span>',
      phRef: 'https://drive.google.com/... یا لینک تلگرام',
      errRef: 'لطفاً یک لینک معتبر (https://) وارد کنید.',
      routeHtml: '<span>هدایت مستقیم به تلگرام: <b>t.me/thepoo7an</b></span>',
      estLblService: 'سرویس انتخابی:',
      estLblPrice: 'شروع تعرفه مصوب:',
      estHintHtml: 'با زدن دکمه تلگرام، متن کامل سفارش در کلیپ‌بورد کپی می‌شود و چت <span class="ltr">t.me/thepoo7an</span> باز می‌شود؛ کافی است متن را Paste و ارسال کنید.',
      submitTg: 'ارسال مستقیم به تلگرام (@thepoo7an)',
      submitIg: 'ارسال در دایرکت اینستاگرام',
      submitNoteHtml: 'بریف پروژه در کلیپ‌بورد کپی می‌شود و چت تلگرام <b class="ltr">@thepoo7an</b> باز می‌شود؛ متن را Paste و ارسال کنید. دایرکت اینستاگرام هم پشتیبانی می‌شود.',
      igCopyAgain: 'کپی مجدد متن سفارش',
      igOpenLink: 'باز کردن دایرکت اینستاگرام',
      igPasteDescHtml: 'اینستاگرام متن پیش‌فرض را به‌صورت خودکار در کادر چت قرار نمی‌دهد؛ پس از باز شدن دایرکت <b class="ltr">@thepoo7an</b>، کافی است متن را Paste (جای‌گذاری) و ارسال کنید.',
      faqEyebrow: '<b>✦ راهنمای سریع</b> <span>— رفع ابهام پیش از سفارش</span>',
      faqTitle: 'سؤالات متداول ثبت سفارش',
      faqDesc: 'پاسخ به سوالات کلیدی برای هماهنگی سریع‌تر، کیفیت بهتر و شروع بی‌دغدغه پروژه.',
      faqAudioQ: 'کیفیت فایل صوتی موردنیاز چقدر است؟',
      faqAudioA: 'برای دستیابی به بالاترین وضوح و هماهنگی دقیق تصویر با بیت، ترجیحاً فایل نهایی یا مستر با فرمت WAV (۲۴ بیت یا ۱۶ بیت) یا فایل باکیفیت MP3 (320kbps) ارسال شود تا وکال، درامز و ترنزیشن‌ها با بالاترین دقت سینک شوند.',
      faqDeliveryQ: 'زمان تحویل پروژه چطور محاسبه می‌شود؟',
      faqDeliveryA: 'محاسبه زمان تحویل از لحظه دریافت فایل صوتی، تأیید متن لیریک و مشخص شدن کانسپت بصری آغاز می‌شود. پروژه‌های تایپوگرافی معمولاً ۱ روز کاری (ساعات ۱۰ صبح تا ۱۱ شب) و پروژه‌های ادیت ویدیویی و تلفیقی بین ۲ تا ۳ روز کاری زمان می‌برند.',
      faqConceptQ: 'اگر کانسپت یا سبک خاصی مد نظرم نباشد چطور؟',
      faqConceptA: 'هیچ مشکلی وجود ندارد؛ بر اساس حس و حال موزیک، ریتم و ژانر اثر، استایل‌های بصری و پالت‌های رنگی مناسب به شما پیشنهاد داده می‌شود و پس از تأیید سلیقه شما، فرآیند تولید نهایی آغاز خواهد شد.',
      faqRevQ: 'آیا امکان ویرایش و اصلاح بعد از تحویل وجود دارد؟',
      faqRevA: 'بله؛ پس از آماده‌سازی نسخه پیش‌نمایش اولیه (Preview Draft)، تا ۱ مرحله اصلاح جزئی (شامل تنظیم تایمینگ و بیت‌سینک، جابجایی سایز یا فونت، و تصحیح املای کلمات لیریک) انجام می‌شود. تغییر کلی کانسپت بصری یا تعویض آهنگ پس از تایید اولیه، شامل توافق جداگانه خواهد بود.',
      faqPayQ: 'نحوه پرداخت و تسویه هزینه به چه صورت است؟',
      faqPayA: 'پس از بررسی فایل پروژه و توافق بر سر هزینه و زمان‌بندی، ۵۰٪ به عنوان پیش‌پرداخت (جهت ثبت نوبت و شروع کار) و مابقی ۵۰٪ پس از آماده‌سازی و تایید نسخه پیش‌نمایش نهایی (Preview) و پیش از ارسال فایل نهایی بدون واترمارک تسویه می‌شود.',
      footerCopy: '© 2026 THEPOO7AN (پویان کریمی) · تمام حقوق محفوظ است.',
      typeOpts: [
        'انتخاب کنید…',
        'تایپوگرافی لیریک موزیک (۱۵–۲۰ ثانیه / ۱ روزه)',
        'ادیت ویدیو + تایپوگرافی لیریک (۲–۳ روزه)',
        'پکیج ماهانه (۴ ریلز در ماه)',
        'طراحی کاور موزیک',
        'پروژه ویژه / سفارشی'
      ],
      styleFirstOpt: 'پیشنهاد استودیو بر اساس مود آهنگ',
      timeOpts: [
        'عادی (معمولاً همان روز برای لیریک / ۲ تا ۳ روز برای ادیت کامل)',
        'فوری اکسپرس (زیر ۱۲ ساعت / شروع آنی، +۵۰٪)',
        'منعطف'
      ]
    },
    en: {
      title: 'Project Brief & Order | THEPOO7AN',
      skipLink: 'Skip to order form',
      backLink: 'Back to Portfolio',
      backAria: 'Return to homepage',
      langBtnText: 'فا',
      langBtnAria: 'تغییر زبان به فارسی',
      eyebrow: 'Project Inquiry · THEPOO7AN',
      h1Html: 'Start Your <span class="chrome">Visual Release.</span>',
      pageSub: 'Enter your project details below; your formatted brief is copied and routed directly to Telegram or Instagram DM.',
      info1Title: 'Same-Day to 3-Day Turnaround',
      info1Sub: '1 day for Lyric reels · 2–3 days for full edits',
      info2Title: 'Concept Alignment Upfront',
      info2Sub: 'Clear visual direction before production starts',
      info3Title: 'Direct Creator Routing',
      info3Sub: '@thepoo7an on Telegram & Instagram',
      formTitle: 'Project Brief Details',
      formLead: 'Provide your release basics so scope, style, and timeline are locked cleanly.',
      draftReset: 'Clear Form',
      styleBadgeTag: '🎨 Selected Visual Style:',
      lblName: 'Name / Artist Name',
      phName: 'e.g. Artin',
      errName: 'Please enter your name or artist name.',
      lblContact: 'Telegram or Instagram Handle',
      errContact: 'Please enter your Telegram or Instagram handle.',
      lblType: 'Service Package',
      errType: 'Please select a service package.',
      lblTrack: 'Track / Project Title <span class="opt">(Optional)</span>',
      phTrack: 'e.g. Midnight Echo',
      lblStyle: 'Visual Style Direction <span class="opt">(Optional)</span>',
      lblTime: 'Delivery Schedule <span class="opt">(Optional)</span>',
      lblLyrics: 'Track Lyrics Section <span class="opt">(Optional)</span>',
      phLyrics: 'Paste the lyric section to visualize (client-supplied text takes priority; studio extraction available if needed)…',
      lblDesc: 'Concept & Visual Notes',
      phDesc: 'Share mood, colors, references, or pacing preferences (final style is aligned before editing begins)…',
      errDesc: 'Please share a brief description of your concept or track mood.',
      lblRef: 'Audio / Reference Link <span class="opt">(Optional — Google Drive, Dropbox or Telegram)</span>',
      phRef: 'https://drive.google.com/... or Telegram link',
      errRef: 'Please enter a valid https:// URL.',
      routeHtml: '<span>Direct Telegram Route: <b>t.me/thepoo7an</b></span>',
      estLblService: 'Selected Package:',
      estLblPrice: 'Starting Base Rate:',
      estHintHtml: 'Clicking Telegram copies your full brief and opens <span class="ltr">t.me/thepoo7an</span> — just paste it into the chat and send.',
      submitTg: 'Send Direct on Telegram (@thepoo7an)',
      submitIg: 'Send via Instagram DM',
      submitNoteHtml: 'Your brief is copied and the <b class="ltr">@thepoo7an</b> Telegram chat opens — paste and send. Instagram DM is also supported.',
      igCopyAgain: 'Copy Brief Again',
      igOpenLink: 'Open Instagram DM',
      igPasteDescHtml: 'Instagram does not pre-fill DM messages automatically. After <b class="ltr">@thepoo7an</b> opens, simply paste your copied brief and send.',
      faqEyebrow: '<b>✦ Quick Guide</b> <span>— Pre-Order FAQ</span>',
      faqTitle: 'Order Frequently Asked Questions',
      faqDesc: 'Key answers on audio specs, turnaround, revisions, and payment structure.',
      faqAudioQ: 'What audio quality should I provide?',
      faqAudioA: 'To ensure sub-frame beat accuracy, send a mastered WAV (24-bit or 16-bit) or 320kbps MP3 file so vocals, transients, and cuts stay tightly synchronized.',
      faqDeliveryQ: 'How is turnaround calculated?',
      faqDeliveryA: 'Turnaround begins once your audio file, confirmed lyrics, and visual direction are received. Standard lyric reels take 1 business day (10:00–23:00 Tehran time) and full video edits take 2–3 business days.',
      faqConceptQ: 'What if I do not have a specific concept yet?',
      faqConceptA: 'No problem—matching visual styles, font pairings, and color palettes are proposed based on your track mood and genre before production starts.',
      faqRevQ: 'Are revisions included after preview delivery?',
      faqRevA: 'Yes—after the Preview Draft is delivered, 1 round of minor revisions (timing tweaks, lyric spelling fixes, or typography adjustments) is included.',
      faqPayQ: 'How do payments and deposits work?',
      faqPayA: 'Once scope and pricing are agreed, 50% deposit reserves production slot and the remaining 50% is settled after approving the final preview before the clean lossless master is sent.',
      footerCopy: '© 2026 THEPOO7AN (Pooyan Karimi) · All rights reserved.',
      typeOpts: [
        'Select a package…',
        'Music Lyric Typography (15–20s / 1 Day)',
        'Video Edit + Lyric Typography (2–3 Days)',
        'Monthly Package (4 Reels / Month)',
        'Music Cover Artwork (3000×3000)',
        'Custom / Special Project'
      ],
      styleFirstOpt: 'Let studio match track mood',
      timeOpts: [
        'Standard (Same-day Lyric / 2–3 days Full Edit)',
        'Express Priority (Under 12h / Immediate Start, +50%)',
        'Flexible'
      ]
    }
  };

  function setHtml(id, html) { var el = document.getElementById(id); if (el) el.innerHTML = html; }
  function setText(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; }

  function applyOrderLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'fa';
    var t = I18N[currentLang];
    rootEl.setAttribute('lang', currentLang);
    rootEl.setAttribute('dir', currentLang === 'en' ? 'ltr' : 'rtl');
    document.title = t.title;
    try { localStorage.setItem('app_lang', currentLang); } catch(e) {}

    setText('skipLink', t.skipLink);
    setText('backLinkText', t.backLink);
    var homeHref = currentLang === 'en' ? '/en/' : '/';
    var brandLink = document.querySelector('.brand');
    if (brandLink) brandLink.setAttribute('href', homeHref);
    var backLink = document.getElementById('backLink');
    if (backLink) {
      backLink.setAttribute('href', homeHref);
      backLink.setAttribute('aria-label', t.backAria);
    }
    if (langBtn) {
      langBtn.textContent = t.langBtnText;
      langBtn.setAttribute('aria-label', t.langBtnAria);
    }

    setText('pageEyebrow', t.eyebrow);
    setHtml('pageTitle', t.h1Html);
    setText('pageSub', t.pageSub);
    setText('infoTitle1', t.info1Title); setText('infoSub1', t.info1Sub);
    setText('infoTitle2', t.info2Title); setText('infoSub2', t.info2Sub);
    setText('infoTitle3', t.info3Title); setText('infoSub3', t.info3Sub);

    setText('formTitle', t.formTitle);
    setText('formLead', t.formLead);
    setText('draftResetBtn', t.draftReset);
    setText('styleBadgeTag', t.styleBadgeTag);

    setText('lbl-name', t.lblName);
    var nameInput = document.getElementById('name');
    if (nameInput) nameInput.placeholder = t.phName;
    setText('err-name', t.errName);

    setText('lbl-contact', t.lblContact);
    setText('err-contact', t.errContact);

    setText('lbl-type', t.lblType);
    setText('err-type', t.errType);
    var typeSel = document.getElementById('type');
    if (typeSel && typeSel.options.length === t.typeOpts.length) {
      for (var i = 0; i < t.typeOpts.length; i++) typeSel.options[i].text = t.typeOpts[i];
    }

    setHtml('lbl-track', t.lblTrack);
    var trackInput = document.getElementById('track');
    if (trackInput) trackInput.placeholder = t.phTrack;

    setHtml('lbl-style', t.lblStyle);
    var styleSel = document.getElementById('styleSelect');
    if (styleSel && styleSel.options.length > 0) styleSel.options[0].text = t.styleFirstOpt;

    setHtml('lbl-time', t.lblTime);
    var timeSel = document.getElementById('time');
    if (timeSel && timeSel.options.length === t.timeOpts.length) {
      for (var j = 0; j < t.timeOpts.length; j++) timeSel.options[j].text = t.timeOpts[j];
    }

    setHtml('lbl-lyrics', t.lblLyrics);
    var lyricsInput = document.getElementById('lyrics');
    if (lyricsInput) lyricsInput.placeholder = t.phLyrics;

    setText('lbl-desc', t.lblDesc);
    var descInput = document.getElementById('desc');
    if (descInput) descInput.placeholder = t.phDesc;
    setText('err-desc', t.errDesc);

    setHtml('lbl-ref', t.lblRef);
    var refInput = document.getElementById('ref');
    if (refInput) refInput.placeholder = t.phRef;
    setText('err-ref', t.errRef);

    setHtml('estimateRouteText', t.routeHtml);
    setText('estimateLblService', t.estLblService);
    setText('estimateLblPrice', t.estLblPrice);
    setHtml('estimateHint', t.estHintHtml);
    setText('submitTgText', t.submitTg);
    setText('submitIgText', t.submitIg);
    setHtml('submitNoteText', t.submitNoteHtml);
    setText('igCopyAgainBtn', t.igCopyAgain);
    var openLinkEl = document.getElementById('igOpenLink');
    var pasteNoticeEl = document.getElementById('igPasteNotice');
    var noticeIsTg = openLinkEl && openLinkEl.href.indexOf('t.me') !== -1 &&
      pasteNoticeEl && pasteNoticeEl.classList.contains('visible');
    if (noticeIsTg) {
      openLinkEl.textContent = currentLang === 'en' ? 'Open Telegram chat' : 'باز کردن چت تلگرام';
      setHtml('igPasteDesc', currentLang === 'en'
        ? 'Telegram does not auto-fill the message box. After the <b class="ltr">@thepoo7an</b> chat opens, paste your copied brief and send.'
        : 'تلگرام کادر پیام را خودکار پر نمی‌کند؛ پس از باز شدن چت <b class="ltr">@thepoo7an</b>، متن کپی‌شده را Paste و ارسال کنید.');
    } else {
      setText('igOpenLink', t.igOpenLink);
      setHtml('igPasteDesc', t.igPasteDescHtml);
    }

    setHtml('orderFaqEyebrow', t.faqEyebrow);
    setText('orderFaqTitle', t.faqTitle);
    setText('orderFaqDesc', t.faqDesc);
    setText('faq-q-audio', t.faqAudioQ); setText('faq-a-audio', t.faqAudioA);
    setText('faq-q-delivery', t.faqDeliveryQ); setText('faq-a-delivery', t.faqDeliveryA);
    setText('faq-q-concept', t.faqConceptQ); setText('faq-a-concept', t.faqConceptA);
    setText('faq-q-revisions', t.faqRevQ); setText('faq-a-revisions', t.faqRevA);
    setText('faq-q-payment', t.faqPayQ); setText('faq-a-payment', t.faqPayA);
    setText('footerCopy', t.footerCopy);

    var navElAria = document.getElementById('nav');
    if (navElAria) navElAria.setAttribute('aria-label', currentLang === 'en' ? 'Navigation' : 'ناوبری');
    var faqSecEl = document.getElementById('orderFaq');
    if (faqSecEl) faqSecEl.setAttribute('aria-label', currentLang === 'en' ? 'Order FAQ' : 'سؤالات متداول ثبت سفارش');
    var faqListEl = document.querySelector('.order-faq-list');
    if (faqListEl) faqListEl.setAttribute('aria-label', currentLang === 'en' ? 'FAQ list' : 'فهرست سؤالات متداول');
    var themeBtnEl = document.getElementById('themeBtn');
    if (themeBtnEl) themeBtnEl.setAttribute('aria-label', currentLang === 'en' ? 'Toggle dark/light theme' : 'تغییر حالت روشن/تاریک');
    var clearBtnEl = document.getElementById('clearStyleBtn');
    if (clearBtnEl) clearBtnEl.setAttribute('aria-label', currentLang === 'en' ? 'Remove selected style' : 'حذف سبک انتخابی');

    if (typeof window.__updateOrderEstimate === 'function') {
      window.__updateOrderEstimate();
    }
  }

  if (langBtn) {
    langBtn.addEventListener('click', function() {
      applyOrderLanguage(currentLang === 'en' ? 'fa' : 'en');
    });
  }

  /* Plan query preselection, Style dropdown & URL param, + Session Draft Persistence */
  window.selectedStyleDirection = '';
  try {
    var urlParams = new URLSearchParams(window.location.search);
    var plan = urlParams.get('plan') || urlParams.get('package') || urlParams.get('type');
    var styleParam = urlParams.get('style');

    var typeSelect = document.getElementById('type');
    var styleSelectEl = document.getElementById('styleSelect');
    var timeSelect = document.getElementById('time');
    var nameEl = document.getElementById('name');
    var contactEl = document.getElementById('contact');
    var trackEl = document.getElementById('track');
    var lyricsEl = document.getElementById('lyrics');
    var descEl = document.getElementById('desc');
    var refEl = document.getElementById('ref');
    var draftResetBtn = document.getElementById('draftResetBtn');

    var styleBadgeWrap = document.getElementById('selectedStyleBadge');
    var styleNameEl = document.getElementById('selectedStyleName');
    var clearStyleBtn = document.getElementById('clearStyleBtn');

    function setStyleBadge(label, syncSelect) {
      window.selectedStyleDirection = label || '';
      if (styleBadgeWrap && styleNameEl) {
        if (label) {
          styleNameEl.textContent = label;
          styleBadgeWrap.style.display = 'flex';
        } else {
          styleNameEl.textContent = '';
          styleBadgeWrap.style.display = 'none';
        }
      }
      if (syncSelect && styleSelectEl) {
        var found = false;
        for (var i = 0; i < styleSelectEl.options.length; i++) {
          if (styleSelectEl.options[i].value === label) {
            styleSelectEl.value = label;
            found = true;
            break;
          }
        }
        if (!found) styleSelectEl.value = '';
      }
    }

    function updateDraftButtonVisibility() {
      if (!draftResetBtn) return;
      var hasVal = Boolean(
        (nameEl && nameEl.value.trim()) ||
        (contactEl && contactEl.value.trim()) ||
        (trackEl && trackEl.value.trim()) ||
        (lyricsEl && lyricsEl.value.trim()) ||
        (descEl && descEl.value.trim()) ||
        (refEl && refEl.value.trim())
      );
      draftResetBtn.classList.toggle('visible', hasVal);
    }

    function saveDraft() {
      try {
        var payload = {
          name: nameEl ? nameEl.value : '',
          contact: contactEl ? contactEl.value : '',
          type: typeSelect ? typeSelect.value : '',
          style: window.selectedStyleDirection || '',
          track: trackEl ? trackEl.value : '',
          lyrics: lyricsEl ? lyricsEl.value : '',
          desc: descEl ? descEl.value : '',
          time: timeSelect ? timeSelect.value : '',
          ref: refEl ? refEl.value : ''
        };
        sessionStorage.setItem(DRAFT_KEY, JSON.stringify(payload));
        updateDraftButtonVisibility();
      } catch(e) {}
    }

    // Restore saved draft first (before URL overrides)
    try {
      var rawDraft = sessionStorage.getItem(DRAFT_KEY);
      if (rawDraft) {
        var draft = JSON.parse(rawDraft);
        if (nameEl && draft.name) nameEl.value = draft.name;
        if (contactEl && draft.contact) contactEl.value = draft.contact;
        if (typeSelect && draft.type && !plan) typeSelect.value = draft.type;
        if (trackEl && draft.track) trackEl.value = draft.track;
        if (lyricsEl && draft.lyrics) lyricsEl.value = draft.lyrics;
        if (descEl && draft.desc) descEl.value = draft.desc;
        if (timeSelect && draft.time) timeSelect.value = draft.time;
        if (refEl && draft.ref) refEl.value = draft.ref;
        if (draft.style && !styleParam) setStyleBadge(draft.style, true);
      }
    } catch(e) {}

    if (plan && typeSelect) {
      var p = plan.toLowerCase();
      if (p === 'base' || p === 'lyric' || p === 'typography') {
        typeSelect.value = 'تایپوگرافی لیریک موزیک (۱۵ الی ۲۰ ثانیه)';
      } else if (p === 'pro' || p === 'edit' || p === 'video' || p === 'video-lyric') {
        typeSelect.value = 'ادیت ویدیو + تایپوگرافی لیریک';
      } else if (p === 'monthly' || p === 'retainer') {
        typeSelect.value = 'پکیج ماهانه (۴ ریلز در ماه)';
      } else if (p === 'special' || p === 'vip' || p === 'custom') {
        typeSelect.value = 'پروژه ویژه / سفارشی';
      } else if (p === 'cover' || p === 'artwork') {
        typeSelect.value = 'طراحی کاور موزیک';
      }
    }

    if (styleParam) {
      var s = styleParam.toLowerCase();
      var styleMap = {
        'chrome': 'کروم متالیک سه‌بعدی (3D Chrome)',
        'cinematic': 'سینمایی و نئوکلاسیک (Cinematic)',
        'minimal': 'مینیمال و مونوکروم (Minimalist)',
        'neon': 'نئون و سایبر (Cyber Neon)',
        'glitch': 'گلیچ و اعوجاج دیجیتال (Cyber Glitch)',
        'dark': 'دارک و اتمسفریک (Dark Atmospheric)'
      };
      setStyleBadge(styleMap[s] || styleParam, true);
    }

    if (styleSelectEl) {
      styleSelectEl.addEventListener('change', function() {
        setStyleBadge(styleSelectEl.value, false);
        saveDraft();
      });
    }

    if (clearStyleBtn) {
      clearStyleBtn.addEventListener('click', function() {
        setStyleBadge('', true);
        saveDraft();
      });
    }

    if (draftResetBtn) {
      draftResetBtn.addEventListener('click', function() {
        if (nameEl) nameEl.value = '';
        if (contactEl) contactEl.value = '';
        if (typeSelect) typeSelect.value = '';
        if (trackEl) trackEl.value = '';
        if (lyricsEl) lyricsEl.value = '';
        if (descEl) descEl.value = '';
        if (refEl) refEl.value = '';
        if (timeSelect && timeSelect.options.length > 0) timeSelect.selectedIndex = 0;
        setStyleBadge('', true);
        try { sessionStorage.removeItem(DRAFT_KEY); } catch(e) {}
        document.querySelectorAll('.field.invalid').forEach(function(f){ f.classList.remove('invalid'); });
        var igNotice = document.getElementById('igPasteNotice');
        if (igNotice) igNotice.classList.remove('visible');
        lastPreparedOrderMsg = '';
        updateDraftButtonVisibility();
        if (typeof window.__updateOrderEstimate === 'function') window.__updateOrderEstimate();
        if (typeof window.__refreshCounters === 'function') window.__refreshCounters();
        showToast(currentLang === 'en' ? 'Form cleared.' : 'فرم پاک‌سازی شد.');
      });
    }

    document.querySelectorAll('#orderForm input, #orderForm textarea, #orderForm select').forEach(function(el){
      el.addEventListener('input', saveDraft);
      el.addEventListener('change', saveDraft);
    });
    updateDraftButtonVisibility();

    // Fire order_started strictly when the user actually begins interacting with the form
    var hasFiredOrderStarted = false;
    function triggerOrderStartedOnce(source) {
      if (hasFiredOrderStarted) return;
      hasFiredOrderStarted = true;
      if (window.gtag) {
        window.gtag('event', 'order_started', {
          plan_name: typeSelect ? typeSelect.value : '',
          style_direction: window.selectedStyleDirection || '',
          source: source || 'form_interaction'
        });
      }
    }
    document.querySelectorAll('#orderForm input, #orderForm textarea, #orderForm select').forEach(function(el){
      el.addEventListener('focus', function(){ triggerOrderStartedOnce('field_focus'); }, {once: true});
      el.addEventListener('input', function(){ triggerOrderStartedOnce('field_input'); }, {once: true});
    });

    /* Live Order Estimate calculation */
    var serviceTitleEl = document.getElementById('estimateServiceTitle');
    var estimatePriceEl = document.getElementById('estimatePrice');
    var estimateTimingEl = document.getElementById('estimateTiming');

    function updateOrderEstimate() {
      if (!typeSelect) return;
      var curType = typeSelect.value;
      var curTime = timeSelect ? timeSelect.value : '';
      var isEn = currentLang === 'en';

      var priceMap = {
        'تایپوگرافی لیریک موزیک (۱۵ الی ۲۰ ثانیه)': {
          titleEn: 'Music Lyric Typography (15–20s)',
          priceFa: 'از ۱۵۰٬۰۰۰ تومان',
          priceEn: 'From 150,000 Tomans',
          timeFa: 'تحویل ۱ روز کاری (۱۰ تا ۲۳)',
          timeEn: '1 business day (10:00–23:00)'
        },
        'ادیت ویدیو + تایپوگرافی لیریک': {
          titleEn: 'Video Edit + Lyric Typography',
          priceFa: 'از ۳۰۰٬۰۰۰ تومان',
          priceEn: 'From 300,000 Tomans',
          timeFa: 'تحویل ۲ الی ۳ روز کاری',
          timeEn: '2 to 3 business days'
        },
        'پکیج ماهانه (۴ ریلز در ماه)': {
          titleEn: 'Monthly Package (4 Reels)',
          priceFa: 'از ۱٬۰۰۰٬۰۰۰ تومان',
          priceEn: 'From 1,000,000 Tomans',
          timeFa: 'اولویت اختصاصی رندرینگ ماهانه',
          timeEn: 'Priority weekly release calendar'
        },
        'پروژه ویژه / سفارشی': {
          titleEn: 'Custom / Special Project',
          priceFa: 'توافقی (بر اساس دامنه پروژه)',
          priceEn: 'Custom quote by scope',
          timeFa: 'هماهنگی زمان‌بندی بسته به دامنه کار',
          timeEn: 'Scheduled based on scope'
        },
        'طراحی کاور موزیک': {
          titleEn: 'Music Cover Artwork',
          priceFa: 'از ۲۵۰٬۰۰۰ تومان',
          priceEn: 'From 250,000 Tomans',
          timeFa: 'تحویل فایل ۳۰۰۰×۳۰۰۰ پیکسل (۱ الی ۲ روز)',
          timeEn: '3000×3000 master (1–2 days)'
        }
      };

      var matched = priceMap[curType];
      if (serviceTitleEl) {
        serviceTitleEl.textContent = matched
          ? (isEn ? matched.titleEn : curType)
          : (isEn ? 'Select a service package' : 'تایپوگرافی لیریک موزیک');
      }
      if (estimatePriceEl) {
        estimatePriceEl.textContent = matched
          ? (isEn ? matched.priceEn : matched.priceFa)
          : (isEn ? 'Quoted on Telegram' : 'هماهنگی در تلگرام');
      }

      if (estimateTimingEl) {
        if (curTime && curTime.indexOf('فوری') !== -1) {
          estimateTimingEl.textContent = isEn
            ? '⚡ Express Priority (Under 12h)'
            : '⚡ اولویت تحویل اکسپرس (زیر ۱۲ ساعت)';
          estimateTimingEl.style.color = '#f59e0b';
        } else {
          estimateTimingEl.textContent = matched
            ? (isEn ? matched.timeEn : matched.timeFa)
            : (isEn ? 'Flexible / Agreed on Telegram' : 'تحویل توافقی');
          estimateTimingEl.style.color = '';
        }
      }
    }
    window.__updateOrderEstimate = updateOrderEstimate;

    if (typeSelect) {
      typeSelect.addEventListener('change', updateOrderEstimate);
    }
    if (timeSelect) {
      timeSelect.addEventListener('change', updateOrderEstimate);
    }
    applyOrderLanguage(currentLang);
  } catch(e) { console.error('Order form init failed:', e); }

  /* Reveal */
  var rvEls = document.querySelectorAll('.rv');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(es){
      es.forEach(function(en){ if(en.isIntersecting){ en.target.classList.add('in'); io.unobserve(en.target); } });
    }, {threshold:.12});
    rvEls.forEach(function(el){ io.observe(el); });
  } else { rvEls.forEach(function(el){ el.classList.add('in'); }); }

  /* Live Char counters */
  var descCounterTarget = document.getElementById('desc');
  var descCountEl = document.getElementById('descCount');
  var lyricsCounterTarget = document.getElementById('lyrics');
  var lyricsCountEl = document.getElementById('lyricsCount');

  function updateCharCount(el, counterEl, max) {
    if (!el || !counterEl) return;
    var len = el.value.length;
    counterEl.textContent = len + ' / ' + max;
    if (len >= max) {
      counterEl.style.color = 'var(--err)';
    } else if (len > 0) {
      counterEl.style.color = 'var(--link)';
    } else {
      counterEl.style.color = '';
    }
  }

  function refreshAllCounters() {
    updateCharCount(descCounterTarget, descCountEl, 2000);
    updateCharCount(lyricsCounterTarget, lyricsCountEl, 1500);
  }
  window.__refreshCounters = refreshAllCounters;

  if (descCounterTarget && descCountEl) {
    descCounterTarget.addEventListener('input', function(){ updateCharCount(descCounterTarget, descCountEl, 2000); });
  }
  if (lyricsCounterTarget && lyricsCountEl) {
    lyricsCounterTarget.addEventListener('input', function(){ updateCharCount(lyricsCounterTarget, lyricsCountEl, 1500); });
  }
  refreshAllCounters();

  /* Toast */
  var toast = document.getElementById('toast'), toastTimer;
  function showToast(msg){
    while (toast.firstChild) toast.removeChild(toast.firstChild);
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M20 6L9 17l-5-5');
    svg.appendChild(path);
    var label = document.createElement('span');
    label.textContent = String(msg || '');
    toast.appendChild(svg);
    toast.appendChild(label);
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function(){ toast.classList.remove('show'); }, 3800);
  }

  /* Text Normalization */
  function normalizeText(str) {
    if (!str) return '';
    return str
      .replace(/\r\n/g, '\n')
      .replace(/[ \t]+/g, ' ')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
  }

  /* Validation helpers */
  function setInvalid(fieldId, invalid){
    document.getElementById(fieldId).classList.toggle('invalid', invalid);
    return invalid;
  }

  function validUrl(v){
    if (!v) return true;
    var trimmed = v.trim();
    if (trimmed.length > 2048) return false;
    try {
      var u = new URL(trimmed);
      return u.protocol === 'https:';
    } catch(e) {
      return false;
    }
  }

  /* Robust Clipboard Copy with fallback */
  async function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch(err) {}
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      ta.style.pointerEvents = 'none';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch(err) {
      return false;
    }
  }

  /* Submit handler helper */
  var isSubmitting = false;
  var lastSubmitTime = 0;
  var lastPreparedOrderMsg = '';
  var igPasteNoticeEl = document.getElementById('igPasteNotice');
  var igPasteTitleEl = document.getElementById('igPasteTitle');
  var igCopyAgainBtn = document.getElementById('igCopyAgainBtn');

  if (igCopyAgainBtn) {
    igCopyAgainBtn.addEventListener('click', async function() {
      if (!lastPreparedOrderMsg) return;
      var ok = await copyToClipboard(lastPreparedOrderMsg);
      if (currentLang === 'en') {
        showToast(ok ? 'Brief copied again; paste it in Instagram DM.' : 'Please copy the brief text directly.');
      } else {
        showToast(ok ? 'متن سفارش دوباره کپی شد؛ در دایرکت اینستاگرام Paste کنید.' : 'لطفاً متن سفارش را از کادر پیام کپی کنید.');
      }
    });
  }

  async function handleOrderSubmit(targetPlatform) {
    if (isSubmitting) return;
    var isEn = currentLang === 'en';

    var hp = document.getElementById('hp_field');
    if (hp && hp.value) {
      return;
    }

    var now = Date.now();
    if (now - lastSubmitTime < 2500) {
      return;
    }
    lastSubmitTime = now;

    var name = normalizeText(document.getElementById('name').value);
    var contact = normalizeText(document.getElementById('contact').value);
    var type = document.getElementById('type').value;
    var track = normalizeText(document.getElementById('track').value);
    var lyrics = normalizeText(document.getElementById('lyrics').value);
    var desc = normalizeText(document.getElementById('desc').value);
    var time = document.getElementById('time').value;
    var ref = (document.getElementById('ref').value || '').trim();

    var bad = false;
    bad = setInvalid('f-name', !name) || bad;
    bad = setInvalid('f-contact', !contact) || bad;
    bad = setInvalid('f-type', !type) || bad;
    bad = setInvalid('f-desc', !desc) || bad;
    bad = setInvalid('f-ref', !!ref && !validUrl(ref)) || bad;

    if(bad){
      var firstInvalid = document.querySelector('.field.invalid input, .field.invalid select, .field.invalid textarea');
      if(firstInvalid){ firstInvalid.focus({preventScroll:false}); }
      showToast(isEn ? 'Please complete the highlighted fields.' : 'لطفاً موارد مشخص‌شده را به درستی تکمیل کنید.');
      return;
    }

    // Translate Persian <option> values for the English brief so EN clients
    // never send a mixed-language message.
    var TYPE_EN = {
      'تایپوگرافی لیریک موزیک (۱۵ الی ۲۰ ثانیه)': 'Music Lyric Typography (15–20s)',
      'ادیت ویدیو + تایپوگرافی لیریک': 'Video Edit + Lyric Typography',
      'پکیج ماهانه (۴ ریلز در ماه)': 'Monthly Package (4 Reels / Month)',
      'طراحی کاور موزیک': 'Music Cover Artwork (3000×3000)',
      'پروژه ویژه / سفارشی': 'Custom / Special Project'
    };
    var TIME_EN = {
      'عادی (معمولاً همان روز برای لیریک / ۲ تا ۳ روز برای ادیت کامل)': 'Standard (Same-day Lyric / 2–3 days Full Edit)',
      'فوری اکسپرس (زیر ۱۲ ساعت / شروع آنی، +۵۰٪)': 'Express Priority (Under 12h, +50%)',
      'منعطف': 'Flexible'
    };

    var msg = isEn
      ? 'Hello Pooyan ✦ New Project Brief:\n\n'
        + '👤 Name / Artist: ' + name + '\n'
        + '📮 Handle: ' + contact + '\n'
        + '🎬 Package: ' + (TYPE_EN[type] || type) + '\n'
        + (window.selectedStyleDirection ? '🎨 Visual Style: ' + window.selectedStyleDirection + '\n' : '')
        + (track ? '🎵 Track / Project: ' + track + '\n' : '')
        + (lyrics ? '📝 Lyrics:\n' + lyrics + '\n\n' : '')
        + '💡 Concept & Notes:\n' + desc + '\n'
        + '⏱ Timeline: ' + (TIME_EN[time] || time) + '\n'
        + (ref ? '🔗 Reference:\n' + ref + '\n' : '')
        + '\n— Sent via thepoo7an.github.io'
      : 'سلام پویان ✦ ثبت سفارش پروژه جدید:\n\n'
        + '👤 نام / نام هنری: ' + name + '\n'
        + '📮 راه ارتباطی: ' + contact + '\n'
        + '🎬 نوع خدمت: ' + type + '\n'
        + (window.selectedStyleDirection ? '🎨 سبک بصری انتخابی: ' + window.selectedStyleDirection + '\n' : '')
        + (track ? '🎵 نام قطعه / پروژه: ' + track + '\n' : '')
        + (lyrics ? '📝 لیریک (متن ترانه):\n' + lyrics + '\n\n' : '')
        + '💡 کانسپت و توضیحات:\n' + desc + '\n'
        + '⏱ زمان‌بندی: ' + time + '\n'
        + (ref ? '🔗 لینک رفرنس:\n' + ref + '\n' : '')
        + '\n— ارسال‌شده از سایت thepoo7an';

    if (msg.length > 3800) {
      showToast(isEn ? 'Brief is too long; please shorten your notes.' : 'متن طولانی است، خلاصه کنید.');
      return;
    }

    lastPreparedOrderMsg = msg;
    isSubmitting = true;
    var submitTgBtn = document.getElementById('submitTgBtn');
    var submitIgBtn = document.getElementById('submitIgBtn');
    if (submitTgBtn) submitTgBtn.disabled = true;
    if (submitIgBtn) submitIgBtn.disabled = true;

    try {
      if (window.gtag) {
        window.gtag('event', 'generate_lead', {
          platform: targetPlatform,
          service_type: type,
          timeline: time
        });
      }

      var copied = await copyToClipboard(msg);

      function openExternalSafe(url) {
        try {
          var a = document.createElement('a');
          a.href = url;
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
          a.style.display = 'none';
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          return true;
        } catch (err) {
          return false;
        }
      }

      if (targetPlatform === 'tg') {
        // Telegram deep links do NOT pre-fill a user chat. The brief travels
        // via the clipboard; show the same paste guidance as Instagram.
        if (igPasteNoticeEl) {
          igPasteNoticeEl.classList.add('visible');
          var tgOpenLinkEl = document.getElementById('igOpenLink');
          if (tgOpenLinkEl) {
            tgOpenLinkEl.href = 'https://t.me/thepoo7an';
            tgOpenLinkEl.textContent = isEn ? 'Open Telegram chat' : 'باز کردن چت تلگرام';
          }
          var tgDescEl = document.getElementById('igPasteDesc');
          if (tgDescEl) {
            tgDescEl.innerHTML = isEn
              ? 'Telegram does not auto-fill the message box. After the <b class="ltr">@thepoo7an</b> chat opens, paste your copied brief and send.'
              : 'تلگرام کادر پیام را خودکار پر نمی‌کند؛ پس از باز شدن چت <b class="ltr">@thepoo7an</b>، متن کپی‌شده را Paste و ارسال کنید.';
          }
        }
        if (igPasteTitleEl) {
          igPasteTitleEl.textContent = isEn
            ? (copied ? 'Brief copied — paste inside the Telegram chat' : 'Copy your brief below and paste in the Telegram chat')
            : (copied ? 'متن سفارش کپی شد — در چت تلگرام Paste کنید' : 'متن سفارش را کپی و در چت تلگرام Paste کنید');
        }
        showToast(
          isEn
            ? (copied ? 'Brief copied; opening Telegram — paste & send.' : 'Opening Telegram — copy the brief below, then paste & send.')
            : (copied ? 'متن سفارش کپی شد؛ در چت تلگرام Paste و ارسال کنید.' : 'در حال باز کردن تلگرام؛ متن را از دکمه کپی زیر فرم بردارید.')
        );
        var tgWebUrl = 'https://t.me/thepoo7an';
        var tgAppUrl = 'tg://resolve?domain=thepoo7an';

        var isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
        if (isMobile) {
          // Fall back to the web chat only if the native app never took over.
          var fallbackTimer = setTimeout(function() {
            if (!document.hidden) window.location.href = tgWebUrl;
          }, 1200);
          document.addEventListener('visibilitychange', function() {
            if (document.hidden) clearTimeout(fallbackTimer);
          }, { once: true });
          window.location.href = tgAppUrl;
        } else {
          if (!openExternalSafe(tgWebUrl)) {
            window.location.href = tgWebUrl;
          }
        }
      } else {
        if (igPasteNoticeEl) {
          igPasteNoticeEl.classList.add('visible');
          var igOpenLinkEl = document.getElementById('igOpenLink');
          if (igOpenLinkEl) {
            igOpenLinkEl.href = 'https://ig.me/m/thepoo7an';
            igOpenLinkEl.textContent = isEn ? 'Open Instagram DM' : 'باز کردن دایرکت اینستاگرام';
          }
          var igDescEl = document.getElementById('igPasteDesc');
          if (igDescEl) igDescEl.innerHTML = I18N[currentLang].igPasteDescHtml;
        }
        if (igPasteTitleEl) {
          igPasteTitleEl.textContent = isEn
            ? (copied ? 'Brief copied — paste inside Instagram DM' : 'Copy your brief below and paste in Instagram DM')
            : (copied ? 'متن سفارش در حافظه کپی شد — در دایرکت Paste کنید' : 'برای ارسال، روی دکمه کپی کلیک و در دایرکت Paste کنید');
        }
        showToast(
          isEn
            ? (copied ? 'Brief copied; paste inside Instagram DM @thepoo7an.' : 'Instagram DM opened; copy the brief below.')
            : (copied ? 'متن سفارش کپی شد؛ در دایرکت @thepoo7an جای‌گذاری (Paste) کنید.' : 'دایرکت اینستاگرام باز شد؛ از دکمه کپی زیر فرم استفاده کنید.')
        );
        var igUrl = 'https://ig.me/m/thepoo7an';
        if (!openExternalSafe(igUrl)) {
          window.location.href = igUrl;
        }
      }
    } finally {
      setTimeout(function() {
        isSubmitting = false;
        if (submitTgBtn) submitTgBtn.disabled = false;
        if (submitIgBtn) submitIgBtn.disabled = false;
      }, 1500);
    }
  }

  /* Submit events */
  document.getElementById('submitTgBtn').addEventListener('click', function(e){
    e.preventDefault();
    handleOrderSubmit('tg');
  });

  document.getElementById('submitIgBtn').addEventListener('click', function(e){
    e.preventDefault();
    handleOrderSubmit('ig');
  });

  document.getElementById('orderForm').addEventListener('submit', function(e){
    e.preventDefault();
    handleOrderSubmit('tg');
  });

  /* Clear error on input */
  document.querySelectorAll('.field input, .field select, .field textarea').forEach(function(el){
    el.addEventListener('input', function(){ el.closest('.field').classList.remove('invalid'); });
    el.addEventListener('change', function(){ el.closest('.field').classList.remove('invalid'); });
  });

  /* Order FAQ Accordion */
  var faqBtns = document.querySelectorAll('.order-faq-q');
  faqBtns.forEach(function(btn){
    btn.addEventListener('click', function(){
      var item = btn.closest('.order-faq-item');
      if (!item) return;
      var wasOpen = item.classList.contains('open');

      document.querySelectorAll('.order-faq-item').forEach(function(other){
        other.classList.remove('open');
        var otherBtn = other.querySelector('.order-faq-q');
        if (otherBtn) { otherBtn.setAttribute('aria-expanded', 'false'); }
      });

      if (!wasOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
})();
