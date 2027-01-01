import { useAuth } from "@/hooks/use-auth";
import { clearAdminToken } from "@/lib/admin-session";
import { useLang, type Lang } from "@/lib/i18n";
import { useSeo } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import {
  ExternalLink,
  FileText,
  FolderKanban,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Quote,
  X,
} from "lucide-react";
import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router";

const NAV = [
  { to: "/admin", label: "admin.nav.overview", icon: LayoutDashboard, end: true },
  { to: "/admin/posts", label: "admin.nav.posts", icon: FileText, end: false },
  { to: "/admin/projects", label: "admin.nav.projects", icon: FolderKanban, end: false },
  { to: "/admin/testimonials", label: "admin.nav.testimonials", icon: Quote, end: false },
  { to: "/admin/requests", label: "admin.nav.requests", icon: Inbox, end: false },
];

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
          className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase transition-all ${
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

function Brand({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <a
      href="/"
      onClick={onNavigate}
      className="flex items-center gap-2.5"
    >
      <img
        src="/assets/vidson-logo-transparent-orange.svg"
        alt="VIDSON.DEV logo"
        className="h-8 w-auto"
      />
      <span className="text-base font-bold tracking-tight text-white">
        VIDSON<span className="text-orange-400">.DEV</span>
      </span>
    </a>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const { t } = useLang();
  return (
    <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto p-4">
      {NAV.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.end}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
              isActive
                ? "bg-orange-500/15 text-orange-300"
                : "text-zinc-400 hover:bg-white/5 hover:text-white"
            }`
          }
        >
          <item.icon className="size-4" />
          {t(item.label)}
        </NavLink>
      ))}
    </nav>
  );
}

export default function AdminLayout() {
  const { t, lang } = useLang();
  const { signOut } = useAuth();
  // The admin area is private: keep it out of search indexes entirely.
  useSeo({
    title: `${t("admin.nav.overview")} — VIDSON.DEV Admin`,
    lang,
    noindex: true,
  });
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    clearAdminToken();
    try {
      await signOut();
    } catch {
      // ignore
    }
    navigate("/admin/login");
  };

  return (
    <div className="min-h-screen bg-black text-foreground">
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 start-0 z-40 hidden w-60 flex-col border-e border-white/10 bg-zinc-950/80 backdrop-blur-xl lg:flex">
        <div className="border-b border-white/10 px-4 py-4">
          <Brand />
        </div>
        <SidebarContent />
        <div className="flex flex-col gap-2 border-t border-white/10 p-4">
          <a
            href="/"
            className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm text-zinc-400 transition-all hover:bg-white/5 hover:text-white"
          >
            <ExternalLink className="size-4" />
            {t("admin.common.viewSite")}
          </a>
          <Button
            type="button"
            variant="outline"
            onClick={handleSignOut}
            className="w-full justify-start gap-2 rounded-xl border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
          >
            <LogOut className="size-4" />
            {t("admin.common.signOut")}
          </Button>
        </div>
      </aside>

      {/* Mobile top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-white/10 bg-black/80 px-4 backdrop-blur-xl lg:hidden">
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
            className="flex size-9 items-center justify-center rounded-lg border border-white/10 text-white"
          >
            <Menu className="size-4" />
          </button>
          <Brand />
        </div>
        <LangToggle />
      </header>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="absolute inset-0 bg-black/70"
            onClick={() => setOpen(false)}
          />
          <motion.aside
            initial={{ x: -280 }}
            animate={{ x: 0 }}
            transition={{ type: "tween", duration: 0.25 }}
            className="absolute inset-y-0 start-0 flex w-64 flex-col border-e border-white/10 bg-zinc-950"
          >
            <div className="flex items-center justify-between border-b border-white/10 px-4 py-3">
              <Brand onNavigate={() => setOpen(false)} />
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setOpen(false)}
                className="flex size-8 items-center justify-center rounded-lg text-zinc-400 hover:text-white"
              >
                <X className="size-4" />
              </button>
            </div>
            <SidebarContent onNavigate={() => setOpen(false)} />
            <div className="flex flex-col gap-2 border-t border-white/10 p-4">
              <a
                href="/"
                onClick={() => setOpen(false)}
                className="flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm text-zinc-400"
              >
                <ExternalLink className="size-4" />
                {t("admin.common.viewSite")}
              </a>
              <Button
                type="button"
                variant="outline"
                onClick={handleSignOut}
                className="w-full justify-start gap-2 rounded-xl border-white/10 text-zinc-300"
              >
                <LogOut className="size-4" />
                {t("admin.common.signOut")}
              </Button>
            </div>
          </motion.aside>
        </div>
      )}

      {/* Main content */}
      <main className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:ms-60 lg:px-10">
        <Outlet />
      </main>
    </div>
  );
}
