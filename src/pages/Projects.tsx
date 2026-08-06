import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import Footer from "@/components/landing/Footer";
import Navbar from "@/components/landing/Navbar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ExternalLink,
  FolderOpen,
  Loader2,
  Plus,
} from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Link } from "react-router";
import { useLang } from "@/lib/i18n";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.05 * i, ease: "easeOut" as const },
  }),
};

export default function Projects() {
  const { t } = useLang();
  const { isAuthenticated } = useAuth();

  const projects = useQuery(api.projects.list);
  const seedIfEmpty = useMutation(api.projects.seedIfEmpty);
  const createProject = useMutation(api.projects.create);

  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("");
  const [description, setDescription] = useState("");
  const [image, setImage] = useState("");
  const [link, setLink] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  // Seed starter projects once when the table is empty.
  useEffect(() => {
    if (projects !== undefined && projects.length === 0) {
      void seedIfEmpty();
    }
  }, [projects, seedIfEmpty]);

  const handleSave = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() || !description.trim()) {
      toast.error(t("contact.fillError"));
      return;
    }
    setIsSaving(true);
    try {
      await createProject({
        title,
        tag,
        description,
        image: image || undefined,
        link: link || undefined,
      });
      toast.success(t("projects.added"));
      setOpen(false);
      setTitle("");
      setTag("");
      setDescription("");
      setImage("");
      setLink("");
    } catch (error) {
      console.error("Failed to add project:", error);
      toast.error(error instanceof Error ? error.message : t("projects.save"));
    } finally {
      setIsSaving(false);
    }
  };

  const inputClass =
    "h-11 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

  return (
    <div className="min-h-screen bg-black text-foreground antialiased">
      <Navbar />

      <section className="relative overflow-hidden pb-20 pt-32 sm:pt-36">
        <div className="bg-grid-white absolute inset-0 [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,black,transparent)]" />
        <div className="bg-glow-brand absolute left-1/2 top-[-8rem] h-96 w-[46rem] -translate-x-1/2" />

        <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            animate="show"
            custom={0}
            className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-sm font-medium text-orange-400">
                {t("projects.label")} <span className="mx-2 text-zinc-600">/</span>
                <span className="text-zinc-500">{t("projects.title")}</span>
              </p>
              <h1 className="mt-3 text-4xl font-bold tracking-tight text-white sm:text-5xl">
                {t("projects.title")}
              </h1>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-400">
                {t("projects.subtitle")}
              </p>
            </div>

            {isAuthenticated ? (
              <Button
                type="button"
                onClick={() => setOpen(true)}
                className="inline-flex h-11 items-center gap-2 rounded-full bg-white text-sm font-semibold text-black shadow-lg shadow-white/10 transition-all hover:-translate-y-0.5"
              >
                <Plus className="size-4" />
                {t("projects.add")}
              </Button>
            ) : (
              <span className="rounded-full border border-white/10 bg-white/[0.03] px-4 py-2 text-xs text-zinc-500">
                {t("projects.signInToAdd")}
              </span>
            )}
          </motion.div>

          {/* Grid */}
          {projects === undefined ? (
            <div className="flex items-center justify-center gap-2 py-24 text-zinc-500">
              <Loader2 className="size-5 animate-spin" />
            </div>
          ) : projects.length === 0 ? (
            <div className="flex flex-col items-center py-24 text-center">
              <FolderOpen className="size-10 text-zinc-600" />
              <p className="mt-4 text-sm text-zinc-400">{t("projects.empty")}</p>
            </div>
          ) : (
            <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((project, i) => (
                <motion.article
                  key={project._id}
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="show"
                  viewport={{ once: true, margin: "-60px" }}
                  custom={i + 1}
                  className="group h-full"
                >
                  <Link
                    to={`/projects/${project.slug ?? project._id}`}
                    className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-zinc-900/40 transition-all duration-300 hover:-translate-y-1 hover:border-orange-500/40"
                  >
                    <div className="relative aspect-[16/9] overflow-hidden bg-zinc-950">
                      {project.image ? (
                        <img
                          src={project.image}
                          alt={project.title}
                          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          onError={(e) => {
                            (e.currentTarget as HTMLImageElement).style.display =
                              "none";
                          }}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center">
                          <FolderOpen className="size-10 text-zinc-700" />
                        </div>
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/80 via-transparent to-transparent" />
                      {project.featured && (
                        <span className="absolute top-3 start-3 rounded-full bg-orange-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-black">
                          ★
                        </span>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-center justify-between gap-3">
                        <span className="rounded-full bg-orange-500/15 px-2.5 py-0.5 font-mono text-[11px] text-orange-300">
                          {project.tag}
                        </span>
                        {project.link && (
                          <span
                            role="button"
                            tabIndex={0}
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              if (project.link) {
                                window.open(
                                  project.link,
                                  "_blank",
                                  "noopener,noreferrer",
                                );
                              }
                            }}
                            className="text-zinc-500 transition-colors hover:text-orange-300"
                            aria-label={t("projects.visit")}
                          >
                            <ExternalLink className="size-4" />
                          </span>
                        )}
                      </div>
                      <h2 className="mt-3 text-lg font-semibold text-white">
                        {project.title}
                      </h2>
                      <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">
                        {project.description}
                      </p>
                      <span className="mt-4 inline-flex items-center gap-1 text-xs font-medium text-orange-300 opacity-0 transition-opacity group-hover:opacity-100">
                        {t("projects.visit")}
                        <ArrowUpRight className="size-3.5 rtl:rotate-180" />
                      </span>
                    </div>
                  </Link>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />

      {/* Add project dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-lg border-white/10 bg-zinc-950 text-white">
          <DialogHeader>
            <DialogTitle>{t("projects.dialogTitle")}</DialogTitle>
            <DialogDescription className="text-zinc-400">
              {t("projects.subtitle")}
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSave} className="flex flex-col gap-4">
            <Input
              placeholder={t("projects.fieldTitle")}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={inputClass}
            />
            <Input
              placeholder={t("projects.fieldTag")}
              value={tag}
              onChange={(e) => setTag(e.target.value)}
              className={inputClass}
            />
            <Textarea
              placeholder={t("projects.fieldDesc")}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="min-h-24 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500"
            />
            <Input
              placeholder={t("projects.fieldImage")}
              value={image}
              onChange={(e) => setImage(e.target.value)}
              className={inputClass}
              dir="ltr"
            />
            <Input
              placeholder={t("projects.fieldLink")}
              value={link}
              onChange={(e) => setLink(e.target.value)}
              className={inputClass}
              dir="ltr"
            />
            <DialogFooter className="gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setOpen(false)}
                className="text-zinc-300 hover:bg-white/10 hover:text-white"
              >
                {t("projects.cancel")}
              </Button>
              <Button
                type="submit"
                disabled={isSaving}
                className="rounded-full bg-white text-black hover:bg-white/90"
              >
                {isSaving ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <>
                    <ArrowUpRight className="size-4" />
                    {t("projects.save")}
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
