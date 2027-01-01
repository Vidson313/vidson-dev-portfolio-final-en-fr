import { internalMutation } from "./_generated/server";

/**
 * One-off seed for the five portfolio projects. An internal mutation, so it is
 * only reachable from the Convex CLI (never from a browser), and idempotent —
 * a project whose slug already exists is left untouched, which keeps this safe
 * to re-run and keeps edits made later in the admin panel intact.
 *
 * Content is verbatim from the brief the projects were written to; nothing is
 * inferred beyond it. `year` is left empty on purpose (no dates were supplied)
 * and the detail page hides the field when it is missing.
 */
type SeedProject = {
  slug: string;
  title: string;
  titleFa: string;
  description: string;
  descriptionFa: string;
  role: string;
  stack: string[];
  featured: boolean;
  problem: string;
  problemFa: string;
  built: string[];
  builtFa: string[];
  outcome: string;
  outcomeFa: string;
};

const SEED: SeedProject[] = [
  {
    "built": [
      "Stacking ensemble architecture: multiple base NLP models whose predictions feed a meta-learner that combines their strengths",
      "Text preprocessing and feature pipeline for raw, noisy user text",
      "Model evaluation setup to compare the ensemble against single-model baselines"
    ],
    "builtFa": [
      "معماری استکینگ انسمل: چند مدل پایه پردازش زبان که خروجی‌شان به یک مدل فراگیر می‌رسد و نقاط قوتشان را ترکیب می‌کند",
      "خط لوله پیش‌پردازش متن و استخراج ویژگی برای متن خام و پرنویز کاربران",
      "چارچوب ارزیابی برای مقایسه انسمل با مدل‌های تکی"
    ],
    "slug": "emotion-detection",
    "featured": true,
    "title": "Text Emotion Detection Model",
    "titleFa": "مدل تشخیص احساسات از متن",
    "description": "An NLP model that reads emotion from raw text using a stacking ensemble.",
    "descriptionFa": "مدل پردازش زبان طبیعی که با روش استکینگ انسمل، احساس را از متن خام تشخیص می‌دهد.",
    "role": "AI Engineer — model design, training, evaluation",
    "stack": [
      "Python",
      "NLP",
      "Stacking Ensemble",
      "Machine Learning"
    ],
    "problem": "Sentiment tools usually stop at positive/negative. Real product feedback, support tickets, and social text carry specific emotions — joy, anger, sadness, fear — and businesses need that granularity to understand users. Single models plateau quickly on this task because each architecture misses different patterns.",
    "problemFa": "ابزارهای تحلیل احساسات معمولاً در مثبت و منفی متوقف می‌شوند، در حالی که بازخورد واقعی کاربران، تیکت‌های پشتیبانی و متن‌های شبکه‌های اجتماعی احساسات مشخصی مثل شادی، خشم، غم و ترس دارند و کسب‌وکارها برای فهم کاربر به همین جزئیات نیاز دارند. مدل‌های تکی در این کار زود به سقف می‌رسند، چون هر معماری الگوهای متفاوتی را از دست می‌دهد.",
    "outcome": "Built as my master's research in Artificial Intelligence, this project is the core of my AI work: designing models that solve a defined problem end to end, from data to evaluation, not just calling an API.",
    "outcomeFa": "این پروژه به‌عنوان پژوهش کارشناسی ارشد هوش مصنوعی ساخته شد و هسته کار هوش مصنوعی من است: طراحی مدل‌هایی که یک مسئله مشخص را از داده تا ارزیابی، سرتاسری حل می‌کنند، نه فقط صدا زدن یک API."
  },
  {
    "built": [
      "Next.js 14 storefront with server-side rendering via Supabase SSR",
      "PostgreSQL Row-Level Security so data isolation is enforced in the database, not just the UI",
      "Stripe payments integration",
      "Role-based access control (RBAC) for buyers, sellers, and admins",
      "Admin dashboard for managing the marketplace"
    ],
    "builtFa": [
      "ویترین Next.js 14 با رندر سمت سرور از طریق Supabase SSR",
      "امنیت سطح ردیف در PostgreSQL تا جداسازی داده در خود دیتابیس اعمال شود، نه فقط در رابط کاربری",
      "یکپارچه‌سازی پرداخت Stripe",
      "کنترل دسترسی نقش‌محور برای خریدار، فروشنده و مدیر",
      "پنل مدیریت برای اداره مارکت‌پلیس"
    ],
    "slug": "sorena-marketplace",
    "featured": true,
    "title": "Sorena Marketplace",
    "titleFa": "مارکت‌پلیس سورنا",
    "description": "A full digital marketplace with payments, role-based access, and an admin dashboard.",
    "descriptionFa": "مارکت‌پلیس دیجیتال کامل با پرداخت، دسترسی نقش‌محور و پنل مدیریت.",
    "role": "Full-stack developer — architecture, backend, frontend, payments",
    "stack": [
      "Next.js 14",
      "Supabase",
      "PostgreSQL",
      "Row-Level Security",
      "Stripe",
      "TypeScript"
    ],
    "problem": "A marketplace needs more than product pages: sellers, buyers, and admins each need different permissions, payments must be reliable, and data must stay isolated between users. Most templates break exactly at these boundaries.",
    "problemFa": "مارکت‌پلیس به چیزی بیشتر از صفحه محصول نیاز دارد: فروشنده، خریدار و مدیر هرکدام دسترسی متفاوتی می‌خواهند، پرداخت باید مطمئن باشد و داده هر کاربر باید از بقیه جدا بماند. بیشتر قالب‌های آماده دقیقاً در همین مرزها می‌شکنند.",
    "outcome": "A production-grade marketplace architecture: payments, permissions, and data isolation handled at the right layer, ready to grow with real sellers and orders.",
    "outcomeFa": "معماری مارکت‌پلیس در سطح تولید: پرداخت، دسترسی و جداسازی داده در لایه درست مدیریت شده و آماده رشد با فروشنده و سفارش واقعی است."
  },
  {
    "built": [
      "Zero-knowledge vault encrypted with AES-GCM via WebCrypto, keys derived on-device",
      "TOTP two-factor codes built in",
      "Optional encrypted sync to Google Drive — only ciphertext leaves the device",
      "Native Windows desktop app with Electron and an NSIS installer"
    ],
    "builtFa": [
      "گاوصندوق دانش‌صفر با رمزنگاری AES-GCM از طریق WebCrypto و کلیدهایی که روی دستگاه ساخته می‌شوند",
      "کدهای احراز هویت دو مرحله‌ای TOTP داخلی",
      "همگام‌سازی رمز شده اختیاری با Google Drive؛ فقط متن رمز شده از دستگاه خارج می‌شود",
      "اپلیکیشن دسکتاپ بومی ویندوز با Electron و نصب‌کننده NSIS"
    ],
    "slug": "kelidban",
    "featured": true,
    "title": "Kelidban — Zero-Knowledge Password Manager",
    "titleFa": "کلیدبان — مدیریت رمز عبور با دانش صفر",
    "description": "A Windows desktop password manager where even the server cannot read your vault.",
    "descriptionFa": "مدیریت رمز عبور دسکتاپ ویندوز که حتی سرور هم نمی‌تواند گاوصندوقت را بخواند.",
    "role": "Developer — security design, desktop app, encryption",
    "stack": [
      "Electron",
      "React",
      "WebCrypto",
      "AES-GCM",
      "TOTP",
      "Google Drive API"
    ],
    "problem": "Cloud password managers ask you to trust their servers with your most sensitive data. Kelidban is built on the opposite principle: zero knowledge. Encryption happens on your device, and anything synced is ciphertext nobody else can open.",
    "problemFa": "مدیریت‌های رمز ابری از تو می‌خواهند حساس‌ترین داده‌ات را به سرورهایشان بسپاری. کلیدبان بر اصل برعکس ساخته شده: دانش صفر. رمزنگاری روی دستگاه خودت انجام می‌شود و هرچه همگام شود، متن رمز شده‌ای است که هیچ‌کس دیگری نمی‌تواند بازش کند.",
    "outcome": "Security software designed from the threat model up: your passwords stay yours, even if the sync storage is compromised.",
    "outcomeFa": "نرم‌افزار امنیتی که از مدل تهدید به بالا طراحی شده: رمزهایت مال خودت می‌مانند، حتی اگر فضای همگام‌سازی لو برود."
  },
  {
    "built": [
      "Real-time sync across devices with Server-Sent Events — no polling, no refresh",
      "File sharing alongside messages",
      "Installable PWA so it behaves like a native app on phone and desktop",
      "Self-hosted: your data never leaves your network"
    ],
    "builtFa": [
      "همگام‌سازی بلادرنگ بین دستگاه‌ها با Server-Sent Events؛ بدون پولینگ و بدون رفرش",
      "اشتراک فایل در کنار پیام‌ها",
      "PWA قابل نصب تا روی موبایل و دسکتاپ مثل اپ بومی رفتار کند",
      "خودمیزبان: داده‌ات هرگز از شبکه‌ات خارج نمی‌شود"
    ],
    "slug": "local-saved-messages",
    "featured": false,
    "title": "Local Saved Messages",
    "titleFa": "پیام‌های ذخیره‌شده محلی",
    "description": "Self-hosted real-time messaging and file sharing for your own network.",
    "descriptionFa": "پیام‌رسانی و اشتراک فایل بلادرنگ و خودمیزبان برای شبکه خودت.",
    "role": "Full-stack developer — real-time architecture, PWA",
    "stack": [
      "Next.js 15",
      "Server-Sent Events",
      "PWA",
      "TypeScript"
    ],
    "problem": "Moving text, links, and files between your own devices usually means trusting a third-party cloud or messaging app. Local Saved Messages gives you a private, self-hosted channel that runs on your own machine and syncs in real time.",
    "problemFa": "جابه‌جا کردن متن، لینک و فایل بین دستگاه‌های خودت معمولاً یعنی اعتماد به یک ابر یا پیام‌رسان شخص ثالث. «پیام‌های ذخیره‌شده محلی» یک کانال خصوصی و خودمیزبان می‌دهد که روی دستگاه خودت اجرا می‌شود و بلادرنگ همگام می‌شود.",
    "outcome": "A small, fast, private utility that replaces a daily friction — and a demonstration of real-time architecture without heavyweight infrastructure.",
    "outcomeFa": "ابزاری کوچک، سریع و خصوصی که یک اصطکاک روزانه را حذف می‌کند و نمونه‌ای از معماری بلادرنگ بدون زیرساخت سنگین است."
  },
  {
    "built": [
      "Two-phase testing engine powered by Xray-core: fast reachability sweep, then deep quality grading",
      "Service-access checks (e.g. whether YouTube or ChatGPT actually open through the config)",
      "Bilingual desktop UI (English/Persian) built with CustomTkinter",
      "Clean output list with only the configs that passed"
    ],
    "builtFa": [
      "موتور تست دو مرحله‌ای با Xray-core: غربال سریع دسترس‌پذیری، بعد درجه‌بندی عمیق کیفیت",
      "بررسی دسترسی به سرویس‌ها، مثلاً اینکه یوتیوب یا ChatGPT واقعاً از آن کانفیگ باز می‌شوند یا نه",
      "رابط دسکتاپ دو زبانه انگلیسی و فارسی با CustomTkinter",
      "خروجی تمیز با فقط کانفیگ‌هایی که قبول شده‌اند"
    ],
    "slug": "subcleaner",
    "featured": false,
    "title": "SubCleaner",
    "titleFa": "ساب‌کلینر",
    "description": "A Windows tool that tests and grades V2Ray configs, keeping only fast, healthy servers.",
    "descriptionFa": "ابزار ویندوزی که کانفیگ‌های V2Ray را تست و درجه‌بندی می‌کند و فقط سرورهای سریع و سالم را نگه می‌دارد.",
    "role": "Developer — network testing engine, desktop UI",
    "stack": [
      "Python",
      "Xray-core",
      "CustomTkinter",
      "Windows"
    ],
    "problem": "Subscription lists contain hundreds of proxy configs, most of them dead or slow. Testing them one by one by hand is hopeless; you need automated, realistic checks that measure what actually matters: does it connect, and how fast is it really?",
    "problemFa": "لیست‌های اشتراک صدها کانفیگ پروکسی دارند که بیشترشان مرده یا کندند. تست دستی تک‌تکشان بی‌فایده است؛ به بررسی خودکار و واقعی نیاز داری که همان چیزی را بسنجد که مهم است: وصل می‌شود؟ و واقعاً چقدر سریع است؟",
    "outcome": "Turns a bloated, unreliable subscription into a short list of configs proven to work — automatically, in minutes.",
    "outcomeFa": "اشتراک شلوغ و غیرقابل اعتماد را به لیست کوتاهی از کانفیگ‌های اثبات‌شده تبدیل می‌کند؛ خودکار و در چند دقیقه."
  }
];

