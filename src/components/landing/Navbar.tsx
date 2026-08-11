import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { getAdminToken } from "@/lib/admin-session";
import { useLang, type Lang } from "@/lib/i18n";
import { useQuery } from "convex/react";
import { ChevronDown, Menu, Shield, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useContactModal } from "@/components/landing/ContactModal";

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
  { label: "nav.newsletter", href: "#newsletter" },
];

export function Brand({ className = "" }: { className?: string }) {
  return (
    <a href="/" className={`group flex items-center gap-2.5 ${className}`}>
      <img
        src="/assets/vidson-logo-transparent-orange.svg"
        alt="VIDSON.DEV logo"
        className="h-9 w-auto drop-shadow-[0_0_12px_rgba(255,122,26,0.35)] transition-transform group-hover:scale-105"
      />
      <span className="text-lg font-bold tracking-tight text-white">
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
    <div className="inline-flex rounded-full border border-white/15 bg-white/[0.03] p-0.5">
      {options.map((option) => (
        <button
          key={option}
          type="button"
          onClick={() => switchLang(option)}
          aria-label={option === "fa" ? "فارسی" : "English"}
          className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase transition-all ${
            lang === option
              ? "bg-white text-black"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
}

export default function Navbar() {
  const { t } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated } = useAuth();
  const isAdmin = useQuery(api.admin.me, {
    token: getAdminToken() ?? undefined,
  })?.isAdmin;
  // The testimonials section hides itself when the table is empty; the same
  // query the landing page already issues tells us whether to offer the link.
  const testimonials = useQuery(api.testimonials.list, { limit: 1 });
  const moreLinks = MORE_LINKS.filter(
    (link) => link.gate !== "testimonials" || (testimonials?.length ?? 0) > 0,
  );
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const contactModal = useContactModal();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "border-b border-white/10 bg-black/80 backdrop-blur-xl"
          : "border-b border-transparent bg-transparent"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Brand />

        {/* Center links */}
        <nav className="hidden items-center gap-1 md:flex">
          {PRIMARY_LINKS.map((link) => (
            <button
              key={link.label}
              type="button"
              onClick={() => handleNav(link.href)}
              className="rounded-full px-4 py-2 text-sm text-zinc-400 transition-colors hover:text-white"
            >
              {t(link.label)}
            </button>
          ))}
          <DropdownMenu>
            <DropdownMenuTrigger className="group inline-flex items-center gap-1 rounded-full px-4 py-2 text-sm text-zinc-400 outline-none transition-colors hover:text-white data-[state=open]:text-white">
              {t("nav.more")}
              <ChevronDown className="size-3.5 transition-transform group-data-[state=open]:rotate-180" />
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="center"
              className="min-w-44 border-white/10 bg-zinc-950/95 text-zinc-300 backdrop-blur-xl"
            >
              {moreLinks.map((link) => (
                <DropdownMenuItem
                  key={link.label}
                  onSelect={() => handleNav(link.href)}
                  className="cursor-pointer text-sm focus:bg-white/5 focus:text-orange-300"
                >
                  {t(link.label)}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </nav>

        <div className="hidden items-center gap-4 md:flex">
          <LangToggle />
          <span className="flex items-center gap-2 text-sm text-zinc-300">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            {t("nav.available")}
          </span>
          {isAdmin && isAuthenticated && (
            <button
              type="button"
              onClick={() => navigate("/admin")}
              className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/10 px-3.5 py-2 text-xs font-semibold text-orange-300 transition-colors hover:bg-orange-500/20"
            >
              <Shield className="size-3.5" />
              {t("nav.admin")}
            </button>
          )}
          <Button
            type="button"
            onClick={handleContact}
            className="rounded-full border border-white/25 bg-black text-white shadow-sm transition-all hover:bg-white hover:text-black hover:border-white"
          >
            {t("nav.contactMe")}
          </Button>
        </div>

        {/* Mobile toggle */}
        <div className="flex items-center gap-2 md:hidden">
          <LangToggle />
          <button
            type="button"
            aria-label={t("nav.toggleMenu")}
            onClick={() => setOpen((v) => !v)}
            className="flex size-10 items-center justify-center rounded-lg border border-white/10 text-white"
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="border-b border-white/10 bg-black/95 backdrop-blur-xl md:hidden">
          <nav className="flex max-h-[70vh] flex-col gap-1 overflow-y-auto px-4 py-4">
            {[...PRIMARY_LINKS, ...moreLinks].map((link) => (
              <button
                key={link.label}
                type="button"
                onClick={() => handleNav(link.href)}
                className="rounded-lg px-4 py-3 text-start text-sm text-zinc-300 transition-colors hover:bg-white/5 hover:text-white"
              >
                {t(link.label)}
              </button>
            ))}
            {isAdmin && isAuthenticated && (
              <button
                type="button"
                onClick={() => {
                  setOpen(false);
                  navigate("/admin");
                }}
                className="flex items-center gap-2 rounded-lg px-4 py-3 text-start text-sm text-orange-300 transition-colors hover:bg-orange-500/10"
              >
                <Shield className="size-4" />
                {t("nav.admin")}
              </button>
            )}
            <Button
              type="button"
              onClick={handleContact}
              className="mt-2 rounded-full border border-white/25 bg-black text-white hover:bg-white hover:text-black"
            >
              {t("nav.contactMe")}
            </Button>
          </nav>
        </div>
      )}
    </header>
  );
}
