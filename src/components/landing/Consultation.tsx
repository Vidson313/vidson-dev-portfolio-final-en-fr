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
import { useAction } from "convex/react";
import { motion } from "framer-motion";
import { CalendarCheck, CheckCircle2, Loader2, PhoneCall } from "lucide-react";
import { useMemo, useState } from "react";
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

export default function Consultation() {
  const { t, dict } = useLang();
  const createConsultation = useAction(api.consultations.create);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  const minDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 1);
    return d.toISOString().split("T")[0];
  }, []);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !date || !time) {
      toast.error(t("consult.fillError"));
      return;
    }
    if (import.meta.env.MODE !== "test" && !captchaToken) {
      toast.error(t("contact.captchaRequired"));
      return;
    }
    setIsLoading(true);
    try {
      await createConsultation({
        name,
        email,
        topic,
        date,
        time,
        ...(honeypot ? { honeypot } : {}),
        ...(captchaToken ? { recaptchaToken: captchaToken } : {}),
      });
      toast.success(t("consult.success"));
      setName("");
      setEmail("");
      setTopic("");
      setDate("");
      setTime("");
      setHoneypot("");
      setCaptchaToken(null);
      setCaptchaResetKey((k) => k + 1);
    } catch (error) {
      console.error("Failed to book consultation:", error);
      const msg = error instanceof Error ? error.message : "";
      if (msg.includes("Security check failed")) {
        toast.error(t("consult.captchaError"));
      } else {
        toast.error(msg || t("consult.fillError"));
      }
      setCaptchaToken(null);
      setCaptchaResetKey((k) => k + 1);
    } finally {
      setIsLoading(false);
    }
  };

  const inputClass =
    "h-12 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

  const labelClass =
    "text-xs font-medium uppercase tracking-[0.15em] text-zinc-400";

  return (
    <section id="consultation" className="relative scroll-mt-24 overflow-hidden py-24 sm:py-28">
      <div className="bg-glow-brand absolute left-1/2 top-1/2 h-96 w-[50rem] -translate-x-1/2 -translate-y-1/2" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          {/* Left: pitch */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            custom={0}
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-orange-500/40 bg-orange-500/10 px-4 py-1.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-orange-300">
              <PhoneCall className="size-3.5" />
              {t("consult.badge")}
            </span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              {t("consult.title")}
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-zinc-400">
              {t("consult.subtitle")}
            </p>

            <h3 className="mt-8 text-sm font-semibold uppercase tracking-[0.15em] text-zinc-500">
              {t("consult.leftTitle")}
            </h3>
            <div className="mt-4 space-y-4">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex items-center gap-3 text-sm text-zinc-300"
                >
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-orange-500/15 text-orange-300">
                    <CheckCircle2 className="size-4" />
                  </span>
                  {dict.consult[
                    `includes${i}` as keyof typeof dict.consult
                  ]}
                </div>
              ))}
            </div>

            <div className="mt-8 flex items-center gap-3 rounded-2xl border border-white/10 bg-white/[0.03] p-5">
              <CalendarCheck className="size-8 text-orange-400" />
              <p className="text-sm leading-relaxed text-zinc-400">
                {t("consult.leftDesc")}
              </p>
            </div>
          </motion.div>

          {/* Right: booking form */}
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, margin: "-80px" }}
            custom={1}
            className="rounded-2xl border border-white/10 bg-zinc-900/60 p-6 shadow-2xl backdrop-blur-xl sm:p-8"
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
                  <Label htmlFor="consult-name" className={labelClass}>
                    {t("consult.name")}
                  </Label>
                  <Input
                    id="consult-name"
                    name="name"
                    placeholder={t("consult.name")}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={inputClass}
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="consult-email" className={labelClass}>
                    {t("consult.email")}
                  </Label>
                  <Input
                    id="consult-email"
                    name="email"
                    type="email"
                    placeholder={t("consult.email")}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={inputClass}
                    disabled={isLoading}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="consult-topic" className={labelClass}>
                  {t("consult.topic")}
                </Label>
                <Select value={topic} onValueChange={setTopic} disabled={isLoading}>
                  <SelectTrigger
                    id="consult-topic"
                    aria-label={t("consult.topic")}
                    className="h-12 w-full rounded-xl border-white/10 bg-white/[0.04] text-white focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20 data-[placeholder]:text-zinc-500"
                  >
                    <SelectValue placeholder={t("consult.topic")} />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-zinc-950 text-white">
                    {dict.consult.topics.map((s) => (
                      <SelectItem key={s} value={s}>
                        {s}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="consult-date" className={labelClass}>
                    {t("consult.date")}
                  </Label>
                  <Input
                    id="consult-date"
                    name="date"
                    type="date"
                    min={minDate}
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className={`${inputClass} [color-scheme:dark]`}
                    disabled={isLoading}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="consult-time" className={labelClass}>
                    {t("consult.time")}
                  </Label>
                  <Select value={time} onValueChange={setTime} disabled={isLoading}>
                    <SelectTrigger
                      id="consult-time"
                      aria-label={t("consult.time")}
                      className="h-12 w-full rounded-xl border-white/10 bg-white/[0.04] text-white focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20 data-[placeholder]:text-zinc-500"
                    >
                      <SelectValue placeholder={t("consult.time")} />
                    </SelectTrigger>
                    <SelectContent className="border-white/10 bg-zinc-950 text-white">
                      {dict.consult.times.map((slot) => (
                        <SelectItem key={slot} value={slot}>
                          {slot}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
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
                    {t("consult.submitting")}
                  </>
                ) : (
                  <>
                    <CalendarCheck className="size-4" />
                    {t("consult.submit")}
                  </>
                )}
              </Button>
              <p className="text-center text-xs text-zinc-600">
                {t("consult.badge")} · {t("consult.duration")}
              </p>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