export const fiveProjects = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("projects").collect();
    const taken = new Set(existing.map((p) => p.slug).filter(Boolean));
    const highest = existing.reduce((max, p) => Math.max(max, p.sortOrder ?? 0), -1);

    let inserted = 0;
    for (const [i, p] of SEED.entries()) {
      if (taken.has(p.slug)) continue;
      const cover = `/projects/${p.slug}/cover.png`;
      await ctx.db.insert("projects", {
        title: p.title,
        titleFa: p.titleFa,
        tag: p.stack.slice(0, 2).join(" · "),
        // No separate Farsi tag was supplied, so the stack tag stays shared.
        tagFa: undefined,
        description: p.description,
        descriptionFa: p.descriptionFa,
        image: cover,
        gallery: [1, 2, 3].map((n) => `/projects/${p.slug}/shot-${n}.png`),
        technologies: p.stack,
        role: p.role,
        roleFa: undefined,
        problem: p.problem,
        problemFa: p.problemFa,
        built: p.built,
        builtFa: p.builtFa,
        outcome: p.outcome,
        outcomeFa: p.outcomeFa,
        year: undefined,
        featured: p.featured,
        slug: p.slug,
        status: "published",
        sortOrder: highest + 1 + i,
        seoTitle: p.title,
        seoDescription: p.description,
        ogImage: cover,
        updatedAt: Date.now(),
      });
      inserted += 1;
    }
    return { inserted };
  },
});
