import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export type Lang = "en" | "fa";

const en = {
  nav: {
    about: "About",
    services: "Services",
    portfolio: "Portfolio",
    blog: "Blog",
    packages: "Packages",
    contact: "Contact",
    clientPortal: "Client Portal",
    available: "Available for Hire",
    contactMe: "Contact Me",
    faq: "FAQ",
  },
  hero: {
    badgeName: "VIDSON.DEV",
    badgeRole: "Full Stack Developer & AI Engineer",
    title1: "Crafting digital experiences with",
    precision: "precision",
    and: "&",
    intelligence: "intelligence",
    desc: "Independent full-stack developer specializing in custom web applications, high-performance frontends, professional UI/UX design, and AI-driven solutions — delivered end to end, from architecture to pixel-perfect launch.",
    viewPortfolio: "View Portfolio",
    viewDemo: "View Demo",
    card1Label: "VIDSON.DEV Studio",
    card1Title: "Full Stack Development",
    card1Sub: "React • Python • TypeScript",
    card2Edu: "Education",
    card2Degree: "M.Sc.",
    card2Field: "Artificial Intelligence",
    card2Thesis: "Thesis: Emotion AI",
    card3Ready: "inference ready",
    trust: "From Idea to Production — One Developer, Full Ownership",
  },
  expertise: {
    label: "Expertise",
    title: "Technical Capabilities",
    subtitle:
      "Delivering comprehensive digital solutions from backend infrastructure to pixel-perfect frontends.",
    s1Title: "Full Stack Web Development",
    s1Desc:
      "Custom web applications and WordPress builds created from scratch — scalable backends, blazing-fast frontends, and e-commerce solutions with cutting-edge functionality.",
    s2Title: "UI/UX & Branding",
    s2Desc:
      "Professional user interface design with custom brand books. Crafting unique visual identities that resonate with your target audience.",
    s3Title: "AI & Desktop Apps",
    s3Desc:
      "AI-powered solutions including NLP and sentiment analysis. Desktop application development with Python for Windows platforms.",
  },
  portfolio: {
    label: "Portfolio",
    recent: "recent projects",
    title: "Creating Something Remarkable",
    p1Title: "کلیدبان — Windows Password Manager",
    p1Tag: "Python / Windows",
    p1Desc:
      "My latest product: a secure desktop password manager for Windows. Encrypted vaults, autofill, and a polished native UI — built from scratch with Python.",
    p2Title: "Custom E-Commerce Platform",
    p2Tag: "React / Node.js",
    p2Desc:
      "Custom storefront with advanced e-commerce features, built from the ground up for a retail brand — cart, payments, and a unique shopping experience.",
    p3Title: "Emotion Detection AI Bot",
    p3Tag: "NLP / Python",
    p3Desc:
      "AI-powered text sentiment analysis bot — M.Sc. thesis project leveraging NLP models for accurate emotion recognition in text.",
    startProject: "Start a Project",
    seePackages: "See Packages",
    latest: "Latest project",
    url0: "kelidban",
    url1: "shop",
    url2: "emotion-bot",
    viewAll: "View all projects",
  },
  packages: {
    title: "Service Packages",
    subtitle: "Transparent pricing for every project scale.",
    standard: "Standard",
    enterprise: "Enterprise",
    mostPopular: "Most Popular",
    basicTag: "Basic",
    basicTitle: "Landing Page",
    basicSub: "A sharp, conversion-focused single page.",
    basicCta: "Get Started",
    basicFeatures: [
      "Single Page Website",
      "Responsive Design",
      "SEO Optimization",
      "Contact Form Integration",
      "1 Month Support",
    ],
    profTag: "Professional",
    profTitle: "E-Commerce & Corporate",
    profSub: "Full storefronts and corporate platforms.",
    profCta: "Request Quote",
    profFeatures: [
      "Custom WordPress Theme",
      "WooCommerce Integration",
      "Custom Plugin Development",
      "Professional UI/UX Design",
      "Payment Gateway Setup",
      "3 Months Support",
      "Brand Book Design",
    ],
    customTag: "Custom",
    customTitle: "Full Stack & AI Solutions",
    customSub: "End-to-end builds with AI & desktop apps.",
    customCta: "Let's Talk",
    customFeatures: [
      "Full Stack Web Application",
      "AI Integration & NLP",
      "Desktop App Development",
      "API Development",
      "Complete Branding Package",
      "6 Months Priority Support",
    ],
    notSure:
      "Not sure which package fits? Describe your project and get a tailored quote within 24 hours.",
    describe: "Describe your project",
    from: "from",
  },
  faq: {
    title: "Frequently Asked Questions",
    subtitle:
      "Answers to the most common questions about working together and the project process.",
    q1: "How long does a landing page take to build?",
    a1: "A landing page typically takes 5–10 working days depending on content and features. E-commerce stores take 3–6 weeks, and full-stack applications are scoped per project.",
    q2: "Do you require full payment upfront?",
    a2: "No. Work is split into clear milestones and payments are staged — typically 40% to start, then progress payments and the final 10% on delivery.",
    q3: "Can I request changes after delivery?",
    a3: "Yes. Every package includes a support period (1–6 months) where small revisions and fixes are included. Larger scope changes are quoted separately.",
    q4: "What do you need from me to start an AI project?",
    a4: "A clear description of the problem, any sample data you have, and the desired outcome. I'll design the model, pipeline, and interface around your use case.",
    q5: "Do you offer discounts for startups?",
    a5: "Absolutely — I offer a 10% discount for early-stage startups and student projects. Just mention it when you send your brief.",
    q6: "How quickly do you reply to inquiries?",
    a6: "Within 24 hours on working days. Consultation requests are usually confirmed within the same day.",
  },
  consult: {
    badge: "Free consultation",
    title: "Book a Free Consultation",
    subtitle:
      "A 30-minute call to explore your idea, review requirements, and pick the best path forward — no commitment.",
    leftTitle: "One call, the right direction",
    leftDesc:
      "Tell me about your project and I'll help you choose the right stack, scope, and budget. You'll leave with a clear action plan.",
    includes1: "Project review & feasibility",
    includes2: "Tech stack recommendation",
    includes3: "Transparent time & budget estimate",
    name: "Your Name",
    email: "Email Address",
    topic: "Consultation Topic",
    date: "Preferred Date",
    time: "Preferred Time",
    duration: "30 min",
    submit: "Book Consultation",
    submitting: "Booking...",
    success: "Consultation booked! I'll confirm your slot by email.",
    fillError: "Please fill in every field.",
    topics: [
      "Landing Page",
      "E-Commerce & Corporate",
      "Full Stack & AI Solutions",
      "Desktop App",
      "Other",
    ],
    times: ["09:00", "11:00", "14:00", "16:00", "18:00"],
  },
  contact: {
    titleA: "Ready to build something",
    titleB: "great?",
    subtitle:
      "Let's collaborate to turn your ideas into powerful digital products. From custom websites to AI solutions — I'm here to deliver.",
    getInTouch: "Get in Touch",
    whatsapp: "WhatsApp",
    name: "Your Name",
    email: "Email Address",
    service: "Select Service",
    services: [
      "Landing Page",
      "E-Commerce & Corporate",
      "Full Stack & AI Solutions",
      "Custom WordPress Theme",
      "UI/UX & Branding",
      "Other",
    ],
    message: "Tell me about your project...",
    send: "Send Message",
    sending: "Sending...",
    success: "Message sent — I'll get back to you within 24 hours!",
    fillError: "Please fill in every field before sending.",
  },
  footer: {
    bio: "Full Stack Developer & AI Engineer — building custom web applications, e-commerce platforms and AI-powered solutions with precision and care.",
    servicesTitle: "Services",
    servicesLinks: ["Web Development", "E-Commerce", "UI/UX Design", "AI Solutions"],
    expertiseTitle: "Expertise",
    expertiseLinks: [
      "Brand Identity",
      "Desktop Apps",
      "API Development",
      "Plugin Development",
    ],
    quickTitle: "Quick Links",
    quickLinks: ["Home", "Portfolio", "Blog", "Packages", "Contact"],
    contactTitle: "Contact",
    contactEmail: "Email",
    contactWhatsapp: "WhatsApp",
    contactTelegram: "Telegram",
    clientPortal: "Client Portal",
    rights: "© 2026 VIDSON.DEV. All rights reserved.",
    available: "Available for new projects",
  },
  about: {
    label: "About",
    title: "About Me",
    role: "Full Stack Developer & AI Engineer",
    bio1: "I'm a full-stack developer and AI engineer with a passion for building products that feel effortless. My journey spans custom web platforms, Windows desktop applications, and NLP-powered AI systems.",
    bio2: "I hold an M.Sc. in Artificial Intelligence with a thesis on Emotion AI — building models that read sentiment and emotion from text with high accuracy. That research background shapes how I approach every product: precision first, polish always.",
    bio3: "From pixel-perfect frontends to hardened backends, I own the entire lifecycle of a project — so you get one point of contact, one vision, and one developer who cares about the outcome as much as you do.",
    statsYears: "Years of experience",
    statsProjects: "Projects delivered",
    statsClients: "Happy clients",
    timelineTitle: "Professional Journey",
    timeline: [
      {
        year: "2025 — Now",
        title: "Independent Developer & Product Builder",
        desc: "Building web platforms, desktop apps and AI products for clients — including my own Windows password manager, کلیدبان.",
      },
      {
        year: "2023 — 2025",
        title: "M.Sc. Artificial Intelligence",
        desc: "Graduate studies focused on NLP and deep learning. Thesis: Emotion AI — accurate sentiment and emotion recognition in text.",
      },
      {
        year: "2021 — 2023",
        title: "Web Development & UI/UX",
        desc: "Custom WordPress themes, e-commerce builds and brand identities for small businesses and startups.",
      },
      {
        year: "2019 — 2021",
        title: "First Lines of Code",
        desc: "Started with Python and web fundamentals — and never stopped shipping.",
      },
    ],
    skillsTitle: "Skills & Tools",
    skills: [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Python",
      "NLP & LLMs",
      "WordPress",
      "UI/UX Design",
      "Desktop Apps",
      "SQL & Databases",
    ],
    resume: "Download Resume",
    contact: "Contact Me",
    hireTitle: "Have a project in mind?",
    hireDesc:
      "Let's talk about your idea — I'm available for freelance projects and long-term collaborations.",
  },
  projects: {
    label: "Portfolio",
    title: "Projects",
    subtitle:
      "A selection of products I've designed and built — from desktop utilities to AI systems.",
    add: "Add Project",
    dialogTitle: "New Project",
    fieldTitle: "Title",
    fieldTag: "Tag (e.g. React / Node.js)",
    fieldDesc: "Description",
    fieldImage: "Image URL (optional)",
    fieldLink: "Project link (optional)",
    save: "Save Project",
    cancel: "Cancel",
    empty: "No projects yet — add your first one.",
    signInToAdd: "Sign in to add projects",
    added: "Project added!",
    visit: "Visit project",
  },
  blog: {
    label: "Blog",
    title: "Blog & Insights",
    subtitle:
      "Notes on full-stack development, AI, and building products — written as I build.",
    featured: "Featured article",
    readMore: "Read article",
    backToBlog: "Back to blog",
    writtenBy: "by",
    minRead: "min read",
    notFound: "Article not found.",
    notFoundDesc: "The article you're looking for doesn't exist or was moved.",
    empty: "No articles yet — check back soon.",
    loading: "Loading articles...",
    ctaTitle: "Like what you read?",
    ctaDesc:
      "Have a project in mind — or a topic you'd like me to write about? Let's talk.",
    ctaButton: "Start a project",
  },
  newsletter: {
    badge: "Newsletter",
    title: "Get notified when I publish",
    desc: "One short email per post — project notes, AI experiments, and dev tips. No spam, unsubscribe anytime.",
    placeholder: "you@example.com",
    button: "Subscribe",
    subscribing: "Subscribing...",
    success: "You're subscribed! Watch your inbox for the welcome email.",
    exists: "You're already on the list — welcome back!",
    invalid: "Please enter a valid email address.",
    error: "Something went wrong. Please try again.",
    small: "No spam — just new posts. Unsubscribe anytime.",
  },
  dashboard: {
    welcome: "Welcome back",
    client: "Client",
    guest: "Guest session — sign in with an email to track your briefs here.",
    briefsFrom: "Briefs submitted from",
    total: "Total Briefs",
    inReview: "In Review",
    completed: "Completed",
    yourBriefs: "Your Briefs",
    newBrief: "New brief",
    loadingBriefs: "Loading briefs...",
    noBriefs: "No briefs yet. Describe your project and I'll get back to you within 24 hours.",
    startProject: "Start a project",
    submitted: "Submitted",
    freshQuote: "Need a fresh quote?",
    freshQuoteDesc:
      "Browse transparent packages — from landing pages to full stack & AI builds — and pick the scale that fits your project.",
    viewPackages: "View packages",
    consultations: "Your Consultations",
    noConsults:
      "No consultations booked yet. Grab a free 30-minute slot to explore your idea.",
    bookConsult: "Book consultation",
    pending: "Pending",
    confirmed: "Confirmed",
    done: "Done",
    clientPortal: "Client Portal",
    signOut: "Sign out",
  },
};

