import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

/** Blog post lifecycle — used by the admin panel. */
export const postStatusValidator = v.union(
  v.literal("draft"),
  v.literal("published"),
  v.literal("scheduled"),
);
export type PostStatus = Infer<typeof postStatusValidator>;

/** Shared status vocabulary for site requests (contact / pre-orders). */
export const requestStatusValidator = v.union(
  v.literal("new"),
  v.literal("in_review"),
  v.literal("answered"),
  v.literal("closed"),
  v.literal("completed"),
);
export type RequestStatus = Infer<typeof requestStatusValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // Project briefs submitted through the portfolio contact form. Clients can
    // track their submissions in the authenticated Client Portal.
    projectInquiries: defineTable({
      name: v.string(), // client name
      email: v.string(), // client email (used to surface briefs in the portal)
      service: v.string(), // selected service / package
      message: v.string(), // project description
      status: requestStatusValidator, // lifecycle status (admin-managed)
      createdAt: v.number(), // epoch ms
      updatedAt: v.optional(v.number()), // epoch ms of last status change
    })
      .index("by_email", ["email"])
      .index("by_status", ["status"]),

    // Portfolio projects shown on the /projects page.
    projects: defineTable({
      title: v.string(),
      titleFa: v.optional(v.string()), // Farsi title (falls back to `title`)
      tag: v.string(), // category chip shown on cards, e.g. "React / Node.js"
      tagFa: v.optional(v.string()), // Farsi tag (falls back to `tag`)
      description: v.string(), // short card description
      descriptionFa: v.optional(v.string()), // Farsi description
      image: v.optional(v.string()), // cover URL or /assets/ path
      link: v.optional(v.string()), // optional live / demo link (shown on cards)
      featured: v.optional(v.boolean()),
      slug: v.optional(v.string()), // URL slug for /projects/:slug
      status: v.optional(v.union(v.literal("draft"), v.literal("published"))), // visibility
      sortOrder: v.optional(v.number()), // display order on the site
      category: v.optional(v.string()), // project category (UI/UX, e-commerce, ...)
      technologies: v.optional(v.array(v.string())), // tech stack
      gallery: v.optional(v.array(v.string())), // screenshot gallery URLs
      repoUrl: v.optional(v.string()), // GitHub / repo link
      overview: v.optional(v.string()), // full project introduction
      goal: v.optional(v.string()), // project goal
      challenges: v.optional(v.string()), // main challenges & requirements
      solution: v.optional(v.string()), // the approach taken
      features: v.optional(v.array(v.string())), // key features
      results: v.optional(v.string()), // final outcome
      // Case-study fields written in the portfolio's own voice. The older
      // `goal`/`challenges`/`solution`/`results` set came from the admin form's
      // vocabulary; these are the three sections a detail page actually shows.
      role: v.optional(v.string()), // what I did on the project, e.g. "Full-stack developer"
      roleFa: v.optional(v.string()), // Farsi role (falls back to `role`)
      problem: v.optional(v.string()), // "The problem"
      problemFa: v.optional(v.string()), // Farsi problem (falls back to `problem`)
      built: v.optional(v.array(v.string())), // "What I built" — one bullet each
      builtFa: v.optional(v.array(v.string())), // Farsi bullets (falls back to `built`)
      outcome: v.optional(v.string()), // "Outcome"
      outcomeFa: v.optional(v.string()), // Farsi outcome (falls back to `outcome`)
      year: v.optional(v.string()), // display year, e.g. "2024" — hidden when empty
      seoTitle: v.optional(v.string()), // meta title
      seoDescription: v.optional(v.string()), // meta description
      ogImage: v.optional(v.string()), // open graph image
      canonicalUrl: v.optional(v.string()), // canonical URL
      updatedAt: v.optional(v.number()), // epoch ms of last edit
    })
      .index("by_featured", ["featured"])
      .index("by_slug", ["slug"])
      // Public reads filter on status first, then order by sortOrder, so the
      // landing page never pulls drafts into its read set.
      .index("by_status_sortOrder", ["status", "sortOrder"]),

    // Consultation bookings requested from the landing page.
    consultations: defineTable({
      name: v.string(), // client name
      email: v.string(), // client email
      topic: v.string(), // consultation topic
      date: v.string(), // YYYY-MM-DD
      time: v.string(), // chosen time slot
      status: v.union(
        v.literal("pending"),
        v.literal("confirmed"),
        v.literal("done"),
        v.literal("answered"),
        v.literal("closed"),
      ),
      createdAt: v.number(), // epoch ms
      updatedAt: v.optional(v.number()), // epoch ms of last status change
    }).index("by_email", ["email"]),

    // Blog articles shown on the /blog pages. Content is stored in both
    // languages so the site's EN/FA toggle applies to articles too.
    posts: defineTable({
      title: v.string(), // English title
      titleFa: v.string(), // Farsi title
      slug: v.string(), // URL slug, e.g. "building-kelidban"
      excerpt: v.string(), // English summary
      excerptFa: v.string(), // Farsi summary
      content: v.string(), // English body (paragraphs split on blank lines)
      contentFa: v.string(), // Farsi body
      coverImage: v.optional(v.string()), // URL or /assets/ path
      tag: v.string(), // category, e.g. "AI / NLP"
      author: v.string(), // display name of the writer
      publishedAt: v.number(), // epoch ms
      status: v.optional(postStatusValidator), // draft | published | scheduled
      scheduledAt: v.optional(v.number()), // epoch ms to auto-publish (virtual)
      tags: v.optional(v.array(v.string())), // extra labels
      seoTitle: v.optional(v.string()), // meta title
      seoDescription: v.optional(v.string()), // meta description
      focusKeyword: v.optional(v.string()), // SEO focus keyword
      ogTitle: v.optional(v.string()), // open graph title
      ogDescription: v.optional(v.string()), // open graph description
      ogImage: v.optional(v.string()), // open graph image
      canonicalUrl: v.optional(v.string()), // canonical URL
      updatedAt: v.optional(v.number()), // epoch ms of last edit
    })
      .index("by_slug", ["slug"])
      .index("by_publishedAt", ["publishedAt"])
      // Public reads want published posts newest first without scanning drafts.
      .index("by_status_publishedAt", ["status", "publishedAt"]),

    // Newsletter subscribers collected from the blog. Deduplicated by email.
    subscribers: defineTable({
      email: v.string(), // lowercase, trimmed email
      source: v.optional(v.string()), // where the signup happened: "blog" | "blog-post"
      createdAt: v.number(), // epoch ms
    }).index("by_email", ["email"]),

    // One-way emails sent by the admin from the panel (logging only).
    emailLogs: defineTable({
      toEmail: v.string(), // recipient
      toName: v.optional(v.string()), // recipient display name
      subject: v.string(), // email subject
      body: v.string(), // email body (plain text)
      status: v.union(v.literal("sent"), v.literal("failed")),
      error: v.optional(v.string()), // provider error when failed
      relatedType: v.optional(v.string()), // e.g. "inquiry" | "consultation" | "subscriber"
      relatedId: v.optional(v.string()), // id of the request this email relates to
      sentAt: v.number(), // epoch ms
    }),

    // Admin password-login sessions. The bearer token is issued by
    // admin.loginWithPassword and kept client-side in localStorage; it is sent
    // with every admin request so the panel guards can recognize the session.
    adminSessions: defineTable({
      token: v.string(), // random bearer token (crypto.randomUUID)
      username: v.string(), // admin username this session belongs to
      createdAt: v.number(), // epoch ms
      expiresAt: v.number(), // epoch ms — sessions are valid until this time
    })
      .index("by_token", ["token"])
      .index("by_username", ["username"]),

    // Failed admin login attempts, keyed by the username that was tried.
    // admin.loginWithPassword is a public mutation, so without this counter the
    // panel would be open to unlimited password guessing. Keying on the
    // attempted username (rather than the configured one) means a stranger
    // spraying random usernames cannot lock the real admin out.
    adminLoginAttempts: defineTable({
      key: v.string(), // lowercased username the attempt was made against
      failures: v.number(), // consecutive failures in the current window
      lastFailedAt: v.number(), // epoch ms of the most recent failure
      lockedUntil: v.optional(v.number()), // epoch ms; set once failures hit the cap
    }).index("by_key", ["key"]),

    // Client testimonials shown on the landing page. Managed from /admin.
    testimonials: defineTable({
      name: v.string(), // client name
      role: v.optional(v.string()), // job title / company
      avatar: v.optional(v.string()), // photo URL or /assets/ path
      quote: v.string(), // the testimonial text
      rating: v.optional(v.number()), // 1..5 stars
      projectUrl: v.optional(v.string()), // optional link to the related work
      status: v.optional(v.union(v.literal("draft"), v.literal("published"))),
      sortOrder: v.optional(v.number()), // display order on the site
      updatedAt: v.optional(v.number()), // epoch ms of last edit
    }).index("by_status", ["status"]),

    // Sliding-window counters for public mutation rate limiting, keyed by
    // bucket (e.g. "inquiries:create") + client IP + window start. Rate-limit
    // logic lives in rateLimit.ts; the pure arithmetic is unit-tested there.
    rateLimitCounters: defineTable({
      bucket: v.string(), // which rate limit this counter belongs to
      key: v.string(), // per-bucket dimension, e.g. the client IP
      windowStart: v.number(), // epoch ms the current window opened
      count: v.number(), // calls observed inside this window
    })
      .index("by_bucket_key", ["bucket", "key"])
      .index("by_windowStart", ["windowStart"]),

    // tableName: defineTable({
    //   ...
    //   // table fields
    // }).index("by_field", ["field"])
  },
  {
    // Reject writes whose shape doesn't match the tables above, instead of
    // storing them and letting the mismatch surface later as a read-time crash
    // in the admin panel. `convex dev`/`deploy` also checks existing documents
    // against the schema on push, so drift is caught before it ships.
    schemaValidation: true,
  },
);

export default schema;
