import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router";
import { AnimatePresence } from "framer-motion";
import {
  LanguageTransition,
  LANG_FADE_MS,
} from "@/components/LanguageTransition";

export type Lang = "en" | "fa";

const en = {
  nav: {
    about: "About",
    services: "Services",
    portfolio: "Portfolio",
    skills: "Skills",
    blog: "Blog",
    packages: "Packages",
    contact: "Contact",
    clientPortal: "Client Portal",
    available: "Available for Hire",
    contactMe: "Contact Me",
    faq: "FAQ",
    admin: "Admin",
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
    quickLinks: [
      "Home",
      "About me",
      "Portfolio",
      "Testimonials",
      "Packages",
      "Contact",
    ],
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
  unsubscribe: {
    title: "Unsubscribe from the newsletter",
    desc: "One click removes your email from the VIDSON.DEV newsletter list.",
    working: "Removing your email…",
    doneTitle: "You're unsubscribed",
    doneDesc:
      "This address has been removed from the newsletter list — you won't receive any more posts from me.",
    missingTitle: "Link incomplete",
    missingDesc:
      "This unsubscribe link is missing an email address. If you copied it from an email, make sure the whole link is included.",
    backHome: "Back to home",
    backToBlog: "Continue reading the blog",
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
  admin: {
    title: "Admin Panel",
    login: {
      title: "Admin Sign In",
      subtitle: "Restricted area — authorized administrators only.",
      username: "Username",
      password: "Password",
      submit: "Sign in",
      error: "Invalid username or password.",
      expired: "Your session expired. Please sign in again.",
      backToSite: "Back to site",
      locked: "Too many failed attempts. Please try again later.",
      disabled:
        "Password login isn't configured. Set the ADMIN_USERNAME and ADMIN_PASSWORD environment variables.",
    },
    nav: {
      overview: "Overview",
      posts: "Posts",
      projects: "Projects",
      testimonials: "Testimonials",
      requests: "Requests",
    },
    common: {
      save: "Save",
      cancel: "Cancel",
      delete: "Delete",
      edit: "Edit",
      actions: "Actions",
      back: "Back",
      loading: "Loading...",
      notFound: "This item no longer exists.",
      confirmDelete: "Are you sure? This cannot be undone.",
      saved: "Saved successfully!",
      saveFailed: "Couldn't save. Please try again.",
      deleted: "Deleted.",
      deleteFailed: "Couldn't delete. Please try again.",
      viewSite: "View site",
      signOut: "Sign out",
      send: "Send",
    },
    media: {
      upload: "Upload image",
      uploading: "Uploading...",
      uploaded: "Image uploaded.",
      remove: "Remove",
      hint: "or paste a URL — PNG, JPG, WebP up to 8 MB",
      notImage: "That file isn't an image.",
      tooLarge: "That image is larger than 8 MB.",
      failed: "Upload failed. Please try again.",
    },
    status: {
      draft: "Draft",
      published: "Published",
      scheduled: "Scheduled",
      new: "New",
      inReview: "In review",
      answered: "Answered",
      closed: "Closed",
      pending: "Pending",
      confirmed: "Confirmed",
      done: "Done",
    },
    overview: {
      welcome: "Welcome back",
      subtitle: "A quick look at your site's health.",
      totalPosts: "Total posts",
      publishedPosts: "Published posts",
      draftPosts: "Drafts",
      scheduledPosts: "Scheduled",
      totalProjects: "Total projects",
      publishedProjects: "Published projects",
      subscribers: "Subscribers",
      consultations: "Consultations",
      inquiries: "Project requests",
      newRequests: "New requests",
      quickActions: "Quick actions",
      newPost: "New post",
      newProject: "New project",
      recentRequests: "Recent requests",
      noRequests: "No requests yet.",
      viewAll: "Manage requests",
    },
    posts: {
      title: "Blog Management",
      subtitle: "Create, edit and schedule articles.",
      newPost: "New post",
      editPost: "Edit post",
      noPosts: "No posts yet — create your first one.",
      titleRequired: "Title is required in both languages.",
      slugRequired: "A slug is required.",
      slugTaken: "That slug is already in use.",
      saved: "Post saved.",
      created: "Post created.",
      sections: {
        basics: "Basics",
        content: "Content",
      },
      fields: {
        title: "Title (EN)",
        titleFa: "Title (FA)",
        slug: "Slug",
        tag: "Category",
        tags: "Tags (comma separated)",
        status: "Status",
        scheduledAt: "Publish date & time (for scheduled)",
        coverImage: "Cover image",
        excerpt: "Excerpt (EN)",
        excerptFa: "Excerpt (FA)",
        content: "Content (EN)",
        contentFa: "Content (FA)",
      },
      seo: {
        title: "SEO Settings",
        metaTitle: "Meta Title",
        metaDescription: "Meta Description",
        focusKeyword: "Focus Keyword",
        ogTitle: "Open Graph Title",
        ogDescription: "Open Graph Description",
        ogImage: "Open Graph Image",
        canonicalUrl: "Canonical URL",
        optional: "optional",
      },
    },
    projects: {
      title: "Project Management",
      subtitle: "Manage portfolio projects and their detail pages.",
      newProject: "New project",
      editProject: "Edit project",
      noProjects: "No projects yet — create your first one.",
      orderHint: "Use the arrows to reorder how projects appear on the site.",
      titleRequired: "A title is required.",
      slugTaken: "That slug is already in use.",
      saved: "Project saved.",
      created: "Project created.",
      sections: {
        basics: "Basics",
        media: "Images",
        caseStudy: "Case study",
        links: "Links",
      },
      fields: {
        title: "Title",
        tag: "Category / tag",
        slug: "Slug",
        status: "Status",
        image: "Cover image",
        gallery: "Gallery images (one URL per line)",
        technologies: "Technologies (comma separated)",
        description: "Short description",
        overview: "Overview",
        goal: "Project goal",
        challenges: "Challenges & requirements",
        solution: "Solution",
        features: "Key features (one per line)",
        results: "Final results",
        demoUrl: "Demo / live link",
        repoUrl: "GitHub / repo link",
      },
      seo: {
        title: "SEO Settings",
        metaTitle: "Meta Title",
        metaDescription: "Meta Description",
        ogImage: "Open Graph Image",
        canonicalUrl: "Canonical URL",
        optional: "optional",
      },
    },
    testimonials: {
      title: "Testimonial Management",
      subtitle: "Client words shown on the landing page.",
      newTestimonial: "New testimonial",
      editTestimonial: "Edit testimonial",
      noTestimonials: "No testimonials yet — add your first one.",
      orderHint: "Use the arrows to reorder how testimonials appear on the site.",
      saved: "Testimonial saved.",
      created: "Testimonial created.",
      sections: {
        quote: "Quote",
        meta: "Source",
        settings: "Settings",
      },
      fields: {
        name: "Client name",
        role: "Role / company",
        avatar: "Avatar URL",
        quote: "Quote",
        rating: "Rating (1–5)",
        projectUrl: "Related project URL",
        status: "Status",
        sortOrder: "Sort order",
      },
    },
    requests: {
      title: "Requests & Submissions",
      subtitle: "Every request from your site, in one place.",
      tabs: {
        subscribers: "Newsletter",
        consultations: "Consultations",
        inquiries: "Project requests",
      },
      fields: {
        name: "Name",
        email: "Email",
        source: "Source",
        service: "Service",
        topic: "Topic",
        date: "Date",
        time: "Time",
        message: "Message",
        status: "Status",
        submitted: "Submitted",
      },
      noSubscribers: "No subscribers yet.",
      noConsultations: "No consultations yet.",
      noInquiries: "No project requests yet.",
      email: "Send email",
      lastEmail: "Last email",
      never: "Never",
      emailsSent: "emails sent",
    },
    email: {
      title: "Send email",
      desc: "Send a one-way reply to this person. It is delivered instantly.",
      to: "To",
      subject: "Subject",
      message: "Message",
      send: "Send email",
      sending: "Sending...",
      confirm: "Ready to send?",
      confirmDesc: "The email will be delivered to {email}. You can't undo this.",
      sent: "Email sent!",
      failed: "Could not send the email.",
    },
    denied: {
      title: "Admins only",
      desc: "This area is restricted to the site administrator.",
      back: "Back to dashboard",
    },
  },
  langSwitch: {
    loading: "Loading the site in English",
  },
  about2: {
    badge: "Who you're working with",
    title: "One developer, the whole stack",
    lead: "I'm Amin — a full-stack developer and AI engineer. I design the interface, build the backend, and ship it. No handoffs, no telephone game, no \"that's the other team's part\".",
    body: "My M.Sc. research was in Emotion AI — teaching models to read sentiment from text. That habit of measuring instead of guessing is what I bring to product work: decisions you can defend, not opinions you have to trust.",
    statYears: "Years shipping",
    statYearsValue: "6+",
    statProjects: "Projects delivered",
    statProjectsValue: "40+",
    statStack: "End-to-end ownership",
    statStackValue: "100%",
    available: "Available for new projects",
    fullStory: "Read the full story",
    imageAlt: "Portrait of Amin",
  },
  benefits: {
    badge: "Why work with me",
    title: "What changes when you hire one person who owns it all",
    subtitle:
      "Most of the pain in a software project comes from the seams between people. Here's what disappears.",
    painLabel: "The usual",
    gainLabel: "With me",
    items: [
      {
        pain: "Designer, frontend and backend blame each other for the delay",
        gain: "One person owns the whole chain — there is nobody to hand the blame to",
      },
      {
        pain: "You get a beautiful mockup that turns out to be unbuildable",
        gain: "Every screen is designed by the person who has to build it",
      },
      {
        pain: "Weeks of silence, then a demo that missed the point",
        gain: "You see working software every week, not status reports",
      },
      {
        pain: "\"Done\" means it works on the developer's machine",
        gain: "Done means deployed, monitored, and handed over with docs",
      },
      {
        pain: "After launch the developer disappears",
        gain: "Support window after every delivery, and I answer my own email",
      },
    ],
  },
  process: {
    badge: "How we work together",
    title: "Three steps, no surprises",
    subtitle:
      "Every project runs the same way. You always know what happens next and what you get at the end of it.",
    stepLabel: "Step",
    deliverableLabel: "You get",
    steps: [
      {
        title: "Talk it through",
        desc: "A free call where I ask uncomfortable questions: who is this for, what breaks if it doesn't exist, what does success look like in numbers. Most ideas get sharper here, some get smaller, a few get scrapped — all of that is cheaper now than later.",
        deliverable: "A written scope, a fixed price, and a delivery date",
      },
      {
        title: "Build in the open",
        desc: "I work in weekly slices against a live staging URL you can open any time. You are never waiting on a big reveal, and course corrections cost hours instead of weeks.",
        deliverable: "Working software every week, on a link you can share",
      },
      {
        title: "Ship and hand over",
        desc: "Deployment, domain, analytics, and a walkthrough of how to run it yourself. The code and the accounts are yours — I am not a dependency you have to keep paying to escape.",
        deliverable: "A live product, full source, and a support window",
      },
    ],
  },
  skills: {
    badge: "Technical skills",
    title: "The tools I actually reach for",
    subtitle:
      "No 95% progress bars. Just an honest map of where I'm fastest and where I'd bring help.",
    levelCore: "Core",
    levelStrong: "Strong",
    levelWorking: "Working knowledge",
    categories: [
      {
        key: "frontend",
        label: "Frontend",
        items: [
          { name: "React", level: "core" },
          { name: "TypeScript", level: "core" },
          { name: "Tailwind CSS", level: "core" },
          { name: "Next.js", level: "strong" },
          { name: "Framer Motion", level: "strong" },
          { name: "Accessibility (WCAG)", level: "working" },
        ],
      },
      {
        key: "backend",
        label: "Backend",
        items: [
          { name: "Node.js", level: "core" },
          { name: "Convex", level: "core" },
          { name: "REST & API design", level: "core" },
          { name: "PostgreSQL / SQL", level: "strong" },
          { name: "Auth & sessions", level: "strong" },
          { name: "Go", level: "working" },
        ],
      },
      {
        key: "ai",
        label: "AI & Data",
        items: [
          { name: "Python", level: "core" },
          { name: "NLP & sentiment analysis", level: "core" },
          { name: "LLM integration", level: "strong" },
          { name: "PyTorch", level: "strong" },
          { name: "Vector search", level: "strong" },
          { name: "MLOps", level: "working" },
        ],
      },
      {
        key: "tools",
        label: "Tools & Delivery",
        items: [
          { name: "Git & code review", level: "core" },
          { name: "Vercel", level: "core" },
          { name: "Figma", level: "strong" },
          { name: "Docker", level: "strong" },
          { name: "CI/CD pipelines", level: "strong" },
          { name: "Kubernetes", level: "working" },
        ],
      },
    ],
  },
  testimonials: {
    badge: "Client words",
    title: "What people say after the invoice is paid",
    subtitle:
      "The part of the job that doesn't show up in a portfolio screenshot.",
    prev: "Previous testimonial",
    next: "Next testimonial",
    viewProject: "See the project",
  },
  github: {
    badge: "Open source",
    title: "Code, not claims",
    subtitle:
      "Live from my GitHub profile — updated whenever I push, which is most days.",
    repos: "Public repos",
    stars: "Stars earned",
    followers: "Followers",
    recentTitle: "Recently pushed",
    contributions: "Public activity, last 13 weeks",
    less: "Less",
    more: "More",
    viewProfile: "View GitHub profile",
    unavailableTitle: "GitHub is not answering right now",
    unavailableDesc:
      "The public API rate-limits by IP address. The profile itself is always available.",
  },
  contactModal: {
    title: "Start a project",
    subtitle:
      "Tell me what you're building. I reply to every message within one working day.",
    close: "Close",
    orBook: "Prefer to talk? Book a free call",
  },
};

const fa: typeof en = {
  nav: {
    about: "درباره من",
    services: "خدمات",
    portfolio: "نمونه‌کارها",
    skills: "مهارت‌ها",
    blog: "وبلاگ",
    packages: "پکیج‌ها",
    contact: "تماس",
    clientPortal: "پورتال مشتری",
    available: "آماده همکاری",
    contactMe: "تماس با من",
    faq: "سوالات متداول",
    admin: "مدیریت",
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
    quickLinks: [
      "خانه",
      "درباره من",
      "نمونه‌کارها",
      "نظرات مشتریان",
      "پکیج‌ها",
      "تماس",
    ],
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
  unsubscribe: {
    title: "لغو عضویت در خبرنامه",
    desc: "با یک کلیک ایمیل شما از لیست خبرنامه VIDSON.DEV حذف می‌شود.",
    working: "در حال حذف ایمیل شما…",
    doneTitle: "عضویت شما لغو شد",
    doneDesc:
      "این ایمیل از لیست خبرنامه حذف شد — دیگر مطلب جدیدی از من دریافت نمی‌کنید.",
    missingTitle: "لینک ناقص است",
    missingDesc:
      "در این لینک لغو عضویت آدرس ایمیلی وجود ندارد. اگر از ایمیل کپی کرده‌اید، مطمئن شوید کل لینک وارد شده است.",
    backHome: "بازگشت به خانه",
    backToBlog: "مطالعه وبلاگ",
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
  admin: {
    title: "پنل مدیریت",
    login: {
      title: "ورود مدیر",
      subtitle: "منطقه محدود — فقط مدیران مجاز.",
      username: "نام کاربری",
      password: "رمز عبور",
      submit: "ورود",
      error: "نام کاربری یا رمز عبور اشتباه است.",
      expired: "نشست شما منقضی شده. دوباره وارد شوید.",
      backToSite: "بازگشت به سایت",
      locked: "تعداد تلاش‌های ناموفق زیاد بود. لطفاً بعداً دوباره تلاش کنید.",
      disabled:
        "ورود با رمز عبور پیکربندی نشده است. متغیرهای ADMIN_USERNAME و ADMIN_PASSWORD را تنظیم کنید.",
    },
    nav: {
      overview: "نمای کلی",
      posts: "پست‌ها",
      projects: "پروژه‌ها",
      testimonials: "نظرات",
      requests: "درخواست‌ها",
    },
    common: {
      save: "ذخیره",
      cancel: "انصراف",
      delete: "حذف",
      edit: "ویرایش",
      actions: "عملیات",
      back: "بازگشت",
      loading: "در حال بارگذاری...",
      notFound: "این مورد دیگر وجود ندارد.",
      confirmDelete: "مطمئن هستید؟ این کار قابل بازگشت نیست.",
      saved: "با موفقیت ذخیره شد!",
      saveFailed: "ذخیره نشد. دوباره تلاش کنید.",
      deleted: "حذف شد.",
      deleteFailed: "حذف نشد. دوباره تلاش کنید.",
      viewSite: "مشاهده سایت",
      signOut: "خروج",
      send: "ارسال",
    },
    media: {
      upload: "آپلود تصویر",
      uploading: "در حال آپلود...",
      uploaded: "تصویر آپلود شد.",
      remove: "حذف",
      hint: "یا آدرس تصویر را وارد کنید — PNG، JPG، WebP تا ۸ مگابایت",
      notImage: "این فایل تصویر نیست.",
      tooLarge: "حجم تصویر بیشتر از ۸ مگابایت است.",
      failed: "آپلود انجام نشد. دوباره تلاش کنید.",
    },
    status: {
      draft: "پیش‌نویس",
      published: "منتشرشده",
      scheduled: "زمان‌بندی‌شده",
      new: "جدید",
      inReview: "در حال بررسی",
      answered: "پاسخ داده‌شده",
      closed: "بسته‌شده",
      pending: "در انتظار",
      confirmed: "تأیید شده",
      done: "انجام شد",
    },
    overview: {
      welcome: "خوش آمدید",
      subtitle: "نگاهی سریع به وضعیت سایت شما.",
      totalPosts: "کل پست‌ها",
      publishedPosts: "پست‌های منتشرشده",
      draftPosts: "پیش‌نویس‌ها",
      scheduledPosts: "زمان‌بندی‌شده",
      totalProjects: "کل پروژه‌ها",
      publishedProjects: "پروژه‌های منتشرشده",
      subscribers: "اعضای خبرنامه",
      consultations: "مشاوره‌ها",
      inquiries: "درخواست‌های پروژه",
      newRequests: "درخواست‌های جدید",
      quickActions: "دسترسی سریع",
      newPost: "پست جدید",
      newProject: "پروژه جدید",
      recentRequests: "آخرین درخواست‌ها",
      noRequests: "هنوز درخواستی ثبت نشده.",
      viewAll: "مدیریت درخواست‌ها",
    },
    posts: {
      title: "مدیریت بلاگ",
      subtitle: "ایجاد، ویرایش و زمان‌بندی مقاله‌ها.",
      newPost: "پست جدید",
      editPost: "ویرایش پست",
      noPosts: "هنوز پستی وجود ندارد — اولین پست را بسازید.",
      titleRequired: "عنوان در هر دو زبان الزامی است.",
      slugRequired: "اسلاگ الزامی است.",
      slugTaken: "این اسلاگ قبلاً استفاده شده.",
      saved: "پست ذخیره شد.",
      created: "پست ساخته شد.",
      sections: {
        basics: "اطلاعات پایه",
        content: "محتوا",
      },
      fields: {
        title: "عنوان (EN)",
        titleFa: "عنوان (FA)",
        slug: "اسلاگ",
        tag: "دسته‌بندی",
        tags: "برچسب‌ها (با کاما جدا کنید)",
        status: "وضعیت",
        scheduledAt: "تاریخ و ساعت انتشار (برای زمان‌بندی)",
        coverImage: "تصویر شاخص",
        excerpt: "خلاصه (EN)",
        excerptFa: "خلاصه (FA)",
        content: "محتوا (EN)",
        contentFa: "محتوا (FA)",
      },
      seo: {
        title: "تنظیمات سئو",
        metaTitle: "متا تایتل",
        metaDescription: "متا دیسکریپشن",
        focusKeyword: "کلمه کلیدی اصلی",
        ogTitle: "عنوان Open Graph",
        ogDescription: "توضیحات Open Graph",
        ogImage: "تصویر Open Graph",
        canonicalUrl: "آدرس کنونیکال",
        optional: "اختیاری",
      },
    },
    projects: {
      title: "مدیریت پروژه‌ها",
      subtitle: "مدیریت نمونه‌کارها و صفحه اختصاصی هر پروژه.",
      newProject: "پروژه جدید",
      editProject: "ویرایش پروژه",
      noProjects: "هنوز پروژه‌ای وجود ندارد — اولین پروژه را بسازید.",
      orderHint: "با فلش‌ها ترتیب نمایش پروژه‌ها را در سایت تغییر دهید.",
      titleRequired: "عنوان الزامی است.",
      slugTaken: "این اسلاگ قبلاً استفاده شده.",
      saved: "پروژه ذخیره شد.",
      created: "پروژه ساخته شد.",
      sections: {
        basics: "اطلاعات پایه",
        media: "تصاویر",
        caseStudy: "شرح پروژه",
        links: "لینک‌ها",
      },
      fields: {
        title: "عنوان",
        tag: "دسته‌بندی / برچسب",
        slug: "اسلاگ",
        status: "وضعیت",
        image: "تصویر شاخص",
        gallery: "تصاویر گالری (هر خط یک آدرس)",
        technologies: "تکنولوژی‌ها (با کاما جدا کنید)",
        description: "توضیح کوتاه",
        overview: "معرفی کلی",
        goal: "هدف پروژه",
        challenges: "چالش‌ها و نیازها",
        solution: "راهکار",
        features: "امکانات کلیدی (هر خط یک مورد)",
        results: "نتیجه نهایی",
        demoUrl: "لینک دمو / سایت",
        repoUrl: "لینک گیت‌هاب / مخزن",
      },
      seo: {
        title: "تنظیمات سئو",
        metaTitle: "متا تایتل",
        metaDescription: "متا دیسکریپشن",
        ogImage: "تصویر Open Graph",
        canonicalUrl: "آدرس کنونیکال",
        optional: "اختیاری",
      },
    },
    testimonials: {
      title: "مدیریت نظرات",
      subtitle: "نظرات مشتریان که در صفحه اصلی نمایش داده می‌شود.",
      newTestimonial: "نظر جدید",
      editTestimonial: "ویرایش نظر",
      noTestimonials: "هنوز نظری ثبت نشده — اولین مورد را اضافه کنید.",
      orderHint: "با فلش‌ها ترتیب نمایش نظرات را در سایت تغییر دهید.",
      saved: "نظر ذخیره شد.",
      created: "نظر ثبت شد.",
      sections: {
        quote: "متن نظر",
        meta: "مشخصات",
        settings: "تنظیمات",
      },
      fields: {
        name: "نام مشتری",
        role: "سمت / شرکت",
        avatar: "آدرس تصویر",
        quote: "متن نظر",
        rating: "امتیاز (۱ تا ۵)",
        projectUrl: "لینک پروژه مرتبط",
        status: "وضعیت",
        sortOrder: "ترتیب نمایش",
      },
    },
    requests: {
      title: "درخواست‌ها و فرم‌ها",
      subtitle: "همه درخواست‌های سایت در یک مکان.",
      tabs: {
        subscribers: "خبرنامه",
        consultations: "مشاوره‌ها",
        inquiries: "درخواست‌های پروژه",
      },
      fields: {
        name: "نام",
        email: "ایمیل",
        source: "منبع",
        service: "خدمت",
        topic: "موضوع",
        date: "تاریخ",
        time: "ساعت",
        message: "پیام",
        status: "وضعیت",
        submitted: "ثبت‌شده",
      },
      noSubscribers: "هنوز عضوی در خبرنامه نیست.",
      noConsultations: "هنوز درخواست مشاوره‌ای نیست.",
      noInquiries: "هنوز درخواست پروژه‌ای نیست.",
      email: "ارسال ایمیل",
      lastEmail: "آخرین ایمیل",
      never: "هرگز",
      emailsSent: "ایمیل ارسال‌شده",
    },
    email: {
      title: "ارسال ایمیل",
      desc: "یک ایمیل یک‌طرفه به این شخص بفرستید. بلافاصله ارسال می‌شود.",
      to: "به",
      subject: "موضوع",
      message: "متن پیام",
      send: "ارسال ایمیل",
      sending: "در حال ارسال...",
      confirm: "آماده ارسال؟",
      confirmDesc: "ایمیل به {email} ارسال خواهد شد. این کار قابل بازگشت نیست.",
      sent: "ایمیل ارسال شد!",
      failed: "ارسال ایمیل ناموفق بود.",
    },
    denied: {
      title: "فقط ادمین",
      desc: "این بخش فقط برای مدیر سایت است.",
      back: "بازگشت به داشبورد",
    },
  },
  langSwitch: {
    loading: "در حال بارگذاری سایت به فارسی",
  },
  about2: {
    badge: "با چه کسی کار می‌کنید",
    title: "یک توسعه‌دهنده، تمام مسیر",
    lead: "من امین هستم — توسعه‌دهنده فول‌استک و مهندس هوش مصنوعی. رابط کاربری را طراحی می‌کنم، بک‌اند را می‌سازم و محصول را منتشر می‌کنم. بدون تحویل‌دادن کار به تیم بعدی و بدون «این قسمتش کار ما نیست».",
    body: "پایان‌نامه‌ی کارشناسی ارشدم درباره‌ی هوش مصنوعی احساسات بود — آموزش مدل برای تشخیص احساس از متن. همان عادتِ اندازه‌گیری به‌جای حدس‌زدن را به کار محصول می‌آورم: تصمیم‌هایی که می‌شود از آن‌ها دفاع کرد، نه سلیقه‌ای که باید به آن اعتماد کنید.",
    statYears: "سال تجربه",
    statYearsValue: "‎+۶",
    statProjects: "پروژه تحویل‌شده",
    statProjectsValue: "‎+۴۰",
    statStack: "مسئولیت کامل پروژه",
    statStackValue: "٪۱۰۰",
    available: "آماده‌ی پروژه‌ی جدید",
    fullStory: "داستان کامل را بخوانید",
    imageAlt: "تصویر امین",
  },
  benefits: {
    badge: "چرا با من کار کنید",
    title: "وقتی یک نفر مسئول کل پروژه باشد، چه چیزی تغییر می‌کند",
    subtitle:
      "بیشتر دردسر پروژه‌های نرم‌افزاری از درزِ بین آدم‌ها می‌آید. این‌ها چیزهایی است که حذف می‌شود.",
    painLabel: "حالت رایج",
    gainLabel: "با من",
    items: [
      {
        pain: "طراح، فرانت‌اند و بک‌اند تأخیر را گردن هم می‌اندازند",
        gain: "یک نفر مسئول کل زنجیره است — کسی نیست که تقصیر را گردنش بیندازد",
      },
      {
        pain: "یک طرح زیبا تحویل می‌گیرید که معلوم می‌شود قابل ساخت نیست",
        gain: "هر صفحه را همان کسی طراحی می‌کند که باید بسازدش",
      },
      {
        pain: "هفته‌ها سکوت، بعد یک دموی بی‌ربط به خواسته‌ی شما",
        gain: "هر هفته نرم‌افزارِ کارکننده می‌بینید، نه گزارش وضعیت",
      },
      {
        pain: "«تمام شد» یعنی روی سیستم برنامه‌نویس کار می‌کند",
        gain: "تمام‌شدن یعنی منتشرشده، تحت نظارت، و تحویل‌شده با مستندات",
      },
      {
        pain: "بعد از انتشار، برنامه‌نویس ناپدید می‌شود",
        gain: "بعد از هر تحویل دوره‌ی پشتیبانی دارید و خودم جواب ایمیل‌ها را می‌دهم",
      },
    ],
  },
  process: {
    badge: "روش همکاری",
    title: "سه مرحله، بدون غافلگیری",
    subtitle:
      "همه‌ی پروژه‌ها یک مسیر را طی می‌کنند. همیشه می‌دانید مرحله‌ی بعد چیست و آخرش چه چیزی تحویل می‌گیرید.",
    stepLabel: "مرحله",
    deliverableLabel: "تحویل می‌گیرید",
    steps: [
      {
        title: "گفت‌وگوی اولیه",
        desc: "یک تماس رایگان که در آن سؤال‌های سختی می‌پرسم: این محصول برای کیست، اگر ساخته نشود چه چیزی از دست می‌رود، و موفقیت با چه عددی سنجیده می‌شود. بیشتر ایده‌ها اینجا دقیق‌تر می‌شوند، بعضی کوچک‌تر و چندتایی کنار گذاشته می‌شوند — و همه‌ی این‌ها الان ارزان‌تر از بعد است.",
        deliverable: "شرح مکتوب کار، قیمت قطعی و تاریخ تحویل",
      },
      {
        title: "ساخت شفاف",
        desc: "کار را هفته‌به‌هفته روی یک آدرس آزمایشیِ زنده جلو می‌برم که هر وقت خواستید می‌توانید بازش کنید. هیچ‌وقت منتظر یک رونمایی بزرگ نمی‌مانید و اصلاح مسیر به‌جای هفته‌ها، چند ساعت هزینه دارد.",
        deliverable: "هر هفته نسخه‌ی کارکننده، روی لینکی که می‌توانید به اشتراک بگذارید",
      },
      {
        title: "انتشار و تحویل",
        desc: "انتشار، دامنه، ابزار تحلیل و یک جلسه‌ی آموزش برای اینکه خودتان بتوانید اداره‌اش کنید. کد و حساب‌ها مال شماست — من وابستگی‌ای نیستم که برای رهاشدن از آن باید مدام هزینه بدهید.",
        deliverable: "محصول منتشرشده، کد کامل و دوره‌ی پشتیبانی",
      },
    ],
  },
  skills: {
    badge: "مهارت‌های فنی",
    title: "ابزارهایی که واقعاً با آن‌ها کار می‌کنم",
    subtitle:
      "بدون نوار پیشرفتِ ۹۵ درصدی. فقط یک نقشه‌ی صادقانه از جایی که سریع‌ترم و جایی که کمک می‌گیرم.",
    levelCore: "تخصص اصلی",
    levelStrong: "حرفه‌ای",
    levelWorking: "در حد کار",
    categories: [
      {
        key: "frontend",
        label: "فرانت‌اند",
        items: [
          { name: "React", level: "core" },
          { name: "TypeScript", level: "core" },
          { name: "Tailwind CSS", level: "core" },
          { name: "Next.js", level: "strong" },
          { name: "Framer Motion", level: "strong" },
          { name: "دسترس‌پذیری (WCAG)", level: "working" },
        ],
      },
      {
        key: "backend",
        label: "بک‌اند",
        items: [
          { name: "Node.js", level: "core" },
          { name: "Convex", level: "core" },
          { name: "طراحی REST و API", level: "core" },
          { name: "PostgreSQL / SQL", level: "strong" },
          { name: "احراز هویت و نشست", level: "strong" },
          { name: "Go", level: "working" },
        ],
      },
      {
        key: "ai",
        label: "هوش مصنوعی و داده",
        items: [
          { name: "Python", level: "core" },
          { name: "پردازش زبان و تحلیل احساسات", level: "core" },
          { name: "یکپارچه‌سازی LLM", level: "strong" },
          { name: "PyTorch", level: "strong" },
          { name: "جست‌وجوی برداری", level: "strong" },
          { name: "MLOps", level: "working" },
        ],
      },
      {
        key: "tools",
        label: "ابزار و تحویل",
        items: [
          { name: "Git و بازبینی کد", level: "core" },
          { name: "Vercel", level: "core" },
          { name: "Figma", level: "strong" },
          { name: "Docker", level: "strong" },
          { name: "خط لوله CI/CD", level: "strong" },
          { name: "Kubernetes", level: "working" },
        ],
      },
    ],
  },
  testimonials: {
    badge: "حرف مشتری‌ها",
    title: "چیزی که بعد از تسویه‌حساب می‌گویند",
    subtitle: "آن بخشی از کار که در تصویر نمونه‌کار دیده نمی‌شود.",
    prev: "نظر قبلی",
    next: "نظر بعدی",
    viewProject: "دیدن پروژه",
  },
  github: {
    badge: "متن‌باز",
    title: "کد، نه ادعا",
    subtitle:
      "مستقیم از پروفایل گیت‌هاب من — با هر بار پوش‌کردن به‌روز می‌شود، که تقریباً هر روز است.",
    repos: "مخزن عمومی",
    stars: "ستاره دریافتی",
    followers: "دنبال‌کننده",
    recentTitle: "آخرین پوش‌ها",
    contributions: "فعالیت عمومی، ۱۳ هفته‌ی گذشته",
    less: "کمتر",
    more: "بیشتر",
    viewProfile: "دیدن پروفایل گیت‌هاب",
    unavailableTitle: "گیت‌هاب فعلاً پاسخ نمی‌دهد",
    unavailableDesc:
      "API عمومی گیت‌هاب برای هر IP محدودیت تعداد درخواست دارد. خود پروفایل همیشه در دسترس است.",
  },
  contactModal: {
    title: "شروع یک پروژه",
    subtitle:
      "بگویید چه چیزی می‌سازید. به همه‌ی پیام‌ها ظرف یک روز کاری پاسخ می‌دهم.",
    close: "بستن",
    orBook: "ترجیح می‌دهید صحبت کنیم؟ یک تماس رایگان رزرو کنید",
  },
};

const translations: Record<Lang, typeof en> = { en, fa };

type LangContextValue = {
  lang: Lang;
  switchLang: (next: Lang) => void;
  t: (key: string) => string;
  dict: typeof en;
  dir: "ltr" | "rtl";
};

const LangContext = createContext<LangContextValue | null>(null);

/** How long the curtain stays up after the swap, so the logo gets a full,
 *  unhurried turn instead of a flicker. */
const LANG_HOLD_MS = 950;

export function LanguageProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    const stored = window.localStorage.getItem("vidson-lang");
    return stored === "fa" ? "fa" : "en";
  });
  /** The language being switched *to*, or null when nothing is in flight. */
  const [switchingTo, setSwitchingTo] = useState<Lang | null>(null);
  const timers = useRef<number[]>([]);
  /** Guards against the animation callback and the fallback timer both firing. */
  const appliedRef = useRef<Lang | null>(null);

  useEffect(() => {
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    window.localStorage.setItem("vidson-lang", lang);
  }, [lang]);

  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );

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

  /**
   * Applies the pending language once the curtain is opaque. Runs once per
   * switch, whichever of its two triggers gets there first.
   */
  const applySwitch = (next: Lang) => {
    if (appliedRef.current === next) return;
    appliedRef.current = next;

    setLangState(next);
    // The public site restarts from the top in the new language; admins keep
    // their place, since ejecting them mid-edit would lose work. Read the path
    // here rather than via useLocation: subscribing the provider to the router
    // would re-render every consumer on every navigation.
    if (
      !window.location.pathname.startsWith("/admin") &&
      window.location.pathname !== "/"
    ) {
      navigate("/");
    }
    window.scrollTo({ top: 0, behavior: "auto" });

    timers.current.push(
      window.setTimeout(() => {
        setSwitchingTo(null);
        appliedRef.current = null;
      }, LANG_HOLD_MS),
    );
  };

  /**
   * Swapping `dir` mid-page yanks every line of text to the opposite side,
   * which is what made the old toggle feel broken. Raise the curtain first,
   * flip the language while nothing is visible, and let it linger a beat so the
   * switch reads as a deliberate reload rather than a glitch.
   */
  const switchLang = (next: Lang) => {
    if (next === lang || switchingTo) return;
    setSwitchingTo(next);
    // Safety net: if the curtain's animation never reports back (a backgrounded
    // tab freezes rAF, so the fade can stall), still finish the switch.
    timers.current.push(
      window.setTimeout(() => applySwitch(next), LANG_FADE_MS + 400),
    );
  };

  return (
    <LangContext.Provider
      value={{
        lang,
        switchLang,
        t,
        dict: translations[lang],
        dir: lang === "fa" ? "rtl" : "ltr",
      }}
    >
      {children}
      <AnimatePresence>
        {switchingTo && (
          <LanguageTransition
            // Greet the visitor in the language they are moving to, not the
            // one they are leaving.
            label={translations[switchingTo].langSwitch.loading}
            dir={switchingTo === "fa" ? "rtl" : "ltr"}
            onCovered={() => applySwitch(switchingTo)}
          />
        )}
      </AnimatePresence>
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