const fa: typeof en = {
  nav: {
    about: "درباره من",
    services: "خدمات",
    portfolio: "نمونه‌کارها",
    blog: "وبلاگ",
    packages: "پکیج‌ها",
    contact: "تماس",
    clientPortal: "پورتال مشتری",
    available: "آماده همکاری",
    contactMe: "تماس با من",
    faq: "سوالات متداول",
  },
  hero: {
    badgeName: "VIDSON.DEV",
    badgeRole: "توسعه‌دهنده فول‌استک و مهندس هوش مصنوعی",
    title1: "خلق تجربه‌های دیجیتال با",
    precision: "دقت",
    and: "و",
    intelligence: "هوش",
    desc: "توسعه‌دهنده مستقل فول‌استک؛ متخصص در ساخت وب‌اپلیکیشن‌های سفارشی، فرانت‌اندهای پرسرعت، طراحی UI/UX حرفه‌ای و راهکارهای هوش مصنوعی — از معماری تا انتشار نهایی.",
    viewPortfolio: "مشاهده نمونه‌کارها",
    viewDemo: "مشاهده دمو",
    card1Label: "استودیو VIDSON.DEV",
    card1Title: "توسعه فول‌استک",
    card1Sub: "React • Python • TypeScript",
    card2Edu: "تحصیلات",
    card2Degree: "کارشناسی ارشد",
    card2Field: "هوش مصنوعی",
    card2Thesis: "پایان‌نامه: هوش عاطفی (Emotion AI)",
    card3Ready: "آماده پردازش",
    trust: "از ایده تا تولید — یک توسعه‌دهنده، مالکیت کامل",
  },
  expertise: {
    label: "تخصص‌ها",
    title: "توانمندی‌های فنی",
    subtitle:
      "ارائه راهکارهای جامع دیجیتال؛ از زیرساخت بک‌اند تا فرانت‌اندی بی‌نقص.",
    s1Title: "توسعه وب فول‌استک",
    s1Desc:
      "ساخت وب‌اپلیکیشن‌های سفارشی و وردپرسی از صفر — بک‌اند مقیاس‌پذیر، فرانت‌اند سریع و راهکارهای فروشگاهی با قابلیت‌های روز.",
    s2Title: "طراحی UI/UX و برندینگ",
    s2Desc:
      "طراحی رابط کاربری حرفه‌ای همراه با کتاب برند سفارشی؛ خلق هویت بصری منحصربه‌فرد که با مخاطب هدف شما هم‌صدا باشد.",
    s3Title: "هوش مصنوعی و اپ دسکتاپ",
    s3Desc:
      "راهکارهای مبتنی بر هوش مصنوعی شامل پردازش زبان طبیعی و تحلیل احساسات؛ توسعه اپلیکیشن دسکتاپ با پایتون برای ویندوز.",
  },
  portfolio: {
    label: "نمونه‌کارها",
    recent: "پروژه‌های اخیر",
    title: "خلق چیزی فوق‌العاده",
    p1Title: "کلیدبان — مدیر رمز ویندوز",
    p1Tag: "Python / Windows",
    p1Desc:
      "آخرین محصول من: مدیر رمز عبور امن برای ویندوز؛ گاوصندوق رمزنگاری‌شده، تکمیل خودکار و رابط بومی زیبا — ساخته‌شده با پایتون.",
    p2Title: "پلتفرم فروشگاهی سفارشی",
    p2Tag: "React / Node.js",
    p2Desc:
      "فروشگاه اینترنتی سفارشی با امکانات پیشرفته، ساخته‌شده از پایه برای یک برند خرده‌فروشی — سبد خرید، پرداخت و تجربه خرید منحصربه‌فرد.",
    p3Title: "ربات تشخیص احساسات",
    p3Tag: "NLP / Python",
    p3Desc:
      "ربات تحلیل احساسات متن مبتنی بر هوش مصنوعی — پروژه پایان‌نامه کارشناسی ارشد با مدل‌های NLP برای تشخیص دقیق احساسات در متن.",
    startProject: "شروع پروژه",
    seePackages: "مشاهده پکیج‌ها",
    latest: "آخرین پروژه",
    url0: "kelidban",
    url1: "shop",
    url2: "emotion-bot",
    viewAll: "مشاهده همه پروژه‌ها",
  },
  packages: {
    title: "پکیج‌های خدماتی",
    subtitle: "قیمت‌گذاری شفاف برای هر مقیاس پروژه.",
    standard: "استاندارد",
    enterprise: "سازمانی",
    mostPopular: "محبوب‌ترین",
    basicTag: "پایه",
    basicTitle: "لندینگ پیج",
    basicSub: "یک صفحه فروش تیز و هدفمند.",
    basicCta: "شروع کنید",
    basicFeatures: [
      "وب‌سایت تک‌صفحه‌ای",
      "طراحی واکنش‌گرا",
      "بهینه‌سازی SEO",
      "فرم تماس",
      "۱ ماه پشتیبانی",
    ],
    profTag: "حرفه‌ای",
    profTitle: "فروشگاهی و شرکتی",
    profSub: "فروشگاه‌های کامل و پلتفرم‌های شرکتی.",
    profCta: "درخواست قیمت",
    profFeatures: [
      "قالب سفارشی وردپرس",
      "یکپارچه‌سازی ووکامرس",
      "توسعه پلاگین اختصاصی",
      "طراحی UI/UX حرفه‌ای",
      "راه‌اندازی درگاه پرداخت",
      "۳ ماه پشتیبانی",
      "طراحی کتاب برند",
    ],
    customTag: "اختصاصی",
    customTitle: "فول‌استک و هوش مصنوعی",
    customSub: "پروژه‌های کامل با هوش مصنوعی و اپ دسکتاپ.",
    customCta: "گفتگو کنیم",
    customFeatures: [
      "وب‌اپلیکیشن فول‌استک",
      "هوش مصنوعی و NLP",
      "توسعه اپ دسکتاپ",
      "توسعه API",
      "بسته کامل برندینگ",
      "۶ ماه پشتیبانی اولویت‌دار",
    ],
    notSure:
      "مطمئن نیستید کدام پکیج مناسب است؟ پروژه‌تان را توضیح دهید و ظرف ۲۴ ساعت قیمت اختصاصی بگیرید.",
    describe: "پروژه را توضیح دهید",
    from: "از",
  },
  faq: {
    title: "سوالات متداول",
    subtitle:
      "پاسخ به پرتکرارترین سوال‌ها درباره همکاری و فرآیند پروژه.",
    q1: "ساخت لندینگ پیج چقدر زمان می‌برد؟",
    a1: "لندینگ پیج معمولاً بین ۵ تا ۱۰ روز کاری بسته به حجم محتوا و امکانات زمان می‌برد. فروشگاه‌های اینترنتی ۳ تا ۶ هفته و اپلیکیشن‌های فول‌استک بر اساس پروژه زمان‌بندی می‌شوند.",
    q2: "آیا کل هزینه را پیش از شروع دریافت می‌کنید؟",
    a2: "خیر. کار به مراحل مشخص تقسیم می‌شود و پرداخت مرحله‌ای است — معمولاً ۴۰٪ در شروع، پرداخت‌های پیشرفت پروژه و ۱۰٪ پایانی پس از تحویل.",
    q3: "آیا بعد از تحویل می‌توانم تغییرات بخواهم؟",
    a3: "بله. همه پکیج‌ها شامل دوره پشتیبانی (۱ تا ۶ ماه) هستند که در آن اصلاحات کوچک و رفع باگ رایگان انجام می‌شود. تغییرات بزرگ جداگانه قیمت‌گذاری می‌شوند.",
    q4: "برای شروع پروژه هوش مصنوعی چه چیزی نیاز دارید؟",
    a4: "توضیح واضح از مسئله، داده نمونه در صورت وجود، و خروجی مورد انتظار. من مدل، مسیر داده و رابط کاربری را بر اساس نیاز شما طراحی می‌کنم.",
    q5: "آیا برای استارتاپ‌ها تخفیف دارید؟",
    a5: "بله — برای استارتاپ‌های نوپا و پروژه‌های دانشجویی ۱۰٪ تخفیف دارم. کافیست هنگام ارسال بریف اشاره کنید.",
    q6: "چقدر سریع به پیام‌ها پاسخ می‌دهید؟",
    a6: "در روزهای کاری حداکثر ظرف ۲۴ ساعت. درخواست‌های مشاوره معمولاً همان روز تأیید می‌شوند.",
  },
  consult: {
    badge: "مشاوره رایگان",
    title: "رزرو وقت مشاوره",
    subtitle:
      "یک جلسه ۳۰ دقیقه‌ای برای بررسی ایده‌تان، مرور نیازها و انتخاب بهترین مسیر — بدون هیچ تعهدی.",
    leftTitle: "یک تماس، مسیر درست",
    leftDesc:
      "درباره پروژه‌تان بگویید تا در انتخاب تکنولوژی، محدوده کار و بودجه کمک کنید. با یک برنامه عملی روشن از جلسه خارج می‌شوید.",
    includes1: "بررسی پروژه و امکان‌سنجی",
    includes2: "پیشنهاد تکنولوژی مناسب",
    includes3: "تخمین شفاف زمان و بودجه",
    name: "نام شما",
    email: "ایمیل",
    topic: "موضوع مشاوره",
    date: "تاریخ موردنظر",
    time: "ساعت موردنظر",
    duration: "۳۰ دقیقه",
    submit: "رزرو مشاوره",
    submitting: "در حال رزرو...",
    success: "مشاوره رزرو شد! تأیید نهایی را ایمیلی دریافت می‌کنید.",
    fillError: "لطفاً همه فیلدها را پر کنید.",
    topics: [
      "لندینگ پیج",
      "فروشگاهی و شرکتی",
      "فول‌استک و هوش مصنوعی",
      "اپ دسکتاپ",
      "سایر",
    ],
    times: ["09:00", "11:00", "14:00", "16:00", "18:00"],
  },
  contact: {
    titleA: "آماده خلق چیزی",
    titleB: "عالی هستید؟",
    subtitle:
      "بیایید با هم ایده‌هایتان را به محصولات دیجیتال قدرتمند تبدیل کنیم. از وب‌سایت سفارشی تا راهکارهای هوش مصنوعی — برای تحویل اینجا هستم.",
    getInTouch: "گفتگو کنیم",
    whatsapp: "واتساپ",
    name: "نام شما",
    email: "ایمیل",
    service: "انتخاب خدمت",
    services: [
      "لندینگ پیج",
      "فروشگاهی و شرکتی",
      "فول‌استک و هوش مصنوعی",
      "قالب سفارشی وردپرس",
      "طراحی UI/UX و برندینگ",
      "سایر",
    ],
    message: "درباره پروژه‌تان بگویید...",
    send: "ارسال پیام",
    sending: "در حال ارسال...",
    success: "پیام ارسال شد — تا ۲۴ ساعت آینده پاسخ می‌دهم!",
    fillError: "لطفاً همه فیلدها را پر کنید.",
  },
  footer: {
    bio: "توسعه‌دهنده فول‌استک و مهندس هوش مصنوعی — ساخت وب‌اپلیکیشن‌های سفارشی، پلتفرم‌های فروشگاهی و راهکارهای هوش مصنوعی با دقت و وسواس.",
    servicesTitle: "خدمات",
    servicesLinks: ["توسعه وب", "فروشگاهی", "طراحی UI/UX", "هوش مصنوعی"],
    expertiseTitle: "تخصص‌ها",
    expertiseLinks: ["هویت برند", "اپ دسکتاپ", "توسعه API", "توسعه پلاگین"],
    quickTitle: "دسترسی سریع",
    quickLinks: ["خانه", "نمونه‌کارها", "وبلاگ", "پکیج‌ها", "تماس"],
    contactTitle: "تماس",
    contactEmail: "ایمیل",
    contactWhatsapp: "واتساپ",
    contactTelegram: "تلگرام",
    clientPortal: "پورتال مشتری",
    rights: "© ۲۰۲۶ VIDSON.DEV. تمامی حقوق محفوظ است.",
    available: "آماده پذیرش پروژه‌های جدید",
  },
  about: {
    label: "درباره من",
    title: "درباره من",
    role: "توسعه‌دهنده فول‌استک و مهندس هوش مصنوعی",
    bio1: "من یک توسعه‌دهنده فول‌استک و مهندس هوش مصنوعی هستم با علاقه به ساخت محصولاتی که حس سبکی و روانی می‌دهند. مسیر من شامل پلتفرم‌های وب سفارشی، اپلیکیشن‌های دسکتاپ ویندوز و سیستم‌های هوش مصنوعی مبتنی بر NLP است.",
    bio2: "کارشناسی ارشد هوش مصنوعی دارم با پایان‌نامه‌ای در حوزه هوش عاطفی (Emotion AI) — ساخت مدل‌هایی که احساسات و حالات متن را با دقت بالا تشخیص می‌دهند. این پیشینه پژوهشی در همه پروژه‌ها با من است: اول دقت، همیشه ظرافت.",
    bio3: "از فرانت‌اند بی‌نقص تا بک‌اند مستحکم، کل چرخه پروژه را خودم مدیریت می‌کنم — یک نقطه تماس، یک چشم‌انداز، و یک توسعه‌دهنده که به نتیجه همان‌قدر اهمیت می‌دهد که شما.",
    statsYears: "سال تجربه",
    statsProjects: "پروژه تحویل‌شده",
    statsClients: "مشتری راضی",
    timelineTitle: "مسیر حرفه‌ای",
    timeline: [
      {
        year: "۲۰۲۵ — اکنون",
        title: "توسعه‌دهنده مستقل و سازنده محصول",
        desc: "ساخت پلتفرم‌های وب، اپ دسکتاپ و محصولات هوش مصنوعی برای مشتریان — از جمله محصول شخصی من، مدیر رمز ویندوز کلیدبان.",
      },
      {
        year: "۲۰۲۳ — ۲۰۲۵",
        title: "کارشناسی ارشد هوش مصنوعی",
        desc: "تحصیلات تکمیلی با تمرکز بر NLP و یادگیری عمیق. پایان‌نامه: هوش عاطفی — تشخیص دقیق احساسات و حالات در متن.",
      },
      {
        year: "۲۰۲۱ — ۲۰۲۳",
        title: "توسعه وب و UI/UX",
        desc: "قالب‌های سفارشی وردپرس، پروژه‌های فروشگاهی و هویت برند برای کسب‌وکارهای کوچک و استارتاپ‌ها.",
      },
      {
        year: "۲۰۱۹ — ۲۰۲۱",
        title: "اولین خطوط کد",
        desc: "شروع با پایتون و مبانی وب — و از آن زمان تاکنون، همیشه در حال انتشار.",
      },
    ],
    skillsTitle: "مهارت‌ها و ابزارها",
    skills: [
      "React",
      "Next.js",
      "TypeScript",
      "Node.js",
      "Python",
      "NLP و مدل‌های زبانی",
      "WordPress",
      "طراحی UI/UX",
      "اپ دسکتاپ",
      "SQL و پایگاه‌داده",
    ],
    resume: "دانلود رزومه",
    contact: "تماس با من",
    hireTitle: "پروژه‌ای در ذهن دارید؟",
    hireDesc:
      "درباره ایده‌تان صحبت کنیم — برای پروژه‌های فریلنسری و همکاری‌های بلندمدت در دسترس هستم.",
  },
  projects: {
    label: "نمونه‌کارها",
    title: "پروژه‌ها",
    subtitle:
      "گزیده‌ای از محصولاتی که طراحی و ساخته‌ام — از ابزارهای دسکتاپ تا سیستم‌های هوش مصنوعی.",
    add: "افزودن پروژه",
    dialogTitle: "پروژه جدید",
    fieldTitle: "عنوان",
    fieldTag: "برچسب (مثلاً React / Node.js)",
    fieldDesc: "توضیحات",
    fieldImage: "آدرس تصویر (اختیاری)",
    fieldLink: "لینک پروژه (اختیاری)",
    save: "ذخیره پروژه",
    cancel: "انصراف",
    empty: "هنوز پروژه‌ای ثبت نشده — اولین پروژه را اضافه کنید.",
    signInToAdd: "برای افزودن پروژه وارد شوید",
    added: "پروژه اضافه شد!",
    visit: "مشاهده پروژه",
  },
  blog: {
    label: "وبلاگ",
    title: "وبلاگ و یادداشت‌ها",
    subtitle:
      "یادداشت‌هایی درباره توسعه فول‌استک، هوش مصنوعی و ساخت محصول — همان‌طور که می‌سازم می‌نویسم.",
    featured: "مقاله ویژه",
    readMore: "خواندن مقاله",
    backToBlog: "بازگشت به وبلاگ",
    writtenBy: "نوشته",
    minRead: "دقیقه مطالعه",
    notFound: "مقاله پیدا نشد.",
    notFoundDesc: "مقاله‌ای که دنبالش هستید وجود ندارد یا جابه‌جا شده است.",
    empty: "هنوز مقاله‌ای منتشر نشده — به‌زودی برگردید.",
    loading: "در حال بارگذاری مقالات...",
    ctaTitle: "از مطلب خوشتان آمد؟",
    ctaDesc:
      "پروژه‌ای در ذهن دارید — یا موضوعی که دوست دارید درباره‌اش بنویسم؟ گفتگو کنیم.",
    ctaButton: "شروع پروژه",
  },
  newsletter: {
    badge: "خبرنامه",
    title: "با انتشار مطلب جدید خبردار شوید",
    desc: "یک ایمیل کوتاه برای هر پست — یادداشت‌های پروژه، آزمایش‌های هوش مصنوعی و نکات توسعه. بدون اسپم، هر زمان می‌توانید لغو کنید.",
    placeholder: "you@example.com",
    button: "عضویت",
    subscribing: "در حال عضویت...",
    success: "عضویت شما ثبت شد! ایمیل خوش‌آمد را چک کنید.",
    exists: "از قبل در لیست هستید — خوش آمدید!",
    invalid: "لطفاً یک ایمیل معتبر وارد کنید.",
    error: "خطایی رخ داد. دوباره تلاش کنید.",
    small: "بدون اسپم — فقط پست‌های جدید. هر زمان لغو کنید.",
  },
  dashboard: {
    welcome: "خوش آمدید",
    client: "مشتری",
    guest: "جلسه مهمان — با ایمیل وارد شوید تا بریف‌هایتان را اینجا پیگیری کنید.",
    briefsFrom: "بریف‌های ارسال‌شده از",
    total: "کل بریف‌ها",
    inReview: "در حال بررسی",
    completed: "تکمیل‌شده",
    yourBriefs: "بریف‌های شما",
    newBrief: "بریف جدید",
    loadingBriefs: "در حال بارگذاری بریف‌ها...",
    noBriefs:
      "هنوز بریفی ندارید. پروژه‌تان را توضیح دهید تا ظرف ۲۴ ساعت پاسخ بگیرید.",
    startProject: "شروع پروژه",
    submitted: "ارسال‌شده",
    freshQuote: "نیاز به قیمت‌گذاری جدید دارید؟",
    freshQuoteDesc:
      "پکیج‌های شفاف را ببینید — از لندینگ پیج تا پروژه‌های فول‌استک و هوش مصنوعی — و مقیاس مناسب پروژه‌تان را انتخاب کنید.",
    viewPackages: "مشاهده پکیج‌ها",
    consultations: "مشاوره‌های شما",
    noConsults:
      "هنوز مشاوره‌ای رزرو نکرده‌اید. یک جلسه ۳۰ دقیقه‌ای رایگان برای بررسی ایده‌تان بگیرید.",
    bookConsult: "رزرو مشاوره",
    pending: "در انتظار تأیید",
    confirmed: "تأیید شده",
    done: "انجام شد",
    clientPortal: "پورتال مشتری",
    signOut: "خروج",
  },
};

const translations: Record<Lang, typeof en> = { en, fa };

type LangContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  t: (key: string) => string;
  dict: typeof en;
  dir: "ltr" | "rtl";
};

const LangContext = createContext<LangContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    const stored = window.localStorage.getItem("vidson-lang");
    return stored === "fa" ? "fa" : "en";
  });

  useEffect(() => {
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    window.localStorage.setItem("vidson-lang", lang);
  }, [lang]);

  const t = (key: string) => {
    let node: unknown = translations[lang];
    for (const part of key.split(".")) {
      if (node && typeof node === "object" && part in node) {
        node = (node as Record<string, unknown>)[part];
      } else {
        return key;
      }
    }
    return typeof node === "string" ? node : key;
  };

  return (
    <LangContext.Provider
      value={{
        lang,
        setLang: setLangState,
        t,
        dict: translations[lang],
        dir: lang === "fa" ? "rtl" : "ltr",
      }}
    >
      {children}
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
