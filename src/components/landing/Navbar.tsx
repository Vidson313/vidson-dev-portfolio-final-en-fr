import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/convex/_generated/api";
import { getAdminToken } from "@/lib/admin-session";
import { useLang, type Lang } from "@/lib/i18n";
import { localizeHref } from "@/lib/seo/urls";
import { useQuery } from "convex/react";
import { ChevronDown, Shield, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useContactModal } from "@/components/landing/ContactModal";
import { AnimatePresence, motion } from "framer-motion";

/** Kept short on purpose — the rest live in the "More" dropdown below. */
const PRIMARY_LINKS = [
  { label: "nav.about", href: "#about" },
  { label: "nav.services", href: "#services" },
  { label: "nav.portfolio", href: "/projects" },
  { label: "nav.packages", href: "#packages" },
  { label: "nav.blog", href: "/blog" },
];

/**
 * The remaining landing-page sections. `gate` marks entries whose section
 * removes itself when its Convex table is empty, so the menu never offers a
 * link that scrolls nowhere.
 */
const MORE_LINKS: Array<{
  label: string;
  href: string;
  gate?: "testimonials";
}> = [
  { label: "nav.benefits", href: "#benefits" },
  { label: "nav.process", href: "#process" },
  { label: "nav.skills", href: "#skills" },
  { label: "nav.testimonials", href: "#testimonials", gate: "testimonials" },
  { label: "nav.faq", href: "#faq" },
  { label: "nav.consultation", href: "#consultation" },
];

export function Brand({ className = "" }: { className?: string }) {
  const { lang } = useLang();
  return (
    // The home link keeps the active language: "/" in English, "/fa/" in Persian.
    <a href={localizeHref("/", lang)} className={`group flex items-center gap-2.5 ${className}`}>
      <img
        src="/assets/vidson-logo-transparent-orange.svg"
        alt="VIDSON.DEV logo"
        className="h-8 w-auto drop-shadow-[0_0_12px_rgba(255,122,26,0.35)] transition-transform duration-300 group-hover:scale-105"
      />
      <span className="text-base font-bold tracking-tight text-white">
        VIDSON
        <span className="text-orange-400">.DEV</span>
      </span>
    </a>
  );
}

function LangToggle() {
  const { lang, switchLang } = useLang();
  const options: Lang[] = ["en", "fa"];
  return (
    <div className="inline-flex rounded-full border border-white/12 bg-white/[0.04] p-0.5">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => switchLang(option)}
          aria-label={option === "fa" ? "فارسی" : "English"}
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase transition-all duration-200 ${
            lang === option
              ? "bg-white text-black shadow-sm"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

const menuContainerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.04,
      delayChildren: 0.05,
    },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.15 },
  },
};

const menuItemVariants = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.16, 1, 0.3, 1] as const },
  },
  exit: { opacity: 0, y: -6, transition: { duration: 0.15 } },
};

