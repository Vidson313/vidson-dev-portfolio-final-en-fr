import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { ImageField, ImageListField } from "@/components/admin/ImageField";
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

const LIST_URL = "/admin/projects";

type ProjectStatus = "draft" | "published";

const EMPTY_FORM = {
  title: "",
  titleFa: "",
  tag: "",
  tagFa: "",
  slug: "",
  status: "published" as ProjectStatus,
  image: "",
  gallery: "",
  technologies: "",
  description: "",
  descriptionFa: "",
  overview: "",
  goal: "",
  challenges: "",
  solution: "",
  features: "",
  results: "",
  role: "",
  roleFa: "",
  problem: "",
  problemFa: "",
  built: "",
  builtFa: "",
  outcome: "",
  outcomeFa: "",
  year: "",
  demoUrl: "",
  repoUrl: "",
  seoTitle: "",
  seoDescription: "",
  ogImage: "",
  canonicalUrl: "",
};

type FormState = typeof EMPTY_FORM;

const inputClass =
  "h-10 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";
const textareaClass =
  "min-h-24 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

type Project = NonNullable<FunctionReturnType<typeof api.adminProjects.get>>;

function toFormState(project: Project): FormState {
  return {
    title: project.title,
    titleFa: project.titleFa ?? "",
    tag: project.tag,
    tagFa: project.tagFa ?? "",
    slug: project.slug ?? "",
    status: project.status ?? "published",
    image: project.image ?? "",
    gallery: (project.gallery ?? []).join("\n"),
    technologies: (project.technologies ?? []).join(", "),
    description: project.description,
    descriptionFa: project.descriptionFa ?? "",
    overview: project.overview ?? "",
    goal: project.goal ?? "",
    challenges: project.challenges ?? "",
    solution: project.solution ?? "",
    features: (project.features ?? []).join("\n"),
    results: project.results ?? "",
    role: project.role ?? "",
    roleFa: project.roleFa ?? "",
    problem: project.problem ?? "",
    problemFa: project.problemFa ?? "",
    built: (project.built ?? []).join("\n"),
    builtFa: (project.builtFa ?? []).join("\n"),
    outcome: project.outcome ?? "",
    outcomeFa: project.outcomeFa ?? "",
    year: project.year ?? "",
    // The schema calls the live-demo link `link`.
    demoUrl: project.link ?? "",
    repoUrl: project.repoUrl ?? "",
    seoTitle: project.seoTitle ?? "",
    seoDescription: project.seoDescription ?? "",
    ogImage: project.ogImage ?? "",
    canonicalUrl: project.canonicalUrl ?? "",
  };
}

/**
 * The form itself. It seeds its state from `initial` on mount, so the route
 * component below must not render it until the document has loaded — that is
 * what keeps the editor free of a "copy props into state" effect.
 */
