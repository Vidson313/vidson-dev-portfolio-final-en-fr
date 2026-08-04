import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

type SeedPost = {
  title: string;
  titleFa: string;
  slug: string;
  excerpt: string;
  excerptFa: string;
  content: string;
  contentFa: string;
  coverImage?: string;
  tag: string;
};

/** Starter articles seeded once so the blog is never empty. */
const SEED_POSTS: SeedPost[] = [
  {
    title: "Building Kelidban: A Windows Password Manager from Scratch",
    titleFa: "چطور کلیدبان، مدیر رمز ویندوز را از صفر ساختم",
    slug: "building-kelidban",
    excerpt:
      "A behind-the-scenes look at building Kelidban — encrypted vaults, Argon2id, and why a desktop app can still beat the giants.",
    excerptFa:
      "نگاهی به پشت صحنه ساخت کلیدبان — گاوصندوق رمزنگاری‌شده، Argon2id و اینکه چرا یک اپ دسکتاپ همچنان می‌تواند غول‌ها را شکست دهد.",
    content:
      "Kelidban — کلیدبان means “key keeper” in Persian — started with a simple frustration: every password manager I tried was either closed-source, cloud-dependent, or felt foreign to the way I work. I wanted a tool I fully control, running entirely on my machine.\\n\\nThe core requirement was security. Vaults are encrypted with AES-256-GCM, and the master password is never stored — it’s stretched with Argon2id before it ever touches the disk. That means even if the vault file is stolen, without the master password it’s just random bytes.\\n\\nBeyond the cryptography, I wanted the app to feel native. The UI is built with Python and a custom-drawn interface — no webview wrapper, no Electron baggage. Autofill, clipboard auto-clear, and a clean vault grid make daily use feel fast and deliberate.\\n\\nThe hardest part was threat-modeling the small things: clipboard history, memory scrubbing, lock-on-idle timing, and making sure no sensitive data leaks into logs or crash reports. Security is a chain, and the weakest link usually isn’t the algorithm.\\n\\nKelidban is my latest product and a reminder that a focused desktop tool, built with care, can still compete with the giants. If you’re on Windows and care about where your secrets live, give it a try.",
    contentFa:
      "کلیدبان — به معنای نگهدارنده کلید — از یک ناراحتی ساده شروع شد: هر مدیر رمزی که امتحان می‌کردم یا متن‌باز نبود، یا به ابر وابسته بود، یا حس می‌کردم با شیوه کار من بیگانه است. می‌خواستم ابزاری داشته باشم که کاملاً در اختیار خودم باشد و همه‌چیز روی دستگاه خودم اجرا شود.\\n\\nنیاز اصلی امنیت بود. گاوصندوق‌ها با AES-256-GCM رمزنگاری می‌شوند و رمز اصلی هرگز ذخیره نمی‌شود — پیش از آنکه به دیسک برسد با Argon2id تقویت می‌شود. یعنی حتی اگر فایل گاوصندوق به سرقت برود، بدون رمز اصلی فقط بایت‌های تصادفی است.\\n\\nفراتر از رمزنگاری، می‌خواستم برنامه حس بومی داشته باشد. رابط کاربری با پایتون و طراحی اختصاصی ساخته شده — بدون wrapper مرورگر و بدون سنگینی Electron. تکمیل خودکار، پاک‌کردن خودکار کلیپ‌بورد و شبکه‌ای تمیز از رمزها، استفاده روزمره را سریع و دقیق می‌کند.\\n\\nسخت‌ترین بخش، مدل‌سازی تهدید در جزئیات کوچک بود: تاریخچه کلیپ‌بورد، پاک‌سازی حافظه، زمان قفل‌شدن خودکار و اطمینان از اینکه داده حساس به لاگ‌ها یا گزارش خطا نشت نکند. امنیت یک زنجیر است و ضعیف‌ترین حلقه معمولاً الگوریتم نیست.\\n\\nکلیدبان آخرین محصول من است و یادآوری که یک ابزار دسکتاپ متمرکز، اگر با دقت ساخته شود، همچنان می‌تواند با غول‌ها رقابت کند. اگر روی ویندوز هستید و برایتان مهم است رمزهایتان کجا زندگی می‌کنند، امتحانش کنید.",
    coverImage: "/assets/kelidban_banner_16x9.png",
    tag: "Desktop Apps",
  },
  {
    title: "Emotion AI: Teaching Machines to Read Feelings",
    titleFa: "هوش عاطفی: آموزش خواندن احساسات به ماشین",
    slug: "emotion-ai-thesis",
    excerpt:
      "How my M.Sc. thesis turned emotion recognition from text into a real product — and the data lessons that mattered most.",
    excerptFa:
      "چطور پایان‌نامه ارشد من تشخیص احساسات از متن را به یک محصول واقعی تبدیل کرد — و درس‌های داده‌ای که بیش از همه اهمیت داشتند.",
    content:
      "My M.Sc. thesis asked a deceptively simple question: can a machine reliably tell whether a piece of text is happy, angry, sad, or anxious? The answer, it turns out, is “mostly yes — if you’re careful about what you measure.”\\n\\nThe pipeline starts with preprocessing: normalizing informal text, emojis, and Farsi chat-speak — which is a research area on its own. Then a transformer-based encoder converts each sentence into a dense vector, and a fine-tuned head classifies it into emotion categories with calibrated confidence scores.\\n\\nThe hardest lesson wasn’t architecture — it was data. Public sentiment datasets are noisy, biased, and often in English. I spent months building and cleaning a Persian emotion corpus, because a model is only as honest as the data it was trained on.\\n\\nThe final system reached high accuracy on held-out tests and, more importantly, behaved sensibly on the messy, real-world text that never appears in benchmarks. That gap — benchmark versus reality — is where most AI products quietly fail.\\n\\nEmotion AI taught me to treat every model as a product: precision first, then latency, then the interface that lets a human actually use it. That mindset is now baked into every AI project I take on.",
    contentFa:
      "پایان‌نامه کارشناسی ارشد من یک سؤال به‌ظاهر ساده می‌پرسید: آیا ماشین می‌تواند به‌طور قابل اعتماد تشخیص دهد که یک متن شاد، عصبانی، غمگین یا مضطرب است؟ پاسخ، معلوم شد، «اغلب بله — اگر مراقب باشید چه چیزی را اندازه می‌گیرید».\\n\\nمسیر پردازش با پیش‌پردازش شروع می‌شود: نرمال‌سازی متن غیررسمی، ایموجی‌ها و زبان محاوره فارسی — که خودش یک حوزه پژوهشی است. سپس یک رمزگذار مبتنی بر ترنسفورمر هر جمله را به بردار متراکم تبدیل می‌کند و یک لایه تنظیم‌شده آن را با نمرات اطمینان کالیبره‌شده به دسته‌های احساسی طبقه‌بندی می‌کند.\\n\\nسخت‌ترین درس معماری نبود — داده بود. مجموعه‌های داده عمومی احساسات پر از نویز و سوگیری‌اند و اغلب انگلیسی. ماه‌ها صرف ساختن و پاک‌سازی یک پیکره احساسات فارسی کردم، چون مدل فقط به اندازه داده‌ای که رویش آموزش دیده صادق است.\\n\\nسیستم نهایی در تست‌های جدا نگه‌داشته‌شده به دقت بالایی رسید و مهم‌تر از آن، روی متن‌های واقعی و به‌هم‌ریخته‌ای که هرگز در معیارها نیستند رفتار عاقلی داشت. همین شکاف — معیار در برابر واقعیت — جایی است که بسیاری از محصولات هوش مصنوعی بی‌صدا شکست می‌خورند.\\n\\nهوش عاطفی به من آموخت که هر مدل را یک محصول ببینم: اول دقت، بعد تأخیر، سپس رابطی که به انسان اجازه می‌دهد واقعاً از آن استفاده کند. این طرز فکر حالا در همه پروژه‌های هوش مصنوعی که قبول می‌کنم ریشه دارد.",
    coverImage: "/assets/original-fe0d937bca5b5fd2a18ff2bfe7cb82a3.png",
    tag: "AI / NLP",
  },
  {
    title: "Why I Build Custom E-Commerce Instead of Templates",
    titleFa: "چرا به جای قالب، فروشگاه اینترنتی سفارشی می‌سازم",
    slug: "custom-ecommerce",
    excerpt:
      "Templates are fast — until they’re a ceiling. Why I build storefronts from scratch and what changes in the numbers.",
    excerptFa:
      "قالب‌ها سریع‌اند — تا وقتی سقف شوند. چرا فروشگاه‌ها را از صفر می‌سازم و چه چیزی در عددها تغییر می‌کند.",
    content:
      "When a brand asks for a store, the default answer is a template plus plugins. It’s fast, it’s cheap — and it produces a store that looks and behaves like every other store. For many small businesses that’s fine. For brands that care, I build custom.\\n\\nCustom starts with the catalog model: variants, bundles, and inventory rules that actually match the product. Then the frontend — a storefront that loads fast, works beautifully on mobile, and reflects the brand’s identity instead of a theme’s.\\n\\nThe invisible part is the checkout. Payment gateways, tax rules, fraud signals, and order states are where stores quietly lose money. I spend as much time on this layer as on the design — a beautiful store that fails at checkout is just expensive art.\\n\\nThe payoff shows in the numbers: higher conversion, faster pages, and a backend the owner can extend without fighting a framework. One store, one vision, no template ceiling.\\n\\nIf you’re launching or rebuilding a store and want it to feel like yours — not like everyone else’s — let’s talk about a custom build.",
    contentFa:
      "وقتی برندی فروشگاه می‌خواهد، پاسخ پیش‌فرض یک قالب به‌علاوه پلاگین است. سریع و ارزان است — و فروشگاهی می‌سازد که مثل بقیه فروشگاه‌ها دیده می‌شود و رفتار می‌کند. برای بسیاری از کسب‌وکارهای کوچک این کافی است. برای برندهایی که اهمیت می‌دهند، من سفارشی می‌سازم.\\n\\nسفارشی‌سازی از مدل کاتالوگ شروع می‌شود: تنوع، باندل و قوانین موجودی که واقعاً با محصول هم‌خوانی دارند. بعد فرانت‌اند — فروشگاهی که سریع بارگذاری می‌شود، روی موبایل عالی کار می‌کند و هویت برند را نشان می‌دهد نه سلیقه قالب.\\n\\nبخش نامرئی، تسویه حساب است. درگاه‌های پرداخت، قوانین مالیات، سیگنال‌های کلاهبرداری و وضعیت سفارش‌ها جایی هستند که فروشگاه‌ها بی‌صدا پول از دست می‌دهند. من به اندازه طراحی روی این لایه وقت می‌گذارم — فروشگاه زیبایی که در تسویه حساب شکست می‌خورد، فقط هنر گران است.\\n\\nنتیجه در عددها دیده می‌شود: نرخ تبدیل بالاتر، صفحه‌های سریع‌تر و بک‌اندی که صاحب کسب‌وکار می‌تواند بدون جنگ با فریم‌ورک گسترشش دهد. یک فروشگاه، یک چشم‌انداز، بدون سقف قالب.\\n\\nاگر فروشگاهی را راه می‌اندازید یا بازسازی می‌کنید و می‌خواهید حس مالِ خودتان را بدهد — نه شبیه بقیه — بیایید درباره یک ساخت سفارشی گفتگو کنیم.",
    coverImage: "/assets/31af338d3ba8ad22ba8b15b51d139ae0__1_.webp",
    tag: "Web Development",
  },
];

