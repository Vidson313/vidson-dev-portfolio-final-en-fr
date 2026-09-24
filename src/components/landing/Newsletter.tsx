import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAction, useMutation } from "convex/react";
import { motion } from "framer-motion";
import { Loader2, Mail, Send } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { executeRecaptcha } from "@/lib/recaptcha";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Blog newsletter signup form. Persists subscribers to Convex and schedules
 * a welcome email (via the sendWelcome action once RESEND_API_KEY is set).
 * A hidden `website` honeypot field silently absorbs bot submissions.
 * `compact` renders a tighter card for the bottom of article pages.
 */
export default function Newsletter({
  compact = false,
  source = "blog",
}: {
  compact?: boolean;
  source?: string;
}) {
  const { t } = useLang();
  const subscribe = useMutation(api.subscribers.subscribe);
  const verifyRecaptcha =
    typeof useAction === "function"
      ? useAction(api.recaptcha.verify)
      : undefined;
  const [email, setEmail] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim();
    if (!EMAIL_RE.test(value)) {
      toast.error(t("newsletter.invalid"));
      return;
    }
    setLoading(true);
    try {
      const recaptchaToken = await executeRecaptcha("newsletter_subscribe");
      if (recaptchaToken && verifyRecaptcha) {
        const check = await verifyRecaptcha({ token: recaptchaToken });
        if (check && !check.success) {
          toast.error(t("newsletter.captchaError"));
          setLoading(false);
          return;
        }
      }

      const result = await subscribe({ email: value, source, honeypot });
      if (result.status === "already") {
        toast.info(t("newsletter.exists"));
      } else {
        toast.success(t("newsletter.success"));
      }
      setEmail("");
    } catch (error) {
      console.error("Newsletter subscribe failed:", error);
      toast.error(t("newsletter.error"));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "h-12 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

  return (
    <section
      id="newsletter"
      className={`relative ${compact ? "" : "overflow-hidden py-24 sm:py-28"}`}
    >
      {!compact && (
        <>
          <div className="bg-grid-white absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,black,transparent)]" />
          <div className="bg-glow-brand absolute left-1/2 top-1/2 h-72 w-[52rem] -translate-x-1/2 -translate-y-1/2" />
          <div className="bg-glow-amber absolute bottom-0 left-[8%] h-56 w-56" />
          <div className="absolute inset-0 bg-black/60" />
        </>
      )}

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.55, ease: "easeOut" }}
          className={
            compact
              ? "rounded-2xl border border-white/10 bg-zinc-900/50 p-6 backdrop-blur-xl sm:p-8"
              : "rounded-3xl border border-orange-500/25 bg-zinc-900/60 p-8 text-center shadow-2xl backdrop-blur-xl sm:p-12"
          }
        >
          <div className="flex items-center justify-center gap-2">
            <Mail className="size-4 text-orange-400" />
            <span className="text-xs font-semibold uppercase tracking-widest text-orange-300">
              {t("newsletter.badge")}
            </span>
          </div>
          <h2
            className={`mt-3 font-bold text-white ${
              compact ? "text-xl" : "text-2xl sm:text-3xl"
            }`}
          >
            {t("newsletter.title")}
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-zinc-400">
            {t("newsletter.desc")}
          </p>

          <form
            onSubmit={handleSubmit}
            className={`mt-6 flex flex-col gap-3 sm:flex-row ${
              compact ? "" : "mx-auto max-w-lg"
            }`}
          >
            {/* Honeypot — hidden from humans, tempting for bots. Filled
                submissions are silently dropped by the subscribe mutation. */}
            <input
              type="text"
              name="website"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="pointer-events-none absolute -left-[9999px] h-px w-px opacity-0"
            />
            <Input
              type="email"
              name="email"
              autoComplete="email"
              placeholder={t("newsletter.placeholder")}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={`${inputClass} flex-1`}
              disabled={loading}
              aria-label={t("newsletter.placeholder")}
            />
            <Button
              type="submit"
              disabled={loading}
              className="h-12 shrink-0 rounded-full bg-white px-7 text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t("newsletter.subscribing")}
                </>
              ) : (
                <>
                  {t("newsletter.button")}
                  <Send className="size-4 rtl:rotate-180" />
                </>
              )}
            </Button>
          </form>

          <p
            className={`mt-4 text-xs text-zinc-500 ${compact ? "" : "text-center"}`}
          >
            {t("newsletter.small")}
          </p>
        </motion.div>
      </div>
    </section>
  );
}
