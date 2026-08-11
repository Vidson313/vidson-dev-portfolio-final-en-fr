# بررسی انتقادی وب‌سایت VIDSON.DEV

**تاریخ بررسی:** ۱۴۰۵/۰۵/۲۰ (2026-08-11)
**دامنه:** https://aminseraj.eu.cc
**روش:** بررسی کد منبع + اندازه‌گیری روی نسخه‌ی در حال اجرا (viewport ۳۷۵px و دسکتاپ، هر دو زبان)

> **وضعیت اجرا (۲۰۲۶-۰۸-۱۲):** تمام بندهای بخش ۵ و بندهای ۶.۱ تا ۶.۳ رفع شدند
> (هر کدام با ✅ و توضیح اصلاح علامت خورده است). بخش‌های ۱ تا ۴ و بند ۶.۴
> همچنان باز هستند.

---

## فهرست

- [۱. باگ‌های تأییدشده](#۱-باگهای-تأییدشده)
- [۲. سئو](#۲-سئو)
- [۳. کارایی — تصاویر و فونت](#۳-کارایی--تصاویر-و-فونت)
- [۴. دسترس‌پذیری](#۴-دسترسپذیری)
- [۵. بک‌اند و امنیت](#۵-بکاند-و-امنیت)
- [۶. نگهداری‌پذیری و محتوا](#۶-نگهداریپذیری-و-محتوا)
- [۷. مواردی که بررسی شد و مشکلی نداشت](#۷-مواردی-که-بررسی-شد-و-مشکلی-نداشت)
- [۸. اولویت اجرا](#۸-اولویت-اجرا)

---

## ۱. باگ‌های تأییدشده

### ۱.۱ اسکرول افقی در موبایل (۱۷۳ پیکسل) — بحرانی

**وضعیت:** تأییدشده با اندازه‌گیری
**فایل:** `src/components/landing/Process.tsx` خطوط ۲۸–۲۹

در عرض ۳۷۵px صفحه‌ی اصلی `document.documentElement.scrollWidth = 548` می‌دهد
(۱۷۳px بیشتر از viewport). یعنی کاربر موبایل می‌تواند صفحه را به پهلو بکشد و
کل چیدمان بلغزد.

با تست جداسازی (مخفی‌کردن تک‌تک عناصر و اندازه‌گیری مجدد `scrollWidth`) دقیقاً
**یک** مقصر پیدا شد:

```tsx
// src/components/landing/Process.tsx:28
<section id="process" className="relative scroll-mt-24 py-24 sm:py-28">
  {/* :29 — عرض ۷۲۰px داخل سکشنی که overflow-hidden ندارد */}
  <div className="bg-glow-brand absolute left-1/2 top-1/2 h-80 w-[45rem] -translate-x-1/2 -translate-y-1/2" />
```

سایر سکشن‌هایی که گلو تزئینی دارند (`Hero`, `Consultation`, `Contact`,
`Newsletter`) همگی `overflow-hidden` دارند؛ فقط این یکی جا افتاده.

با مخفی‌کردن **فقط** همین `div`، عرض دقیقاً به ۳۷۵ برمی‌گردد. در هر دو زبان
(fa و en) تکرار می‌شود، پس ربطی به RTL ندارد.

**اصلاح:** افزودن `overflow-hidden` به `<section>` خط ۲۸.

---

### ۱.۲ مانیفست PWA هنوز محتوای قالب اولیه است

**فایل:** `public/manifest.webmanifest`

```json
{
  "name": "freebuff.com application",
  "short_name": "freebuff.com",
  "description": "freebuff.com application",
  "background_color": "#ffffff",
  "icons": [{ "src": "/logo.png", ... }]
}
```

سه مشکل:

| مورد | مشکل |
|---|---|
| `name` / `short_name` / `description` | هنوز متن اسکافولد است. نصب سایت روی صفحه‌ی گوشی → آیکونی با نام «freebuff.com» |
| `background_color: "#ffffff"` | سفید، روی سایتی که `--background` آن `oklch(0.04 0 0)` (تقریباً مشکی) است → فلش سفید هنگام باز شدن اپ |
| `icons[0].src: "/logo.png"` | **این فایل وجود ندارد.** محتوای `public/` فقط: `assets/`, `cv.html`, `logo.svg`, `manifest.webmanifest` |

**اصلاح:** بازنویسی مانیفست با نام و توضیح واقعی، `background_color: "#0a0a0a"`،
و اشاره به `/assets/logo-512.png` که موجود است (۲۲.۹ KB).

---

## ۲. سئو

بزرگ‌ترین کمبود ساختاری سایت.

### ۲.۱ فایل‌های پایه‌ای که وجود ندارند

| فایل | وضعیت | اثر |
|---|---|---|
| `public/robots.txt` | ❌ ندارد | کنترلی روی خزش نیست |
| `public/sitemap.xml` | ❌ ندارد | صفحات بلاگ و پروژه‌ها دیرتر ایندکس می‌شوند |

### ۲.۲ متادیتای اشتراک‌گذاری

| تگ | وضعیت |
|---|---|
| `og:image` | ❌ ندارد — لینک سایت در تلگرام/واتساپ/لینکدین **بدون تصویر** می‌آید |
| `twitter:card` / `twitter:image` | ❌ ندارد |
| `og:url` | ❌ ندارد |
| `og:locale` | ❌ ندارد (مهم است چون سایت دوزبانه است) |
| JSON-LD (`Person` / `WebSite`) | ❌ ندارد |

`src/lib/seo.ts` هوک `useSeo` را دارد و `og:site_name/title/description/type/image`
و canonical را ست می‌کند، ولی `image` هیچ‌وقت پاس داده نمی‌شود و twitter/url/locale
اصلاً پشتیبانی نمی‌شوند.

### ۲.۳ `useSeo` فقط روی ۳ صفحه از ۱۰ صفحه

فراخوانی می‌شود در:
- `src/pages/BlogPost.tsx:43`
- `src/pages/ProjectDetail.tsx:44`
- `src/pages/Unsubscribe.tsx:26`

فراخوانی **نمی‌شود** در: `Landing`, `About`, `Projects`, `Blog`, `Dashboard`,
`NotFound`, `Auth`.

نتیجه: همه‌ی این صفحات همان `<title>` و `<meta description>` یکسانِ `index.html`
را دارند. از دید گوگل یعنی چند صفحه با عنوان و توضیح کاملاً تکراری، و هیچ‌کدام
تگ canonical ندارند.

### ۲.۴ زبان ثابت در HTML

```html
<!-- index.html:2 -->
<html lang="en">
```

هرگز برای فارسی به‌روز نمی‌شود. `document.documentElement.dir` در
`src/lib/i18n.tsx:1549` عوض می‌شود ولی `lang` نه. یعنی تا اجرای جاوااسکریپت،
صفحه به خزنده می‌گوید انگلیسی است — و حتی بعدش هم `lang` انگلیسی می‌ماند.

---

## ۳. کارایی — تصاویر و فونت

### ۳.۱ تصاویر سنگین روی صفحه‌ی اصلی

| فایل | حجم | اندازه‌ی رندر | هدررفت |
|---|---|---|---|
| `public/assets/kelidban_banner_16x9.png` | **۱.۹۵ MB** | ۲۵۴×۱۵۹ | ~۹۹٪ |
| `public/assets/KELIDBAN_LOGO.png` | **۶۲۷ KB** | ۵۷×۵۷ | ~۹۹٪ |
| `public/assets/profile.jpg` | ۲۰۴ KB (۱۰۲۴×۱۴۲۴) | ۳۰۶×۲۸۶ (Hero)، ۱۶۳×۲۰۴ (About) | ~۸۰٪ |

هر سه در بارگذاری اولیه‌ی صفحه‌ی اصلی دانلود می‌شوند.

### ۳.۲ فایل بلااستفاده

`public/assets/original-fe0d937bca5b5fd2a18ff2bfe7cb82a3.png` = **۱.۴۹ MB**

در کل `src/` هیچ ارجاعی به آن نیست. فقط حجم مخزن و خروجی بیلد را بالا می‌برد.

### ۳.۳ مسائل جانبی تصاویر

- از **۱۹** تگ `<img>` فقط **۳** تا `loading="lazy"` دارند.
- تقریباً هیچ‌کدام `width`/`height` صریح ندارند → پرش چیدمان هنگام لود
  (نمره‌ی بد CLS در Core Web Vitals).
- فرمت WebP/AVIF هیچ‌جا استفاده نشده؛ همه PNG/JPG.

### ۳.۴ فونت‌های فارسی preload نمی‌شوند

بعد از self-host کردن Morabba و Dana در `public/assets/fonts/`، هیچ
`<link rel="preload" as="font" type="font/woff2" crossorigin>` در `index.html`
اضافه نشده. با `font-display: swap` یعنی متن فارسی اول با فونت سیستمی رندر
می‌شود و بعد می‌پرد. حداقل `Dana-Regular.woff2` و `Morabba-Bold.woff2` باید
preload شوند.

همچنین `@import` گوگل‌فونتِ Vazirmatn در `src/index.css:4` هنوز هست و در هر
بارگذاری یک رفت‌وبرگشت به `fonts.googleapis.com` می‌زند — حالا که هر دو فونت
اصلی محلی هستند، Vazirmatn فقط fallback است و ارزش این تأخیر را ندارد.

---

## ۴. دسترس‌پذیری

### ۴.۱ `prefers-reduced-motion` هیچ‌جا هندل نشده

سایت پر از انیمیشن framer-motion است (fade-up در همه‌ی سکشن‌ها، اسپینر تعویض
زبان، گلوهای متحرک، تایم‌لاین اسکرول‌محور). برای کاربری که در سیستم‌عاملش
«کاهش حرکت» را فعال کرده، هیچ‌کدام غیرفعال نمی‌شود.

این یک الزام WCAG 2.1 (معیار 2.3.3) است، نه سلیقه — برای بعضی کاربران باعث
سرگیجه یا تهوع می‌شود.

**اصلاح پیشنهادی:** یک `MotionConfig reducedMotion="user"` دور اپ + یک قاعده‌ی
CSS سراسری در `@media (prefers-reduced-motion: reduce)`.

### ۴.۲ لینک «پرش به محتوا» ندارد

کاربر کیبورد یا اسکرین‌ریدر باید در هر صفحه از کل آیتم‌های نویبار عبور کند تا
به محتوا برسد.

### ۴.۳ متن‌های انگلیسی هاردکد که از i18n رد می‌شوند

| فایل | مورد |
|---|---|
| `src/components/landing/Hero.tsx:36` | `alt="VIDSON profile"` |
| `src/components/landing/Portfolio.tsx:242` | `alt="Kelidban logo"` |
| `src/components/landing/Navbar.tsx:158` | `aria-label="Toggle menu"` |
| `src/pages/Auth.tsx:126` | `alt="Lock Icon"` |
| `src/pages/admin/AdminLayout.tsx:140,168` | `aria-label="Open menu"` / `"Close menu"` |

کاربر فارسی‌زبانی که از اسکرین‌ریدر استفاده می‌کند، وسط رابط فارسی «Toggle menu»
می‌شنود.

---

## ۵. بک‌اند و امنیت

### ۵.۱ هیچ rate limiting روی میوتیشن‌های عمومی نیست — ✅ رفع شد

سه میوتیشن بدون احراز هویت:

- `src/convex/inquiries.ts` → `create`
- `src/convex/consultations.ts` → `create`
- `src/convex/subscribers.ts` → `subscribe`

هر سه هانی‌پات (`if (args.honeypot) return null;`)، رگکس ایمیل و محدودیت طول
دارند — که خوب است — ولی هیچ‌کدام جلوی اسکریپتی که هزار درخواست در دقیقه
می‌فرستد را نمی‌گیرد. نتیجه: پر شدن صندوق درخواست‌های ادمین + سوختن سهمیه‌ی
Convex.

**اصلاح پیشنهادی:** جدول `rateLimits` با کلید IP یا ایمیل + پنجره‌ی زمانی،
یا استفاده از `@convex-dev/rate-limiter`.

**اصلاح انجام‌شده:** `src/convex/rateLimit.ts` (بدون وابستگی جدید) — سقف ۵
درخواست در ساعت به‌ازای هر IP با پنجره‌ی ثابت، جدول `rateLimitCounters` با
ایندکس‌های `by_bucket_key`/`by_windowStart` و هرس خودکار ردیف‌های کهنه.
`enforceRateLimit` در هر سه میوتیشن بعد از هانی‌پات و پیش از اعتبارسنجی صدا
می‌شود. IP از `ctx.meta.getRequestMetadata()` می‌آید و در نبود IP عمداً باز
می‌شود. ۶ تست در `src/convex/rateLimit.test.ts`.

### ۵.۲ کوئری‌های عمومی کل جدول را می‌خوانند — ✅ رفع شد

`src/convex/projects.ts`، `posts.ts` و `testimonials.ts` هر سه این الگو را
دارند:

```ts
const all = await ctx.db.query("testimonials").collect();
return all.filter((t) => t.status !== "draft").sort(...);
```

سه پیامد:

1. **صفحه‌بندی ندارد** — با ۱۰ رکورد مشکلی نیست، با ۵۰۰ رکورد کند می‌شود.
2. **پیش‌نویس‌ها وارد خوانش می‌شوند** و بعد در جاوااسکریپت حذف می‌شوند.
3. ایندکس `by_status` در `schema.ts` تعریف شده اما **استفاده نمی‌شود**.

**اصلاح انجام‌شده:** دو ایندکس ترکیبی تازه (`projects.by_status_sortOrder` و
`posts.by_status_publishedAt`) و خواندن ایندکس‌دار در هر سه کوئری `list` با
آرگومان `limit` سقف‌دار. چون فیلد `status` روی هر سه جدول اختیاری است، هر
کوئری خوانش دومی روی `status: undefined` می‌زند تا ردیف‌های قدیمی ناپدید
نشوند. ضمناً `projects.getBySlug` که با اسلاگ ناشناخته‌ی بلندتر از ۱۲ کاراکتر
کرش می‌کرد (`db.get` روی مقدار غیر-id) با `db.normalizeId` اصلاح شد.

### ۵.۳ هدرهای امنیتی ناقص — ✅ رفع شد

`vercel.json` دارد: `X-Content-Type-Options`, `X-Frame-Options`,
`Referrer-Policy`, `Strict-Transport-Security`.

ندارد:
- **`Content-Security-Policy`** — مهم‌ترین لایه‌ی دفاعی در برابر XSS
- **`Permissions-Policy`** — دوربین/میکروفون/موقعیت مکانی محدود نشده‌اند

**اصلاح انجام‌شده:** هر دو هدر به بلوک `/(.*)` در `vercel.json` اضافه شدند.
`script-src 'self'` بدون `unsafe-inline` (تنها تگ اسکریپت خروجی خارجی است)،
`style-src` با `'unsafe-inline'` چون Framer Motion استایل درون‌خطی می‌زند، و
`connect-src` که هر دو دپلوی Convex را روی HTTPS و WSS پوشش می‌دهد.

### ۵.۴ موارد درست (برای ثبت)

- `inquiries.listByEmail` گیت حریم‌خصوصی درستی دارد (`getAuthUserId` + تطابق ایمیل).
- `.env` ها درست gitignore شده‌اند؛ `git ls-files` تأیید می‌کند هیچ سکرتی ترک نشده.
- کنسول مرورگر در نسخه‌ی زنده تمیز است.

---

## ۶. نگهداری‌پذیری و محتوا

### ۶.۱ نقض قانون ۵۰۰ خطیِ خودِ پروژه — ✅ رفع شد

| فایل | خطوط |
|---|---|
| `src/lib/i18n.tsx` | **۱۶۴۸** |
| `src/pages/admin/AdminRequests.tsx` | **۵۰۴** |

`i18n.tsx` را می‌شود به `src/lib/i18n/en.ts`، `src/lib/i18n/fa.ts` و
`src/lib/i18n/index.tsx` تقسیم کرد؛ تایپ `const fa: typeof en` حفظ می‌شود پس
گارد کامپایلی از دست نمی‌رود.

**اصلاح انجام‌شده:** چون تقسیم به دو دیکشنری تنها، فایل‌های ۷۷۷ و ۷۶۷ خطی
می‌ساخت (یعنی همان نقض جابه‌جا می‌شد)، هر دیکشنری به سه بخش شکسته شد:

| فایل | خطوط |
|---|---|
| `src/lib/i18n/index.tsx` (پرووایدر و `useLang`) | ۱۴۹ |
| `src/lib/i18n/en.ts` / `fa.ts` (بارل + تایپ `Dict`) | ۱۹ / ۱۴ |
| `en-landing.ts` / `fa-landing.ts` | ۳۹۹ / ۳۹۳ |
| `en-pages.ts` / `fa-pages.ts` | ۱۱۰ / ۱۱۰ |
| `en-admin.ts` / `fa-admin.ts` | ۲۷۵ / ۲۷۶ |
| `src/pages/admin/AdminRequests.tsx` (پوسته) | ۱۱۲ |
| `admin/requests/` (سه تب + `EmailComposer` + `shared`) | ۷۳–۱۷۶ هرکدام |

مسیر ایمپورت `@/lib/i18n` دست‌نخورده ماند (نام ورودی `index.tsx` است)، پس
هیچ‌کدام از ۳۷ محل صدا زدن تغییر نکرد. گارد «هر کلید در هر دو دیکشنری» هم
قوی‌تر شد: هر بخش فارسی با تایپ بخش انگلیسی متناظرش مقید است و `fa` نهایی
با `Dict`.

### ۶.۲ Portfolio از دیتابیس نمی‌خواند — ✅ رفع شد

`src/components/landing/Portfolio.tsx:23-49` یک آرایه‌ی هاردکد سه‌تایی
(`PROJECT_KEYS`) رندر می‌کند، در حالی که:

- جدول `projects` در Convex ساخته شده
- کوئری عمومی `api.projects.list` وجود دارد
- CRUD کامل ادمین (`AdminProjects` + `AdminProjectEditor`) ساخته و دیپلوی شده

یعنی برای تغییر نمونه‌کارهای صفحه‌ی اصلی باید کد را ویرایش و دوباره دیپلوی
کنید — که کل هدف پنل ادمین را بی‌اثر می‌کند. صفحه‌ی `/projects` از دیتابیس
می‌خواند ولی صفحه‌ی اصلی نه؛ این دو می‌توانند با هم ناسازگار شوند.

**اصلاح انجام‌شده:** `Portfolio.tsx` حالا `api.projects.list` را می‌خواند و
حداکثر ۴ کارت نشان می‌دهد. چون جدول در dev و prod خالی است، آرایه‌ی سه‌تایی
قبلی به‌عنوان fallback (شامل حالت در حال بارگذاری) نگه داشته شد تا بخش شاخص
صفحه‌ی اصلی سفید نشود. سه فیلد اختیاری فارسی (`titleFa`, `tagFa`,
`descriptionFa`) به جدول `projects`، به `adminProjects` و به
`AdminProjectEditor` اضافه شد؛ `Portfolio`، `/projects` و `/projects/:slug`
هر سه بر اساس زبان فعال انتخاب می‌کنند و به انگلیسی fallback دارند.
`alt="Kelidban logo"` هاردکد با متن i18n جایگزین شد.

### ۶.۳ ناوبری ناقص — ✅ رفع شد

- `src/components/landing/Expertise.tsx:23` — `<section>` هیچ `id` ندارد
  (روی `div` داخلی است)، پس لینک مستقیم به آن ممکن نیست.
- نویبار و فوتر به این بخش‌ها لینک ندارند: `benefits`, `process`,
  `testimonials`, `faq`, `consultation`, `newsletter`, `contact`.
  کاربر باید کل صفحه را اسکرول کند تا بفهمد چه چیزهایی هست.

**اصلاح انجام‌شده:** `id="services"` به خود `<section>` منتقل شد. نوبار به
`PRIMARY_LINKS` (۵ لینک) و یک منوی کشویی «بیشتر» با ۷ ورودی تقسیم شد؛ در
موبایل همه‌ی لینک‌ها تخت در همان منوی موجود می‌آیند. ستون «دسترسی سریع» فوتر
از ۶ به ۱۱ آیتم رسید. ورودی نظرات مشتریان در هر دو جا با
`api.testimonials.list` گیت شده تا وقتی آن بخش خودش را حذف می‌کند، لینک مرده
باقی نماند. `aria-label="Toggle menu"` هاردکد هم i18n شد.

### ۶.۴ بخش نظرات مشتریان خالی است

`Testimonials` وقتی جدول خالی باشد کل خودش را مخفی می‌کند (رفتار درستی است)،
ولی یعنی این بخش عملاً روی سایت زنده دیده نمی‌شود. باید از
`/admin/testimonials` چند نظر اضافه شود.

---

## ۷. مواردی که بررسی شد و مشکلی نداشت

برای اینکه معلوم باشد چه چیزی بررسی و رد شده است:

- **`<h1>` تکراری** — در `BlogPost`, `ProjectDetail`, `Unsubscribe` شاخه‌های
  رندر متقابلاً انحصاری‌اند، پس هیچ‌وقت دو `h1` هم‌زمان رندر نمی‌شود.
- **نبود `<h1>` در Hero** — وجود دارد، به شکل `motion.h1` در
  `src/components/landing/Hero.tsx:186` (گرپ ساده‌ی `<h1` پیدایش نمی‌کند).
- **سکرت در گیت** — هیچ‌کدام ترک نشده‌اند؛ فقط `.env.example` در مخزن است.
- **کنسول مرورگر** — تمیز، بدون خطا یا هشدار.
- **فونت‌های فارسی** — با `document.fonts.check` و مقایسه‌ی `measureText` روی
  canvas تأیید شد که Morabba و Dana واقعاً لود می‌شوند و سه چهره‌ی متمایز
  هستند (نه fallback خاموش). انگلیسی دست‌نخورده مانده.

---

## ۸. اولویت اجرا

### تأثیر بالا / هزینه‌ی کم

| # | کار | فایل | تخمین |
|---|---|---|---|
| ۱ | افزودن `overflow-hidden` | `Process.tsx:28` | یک کلاس |
| ۲ | فشرده‌سازی/WebP دو تصویر کلیدبان + حذف فایل ۱.۴۹MB بلااستفاده | `public/assets/` | ~۴ MB کمتر |
| ۳ | بازنویسی `manifest.webmanifest` | `public/manifest.webmanifest` | چند خط |
| ۴ | `robots.txt` + `sitemap.xml` | `public/` | دو فایل جدید |

### تأثیر بالا / هزینه‌ی متوسط

| # | کار | فایل |
|---|---|---|
| ۵ | `useSeo` روی همه‌ی صفحات + `og:image` + twitter + `og:locale` | `src/lib/seo.ts` + صفحات |
| ۶ | همگام‌سازی `lang` با زبان انتخابی | `src/lib/i18n.tsx` |
| ۷ | `prefers-reduced-motion` | `src/main.tsx` + `src/index.css` |
| ۸ | preload فونت‌های فارسی + حذف `@import` وزیرمتن | `index.html` + `src/index.css` |
| ۹ | rate limiting روی سه میوتیشن عمومی | `src/convex/` |
| ۱۰ | ترجمه‌ی `alt`/`aria-label` های هاردکد | ۵ فایل |

### تأثیر متوسط / هزینه‌ی بیشتر

| # | کار |
|---|---|
| ۱۱ | وصل‌کردن `Portfolio` به `api.projects.list` |
| ۱۲ | استفاده از ایندکس `by_status` + صفحه‌بندی در کوئری‌های عمومی |
| ۱۳ | افزودن CSP و Permissions-Policy به `vercel.json` |
| ۱۴ | تقسیم `i18n.tsx` به سه فایل |
| ۱۵ | تکمیل لینک‌های نویبار/فوتر + `id` روی `Expertise` |
| ۱۶ | skip link |
