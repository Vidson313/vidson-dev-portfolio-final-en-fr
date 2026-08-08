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
  ChevronDown,
  ChevronUp,
  Eye,
  FolderKanban,
  Loader2,
  Pencil,
  Plus,
  Trash2,
} from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router";
import { toast } from "sonner";

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  published: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

/**
 * Project index and ordering. Editing happens on its own route
 * (AdminProjectEditor); only the destructive confirm is still modal here.
 */
export default function AdminProjects() {
  const { t } = useLang();
  const projects = useQuery(api.adminProjects.list, {
    token: getAdminToken() ?? undefined,
  });
  const removeProject = useMutation(api.adminProjects.remove);
  const moveProject = useMutation(api.adminProjects.move);
  const backfillSlugs = useMutation(api.adminProjects.backfillSlugs);

  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Give legacy seeded projects URL slugs once.
  useEffect(() => {
    if (projects !== undefined) {
      void backfillSlugs({ token: getAdminToken() ?? undefined });
    }
  }, [projects, backfillSlugs]);

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await removeProject({
        id: deleteTarget as Id<"projects">,
        token: getAdminToken() ?? undefined,
      });
      toast.success(t("admin.common.deleted"));
    } catch (error) {
      console.error("Failed to delete project:", error);
      toast.error(t("admin.common.deleteFailed"));
    } finally {
      setDeleteTarget(null);
    }
  };

  const handleMove = async (id: string, direction: "up" | "down") => {
    try {
      await moveProject({
        id: id as Id<"projects">,
        direction,
        token: getAdminToken() ?? undefined,
      });
    } catch (error) {
      console.error("Failed to reorder project:", error);
      toast.error(t("admin.common.saveFailed"));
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
            <span className="text-zinc-500">{t("admin.projects.title")}</span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
            {t("admin.projects.title")}
          </h1>
          <p className="mt-2 text-sm text-zinc-400">
            {t("admin.projects.subtitle")}
          </p>
        </div>
        <Button
          asChild
          className="inline-flex h-10 items-center gap-2 rounded-full bg-white text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
        >
          <Link to="/admin/projects/new">
            <Plus className="size-4" />
            {t("admin.projects.newProject")}
          </Link>
        </Button>
      </motion.div>

      {projects === undefined ? (
        <div className="flex items-center justify-center gap-2 py-24 text-zinc-500">
          <Loader2 className="size-5 animate-spin" />
          <span className="text-sm">{t("admin.common.loading")}</span>
        </div>
      ) : projects.length === 0 ? (
        <div className="rounded-2xl border border-white/10 bg-zinc-900/40 py-24 text-center">
          <FolderKanban className="mx-auto size-10 text-zinc-600" />
          <p className="mt-4 text-sm text-zinc-400">
            {t("admin.projects.noProjects")}
          </p>
        </div>
      ) : (
        <>
          <p className="text-xs text-zinc-600">
            {t("admin.projects.orderHint")}
          </p>
          <div className="flex flex-col gap-3">
            {projects.map((project, i) => (
              <motion.div
                key={project._id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.04 * i }}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-zinc-900/40 p-4 transition-colors hover:border-white/20 sm:flex-nowrap"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <div className="flex shrink-0 flex-col">
                    <button
                      type="button"
                      disabled={i === 0}
                      onClick={() => void handleMove(project._id, "up")}
                      className="flex size-6 items-center justify-center rounded text-zinc-500 transition-colors hover:text-orange-300 disabled:opacity-25"
                      aria-label="Move up"
                    >
                      <ChevronUp className="size-4" />
                    </button>
                    <button
                      type="button"
                      disabled={i === projects.length - 1}
                      onClick={() => void handleMove(project._id, "down")}
                      className="flex size-6 items-center justify-center rounded text-zinc-500 transition-colors hover:text-orange-300 disabled:opacity-25"
                      aria-label="Move down"
                    >
                      <ChevronDown className="size-4" />
                    </button>
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="truncate text-sm font-semibold text-white">
                        {project.title}
                      </h3>
                      <span
                        className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${STATUS_STYLES[project.status ?? "published"] ?? STATUS_STYLES.published}`}
                      >
                        {t(
                          `admin.status.${project.status === "draft" ? "draft" : "published"}`,
                        )}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {project.slug ? `/projects/${project.slug}` : "—"} ·{" "}
                      {project.tag}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  {project.slug && (
                    <a
                      href={`/projects/${project.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-orange-500/40 hover:text-orange-300"
                      aria-label="View"
                    >
                      <Eye className="size-4" />
                    </a>
                  )}
                  <Link
                    to={`/admin/projects/${project._id}/edit`}
                    className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-orange-500/40 hover:text-orange-300"
                    aria-label={t("admin.common.edit")}
                  >
                    <Pencil className="size-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(project._id)}
                    className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-300"
                    aria-label={t("admin.common.delete")}
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </>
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
