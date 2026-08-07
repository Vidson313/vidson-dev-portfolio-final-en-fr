import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { toast } from "sonner";

type ProjectStatus = "draft" | "published";

const EMPTY_FORM = {
  title: "",
  tag: "",
  slug: "",
  status: "published" as ProjectStatus,
  image: "",
  gallery: "",
  technologies: "",
  description: "",
  overview: "",
  goal: "",
  challenges: "",
  solution: "",
  features: "",
  results: "",
  demoUrl: "",
  repoUrl: "",
  seoTitle: "",
  seoDescription: "",
  ogImage: "",
  canonicalUrl: "",
};

type FormState = typeof EMPTY_FORM;

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  published: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

export default function AdminProjects() {
  const { t } = useLang();
  const projects = useQuery(api.adminProjects.list, {
    token: getAdminToken() ?? undefined,
  });
  const createProject = useMutation(api.adminProjects.create);
  const updateProject = useMutation(api.adminProjects.update);
  const removeProject = useMutation(api.adminProjects.remove);
  const moveProject = useMutation(api.adminProjects.move);
  const backfillSlugs = useMutation(api.adminProjects.backfillSlugs);

  type ProjectFields = Omit<Parameters<typeof updateProject>[0], "id"> & {
    title: string;
  };

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  // Give legacy seeded projects URL slugs once.
  useEffect(() => {
    if (projects !== undefined) {
      void backfillSlugs({ token: getAdminToken() ?? undefined });
    }
  }, [projects, backfillSlugs]);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (project: NonNullable<typeof projects>[number]) => {
    setEditingId(project._id);
    setForm({
      title: project.title,
      tag: project.tag,
      slug: project.slug ?? "",
      status: project.status ?? "published",
      image: project.image ?? "",
      gallery: (project.gallery ?? []).join("\n"),
      technologies: (project.technologies ?? []).join(", "),
      description: project.description,
      overview: project.overview ?? "",
      goal: project.goal ?? "",
      challenges: project.challenges ?? "",
      solution: project.solution ?? "",
      features: (project.features ?? []).join("\n"),
      results: project.results ?? "",
      demoUrl: project.link ?? "",
      repoUrl: project.repoUrl ?? "",
      seoTitle: project.seoTitle ?? "",
      seoDescription: project.seoDescription ?? "",
      ogImage: project.ogImage ?? "",
      canonicalUrl: project.canonicalUrl ?? "",
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error("Title is required.");
      return;
    }
    setSaving(true);
    const payload: ProjectFields = {
      title: form.title.trim(),
      tag: form.tag.trim(),
      slug: form.slug.trim() || undefined,
      status: form.status,
      image: form.image.trim() || undefined,
      gallery: form.gallery.split("\n").map((s) => s.trim()).filter(Boolean),
      technologies: form.technologies.split(",").map((s) => s.trim()).filter(Boolean),
      description: form.description.trim(),
      overview: form.overview.trim() || undefined,
      goal: form.goal.trim() || undefined,
      challenges: form.challenges.trim() || undefined,
      solution: form.solution.trim() || undefined,
      features: form.features.split("\n").map((s) => s.trim()).filter(Boolean),
      results: form.results.trim() || undefined,
      link: form.demoUrl.trim() || undefined,
      repoUrl: form.repoUrl.trim() || undefined,
      seoTitle: form.seoTitle.trim() || undefined,
      seoDescription: form.seoDescription.trim() || undefined,
      ogImage: form.ogImage.trim() || undefined,
      canonicalUrl: form.canonicalUrl.trim() || undefined,
    };
    const token = getAdminToken() ?? undefined;
    try {
      if (editingId) {
        await updateProject({ id: editingId as Id<"projects">, ...payload, token });
        toast.success(t("admin.projects.saved"));
      } else {
        await createProject({ ...payload, token });
        toast.success(t("admin.projects.created"));
      }
      setOpen(false);
    } catch (error) {
      console.error("Failed to save project:", error);
      const message = error instanceof Error ? error.message : "";
      if (message === "slug_taken") toast.error(t("admin.projects.slugTaken"));
      else toast.error(t("admin.common.saved") + " ✗");
    } finally {
      setSaving(false);
    }
  };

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
      toast.error(t("admin.common.saved") + " ✗");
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
      toast.error(t("admin.common.saved") + " ✗");
    }
  };

  const inputClass =
    "h-10 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";
  const textareaClass =
    "min-h-24 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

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
          <p className="mt-2 text-sm text-zinc-400">{t("admin.projects.subtitle")}</p>
        </div>
        <Button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-white text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
        >
          <Plus className="size-4" />
          {t("admin.projects.newProject")}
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
          <p className="mt-4 text-sm text-zinc-400">{t("admin.projects.noProjects")}</p>
        </div>
      ) : (
        <>
          <p className="text-xs text-zinc-600">{t("admin.projects.orderHint")}</p>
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
                      onClick={() => handleMove(project._id, "up")}
                      className="flex size-6 items-center justify-center rounded text-zinc-500 transition-colors hover:text-orange-300 disabled:opacity-25"
                      aria-label="Move up"
                    >
                      <ChevronUp className="size-4" />
                    </button>
                    <button
                      type="button"
                      disabled={i === projects.length - 1}
                      onClick={() => handleMove(project._id, "down")}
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
                        {t(`admin.status.${project.status === "draft" ? "draft" : "published"}`)}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-xs text-zinc-500">
                      {project.slug ? `/projects/${project.slug}` : "—"} · {project.tag}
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
                  <button
                    type="button"
                    onClick={() => openEdit(project)}
                    className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-orange-500/40 hover:text-orange-300"
                    aria-label={t("admin.common.edit")}
                  >
                    <Pencil className="size-4" />
                  </button>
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

      {/* Create / edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto border-white/10 bg-zinc-950 text-white">
          <DialogHeader>
            <DialogTitle>
              {editingId ? t("admin.projects.editProject") : t("admin.projects.newProject")}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              {t("admin.projects.subtitle")}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.title")}</Label>
                <Input value={form.title} onChange={(e) => set("title", e.target.value)} className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.tag")}</Label>
                <Input value={form.tag} onChange={(e) => set("tag", e.target.value)} className={inputClass} placeholder="React / Node.js" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.slug")}</Label>
                <Input value={form.slug} onChange={(e) => set("slug", e.target.value)} className={inputClass} dir="ltr" placeholder="my-project" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.status")}</Label>
                <Select value={form.status} onValueChange={(v) => set("status", v as ProjectStatus)}>
                  <SelectTrigger className={`${inputClass} data-[placeholder]:text-zinc-500`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-zinc-950 text-white">
                    <SelectItem value="published">{t("admin.status.published")}</SelectItem>
                    <SelectItem value="draft">{t("admin.status.draft")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.image")}</Label>
                <Input value={form.image} onChange={(e) => set("image", e.target.value)} className={inputClass} dir="ltr" placeholder="/assets/cover.png" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.technologies")}</Label>
                <Input value={form.technologies} onChange={(e) => set("technologies", e.target.value)} className={inputClass} placeholder="Python, React, SQLite" />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">{t("admin.projects.fields.gallery")}</Label>
              <Textarea value={form.gallery} onChange={(e) => set("gallery", e.target.value)} className={`${textareaClass} min-h-16 font-mono text-xs`} dir="ltr" />
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">{t("admin.projects.fields.description")}</Label>
              <Textarea value={form.description} onChange={(e) => set("description", e.target.value)} className={`${textareaClass} min-h-16`} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.overview")}</Label>
                <Textarea value={form.overview} onChange={(e) => set("overview", e.target.value)} className={`${textareaClass} min-h-20`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.goal")}</Label>
                <Textarea value={form.goal} onChange={(e) => set("goal", e.target.value)} className={`${textareaClass} min-h-20`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.challenges")}</Label>
                <Textarea value={form.challenges} onChange={(e) => set("challenges", e.target.value)} className={`${textareaClass} min-h-20`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.solution")}</Label>
                <Textarea value={form.solution} onChange={(e) => set("solution", e.target.value)} className={`${textareaClass} min-h-20`} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.features")}</Label>
                <Textarea value={form.features} onChange={(e) => set("features", e.target.value)} className={`${textareaClass} min-h-20`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.results")}</Label>
                <Textarea value={form.results} onChange={(e) => set("results", e.target.value)} className={`${textareaClass} min-h-20`} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.demoUrl")}</Label>
                <Input value={form.demoUrl} onChange={(e) => set("demoUrl", e.target.value)} className={inputClass} dir="ltr" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.projects.fields.repoUrl")}</Label>
                <Input value={form.repoUrl} onChange={(e) => set("repoUrl", e.target.value)} className={inputClass} dir="ltr" />
              </div>
            </div>

            {/* SEO */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <h3 className="text-sm font-semibold text-white">
                {t("admin.projects.seo.title")}
                <span className="ms-2 text-[10px] font-normal text-zinc-600">
                  ({t("admin.projects.seo.optional")})
                </span>
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.projects.seo.metaTitle")}</Label>
                  <Input value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className={inputClass} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.projects.seo.metaDescription")}</Label>
                  <Input value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} className={inputClass} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.projects.seo.ogImage")}</Label>
                  <Input value={form.ogImage} onChange={(e) => set("ogImage", e.target.value)} className={inputClass} dir="ltr" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.projects.seo.canonicalUrl")}</Label>
                  <Input value={form.canonicalUrl} onChange={(e) => set("canonicalUrl", e.target.value)} className={inputClass} dir="ltr" />
                </div>
              </div>
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setOpen(false)}
              className="text-zinc-300 hover:bg-white/10 hover:text-white"
            >
              {t("admin.common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={handleSave}
              disabled={saving}
              className="rounded-full bg-white text-black hover:bg-white/90"
            >
              {saving ? <Loader2 className="size-4 animate-spin" /> : t("admin.common.save")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirm */}
      <AlertDialog open={deleteTarget !== null} onOpenChange={(v) => !v && setDeleteTarget(null)}>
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
              onClick={handleDelete}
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
