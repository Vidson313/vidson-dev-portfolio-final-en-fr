import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { ImageField } from "@/components/admin/ImageField";
import {
  EditorLoading,
  EditorNotFound,
  EditorSection,
  EditorShell,
} from "@/components/admin/EditorShell";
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
import { useMutation, useQuery } from "convex/react";
import { FunctionReturnType } from "convex/server";
import { useState } from "react";
import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";

const LIST_URL = "/admin/posts";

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

const inputClass =
  "h-10 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";
const textareaClass =
  "min-h-24 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

function toLocalInput(ms?: number) {
  if (!ms) return "";
  const d = new Date(ms);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

type Post = NonNullable<FunctionReturnType<typeof api.adminPosts.get>>;

function toFormState(post: Post): FormState {
  return {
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
  };
}

/**
 * The form itself. It seeds its state from `initial` on mount, so the route
 * component below must not render it until the document has loaded — that is
 * what keeps the editor free of a "copy props into state" effect.
 */
function PostForm({
  postId,
  initial,
}: {
  postId?: Id<"posts">;
  initial: FormState;
}) {
  const { t } = useLang();
  const navigate = useNavigate();
  const createPost = useMutation(api.adminPosts.create);
  const updatePost = useMutation(api.adminPosts.update);

  const [form, setForm] = useState<FormState>(initial);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!form.title.trim() || !form.titleFa.trim()) {
      toast.error(t("admin.posts.titleRequired"));
      return;
    }
    setSaving(true);
    const payload = {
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
      if (postId) {
        await updatePost({ id: postId, ...payload, token });
        toast.success(t("admin.posts.saved"));
      } else {
        await createPost({ ...payload, token });
        toast.success(t("admin.posts.created"));
      }
      navigate(LIST_URL);
    } catch (error) {
      console.error("Failed to save post:", error);
      const message = error instanceof Error ? error.message : "";
      if (message.includes("slug_taken")) toast.error(t("admin.posts.slugTaken"));
      else if (message.includes("slug_required"))
        toast.error(t("admin.posts.slugRequired"));
      else toast.error(t("admin.common.saveFailed"));
      setSaving(false);
    }
  };

  return (
    <EditorShell
      backTo={LIST_URL}
      section={t("admin.posts.title")}
      title={postId ? t("admin.posts.editPost") : t("admin.posts.newPost")}
      subtitle={t("admin.posts.subtitle")}
      saving={saving}
      onSave={() => void handleSave()}
    >
      <EditorSection title={t("admin.posts.sections.basics")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.fields.title")}
            </Label>
            <Input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.fields.titleFa")}
            </Label>
            <Input
              value={form.titleFa}
              onChange={(e) => set("titleFa", e.target.value)}
              className={inputClass}
              dir="rtl"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.fields.slug")}
            </Label>
            <Input
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              className={inputClass}
              dir="ltr"
              placeholder="my-article"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.fields.tag")}
            </Label>
            <Input
              value={form.tag}
              onChange={(e) => set("tag", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.fields.status")}
            </Label>
            <Select
              value={form.status}
              onValueChange={(v) => set("status", v as PostStatus)}
            >
              <SelectTrigger
                className={`${inputClass} data-[placeholder]:text-zinc-500`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-zinc-950 text-white">
                <SelectItem value="draft">{t("admin.status.draft")}</SelectItem>
                <SelectItem value="published">
                  {t("admin.status.published")}
                </SelectItem>
                <SelectItem value="scheduled">
                  {t("admin.status.scheduled")}
                </SelectItem>
              </SelectContent>
            </Select>
          </div>
          {form.status === "scheduled" ? (
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">
                {t("admin.posts.fields.scheduledAt")}
              </Label>
              <Input
                type="datetime-local"
                value={form.scheduledAt}
                onChange={(e) => set("scheduledAt", e.target.value)}
                className={`${inputClass} [color-scheme:dark]`}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">
                {t("admin.posts.fields.tags")}
              </Label>
              <Input
                value={form.tags}
                onChange={(e) => set("tags", e.target.value)}
                className={inputClass}
              />
            </div>
          )}
        </div>

        <ImageField
          label={t("admin.posts.fields.coverImage")}
          value={form.coverImage}
          onChange={(url) => set("coverImage", url)}
        />
      </EditorSection>

      <EditorSection title={t("admin.posts.sections.content")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.fields.excerpt")}
            </Label>
            <Textarea
              value={form.excerpt}
              onChange={(e) => set("excerpt", e.target.value)}
              className={`${textareaClass} min-h-20`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.fields.excerptFa")}
            </Label>
            <Textarea
              value={form.excerptFa}
              onChange={(e) => set("excerptFa", e.target.value)}
              className={`${textareaClass} min-h-20`}
              dir="rtl"
            />
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.fields.content")}
            </Label>
            <Textarea
              value={form.content}
              onChange={(e) => set("content", e.target.value)}
              className={`${textareaClass} min-h-72`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.fields.contentFa")}
            </Label>
            <Textarea
              value={form.contentFa}
              onChange={(e) => set("contentFa", e.target.value)}
              className={`${textareaClass} min-h-72`}
              dir="rtl"
            />
          </div>
        </div>
      </EditorSection>

      <EditorSection
        title={t("admin.posts.seo.title")}
        hint={t("admin.posts.seo.optional")}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.seo.metaTitle")}
            </Label>
            <Input
              value={form.seoTitle}
              onChange={(e) => set("seoTitle", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.seo.focusKeyword")}
            </Label>
            <Input
              value={form.focusKeyword}
              onChange={(e) => set("focusKeyword", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.seo.metaDescription")}
            </Label>
            <Textarea
              value={form.seoDescription}
              onChange={(e) => set("seoDescription", e.target.value)}
              className={`${textareaClass} min-h-16`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.seo.ogTitle")}
            </Label>
            <Input
              value={form.ogTitle}
              onChange={(e) => set("ogTitle", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.seo.ogDescription")}
            </Label>
            <Input
              value={form.ogDescription}
              onChange={(e) => set("ogDescription", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <ImageField
              label={t("admin.posts.seo.ogImage")}
              value={form.ogImage}
              onChange={(url) => set("ogImage", url)}
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label className="text-xs text-zinc-400">
              {t("admin.posts.seo.canonicalUrl")}
            </Label>
            <Input
              value={form.canonicalUrl}
              onChange={(e) => set("canonicalUrl", e.target.value)}
              className={inputClass}
              dir="ltr"
            />
          </div>
        </div>
      </EditorSection>
    </EditorShell>
  );
}

/** Route component for /admin/posts/new and /admin/posts/:id/edit. */
export default function AdminPostEditor() {
  const { id } = useParams<{ id: string }>();
  const post = useQuery(
    api.adminPosts.get,
    id
      ? { id: id as Id<"posts">, token: getAdminToken() ?? undefined }
      : "skip",
  );

  if (!id) return <PostForm initial={EMPTY_FORM} />;
  if (post === undefined) return <EditorLoading />;
  if (post === null) return <EditorNotFound backTo={LIST_URL} />;
  return <PostForm postId={post._id} initial={toFormState(post)} />;
}
