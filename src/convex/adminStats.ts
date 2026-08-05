import { query } from "./_generated/server";
import { api } from "./_generated/api";
import { v } from "convex/values";

/** One-glance site statistics for the admin dashboard overview. */
export const overview = query({
  args: { token: v.optional(v.string()) },
  handler: async (ctx, { token }) => {
    const me = await ctx.runQuery(api.admin.me, { token: token ?? undefined });
    if (!me.isAdmin) throw new Error("admin_only");

    const [posts, projects, subscribers, consultations, inquiries] =
      await Promise.all([
        ctx.db.query("posts").collect(),
        ctx.db.query("projects").collect(),
        ctx.db.query("subscribers").collect(),
        ctx.db.query("consultations").collect(),
        ctx.db.query("projectInquiries").collect(),
      ]);

    const publishedPosts = posts.filter(
      (p) => p.status === undefined || p.status === "published",
    ).length;
    const scheduledPosts = posts.filter((p) => p.status === "scheduled").length;
    const draftPosts = posts.filter((p) => p.status === "draft").length;
    const publishedProjects = projects.filter(
      (p) => p.status !== "draft",
    ).length;
    const newRequests =
      inquiries.filter((i) => i.status === "new").length +
      consultations.filter((c) => c.status === "pending").length;

    return {
      totalPosts: posts.length,
      publishedPosts,
      draftPosts,
      scheduledPosts,
      totalProjects: projects.length,
      publishedProjects,
      subscribers: subscribers.length,
      consultations: consultations.length,
      inquiries: inquiries.length,
      newRequests,
    };
  },
});
