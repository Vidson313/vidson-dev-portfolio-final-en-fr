import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  CalendarClock,
  Eye,
  FileText,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  published: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  scheduled: "bg-amber-500/15 text-amber-300 border-amber-500/30",
};

function formatDate(ms: number) {
  return new Date(ms).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

/**
 * Blog post index. Writing happens on its own route (AdminPostEditor) rather
 * than in a dialog, so only the destructive confirm is still modal here.
 */
export default function AdminPosts() {
  const { t } = useLang();
  const posts = useQuery(api.adminPosts.list, {
    token: getAdminToken() ?? undefined,
  });
  const removePost = useMutation(api.adminPosts.remove);

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removePost({
        id: deleteTarget as Id<"posts">,
        token: getAdminToken() ?? undefined,
      });
      toast.success(t("admin.common.deleted"));
    } catch (error) {
      console.error("Failed to delete post:", error);
      toast.error(t("admin.common.deleteFailed"));
    } finally {
      setDeleteTarget(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="flex flex-wrap items-end justify-between gap-4"
      >
        <div>
          <p className="text-sm font-medium text-orange-400">
            {t("admin.title")} <span className="mx-2 text-zinc-600">/</span>
            <span className="text-zinc-500">{t("admin.posts.title")}</span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
            {t("admin.posts.title")}
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            {t("admin.posts.subtitle")}
          </p>
        </div>
        <Button
          asChild
          className="inline-flex h-10 items-center gap-2 rounded-full bg-white text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
        >
          <Link to="/admin/posts/new">
            <Plus className="size-4" />
            {t("admin.posts.newPost")}
          </Link>
        </Button>
      </motion.div>

      {posts === undefined ? (
        <div className="flex items-center justify-center gap-2 py-24 text-zinc-500">
          <Loader2 className="size-5 animate-spin" />
          <span className="text-sm">{t("admin.common.loading")}</span>
        </div>
      ) : posts.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-zinc-900/40 py-24 text-center">
          <FileText className="mx-auto size-10 text-zinc-600" />
          <p className="mt-4 text-sm text-zinc-400">
            {t("admin.posts.noPosts")}
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {posts.map((post, i) => (
            <motion.div
              key={post._id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.04 * i }}
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/40 p-4 transition-colors hover:border-white/20 sm:flex-nowrap"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="truncate text-sm font-semibold text-white">
                    {post.title}
                  </h3>
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${STATUS_STYLES[post.status ?? "published"] ?? STATUS_STYLES.published}`}
                  >
                    {t(
                      `admin.status.${post.status === "scheduled" ? "scheduled" : post.status === "draft" ? "draft" : "published"}`,
                    )}
                  </span>
                  {post.status === "scheduled" && post.scheduledAt && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-300/80">
                      <CalendarClock className="size-3" />
                      {formatDate(post.scheduledAt)}
                    </span>
                  )}
                </div>
                <p className="mt-1 truncate text-xs text-zinc-500">
                  /blog/{post.slug} · {post.tag} · {formatDate(post.publishedAt)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                {post.status !== "draft" && (
                  <a
                    href={`/blog/${post.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-orange-500/40 hover:text-orange-300"
                    aria-label="View"
                  >
                    <Eye className="size-4" />
                  </a>
                )}
                <Link
                  to={`/admin/posts/${post._id}/edit`}
                  className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-orange-500/40 hover:text-orange-300"
                  aria-label={t("admin.common.edit")}
                >
                  <Pencil className="size-4" />
                </Link>
                <button
                  type="button"
                  onClick={() => setDeleteTarget(post._id)}
                  className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-300"
                  aria-label={t("admin.common.delete")}
                >
                  <Trash2 className="size-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Delete confirm */}
      <AlertDialog
        open={deleteTarget !== null}
        onOpenChange={(v) => !v && setDeleteTarget(null)}
      >
        <AlertDialogContent className="border-white/10 bg-zinc-950 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("admin.common.delete")}?</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              {t("admin.common.confirmDelete")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="border-white/10 bg-transparent text-zinc-300 hover:bg-white/10">
              {t("admin.common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={() => void handleDelete()}
              className="rounded-full bg-red-500 text-white hover:bg-red-600"
            >
              {t("admin.common.delete")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
