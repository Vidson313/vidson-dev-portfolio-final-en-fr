import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
import { useLang } from "@/lib/i18n";
import { RecaptchaV2 } from "@/components/ui/RecaptchaV2";
import { useAction } from "convex/react";
import { CalendarClock, Loader2, Send, UserRound } from "lucide-react";
import { createContext, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import { toast } from "sonner";

type ContactModalApi = {
  open: (defaultService?: string) => void;
  close: () => void;
};

const ContactModalContext = createContext<ContactModalApi | null>(null);

/**
 * Any component under the provider can pop the contact form open without
 * threading props through the whole page. Accepts an optional defaultService
 * so package cards or quick action buttons can pre-select the relevant tier.
 */
export function useContactModal() {
  return useContext(ContactModalContext);
}

export function ContactModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);
  const [initialService, setInitialService] = useState("");
  // Bumped on every open so the modal remounts with a clean slate — this
  // seeds `initialService` at mount time instead of syncing it in an effect.
  const [openSeq, setOpenSeq] = useState(0);

  const value = useMemo<ContactModalApi>(
    () => ({
      open: (defaultService?: string) => {
        setInitialService(defaultService || "");
        setOpenSeq((seq) => seq + 1);
        setIsOpen(true);
      },
      close: () => setIsOpen(false),
    }),
    [],
  );

  return (
    <ContactModalContext.Provider value={value}>
      {children}
      <ContactModal
        key={openSeq}
        isOpen={isOpen}
        onOpenChange={setIsOpen}
        initialService={initialService}
      />
    </ContactModalContext.Provider>
  );
}

const inputClass =
  "h-11 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20";

/** Visible field labels: a placeholder is not an accessible name. */
const labelClass =
  "text-xs font-medium uppercase tracking-[0.15em] text-zinc-400";

function ContactModal({
  isOpen,
  onOpenChange,
  initialService = "",
}: {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  initialService?: string;
}) {
  const { t, dict, dir } = useLang();
  const createInquiry = useAction(api.inquiries.create);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [service, setService] = useState(initialService);
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [captchaResetKey, setCaptchaResetKey] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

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
      onOpenChange(false);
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

  return (
    <Dialog open={isOpen} onOpenChange={onOpenChange}>
      <DialogContent
        dir={dir}
        // Radix pins the close button to the right; in RTL it belongs on the
        // left, which is what the start-4 override below achieves.
        className="border-white/10 bg-zinc-950/95 p-6 backdrop-blur-xl sm:max-w-lg sm:p-8 [&>button]:top-5 rtl:[&>button]:right-auto rtl:[&>button]:left-5"
      >
        <DialogHeader className="text-start sm:text-start">
          <DialogTitle className="text-2xl font-bold text-white">
            {t("contactModal.title")}
          </DialogTitle>
          <DialogDescription className="text-sm leading-relaxed text-zinc-400">
            {t("contactModal.subtitle")}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="mt-2 flex flex-col gap-3.5">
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
          <div className="space-y-2">
            <Label htmlFor="modal-contact-name" className={labelClass}>
              {t("contact.name")}
            </Label>
            <div className="relative">
              <UserRound className="absolute start-4 top-1/2 size-4 -translate-y-1/2 text-zinc-500" />
              <Input
                id="modal-contact-name"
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
            <Label htmlFor="modal-contact-email" className={labelClass}>
              {t("contact.email")}
            </Label>
            <div className="relative">
              <span className="absolute start-4 top-1/2 -translate-y-1/2 font-mono text-sm text-zinc-500">
                @
              </span>
              <Input
                id="modal-contact-email"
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

          <div className="space-y-2">
            <Label htmlFor="modal-contact-service" className={labelClass}>
              {t("contact.service")}
            </Label>
            <Select
              value={service}
              onValueChange={setService}
              disabled={isLoading}
            >
              <SelectTrigger
                id="modal-contact-service"
                className="h-11 w-full rounded-xl border-white/10 bg-white/[0.04] text-white focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20 data-[placeholder]:text-zinc-500"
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
            <Label htmlFor="modal-contact-message" className={labelClass}>
              {t("contact.message")}
            </Label>
            <Textarea
              id="modal-contact-message"
              name="message"
              placeholder={t("contact.message")}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="min-h-28 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500 focus-visible:border-orange-500/60 focus-visible:ring-orange-500/20"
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
            className="mt-1 h-12 rounded-full bg-white text-sm font-semibold text-black transition-all hover:bg-white/90 disabled:opacity-60"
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

        <a
          href="#consultation"
          onClick={() => onOpenChange(false)}
          className="mt-1 inline-flex items-center justify-center gap-2 text-xs text-zinc-500 transition-colors hover:text-orange-300"
        >
          <CalendarClock className="size-3.5" />
          {t("contactModal.orBook")}
        </a>
      </DialogContent>
    </Dialog>
  );
}
