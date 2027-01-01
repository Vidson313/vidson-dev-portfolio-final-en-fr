/**
 * Titles, meta descriptions and H1s for every public route, in both languages.
 * Copy comes from the SEO pack (01-meta-titles-descriptions.md): every title is
 * 50–60 characters and already carries the brand suffix, every description is
 * 140–158 characters. Keys are the logical (English) paths — `/fa` URLs resolve
 * to the same entry via stripLocale().
 */
import type { SeoLang } from "./urls";
import { stripLocale } from "./urls";

export type RouteMeta = { title: string; description: string; h1: string };

export const ROUTE_META: Record<string, Record<SeoLang, RouteMeta>> = {
  "/": {
    en: {
      title: "Freelance Full-Stack Developer & AI Engineer — VIDSON.DEV",
      description:
        "Independent full-stack developer and AI engineer building custom web apps, WordPress e-commerce and AI tools end to end. Fixed-price packages from $249.",
      h1: "Freelance Full-Stack Developer & AI Engineer",
    },
    fa: {
      title: "برنامه‌نویس فول‌استک و طراح سایت اختصاصی | VIDSON.DEV",
      description:
        "برنامه‌نویس فول‌استک و مهندس هوش مصنوعی: طراحی سایت اختصاصی، فروشگاه اینترنتی و محصولات هوش مصنوعی، از ایده تا تحویل با قیمت شفاف و پرداخت مرحله‌ای.",
      h1: "برنامه‌نویس فول‌استک و مهندس هوش مصنوعی",
    },
  },
  "/about": {
    en: {
      title: "About VIDSON.DEV — Full-Stack Developer & AI Engineer",
      description:
        "Meet VIDSON.DEV: a full-stack developer and AI engineer with an M.Sc. in Artificial Intelligence, building web apps, desktop tools and NLP models.",
      h1: "Full-Stack Developer & AI Engineer",
    },
    fa: {
      title: "درباره VIDSON.DEV | مهندس هوش مصنوعی و برنامه‌نویس فول‌استک",
      description:
        "با VIDSON.DEV آشنا شوید: برنامه‌نویس فول‌استک و مهندس هوش مصنوعی با کارشناسی ارشد هوش مصنوعی؛ سازنده وب‌اپ، اپلیکیشن دسکتاپ ویندوز و مدل‌های NLP.",
      h1: "درباره VIDSON.DEV؛ برنامه‌نویس فول‌استک و مهندس هوش مصنوعی",
    },
  },
  "/projects": {
    en: {
      title: "Full-Stack Developer Portfolio: Web & AI Apps — VIDSON.DEV",
      description:
        "Explore five shipped projects: a zero-knowledge password manager, a Next.js marketplace with Stripe, an NLP emotion model and Windows desktop tools.",
      h1: "Portfolio of Web Apps, AI Models & Desktop Tools",
    },
    fa: {
      title: "نمونه کار طراحی سایت و پروژه‌های هوش مصنوعی | VIDSON.DEV",
      description:
        "پنج پروژه واقعی: مدیر رمز عبور با رمزنگاری دانش‌صفر، مارکت‌پلیس Next.js با پرداخت Stripe، مدل تشخیص احساسات از متن و ابزارهای دسکتاپ ویندوز.",
      h1: "نمونه کارها: وب‌اپ، هوش مصنوعی و ابزارهای دسکتاپ",
    },
  },
  "/blog": {
    en: {
      title: "Blog: Notes on Web Development, AI & Security — VIDSON.DEV",
      description:
        "Practical notes on full-stack development, AI and privacy-first products, written by a freelance developer while shipping real projects for clients.",
      h1: "Notes on Full-Stack Development, AI & Privacy",
    },
    fa: {
      title: "وبلاگ: یادداشت‌هایی از توسعه وب و هوش مصنوعی | VIDSON.DEV",
      description:
        "یادداشت‌های کاربردی درباره توسعه فول‌استک، هوش مصنوعی و محصولاتی که حریم خصوصی را جدی می‌گیرند؛ نوشته‌شده در جریان ساخت پروژه‌های واقعی، با جزئیات فنی.",
      h1: "وبلاگ: یادداشت‌هایی درباره توسعه وب و هوش مصنوعی",
    },
  },
  "/projects/emotion-detection": {
    en: {
      title: "Text Emotion Detection with NLP Ensembles — VIDSON.DEV",
      description:
        "A text emotion detection model that reads emotion from raw text with a stacking ensemble, built as part of an M.Sc. thesis on Emotion AI research.",
      h1: "Text Emotion Detection Model",
    },
    fa: {
      title: "تشخیص احساسات از متن با NLP و مدل ترکیبی | VIDSON.DEV",
      description:
        "مدلی که احساسات را از متن خام تشخیص می‌دهد؛ ساخته‌شده با ترکیب چند مدل یادگیری ماشین (Stacking Ensemble) در پایان‌نامه کارشناسی ارشد هوش مصنوعی.",
      h1: "مدل تشخیص احساسات از متن",
    },
  },
  "/projects/sorena-marketplace": {
    en: {
      title: "Sorena Marketplace: Next.js, Supabase & Stripe — VIDSON.DEV",
      description:
        "Sorena Marketplace: a Next.js 14 and TypeScript marketplace with Stripe payments, PostgreSQL row-level security and a role-based admin dashboard.",
      h1: "Sorena Marketplace",
    },
    fa: {
      title: "مارکت‌پلیس سورنا؛ طراحی فروشگاه اینترنتی | VIDSON.DEV",
      description:
        "مارکت‌پلیس سورنا: فروشگاه اینترنتی کامل با پرداخت Stripe، دسترسی نقش‌محور و پنل مدیریت؛ ساخته‌شده با Next.js 14، Supabase و PostgreSQL با امنیت سطح سطر.",
      h1: "مارکت‌پلیس سورنا",
    },
  },
  "/projects/kelidban": {
    en: {
      title: "Kelidban: Zero-Knowledge Password Manager — VIDSON.DEV",
      description:
        "Kelidban is a Windows password manager built with Electron and React where your vault is encrypted on your device and the server can't read it.",
      h1: "Kelidban — Zero-Knowledge Password Manager",
    },
    fa: {
      title: "کلیدبان؛ مدیر رمز عبور با رمزنگاری دانش‌صفر | VIDSON.DEV",
      description:
        "کلیدبان یک مدیر رمز عبور ویندوزی است که رمزها را روی دستگاه خودتان رمزنگاری می‌کند؛ سرور حتی یک رمز را هم نمی‌تواند بخواند. ساخته‌شده با Electron و React.",
      h1: "کلیدبان — مدیریت رمز عبور با رمزنگاری دانش‌صفر",
    },
  },
  "/projects/local-saved-messages": {
    en: {
      title: "Local Saved Messages: Self-Hosted Chat & Files — VIDSON.DEV",
      description:
        "Local Saved Messages is a self-hosted Next.js 15 app for real-time messaging and file sharing on your own network, using Server-Sent Events.",
      h1: "Local Saved Messages",
    },
    fa: {
      title: "پیام‌های ذخیره‌شده محلی؛ پیام‌رسان شخصی | VIDSON.DEV",
      description:
        "پیام‌رسانی آنی و اشتراک فایل در شبکه خودتان: اپ Next.js 15 با Server-Sent Events که روی سرور خودتان میزبانی می‌شود و به سرویس ابری نیاز ندارد.",
      h1: "پیام‌های ذخیره‌شده محلی",
    },
  },
  "/projects/subcleaner": {
    en: {
      title: "SubCleaner: V2Ray Config Tester for Windows — VIDSON.DEV",
      description:
        "SubCleaner tests and grades V2Ray configs on Windows, keeping only fast, healthy servers. A Python desktop app built with Xray-core and CustomTkinter.",
      h1: "SubCleaner",
    },
    fa: {
      title: "ساب‌کلینر؛ تست و امتیازدهی کانفیگ‌های V2Ray | VIDSON.DEV",
      description:
        "ساب‌کلینر کانفیگ‌های V2Ray را روی ویندوز تست و امتیازدهی می‌کند و فقط سرورهای سالم و پرسرعت را نگه می‌دارد؛ ساخته‌شده با Python و Xray-core.",
      h1: "ساب‌کلینر",
    },
  },
};

/** Meta for a logical route (accepts "/fa/..." paths too); undefined when unknown. */
export function getRouteMeta(
  path: string,
  lang: SeoLang,
): RouteMeta | undefined {
  return ROUTE_META[stripLocale(path)]?.[lang];
}
