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

const LIST_URL = "/admin/testimonials";

type TestimonialStatus = "draft" | "published";

const EMPTY_FORM = {
  name: "",
  role: "",
  avatar: "",
  quote: "",
  rating: "5",
  projectUrl: "",
  status: "published" as TestimonialStatus,
};

type FormState = typeof EMPTY_FORM;

const inputClass =
  "h-10 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";
const textareaClass =
  "min-h-32 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

type Testimonial = NonNullable<
  FunctionReturnType<typeof api.adminTestimonials.get>
>;

function toFormState(item: Testimonial): FormState {
  return {
    name: item.name,
    role: item.role ?? "",
    avatar: item.avatar ?? "",
    quote: item.quote,
    // The rating lives in a text input, so it round-trips as a string.
    rating: item.rating ? String(item.rating) : "",
    projectUrl: item.projectUrl ?? "",
    status: item.status ?? "published",
  };
}

/**
 * The form seeds its state from `initial` on mount, so the route component
 * below must not render it until the document has loaded — that is what keeps
 * this editor free of a "copy props into state" effect.
 */
function TestimonialForm({
  testimonialId,
  initial,
}: {
  testimonialId?: Id<"testimonials">;
  initial: FormState;
}) {
  const { t } = useLang();
  const navigate = useNavigate();
  const createTestimonial = useMutation(api.adminTestimonials.create);
  const updateTestimonial = useMutation(api.adminTestimonials.update);

  const [form, setForm] = useState<FormState>(initial);
  const [saving, setSaving] = useState(false);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) =>
    setForm((f) => ({ ...f, [key]: value }));

  const handleSave = async () => {
    if (!form.name.trim() || !form.quote.trim()) {
      toast.error(t("contact.fillError"));
      return;
    }
    setSaving(true);
    const parsedRating = Number.parseInt(form.rating, 10);
    const payload = {
      name: form.name.trim(),
      role: form.role.trim() || undefined,
      avatar: form.avatar.trim() || undefined,
      quote: form.quote.trim(),
      rating: Number.isFinite(parsedRating) ? parsedRating : undefined,
      projectUrl: form.projectUrl.trim() || undefined,
      status: form.status,
    };
    const token = getAdminToken() ?? undefined;
    try {
      if (testimonialId) {
        await updateTestimonial({ id: testimonialId, ...payload, token });
        toast.success(t("admin.testimonials.saved"));
      } else {
        await createTestimonial({ ...payload, token });
        toast.success(t("admin.testimonials.created"));
      }
      navigate(LIST_URL);
    } catch (error) {
      console.error("Failed to save testimonial:", error);
      toast.error(t("admin.common.saveFailed"));
      setSaving(false);
    }
  };

  return (
    <EditorShell
      backTo={LIST_URL}
      section={t("admin.testimonials.title")}
      title={
        testimonialId
          ? t("admin.testimonials.editTestimonial")
          : t("admin.testimonials.newTestimonial")
      }
      subtitle={t("admin.testimonials.subtitle")}
      saving={saving}
      onSave={() => void handleSave()}
    >
      <EditorSection title={t("admin.testimonials.sections.quote")}>
        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-zinc-400">
            {t("admin.testimonials.fields.quote")}
          </Label>
          <Textarea
            value={form.quote}
            onChange={(e) => set("quote", e.target.value)}
            className={textareaClass}
          />
        </div>
      </EditorSection>

      <EditorSection title={t("admin.testimonials.sections.meta")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.testimonials.fields.name")}
            </Label>
            <Input
              value={form.name}
              onChange={(e) => set("name", e.target.value)}
              className={inputClass}
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.testimonials.fields.role")}
            </Label>
            <Input
              value={form.role}
              onChange={(e) => set("role", e.target.value)}
              className={inputClass}
            />
          </div>
        </div>

        <ImageField
          label={t("admin.testimonials.fields.avatar")}
          value={form.avatar}
          onChange={(url) => set("avatar", url)}
          placeholder="/assets/client.jpg"
        />

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs text-zinc-400">
            {t("admin.testimonials.fields.projectUrl")}
          </Label>
          <Input
            value={form.projectUrl}
            onChange={(e) => set("projectUrl", e.target.value)}
            className={inputClass}
            dir="ltr"
            placeholder="https://..."
          />
        </div>
      </EditorSection>

      <EditorSection title={t("admin.testimonials.sections.settings")}>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.testimonials.fields.rating")}
            </Label>
            <Input
              type="number"
              min={1}
              max={5}
              value={form.rating}
              onChange={(e) => set("rating", e.target.value)}
              className={inputClass}
              dir="ltr"
            />
          </div>
          <div className="flex flex-col gap-1.5">
            <Label className="text-xs text-zinc-400">
              {t("admin.testimonials.fields.status")}
            </Label>
            <Select
              value={form.status}
              onValueChange={(v) => set("status", v as TestimonialStatus)}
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
      </EditorSection>
    </EditorShell>
  );
}

/** Route component for /admin/testimonials/new and /admin/testimonials/:id/edit. */
export default function AdminTestimonialEditor() {
  const { id } = useParams<{ id: string }>();
  const testimonial = useQuery(
    api.adminTestimonials.get,
    id
      ? { id: id as Id<"testimonials">, token: getAdminToken() ?? undefined }
      : "skip",
  );

  if (!id) return <TestimonialForm initial={EMPTY_FORM} />;
  if (testimonial === undefined) return <EditorLoading />;
  if (testimonial === null) return <EditorNotFound backTo={LIST_URL} />;
  return (
    <TestimonialForm
      testimonialId={testimonial._id}
      initial={toFormState(testimonial)}
    />
  );
}
