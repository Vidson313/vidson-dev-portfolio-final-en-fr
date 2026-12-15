import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useAction } from "convex/react";
import { motion } from "framer-motion";
import { Loader2, MessageCircle, Send, UserRound } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { useLang } from "@/lib/i18n";
import { RecaptchaV2 } from "@/components/ui/RecaptchaV2";

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, delay: 0.08 * i, ease: "easeOut" as const },
  }),
};

export default function Contact() {
  const { t, dict, dir } = useLang();
  const createInquiry = useAction(api.inquiries.create);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const rawWhatsapp = (
    import.meta.env.VITE_WHATSAPP_NUMBER as string | undefined
  )?.replace(/[^0-9]/g, "");

  const whatsappHref = rawWhatsapp
    ? `https://wa.me/${rawWhatsapp}?text=${encodeURIComponent(
        dir === "rtl"
          ? "سلام امین جان، برای سفارش و استعلام پروژه در سایت VIDSON.DEV پیام می‌دهم."
          : "Hi Amin, I'd like to discuss a project via VIDSON.DEV.",
      )}`
    : null;

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) {
      toast.error(t("contact.fillError"));
      return;
    }
    if (import.meta.env.MODE !== "test" && !captchaToken) {
      toast.error(t("contact.captchaRequired"));
      return;
    }
    setIsLoading(true);
    try {
      await createInquiry({
        name,
        email,
        service,
        message,
        ...(honeypot ? { honeypot } : {}),
        ...(captchaToken ? { recaptchaToken: captchaToken } : {}),
      });
      toast.success(t("contact.success"));
      setName("");
      setEmail("");
      setService("");
      setMessage("");
      setHoneypot("");
      setCaptchaToken(null);
      setCaptchaResetKey((k) => k + 1);
    } catch (error) {
      console.error("Failed to submit inquiry:", error);
      const msg = error instanceof Error ? error.message : "";
      if (msg.includes("Security check failed")) {
        toast.error(t("contact.captchaError"));
      } else {
        toast.error(msg || t("contact.fillError"));
      }
      setCaptchaToken(null);
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "h-12 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

  /** A label above every field, not just a placeholder: a placeholder vanishes
   *  on the first keystroke and gives screen readers nothing to announce. */
  const labelClass = "text-xs font-medium uppercase tracking-[0.15em] text-zinc-400";

  return (
    <section id="contact" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-32">
      {/* blurred workspace backdrop */}
      <div className="absolute inset-0">
        <div className="bg-grid-white absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_60%_60%_at_50%_40%,black,transparent)]" />
        <div className="bg-glow-brand absolute left-1/2 top-0 h-96 w-[60rem] -translate-x-1/2" />
        <div className="bg-glow-amber absolute bottom-0 right-[10%] h-80 w-80" />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={0}
          className="mx-auto max-w-2xl text-center"
        >
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-5xl">
            {t("contact.titleA")}{" "}
            <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
              {t("contact.titleB")}
            </span>
          </h2>
          <p className="mt-4 text-base leading-relaxed text-zinc-400">
            {t("contact.subtitle")}
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() =>
                document
                  .querySelector("#contact-form")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="inline-flex h-12 items-center rounded-full bg-white px-7 text-sm font-semibold text-black shadow-lg shadow-white/10 transition-all hover:-translate-y-0.5"
            >
              {t("contact.getInTouch")}
            </button>
            {whatsappHref ? (
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white backdrop-blur transition-all hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-300"
              >
                <MessageCircle className="size-4" />
                {t("contact.whatsapp")}
              </a>
            ) : (
              <button
                type="button"
                onClick={() =>
                  document
                    .querySelector("#contact-form")
                    ?.scrollIntoView({ behavior: "smooth" })
                }
                className="inline-flex h-12 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white backdrop-blur transition-all hover:border-emerald-400/50 hover:bg-emerald-500/10 hover:text-emerald-300"
              >
                <MessageCircle className="size-4" />
                {t("contact.whatsapp")}
              </button>
            )}
          </div>
        </motion.div>

        {/* Form card */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-80px" }}
          custom={1}
          id="contact-form"
          className="mx-auto mt-14 max-w-2xl scroll-mt-28 rounded-2xl border border-white/10 bg-zinc-900/60 p-6 shadow-2xl backdrop-blur-xl sm:p-9"
        >
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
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
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="contact-name" className={labelClass}>
                  {t("contact.name")}
                </Label>
                <div className="relative">
                  <UserRound className="absolute start-4 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
                  <Input
                    id="contact-name"
                    name="name"
                    placeholder={t("contact.name")}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={`${inputClass} ps-11`}
                    disabled={isLoading}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label htmlFor="contact-email" className={labelClass}>
                  {t("contact.email")}
                </Label>
                <div className="relative">
                  <span className="absolute start-4 top-1/2 -translate-y-1/2 font-mono text-sm text-zinc-500">
                    @
                  </span>
                  <Input
                    id="contact-email"
                    name="email"
                    type="email"
                    placeholder={t("contact.email")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${inputClass} ps-10`}
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-service" className={labelClass}>
                {t("contact.service")}
              </Label>
              <Select
                value={service}
                onValueChange={setService}
                disabled={isLoading}
              >
                <SelectTrigger
                  id="contact-service"
                  className="h-12 w-full rounded-xl border-white/10 bg-white/[0.04] text-white focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20 data-[placeholder]:text-zinc-500"
                >
                  <SelectValue placeholder={t("contact.service")} />
                </SelectTrigger>
                <SelectContent className="border-white/10 bg-zinc-950 text-white">
                  {dict.contact.services.map((s) => (
                    <SelectItem key={s} value={s}>
                      {s}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contact-message" className={labelClass}>
                {t("contact.message")}
              </Label>
              <Textarea
                id="contact-message"
                name="message"
                placeholder={t("contact.message")}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-32 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20"
                disabled={isLoading}
              />
            </div>

            <div className="flex justify-center py-2">
              <RecaptchaV2
                onVerify={(token) => {
                  setCaptchaToken(token);
                }}
                onExpire={() => {
                  setCaptchaToken(null);
                }}
                resetKey={captchaResetKey}
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="mt-1 h-12 rounded-full bg-white text-sm font-semibold text-black transition-all hover:-translate-y-0.5 hover:bg-white/90 disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  {t("contact.sending")}
                </>
              ) : (
                <>
                  {t("contact.send")}
                  <Send className="size-4 rtl:rotate-180" />
                </>
              )}
            </Button>
          </form>
        </motion.div>
      </div>
    </section>
  );
}