export default function Navbar() {
  const { t } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const isAdmin = useQuery(api.admin.me, {
    token: getAdminToken() ?? undefined,
  })?.isAdmin;
  const testimonials = useQuery(api.testimonials.list, { limit: 1 });
  const moreLinks = MORE_LINKS.filter(
    (link) => link.gate !== "testimonials" || (testimonials?.length ?? 0) > 0,
  );
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const hoverTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const contactModal = useContactModal();

  const handleDropdownEnter = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setMoreOpen(true);
  };

  const handleDropdownLeave = () => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
    }
    hoverTimeoutRef.current = setTimeout(() => {
      setMoreOpen(false);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (hoverTimeoutRef.current) {
        clearTimeout(hoverTimeoutRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 16);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on Escape key
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open]);

  const handleNav = (href: string) => {
    setOpen(false);
    if (href.startsWith("/")) {
      navigate(href);
      return;
    }
    if (location.pathname === "/") {
      document.querySelector(href)?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(`/#${href.slice(1)}`);
    }
  };

  /** On the landing page this pops the modal; elsewhere it navigates there. */
  const handleContact = () => {
    setOpen(false);
    if (contactModal) contactModal.open();
    else navigate("/#contact");
  };

  return (
    <>
      {/* Mobile backdrop scrim */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm md:hidden"
          />
        )}
      </AnimatePresence>

      {/* Floating Island Navigation Bar */}
      <header className="fixed inset-x-0 top-3.5 z-50 flex justify-center px-3 pointer-events-none sm:top-5 sm:px-6">
        <div className="relative w-full max-w-5xl">
          <nav
            aria-label="Main Navigation"
            className={`pointer-events-auto flex items-center justify-between rounded-full border transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
              scrolled
                ? "border-white/15 bg-zinc-950/85 py-1.5 px-3.5 sm:px-5 shadow-[0_12px_40px_rgba(0,0,0,0.7),inset_0_1px_1px_rgba(255,255,255,0.18)] backdrop-blur-2xl"
                : "border-white/10 bg-zinc-950/70 py-2 px-4 sm:px-5 shadow-[0_8px_30px_rgba(0,0,0,0.45),inset_0_1px_1px_rgba(255,255,255,0.12)] backdrop-blur-xl"
            }`}
          >
            {/* Brand Logo */}
            <Brand />

            {/* Desktop Center Links */}
            <div className="hidden items-center gap-0.5 md:flex">
              {PRIMARY_LINKS.map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => handleNav(link.href)}
                  className="rounded-full px-3.5 py-1.5 text-[13.5px] font-medium text-zinc-400 transition-all duration-200 hover:bg-white/[0.06] hover:text-white"
                >
                  {t(link.label)}
                </button>
              ))}
              <DropdownMenu open={moreOpen} onOpenChange={setMoreOpen}>
                <DropdownMenuTrigger
                  onMouseEnter={handleDropdownEnter}
                  onMouseLeave={handleDropdownLeave}
                  className="group inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-[13.5px] font-medium text-zinc-400 transition-all duration-200 hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 data-[state=open]:bg-white/[0.08] data-[state=open]:text-white"
                >
                  {t("nav.more")}
                  <ChevronDown className="size-3.5 transition-transform duration-300 ease-out group-data-[state=open]:rotate-180" />
                </DropdownMenuTrigger>
                <DropdownMenuContent
                  align="center"
                  sideOffset={8}
                  onMouseEnter={handleDropdownEnter}
                  onMouseLeave={handleDropdownLeave}
                  className="min-w-44 border-white/10 bg-zinc-950/95 p-1.5 text-zinc-300 shadow-2xl backdrop-blur-2xl"
                >
                  {moreLinks.map((link) => (
                    <DropdownMenuItem
                      key={link.label}
                      onSelect={() => {
                        setMoreOpen(false);
                        handleNav(link.href);
                      }}
                      className="cursor-pointer rounded-lg text-[13px] transition-colors focus:bg-white/10 focus:text-orange-300"
                    >
                      {t(link.label)}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Desktop Right Group */}
            <div className="hidden items-center gap-3.5 md:flex">
              <LangToggle />

              {/* Status pill */}
              <span className="flex items-center gap-2 text-xs font-medium text-zinc-300">
                <span className="relative flex size-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                  <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                </span>
                {t("nav.available")}
              </span>

              {/* Admin button if authenticated admin */}
              {isAdmin && (
                <button
                  type="button"
                  onClick={() => window.location.assign("/admin")}
                  className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/10 px-3 py-1.5 text-xs font-semibold text-orange-300 transition-colors hover:bg-orange-500/20"
                >
                  <Shield className="size-3.5" />
                  {t("nav.admin")}
                </button>
              )}

              {/* High-End Button-in-Button CTA */}
              <button
                type="button"
                onClick={handleContact}
                className="group relative inline-flex items-center gap-2.5 rounded-full bg-white py-1 ps-4 pe-1.5 text-xs font-semibold text-black shadow-md transition-all duration-300 hover:bg-white/95 hover:shadow-[0_0_24px_rgba(255,255,255,0.25)] active:scale-[0.98]"
              >
                <span>{t("nav.contactMe")}</span>
                <span className="flex size-7 items-center justify-center rounded-full bg-black/[0.08] text-black transition-transform duration-300 ease-out group-hover:scale-105 group-hover:rotate-12">
                  <Sparkles className="size-3 text-orange-600" />
                </span>
              </button>
            </div>

            {/* Mobile Controls (Lang + Morphing Hamburger) */}
            <div className="flex items-center gap-2 md:hidden">
              <LangToggle />
              <button
                type="button"
                aria-label={t("nav.toggleMenu")}
                onClick={() => setOpen((v) => !v)}
                className="relative flex size-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white transition-colors duration-200 hover:bg-white/10 active:scale-95"
              >
                <div className="relative flex h-3.5 w-4 flex-col justify-between">
                  <span
                    className={`h-[1.5px] w-full rounded-full bg-white transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      open ? "translate-y-[6px] rotate-45" : ""
                    }`}
                  />
                  <span
                    className={`h-[1.5px] w-full rounded-full bg-white transition-all duration-200 ${
                      open ? "scale-x-0 opacity-0" : "opacity-100"
                    }`}
                  />
                  <span
                    className={`h-[1.5px] w-full rounded-full bg-white transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                      open ? "-translate-y-[6px] -rotate-45" : ""
                    }`}
                  />
                </div>
              </button>
            </div>
          </nav>

          {/* Mobile Staggered Menu Card */}
          <AnimatePresence>
            {open && (
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="no-scrollbar pointer-events-auto absolute inset-x-0 top-[calc(100%+8px)] max-h-[calc(100dvh-5.5rem)] overflow-y-auto rounded-3xl border border-white/12 bg-zinc-950/92 p-4 shadow-[0_20px_50px_rgba(0,0,0,0.85),inset_0_1px_1px_rgba(255,255,255,0.15)] backdrop-blur-3xl md:hidden"
              >
                <motion.div
                  variants={menuContainerVariants}
                  initial="hidden"
                  animate="show"
                  exit="exit"
                  className="flex flex-col gap-1"
                >
                  {[...PRIMARY_LINKS, ...moreLinks].map((link) => (
                    <motion.button
                      key={link.label}
                      variants={menuItemVariants}
                      type="button"
                      onClick={() => handleNav(link.href)}
                      className="rounded-2xl px-4 py-2.5 text-start text-sm font-medium text-zinc-300 transition-colors hover:bg-white/[0.06] hover:text-white"
                    >
                      {t(link.label)}
                    </motion.button>
                  ))}

                  {isAdmin && (
                    <motion.button
                      variants={menuItemVariants}
                      type="button"
                      onClick={() => {
                        setOpen(false);
                        // Admin is not localized, so leave the /fa tree with a full navigation.
                        window.location.assign("/admin");
                      }}
                      className="flex items-center gap-2 rounded-2xl px-4 py-2.5 text-start text-sm font-medium text-orange-300 transition-colors hover:bg-orange-500/10"
                    >
                      <Shield className="size-4" />
                      {t("nav.admin")}
                    </motion.button>
                  )}

                  {/* Status row in mobile menu */}
                  <motion.div
                    variants={menuItemVariants}
                    className="flex items-center justify-between border-t border-white/10 px-4 pt-3 mt-1"
                  >
                    <span className="flex items-center gap-2 text-xs font-medium text-zinc-400">
                      <span className="relative flex size-2">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                        <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                      </span>
                      {t("nav.available")}
                    </span>
                  </motion.div>

                  {/* Mobile CTA */}
                  <motion.button
                    variants={menuItemVariants}
                    type="button"
                    onClick={handleContact}
                    className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-full bg-white text-xs font-semibold text-black shadow-md transition-all hover:bg-white/90 active:scale-[0.98]"
                  >
                    <span>{t("nav.contactMe")}</span>
                    <Sparkles className="size-3.5 text-orange-600" />
                  </motion.button>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
}
