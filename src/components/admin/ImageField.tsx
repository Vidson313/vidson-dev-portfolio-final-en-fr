import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useConvex, useMutation } from "convex/react";
import { ImageOff, Loader2, Upload, X } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";

/** Convex's free tier and most CDNs choke well before this; fail early. */
const MAX_BYTES = 8 * 1024 * 1024;

const inputClass =
  "h-10 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

/**
 * Upload one file to Convex storage and return its permanent URL.
 *
 * Three steps: ask the backend for a single-use upload URL, POST the bytes
 * straight to it (they never pass through a Convex function, so there's no
 * request-size limit to work around), then exchange the storage id for a URL.
 */
function useImageUpload() {
  const convex = useConvex();
  const generateUploadUrl = useMutation(api.adminFiles.generateUploadUrl);
  const { t } = useLang();
  const [uploading, setUploading] = useState(false);

  const upload = async (file: File): Promise<string | null> => {
    if (!file.type.startsWith("image/")) {
      toast.error(t("admin.media.notImage"));
      return null;
    }
    if (file.size > MAX_BYTES) {
      toast.error(t("admin.media.tooLarge"));
      return null;
    }

    setUploading(true);
    const token = getAdminToken() ?? undefined;
    try {
      const postUrl = await generateUploadUrl({ token });
      const res = await fetch(postUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!res.ok) throw new Error(`upload failed with ${res.status}`);
      const { storageId } = (await res.json()) as { storageId: Id<"_storage"> };
      return await convex.query(api.adminFiles.getUrl, { storageId, token });
    } catch (error) {
      console.error("Image upload failed:", error);
      toast.error(t("admin.media.failed"));
      return null;
    } finally {
      setUploading(false);
    }
  };

  return { upload, uploading };
}

function Thumb({ url }: { url: string }) {
  const [broken, setBroken] = useState(false);
  return (
    <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-white/10 bg-white/[0.03]">
      {url && !broken ? (
        <img
          src={url}
          alt=""
          className="size-full object-cover"
          onError={() => setBroken(true)}
        />
      ) : (
        <ImageOff className="size-5 text-zinc-600" />
      )}
    </div>
  );
}

function UploadButton({
  uploading,
  multiple,
  onFiles,
}: {
  uploading: boolean;
  multiple?: boolean;
  onFiles: (files: File[]) => void;
}) {
  const { t } = useLang();
  const fileInput = useRef<HTMLInputElement>(null);

  return (
    <>
      <input
        ref={fileInput}
        type="file"
        accept="image/*"
        multiple={multiple}
        className="hidden"
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          // Reset first so picking the same file again still fires onChange.
          e.target.value = "";
          if (files.length) onFiles(files);
        }}
      />
      <button
        type="button"
        disabled={uploading}
        onClick={() => fileInput.current?.click()}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-white/10 px-3.5 text-xs font-medium text-zinc-300 transition-colors hover:border-orange-500/40 hover:text-orange-300 disabled:opacity-50"
      >
        {uploading ? (
          <>
            <Loader2 className="size-3.5 animate-spin" />
            {t("admin.media.uploading")}
          </>
        ) : (
          <>
            <Upload className="size-3.5" />
            {t("admin.media.upload")}
          </>
        )}
      </button>
    </>
  );
}

/**
 * A single-image field that accepts either an upload or a pasted URL.
 *
 * The stored value is always a plain URL string, so uploaded files and hand-
 * written paths like /assets/cover.png are interchangeable — the public pages
 * can't tell them apart.
 */
export function ImageField({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}) {
  const { t } = useLang();
  const { upload, uploading } = useImageUpload();

  const handleFiles = async (files: File[]) => {
    const url = await upload(files[0]);
    if (url) {
      onChange(url);
      toast.success(t("admin.media.uploaded"));
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs text-zinc-400">{label}</Label>
      <div className="flex items-start gap-3">
        <Thumb url={value} />
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className={inputClass}
            dir="ltr"
            placeholder={placeholder ?? "/assets/cover.png"}
          />
          <div className="flex flex-wrap items-center gap-2">
            <UploadButton
              uploading={uploading}
              onFiles={(files) => void handleFiles(files)}
            />
            {value && (
              <button
                type="button"
                onClick={() => onChange("")}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-white/10 px-3.5 text-xs font-medium text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-300"
              >
                <X className="size-3.5" />
                {t("admin.media.remove")}
              </button>
            )}
            <span className="text-[11px] text-zinc-600">
              {t("admin.media.hint")}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * A gallery field over a newline-separated list of image URLs. Uploads append
 * to the list; the textarea stays editable so URLs can be pasted or reordered
 * by hand.
 */
export function ImageListField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { t } = useLang();
  const { upload, uploading } = useImageUpload();

  const urls = value.split("\n").map((s) => s.trim()).filter(Boolean);

  const handleFiles = async (files: File[]) => {
    const uploaded: string[] = [];
    for (const file of files) {
      const url = await upload(file);
      if (url) uploaded.push(url);
    }
    if (uploaded.length) {
      onChange([...urls, ...uploaded].join("\n"));
      toast.success(t("admin.media.uploaded"));
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs text-zinc-400">{label}</Label>

      {urls.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {urls.map((url, i) => (
            <div key={`${url}-${i}`} className="relative">
              <Thumb url={url} />
              <button
                type="button"
                aria-label={t("admin.media.remove")}
                onClick={() =>
                  onChange(urls.filter((_, index) => index !== i).join("\n"))
                }
                className="absolute -end-1.5 -top-1.5 flex size-5 items-center justify-center rounded-full border border-white/10 bg-zinc-900 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-300"
              >
                <X className="size-3" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="min-h-16 rounded-xl border-white/10 bg-white/[0.04] font-mono text-xs text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20"
        dir="ltr"
      />

      <div className="flex flex-wrap items-center gap-2">
        <UploadButton
          uploading={uploading}
          multiple
          onFiles={(files) => void handleFiles(files)}
        />
        <span className="text-[11px] text-zinc-600">
          {t("admin.media.hint")}
        </span>
      </div>
    </div>
  );
}