/** A post is visible to the public when published, or scheduled and due. */
function isVisible(
  post: { status?: string | undefined; scheduledAt?: number | undefined },
  now: number,
): boolean {
  if (post.status === undefined || post.status === "published") return true;
  if (post.status === "scheduled" && (post.scheduledAt ?? 0) <= now) return true;
  return false;
}

/** List published (and due-scheduled) posts, newest first. */
export const list = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    const all = await ctx.db.query("posts").order("desc").collect();
    return all
      .filter((p) => isVisible(p, now))
      .sort((a, b) => b.publishedAt - a.publishedAt);
  },
});

/** Fetch a single visible post by its URL slug. */
export const getBySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, { slug }) => {
    const post = await ctx.db
      .query("posts")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .first();
    if (!post) return null;
    return isVisible(post, Date.now()) ? post : null;
  },
});

/** Insert the starter articles only when the table is empty. */
export const seedIfEmpty = mutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("posts").first();
    if (existing !== null) return { seeded: false };
    const now = Date.now();
    for (let i = 0; i < SEED_POSTS.length; i++) {
      const post = SEED_POSTS[i];
      await ctx.db.insert("posts", {
        title: post.title,
        titleFa: post.titleFa,
        slug: post.slug,
        excerpt: post.excerpt,
        excerptFa: post.excerptFa,
        content: post.content,
        contentFa: post.contentFa,
        coverImage: post.coverImage,
        tag: post.tag,
        author: "VIDSON",
        // stagger so the newest article appears first in the list
        publishedAt: now - i * 3 * 24 * 60 * 60 * 1000,
      });
    }
    return { seeded: true };
  },
});
