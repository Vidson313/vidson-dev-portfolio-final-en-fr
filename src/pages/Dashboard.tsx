import { api } from "@/convex/_generated/api";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { useLang } from "@/lib/i18n";
import { useQuery } from "convex/react";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  FileText,
  Inbox,
  Loader2,
  LogOut,
  Mail,
  Send,
} from "lucide-react";
import { Link, useNavigate } from "react-router";

const BRIEF_STATUS_STYLES: Record<string, string> = {
  new: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  in_review: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  completed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
};

const CONSULT_STATUS_STYLES: Record<string, string> = {
  pending: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  confirmed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  done: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
};

function formatDate(ms: number) {
  return new Date(ms).toLocaleDateString(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export default function Dashboard() {
  const { dict } = useLang();
  const { user, isLoading, signOut } = useAuth();
  const navigate = useNavigate();

  const email = user?.email ?? "";
  const inquiries = useQuery(
    api.inquiries.listByEmail,
    email ? { email } : "skip",
  );
  const consultations = useQuery(
    api.consultations.listByEmail,
    email ? { email } : "skip",
  );

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  if (isLoading) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-black">
        <Loader2 className="size-6 animate-spin text-zinc-500" />
      </main>
    );
  }

  const list = inquiries ?? [];
  const consultList = consultations ?? [];
  const stats = [
    {
      label: dict.dashboard.total,
      value: list.length,
      icon: FileText,
      accent: "text-orange-400 bg-orange-500/10",
    },
    {
      label: dict.dashboard.inReview,
      value: list.filter((i) => i.status === "in_review").length,
      icon: ClipboardList,
      accent: "text-amber-400 bg-amber-500/10",
    },
    {
      label: dict.dashboard.completed,
      value:
        list.filter((i) => i.status === "completed").length +
        consultList.filter((c) => c.status === "done").length,
      icon: Mail,
      accent: "text-emerald-400 bg-emerald-500/10",
    },
  ];

  return (
    <main className="min-h-screen bg-black text-foreground">
      {/* Header */}
      <header className="border-b border-white/10 bg-black/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-2.5">
            <img
              src="/assets/vidson-logo-transparent-orange.svg"
              alt="VIDSON.DEV logo"
              className="h-9 w-auto"
            />
            <span className="text-lg font-bold tracking-tight text-white">
              VIDSON
              <span className="text-orange-400">.DEV</span>
            </span>
            <span className="ms-2 hidden rounded-full border border-white/15 px-3 py-1 text-[11px] font-medium uppercase tracking-widest text-zinc-400 sm:inline">
              {dict.dashboard.clientPortal}
            </span>
          </div>
          <Button
            type="button"
            variant="outline"
            className="gap-2 rounded-full border-white/15 text-zinc-300 hover:bg-white/10 hover:text-white"
            onClick={handleSignOut}
          >
            <LogOut className="size-4" />
            {dict.dashboard.signOut}
          </Button>
        </div>
      </header>

      <div className="mx-auto flex w-full max-w-5xl flex-col gap-8 px-4 py-10 sm:px-6">
        {/* Welcome */}
        <div className="flex flex-col gap-2">
          <p className

[FILE_TOO_LARGE]: The combined read_files output exceeded the 100,000 character hard limit. This file was truncated after 3,935 characters. Read it separately or use code_search for the relevant section.