function ProjectForm({
  projectId,
  initial,
}: {
  projectId?: Id<"projects">;
  initial: FormState;
}) {
  const { t } = useLang();
  const navigate = useNavigate();
  const createProject = useMutation(api.adminProjects.create);
  const updateProject = useMutation(api.adminProjects.update);

  const [form, setForm] = useState<FormState>(initial);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!form.title.trim()) {
      toast.error(t("admin.projects.titleRequired"));
      return;
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      titleFa: form.titleFa.trim() || undefined,
      tag: form.tag.trim(),
      tagFa: form.tagFa.trim() || undefined,
      slug: form.slug.trim() || undefined,
      status: form.status,
      image: form.image.trim() || undefined,
      gallery: form.gallery.split("\n").map((s) => s.trim()).filter(Boolean),
      technologies: form.technologies
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      description: form.description.trim(),
      descriptionFa: form.descriptionFa.trim() || undefined,
      overview: form.overview.trim() || undefined,
      goal: form.goal.trim() || undefined,
      challenges: form.challenges.trim() || undefined,
      solution: form.solution.trim() || undefined,
      features: form.features.split("\n").map((s) => s.trim()).filter(Boolean),
      results: form.results.trim() || undefined,
      role: form.role.trim() || undefined,
      roleFa: form.roleFa.trim() || undefined,
      problem: form.problem.trim() || undefined,
      problemFa: form.problemFa.trim() || undefined,
      built: form.built.split("\n").map((s) => s.trim()).filter(Boolean),
      builtFa: form.builtFa.split("\n").map((s) => s.trim()).filter(Boolean),
      outcome: form.outcome.trim() || undefined,
      outcomeFa: form.outcomeFa.trim() || undefined,
      year: form.year.trim() || undefined,
      link: form.demoUrl.trim() || undefined,
      repoUrl: form.repoUrl.trim() || undefined,
      seoTitle: form.seoTitle.trim() || undefined,
      seoDescription: form.seoDescription.trim() || undefined,
      ogImage: form.ogImage.trim() || undefined,
      canonicalUrl: form.canonicalUrl.trim() || undefined,
    };
    const token = getAdminToken() ?? undefined;
    try {
      if (projectId) {
        await updateProject({ id: projectId, ...payload, token });
        toast.success(t("admin.projects.saved"));
      } else {
        await createProject({ ...payload, token });
        toast.success(t("admin.projects.created"));
      }
      navigate(LIST_URL);
    } catch (error) {
      console.error("Failed to save project:", error);
      const message = error instanceof Error ? error.message : "";
      if (message.includes("slug_taken"))
        toast.error(t("admin.projects.slugTaken"));
      else toast.error(t("admin.common.saveFailed"));
      setSaving(false);
    }
  };

  return (
    <EditorShell
      backTo={LIST_URL}
      section={t("admin.projects.title")}
      title={
        projectId
          ? t("admin.projects.editProject")
          : t("admin.projects.newProject")
      }
      subtitle={t("admin.projects.subtitle")}
      saving={saving}
      onSave={() => void handleSave()}
    >
      <EditorSection title={t("admin.projects.sections.basics")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.title")}
            </Label>
            <Input
              value={form.title}
              onChange={(e) => set("title", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.titleFa")}
            </Label>
            <Input
              value={form.titleFa}
              onChange={(e) => set("titleFa", e.target.value)}
              className={inputClass}
              dir="rtl"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.tag")}
            </Label>
            <Input
              value={form.tag}
              onChange={(e) => set("tag", e.target.value)}
              className={inputClass}
              placeholder="React / Node.js"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.tagFa")}
            </Label>
            <Input
              value={form.tagFa}
              onChange={(e) => set("tagFa", e.target.value)}
              className={inputClass}
              dir="rtl"
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.slug")}
            </Label>
            <Input
              value={form.slug}
              onChange={(e) => set("slug", e.target.value)}
              className={inputClass}
              dir="ltr"
              placeholder="my-project"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.status")}
            </Label>
            <Select
              value={form.status}
              onValueChange={(v) => set("status", v as ProjectStatus)}
            >
              <SelectTrigger
                className={`${inputClass} data-[placeholder]:text-zinc-500`}
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="border-white/10 bg-zinc-950 text-white">
                <SelectItem value="published">
                  {t("admin.status.published")}
                </SelectItem>
                <SelectItem value="draft">{t("admin.status.draft")}</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-zinc-400">
            {t("admin.projects.fields.technologies")}
          </Label>
          <Input
            value={form.technologies}
            onChange={(e) => set("technologies", e.target.value)}
            className={inputClass}
            placeholder="Python, React, SQLite"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.description")}
            </Label>
            <Textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              className={`${textareaClass} min-h-16`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.descriptionFa")}
            </Label>
            <Textarea
              value={form.descriptionFa}
              onChange={(e) => set("descriptionFa", e.target.value)}
              className={`${textareaClass} min-h-16`}
              dir="rtl"
            />
          </div>
        </div>
      </EditorSection>

      <EditorSection title={t("admin.projects.sections.media")}>
        <ImageField
          label={t("admin.projects.fields.image")}
          value={form.image}
          onChange={(url) => set("image", url)}
        />
        <ImageListField
          label={t("admin.projects.fields.gallery")}
          value={form.gallery}
          onChange={(value) => set("gallery", value)}
        />
      </EditorSection>

      <EditorSection title={t("admin.projects.sections.caseStudy")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.overview")}
            </Label>
            <Textarea
              value={form.overview}
              onChange={(e) => set("overview", e.target.value)}
              className={`${textareaClass} min-h-24`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.goal")}
            </Label>
            <Textarea
              value={form.goal}
              onChange={(e) => set("goal", e.target.value)}
              className={`${textareaClass} min-h-24`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.challenges")}
            </Label>
            <Textarea
              value={form.challenges}
              onChange={(e) => set("challenges", e.target.value)}
              className={`${textareaClass} min-h-24`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.solution")}
            </Label>
            <Textarea
              value={form.solution}
              onChange={(e) => set("solution", e.target.value)}
              className={`${textareaClass} min-h-24`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.features")}
            </Label>
            <Textarea
              value={form.features}
              onChange={(e) => set("features", e.target.value)}
              className={`${textareaClass} min-h-24`}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.results")}
            </Label>
            <Textarea
              value={form.results}
              onChange={(e) => set("results", e.target.value)}
              className={`${textareaClass} min-h-24`}
            />
          </div>
        </div>
      </EditorSection>

      <EditorSection title={t("admin.projects.sections.study")}>
        <p className="text-xs leading-relaxed text-zinc-500">
          {t("admin.projects.studyHint")}
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["role", "role", inputClass, "min-h-0"],
              ["roleFa", "roleFa", inputClass, "min-h-0"],
              ["year", "year", inputClass, "min-h-0"],
            ] as const
          ).map(([field, key, klass, minH]) => (
            <div key={field} className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">
                {t(`admin.projects.fields.${key}`)}
              </Label>
              <Input
                value={form[field]}
                onChange={(e) => set(field, e.target.value)}
                className={`${klass} ${minH}`}
                dir={key.endsWith("Fa") ? "rtl" : undefined}
              />
            </div>
          ))}
          {(
            [
              ["problem", "problem", textareaClass],
              ["problemFa", "problemFa", textareaClass],
              ["built", "built", textareaClass],
              ["builtFa", "builtFa", textareaClass],
              ["outcome", "outcome", textareaClass],
              ["outcomeFa", "outcomeFa", textareaClass],
            ] as const
          ).map(([field, key, klass]) => (
            <div key={field} className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">
                {t(`admin.projects.fields.${key}`)}
              </Label>
              <Textarea
                value={form[field]}
                onChange={(e) => set(field, e.target.value)}
                className={klass}
                dir={key.endsWith("Fa") ? "rtl" : undefined}
              />
            </div>
          ))}
        </div>
      </EditorSection>

      <EditorSection title={t("admin.projects.sections.links")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.demoUrl")}
            </Label>
            <Input
              value={form.demoUrl}
              onChange={(e) => set("demoUrl", e.target.value)}
              className={inputClass}
              dir="ltr"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.fields.repoUrl")}
            </Label>
            <Input
              value={form.repoUrl}
              onChange={(e) => set("repoUrl", e.target.value)}
              className={inputClass}
              dir="ltr"
            />
          </div>
        </div>
      </EditorSection>

      <EditorSection
        title={t("admin.projects.seo.title")}
        hint={t("admin.projects.seo.optional")}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.seo.metaTitle")}
            </Label>
            <Input
              value={form.seoTitle}
              onChange={(e) => set("seoTitle", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.seo.metaDescription")}
            </Label>
            <Input
              value={form.seoDescription}
              onChange={(e) => set("seoDescription", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="sm:col-span-2">
            <ImageField
              label={t("admin.projects.seo.ogImage")}
              value={form.ogImage}
              onChange={(url) => set("ogImage", url)}
            />
          </div>
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <Label className="text-xs text-zinc-400">
              {t("admin.projects.seo.canonicalUrl")}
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

/** Route component for /admin/projects/new and /admin/projects/:id/edit. */
export default function AdminProjectEditor() {
  const { id } = useParams<{ id: string }>();
  const project = useQuery(
    api.adminProjects.get,
    id
      ? { id: id as Id<"projects">, token: getAdminToken() ?? undefined }
      : "skip",
  );

  if (!id) return <ProjectForm initial={EMPTY_FORM} />;
  if (project === undefined) return <EditorLoading />;
  if (project === null) return <EditorNotFound backTo={LIST_URL} />;
  return <ProjectForm projectId={project._id} initial={toFormState(project)} />;
}
