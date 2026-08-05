import { api } from "@/convex/_generated/api";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BookOpen,
  CalendarCheck,
  FileText,
  FolderKanban,
  Inbox,
  Loader2,
  Mail,
  Plus,
} from "lucide-react";
import { Link } from "react-router";

function formatDate(ms: number, lang: "en" | "fa") {
  return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : "en-US", {
    month: "short",
    day: "numeric",
  }).format(new Date(ms));
}

const STATUS_STYLES: Record<string, string> = {
  new: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  in_review: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  answered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  closed: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  completed: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  pending: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  confirmed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  done: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
};

export default function AdminDashboard() {
  const { t, lang } = useLang();
  const adminToken = getAdminToken() ?? undefined;
  const stats = useQuery(api.adminStats.overview, { token: adminToken });
  const inquiries = useQuery(api.adminRequests.listInquiries, {
    token: adminToken,
  });
  const consultations = useQuery(api.adminRequests.listConsultations, {
    token: adminToken,
  });

  const recent = [
    ...(inquiries ?? []).map((i) => ({
      id: i._id,
      email: i.email,
      subject: i.service,
      message: i.message,
      status: i.status,
      createdAt: i.createdAt,
      type: "inquiry" as const,
    })),
    ...(consultations ?? []).map((c) => ({
      id: c._id,
      email: c.email,
      subject: `${c.topic} — ${c.date} ${c.time}`,
      message: c.topic,
      status: c.status,
      createdAt: c.createdAt,
      type: "consultation" as const,
    })),
  ]
    .sort((a, b) => b.createdAt - a.createdAt)
    .slice(0, 5);

  const cards = stats
    ? [
        { label: t("admin.overview.totalPosts"), value: stats.totalPosts, icon: BookOpen, accent: "text-orange-400 bg-orange-500/10", sub: `${stats.publishedPosts} ${t("admin.status.published").toLowerCase()} · ${stats.draftPosts} ${t("admin.status.draft").toLowerCase()} · ${stats.scheduledPosts} ${t("admin.status.scheduled").toLowerCase()}` },
        { label: t("admin.overview.totalProjects"), value: stats.totalProjects, icon: FolderKanban, accent: "text-amber-400 bg-amber-500/10", sub: `${stats.publishedProjects} ${t("admin.status.published").toLowerCase()}` },
        { label: t("admin.overview.subscribers"), value: stats.subscribers, icon: Mail, accent: "text-emerald-400 bg-emerald-500/10", sub: t("admin.overview.newRequests") },
        { label: t("admin.overview.consultations"), value: stats.consultations, icon: CalendarCheck, accent: "text-sky-400 bg-sky-500/10", sub: t("admin.overview.inquiries") },
        { label: t("admin.overview.inquiries"), value: stats.inquiries, icon: FileText, accent: "text-violet-400 bg-violet-500/10", sub: `${stats.newRequests} ${t("admin.status.new").toLowerCase()}` },
      ]
    : [];

  if (stats === undefined) {
    return (
      <div className="flex items-center justify-center gap-2 py-32 text-zinc-500">
        <Loader2 className="size-5 animate-spin" />
        <span className="text-sm">{t("admin.common.loading")}</span>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-sm font-medium text-orange-400">
          {t("admin.title")} <span className="mx-2 text-zinc-600">/</span>
          <span className="text-zinc-500">{t("admin.nav.overview")}</span>
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
          {t("admin.overview.welcome")}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">
          {t("admin.overview.subtitle")}
        </p>
      </motion.div>

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {cards.map((card, i) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.05 * i }}
            className="rounded-2xl border border-white/10 bg-zinc-900/40 p-5"
          >
            <div className={`flex size-10 items-center justify-center rounded-xl ${card.accent}`}>
              <card.icon className="size-5" />
            </div>
            <p className="mt-4 text-3xl font-bold text-white">{card.value}</p>
            <p className="mt-1 text-sm text-zinc-400">{card.label}</p>
            <p className="mt-2 text-[11px] text-zinc-600">{card.sub}</p>
          </motion.div>
        ))}
      </div>

      {/* Quick actions + recent requests */}
      <div className="grid gap-6 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.25 }}
          className="flex flex-col gap-3 rounded-2xl border border-white/10 bg-zinc-900/40 p-6 lg:col-span-2"
        >
          <h2 className="text-lg font-semibold text-white">
            {t("admin.overview.quickActions")}
          </h2>
          <Link
            to="/admin/posts"
            className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3.5 text-sm text-zinc-300 transition-all hover:border-orange-500/40 hover:text-orange-200"
          >
            <span className="flex items-center gap-3">
              <Plus className="size-4 text-orange-400" />
              {t("admin.overview.newPost")}
            </span>
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
          <Link
            to="/admin/projects"
            className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3.5 text-sm text-zinc-300 transition-all hover:border-orange-500/40 hover:text-orange-200"
          >
            <span className="flex items-center gap-3">
              <Plus className="size-4 text-orange-400" />
              {t("admin.overview.newProject")}
            </span>
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
          <Link
            to="/admin/requests"
            className="group flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3.5 text-sm text-zinc-300 transition-all hover:border-orange-500/40 hover:text-orange-200"
          >
            <span className="flex items-center gap-3">
              <Inbox className="size-4 text-orange-400" />
              {t("admin.overview.viewAll")}
            </span>
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, delay: 0.3 }}
          className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6 lg:col-span-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              {t("admin.overview.recentRequests")}
            </h2>
            <Link
              to="/admin/requests"
              className="text-xs font-medium text-orange-300 transition-colors hover:text-orange-200"
            >
              {t("admin.overview.viewAll")}
            </Link>
          </div>

          {recent.length === 0 ? (
            <p className="py-14 text-center text-sm text-zinc-500">
              {t("admin.overview.noRequests")}
            </p>
          ) : (
            <ul className="mt-4 flex flex-col divide-y divide-white/5">
              {recent.map((req) => (
                <li key={req.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {req.subject}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">
                      {req.email} · {formatDate(req.createdAt, lang)}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${STATUS_STYLES[req.status] ?? STATUS_STYLES.new}`}
                  >
                    {t(`admin.status.${req.status === "in_review" ? "inReview" : req.status === "pending" ? "pending" : req.status === "confirmed" ? "confirmed" : req.status === "done" ? "done" : req.status === "answered" ? "answered" : req.status === "closed" ? "closed" : req.status === "completed" ? "done" : "new"}`)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </motion.div>
      </div>
    </div>
  );
}
