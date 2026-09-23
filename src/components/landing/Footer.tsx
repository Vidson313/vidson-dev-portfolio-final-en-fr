import { Github, Instagram, Linkedin, LogIn, Mail, MessageCircle, Send } from "lucide-react";
import { useLocation, useNavigate } from "react-router";
import { api } from "@/convex/_generated/api";
import { useQuery } from "convex/react";
import { useLang } from "@/lib/i18n";
import { Brand } from "./Navbar";

const SOCIALS = [
  { icon: Github, label: "GitHub", href: "https://github.com/Vidson313" },
  { icon: Linkedin, label: "LinkedIn", href: "https://linkedin.com" },
  { icon: Send, label: "Twitter / X", href: "https://x.com" },
  { icon: Instagram, label: "Instagram", href: "https://instagram.com" },
];

/**
 * Scroll targets for `footer.quickLinks`, in the same order. The two arrays are
 * zipped below, so an entry added to one needs an entry in the other.
 */
const QUICK_TARGETS = [
  "/",
  "#about",
  "#benefits",
  "/projects",
  "#process",
  "#packages",
  "#testimonials",
  "#faq",
  "#consultation",
  "#newsletter",
  "#contact",
];

export default function Footer() {
  const { t, dict } = useLang();
  const navigate = useNavigate();
  const location = useLocation();
  // The testimonials section unmounts itself when the table is empty, so its
  // link would scroll nowhere.
  const testimonials = useQuery(api.testimonials.list, { limit: 1 });
  const hasTestimonials = (testimonials?.length ?? 0) > 0;

  const handleTarget = (target: string) => {
    if (target === "/") {
      navigate("/");
      return;
    }
    if (target === "/projects" || target === "/blog") {
      navigate(target);
      return;
    }
    // Anchor links: scroll directly on the landing page, otherwise navigate
    // back to the landing page with the hash (Landing handles the scroll).
    if (location.pathname === "/") {
      document
        .querySelector(target)
        ?.scrollIntoView({ behavior: "smooth" });
    } else {
      navigate(`/#${target.slice(1)}`);
    }
  };

  const columns = [
    {
      title: t("footer.servicesTitle"),
      links: dict.footer.servicesLinks,
      targets: ["#services", "#services", "#services", "#services"],
    },
    {
      title: t("footer.expertiseTitle"),
      links: dict.footer.expertiseLinks,
      targets: ["#services", "#services", "#services", "#services"],
    },
    {
      title: t("footer.quickTitle"),
      links: dict.footer.quickLinks.filter(
        (_, i) => hasTestimonials || QUICK_TARGETS[i] !== "#testimonials",
      ),
      targets: QUICK_TARGETS.filter(
        (target) => hasTestimonials || target !== "#testimonials",
      ),
    },
  ];

  return (
    <footer className="relative overflow-hidden border-t border-white/10 bg-black">
      <div className="relative z-10 mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-6">
          {/* Brand */}
          <div className="sm:col-span-2">
            <Brand />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-zinc-400">
              {t("footer.bio")}
            </p>
            <div className="mt-5 flex gap-2.5">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  className="flex size-9 items-center justify-center rounded-full border border-white/10 text-zinc-400 transition-all hover:border-orange-400 hover:bg-orange-500 hover:text-black"
                >
                  <social.icon className="size-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {columns.map((col) => (
            <div key={col.title}>
              <h4 className="text-sm font-semibold text-white">{col.title}</h4>
              <ul className="mt-4 flex flex-col gap-2.5">
                {col.links.map((link, i) => (
                  <li key={link}>
                    <button
                      type="button"
                      onClick={() => handleTarget(col.targets[i])}
                      className="text-sm text-zinc-400 transition-colors hover:text-orange-400"
                    >
                      {link}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h4 className="text-sm font-semibold text-white">
              {t("footer.contactTitle")}
            </h4>
            <ul className="mt-4 flex flex-col gap-2.5 text-sm text-zinc-400">
              <li>
                <a
                  href="mailto:hello@vidson.dev"
                  className="inline-flex items-center gap-2 transition-colors hover:text-orange-400"
                >
                  <Mail className="size-3.5" /> {t("footer.contactEmail")}
                </a>
              </li>
              <li>
                <a
                  href="https://wa.me/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-emerald-400"
                >
                  <MessageCircle className="size-3.5" /> {t("footer.contactWhatsapp")}
                </a>
              </li>
              <li>
                <a
                  href="https://t.me/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 transition-colors hover:text-sky-400"
                >
                  <Send className="size-3.5" /> {t("footer.contactTelegram")}
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 sm:flex-row">
          <div className="flex items-center gap-3">
            <p className="text-xs text-zinc-500">{t("footer.rights")}</p>
            <button
              type="button"
              onClick={() => navigate("/admin/login")}
              aria-label={t("nav.admin")}
              title={t("nav.admin")}
              className="flex size-7 items-center justify-center rounded-full border border-white/10 text-zinc-500 transition-all hover:border-orange-400/60 hover:text-orange-300"
            >
              <LogIn className="size-3.5" />
            </button>
          </div>
          <span className="flex items-center gap-2 text-xs text-zinc-400">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            {t("footer.available")}
          </span>
        </div>
      </div>

      {/* Horizon Ambient Orange Glow emerging from bottom center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center"
      >
        {/* Core hot glow */}
        <div className="h-36 w-[340px] sm:w-[500px] rounded-t-full bg-gradient-to-t from-orange-500/35 via-orange-500/15 to-transparent blur-2xl" />
        {/* Diffuse wide ambient dome */}
        <div className="absolute -bottom-12 h-64 w-[600px] sm:w-[960px] rounded-t-full bg-[radial-gradient(ellipse_at_bottom,rgba(255,122,26,0.3)_0%,rgba(255,122,26,0.1)_45%,transparent_75%)] blur-3xl" />
      </div>
    </footer>
  );
}
