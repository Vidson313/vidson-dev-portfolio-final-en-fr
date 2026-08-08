import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import { ArrowLeft, Loader2 } from "lucide-react";
import { Link } from "react-router";

/**
 * Page chrome shared by the post and project editors.
 *
 * Create and edit are full pages rather than dialogs: these forms are long
 * enough that a modal traps them in a scrollbox, and a route means the browser
 * back button, refresh, and a copyable URL all behave the way an admin expects.
 */
export function EditorShell({
  backTo,
  section,
  title,
  subtitle,
  saving,
  onSave,
  children,
}: {
  backTo: string;
  section: string;
  title: string;
  subtitle: string;
  saving: boolean;
  onSave: () => void;
  children: React.ReactNode;
}) {
  const { t } = useLang();

  return (
    <div className="flex flex-col gap-6 pb-24">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <Link
          to={backTo}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="size-3.5 rtl:rotate-180" />
          {t("admin.common.back")}
        </Link>
        <p className="mt-4 text-sm font-medium text-orange-400">
          {t("admin.title")} <span className="mx-2 text-zinc-600">/</span>
          <span className="text-zinc-500">{section}</span>
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
          {title}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">{subtitle}</p>
      </motion.div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSave();
        }}
        className="flex flex-col gap-6"
      >
        {children}

        {/* Stays reachable without scrolling back to the top of a long form. */}
        <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-2 border-t border-white/10 bg-black/80 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
          <Button
            type="button"
            variant="ghost"
            asChild
            className="text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <Link to={backTo}>{t("admin.common.cancel")}</Link>
          </Button>
          <Button
            type="submit"
            disabled={saving}
            className="rounded-full bg-white px-6 text-black hover:bg-white/90"
          >
            {saving ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              t("admin.common.save")
            )}
          </Button>
        </div>
      </form>
    </div>
  );
}

/** Grouped block of fields, so a long form reads as sections instead of a wall. */
export function EditorSection({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-white/10 bg-zinc-900/40 p-5">
      <h2 className="text-sm font-semibold text-white">
        {title}
        {hint && (
          <span className="ms-2 text-[10px] font-normal text-zinc-600">
            ({hint})
          </span>
        )}
      </h2>
      <div className="mt-4 flex flex-col gap-4">{children}</div>
    </section>
  );
}

/** Full-page loader used while an editor waits for its document. */
export function EditorLoading() {
  const { t } = useLang();
  return (
    <div className="flex items-center justify-center gap-2 py-24 text-zinc-500">
      <Loader2 className="size-5 animate-spin" />
      <span className="text-sm">{t("admin.common.loading")}</span>
    </div>
  );
}

/** Shown when an editor URL points at a document that no longer exists. */
export function EditorNotFound({ backTo }: { backTo: string }) {
  const { t } = useLang();
  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/40 py-24 text-center">
      <p className="text-sm text-zinc-400">{t("admin.common.notFound")}</p>
      <Link
        to={backTo}
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-orange-300 hover:text-orange-200"
      >
        <ArrowLeft className="size-3.5 rtl:rotate-180" />
        {t("admin.common.back")}
      </Link>
    </div>
  );
}
