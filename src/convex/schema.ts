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
      status: v.union(
        v.literal("new"),
        v.literal("in_review"),
        v.literal("completed"),
      ), // lifecycle status of the brief
      createdAt: v.number(), // epoch ms
    })
      .index("by_email", ["email"])
      .index("by_status", ["status"]),

    // Portfolio projects shown on the /projects page.
    projects: defineTable({
      title: v.string(),
      tag: v.string(),
      description: v.string(),
      image: v.optional(v.string()), // URL or /assets/ path
      link: v.optional(v.string()), // optional live link
      featured: v.optional(v.boolean()),
    }).index("by_featured", ["featured"]),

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
      ),
      createdAt: v.number(), // epoch ms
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
    })
      .index("by_slug", ["slug"])
      .index("by_publishedAt", ["publishedAt"]),

    // Newsletter subscribers collected from the blog. Deduplicated by email.
    subscribers: defineTable({
      email: v.string(), // lowercase, trimmed email
      source: v.optional(v.string()), // where the signup happened: "blog" | "blog-post"
      createdAt: v.number(), // epoch ms
    }).index("by_email", ["email"]),

    // tableName: defineTable({
    //   ...
    //   // table fields
    // }).index("by_field", ["field"])
  },
  {
    schemaValidation: false,
  },
);

export default schema;
