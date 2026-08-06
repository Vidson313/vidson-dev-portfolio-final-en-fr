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
import { CalendarClock, Eye, FileText, Loader2, Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type PostStatus = "draft" | "published" | "scheduled";

const EMPTY_FORM = {
  title: "",
  titleFa: "",
  slug: "",
  tag: "",
  status: "draft" as PostStatus,
  scheduledAt: "",
  coverImage: "",
  tags: "",
  excerpt: "",
  excerptFa: "",
  content: "",
  contentFa: "",
  seoTitle: "",
  seoDescription: "",
  focusKeyword: "",
  ogTitle: "",
  ogDescription: "",
  ogImage: "",
  canonicalUrl: "",
};

type FormState = typeof EMPTY_FORM;

const STATUS_STYLES: Record<string, string> = {
  draft: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  published: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  scheduled: "bg-amber-500/15 text-amber-300 border-amber-500/30",
};

function toLocalInput(ms?: number) {
  if (!ms) return "";
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function formatDate(ms: number) {
  return new Date(ms).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function AdminPosts() {
  const { t } = useLang();
  const posts = useQuery(api.adminPosts.list, {
    token: getAdminToken() ?? undefined,
  });
  const createPost = useMutation(api.adminPosts.create);
  const updatePost = useMutation(api.adminPosts.update);
  const removePost = useMutation(api.adminPosts.remove);

  type PostFields = Omit<Parameters<typeof updatePost>[0], "id"> & {
    title: string;
    titleFa: string;
  };

  const [open, setOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const openNew = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setOpen(true);
  };

  const openEdit = (post: NonNullable<typeof posts>[number]) => {
    setEditingId(post._id);
    setForm({
      title: post.title,
      titleFa: post.titleFa,
      slug: post.slug,
      tag: post.tag,
      status: post.status ?? "draft",
      scheduledAt: toLocalInput(post.scheduledAt ?? post.publishedAt),
      coverImage: post.coverImage ?? "",
      tags: (post.tags ?? []).join(", "),
      excerpt: post.excerpt,
      excerptFa: post.excerptFa,
      content: post.content,
      contentFa: post.contentFa,
      seoTitle: post.seoTitle ?? "",
      seoDescription: post.seoDescription ?? "",
      focusKeyword: post.focusKeyword ?? "",
      ogTitle: post.ogTitle ?? "",
      ogDescription: post.ogDescription ?? "",
      ogImage: post.ogImage ?? "",
      canonicalUrl: post.canonicalUrl ?? "",
    });
    setOpen(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.titleFa.trim()) {
      toast.error("Title is required in both languages.");
      return;
    }
    setSaving(true);
    const payload: PostFields = {
      title: form.title.trim(),
      titleFa: form.titleFa.trim(),
      slug: form.slug.trim(),
      excerpt: form.excerpt.trim(),
      excerptFa: form.excerptFa.trim(),
      content: form.content.trim(),
      contentFa: form.contentFa.trim(),
      tag: form.tag.trim(),
      status: form.status,
      scheduledAt:
        form.status === "scheduled" && form.scheduledAt
          ? new Date(form.scheduledAt).getTime()
          : undefined,
      coverImage: form.coverImage.trim() || undefined,
      tags: form.tags.split(",").map((s) => s.trim()).filter(Boolean),
      seoTitle: form.seoTitle.trim() || undefined,
      seoDescription: form.seoDescription.trim() || undefined,
      focusKeyword: form.focusKeyword.trim() || undefined,
      ogTitle: form.ogTitle.trim() || undefined,
      ogDescription: form.ogDescription.trim() || undefined,
      ogImage: form.ogImage.trim() || undefined,
      canonicalUrl: form.canonicalUrl.trim() || undefined,
    };
    const token = getAdminToken() ?? undefined;
    try {
      if (editingId) {
        await updatePost({ id: editingId as Id<"posts">, ...payload, token });
        toast.success(t("admin.posts.saved"));
      } else {
        await createPost({ ...payload, token });
        toast.success(t("admin.posts.created"));
      }
      setOpen(false);
    } catch (error) {
      console.error("Failed to save post:", error);
      const message = error instanceof Error ? error.message : "";
      if (message === "slug_taken") toast.error(t("admin.posts.slugTaken"));
      else if (message === "slug_required") toast.error(t("admin.posts.slugRequired"));
      else toast.error(t("admin.common.saved") + " ✗");
    } finally {
      setSaving(false);
    }
  };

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
      toast.error(t("admin.common.saved") + " ✗");
    } finally {
      setDeleteTarget(null);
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
            <span className="text-zinc-500">{t("admin.posts.title")}</span>
          </p>
          <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
            {t("admin.posts.title")}
          </h1>
          <p className="mt-2 text-sm text-zinc-400">{t("admin.posts.subtitle")}</p>
        </div>
        <Button
          type="button"
          onClick={openNew}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-white text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90"
        >
          <Plus className="size-4" />
          {t("admin.posts.newPost")}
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
          <p className="mt-4 text-sm text-zinc-400">{t("admin.posts.noPosts")}</p>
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
                    {t(`admin.status.${post.status === "scheduled" ? "scheduled" : post.status === "draft" ? "draft" : "published"}`)}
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
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-orange-500/40 hover:text-orange-300"
                  aria-label={t("admin.common.edit")}
                >
                  <Pencil className="size-4" />
                </button>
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

      {/* Create / edit dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[88vh] max-w-2xl overflow-y-auto border-white/10 bg-zinc-950 text-white">
          <DialogHeader>
            <DialogTitle>
              {editingId ? t("admin.posts.editPost") : t("admin.posts.newPost")}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              {t("admin.posts.subtitle")}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.posts.fields.title")}</Label>
                <Input value={form.title} onChange={(e) => set("title", e.target.value)} className={inputClass} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.posts.fields.titleFa")}</Label>
                <Input value={form.titleFa} onChange={(e) => set("titleFa", e.target.value)} className={inputClass} dir="rtl" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.posts.fields.slug")}</Label>
                <Input value={form.slug} onChange={(e) => set("slug", e.target.value)} className={inputClass} dir="ltr" placeholder="my-article" />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.posts.fields.tag")}</Label>
                <Input value={form.tag} onChange={(e) => set("tag", e.target.value)} className={inputClass} />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.posts.fields.status")}</Label>
                <Select value={form.status} onValueChange={(v) => set("status", v as PostStatus)}>
                  <SelectTrigger className={`${inputClass} data-[placeholder]:text-zinc-500`}>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-zinc-950 text-white">
                    <SelectItem value="draft">{t("admin.status.draft")}</SelectItem>
                    <SelectItem value="published">{t("admin.status.published")}</SelectItem>
                    <SelectItem value="scheduled">{t("admin.status.scheduled")}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.status === "scheduled" && (
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.posts.fields.scheduledAt")}</Label>
                  <Input
                    type="datetime-local"
                    value={form.scheduledAt}
                    onChange={(e) => set("scheduledAt", e.target.value)}
                    className={`${inputClass} [color-scheme:dark]`}
                  />
                </div>
              )}
              {form.status !== "scheduled" && (
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.posts.fields.tags")}</Label>
                  <Input value={form.tags} onChange={(e) => set("tags", e.target.value)} className={inputClass} />
                </div>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">{t("admin.posts.fields.coverImage")}</Label>
              <Input value={form.coverImage} onChange={(e) => set("coverImage", e.target.value)} className={inputClass} dir="ltr" placeholder="/assets/cover.png" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.posts.fields.excerpt")}</Label>
                <Textarea value={form.excerpt} onChange={(e) => set("excerpt", e.target.value)} className={`${textareaClass} min-h-20`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.posts.fields.excerptFa")}</Label>
                <Textarea value={form.excerptFa} onChange={(e) => set("excerptFa", e.target.value)} className={`${textareaClass} min-h-20`} dir="rtl" />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.posts.fields.content")}</Label>
                <Textarea value={form.content} onChange={(e) => set("content", e.target.value)} className={`${textareaClass} min-h-40`} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs text-zinc-400">{t("admin.posts.fields.contentFa")}</Label>
                <Textarea value={form.contentFa} onChange={(e) => set("contentFa", e.target.value)} className={`${textareaClass} min-h-40`} dir="rtl" />
              </div>
            </div>

            {/* SEO */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4">
              <h3 className="text-sm font-semibold text-white">
                {t("admin.posts.seo.title")}
                <span className="ms-2 text-[10px] font-normal text-zinc-600">
                  ({t("admin.posts.seo.optional")})
                </span>
              </h3>
              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.posts.seo.metaTitle")}</Label>
                  <Input value={form.seoTitle} onChange={(e) => set("seoTitle", e.target.value)} className={inputClass} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.posts.seo.focusKeyword")}</Label>
                  <Input value={form.focusKeyword} onChange={(e) => set("focusKeyword", e.target.value)} className={inputClass} />
                </div>
                <div className="flex flex-col gap-1.5 sm:col-span-2">
                  <Label className="text-xs text-zinc-400">{t("admin.posts.seo.metaDescription")}</Label>
                  <Textarea value={form.seoDescription} onChange={(e) => set("seoDescription", e.target.value)} className={`${textareaClass} min-h-16`} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.posts.seo.ogTitle")}</Label>
                  <Input value={form.ogTitle} onChange={(e) => set("ogTitle", e.target.value)} className={inputClass} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.posts.seo.ogDescription")}</Label>
                  <Input value={form.ogDescription} onChange={(e) => set("ogDescription", e.target.value)} className={inputClass} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.posts.seo.ogImage")}</Label>
                  <Input value={form.ogImage} onChange={(e) => set("ogImage", e.target.value)} className={inputClass} dir="ltr" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label className="text-xs text-zinc-400">{t("admin.posts.seo.canonicalUrl")}</Label>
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
              {saving ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                t("admin.common.save")
              )}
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
