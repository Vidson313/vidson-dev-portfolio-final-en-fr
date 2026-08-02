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
  const { t, dict } = useLang();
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
          <p className="text-sm text-zinc-500">{dict.dashboard.welcome}</p>
          <h1 className="text-3xl font-bold tracking-tight text-white">
            {user?.name || dict.dashboard.client}
          </h1>
          {email ? (
            <p className="text-sm text-zinc-400">
              {dict.dashboard.briefsFrom} {email}
            </p>
          ) : (
            <p className="text-sm text-zinc-400">{dict.dashboard.guest}</p>
          )}
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-white/10 bg-zinc-900/40 p-5"
            >
              <div
                className={`flex size-10 items-center justify-center rounded-xl ${stat.accent}`}
              >
                <stat.icon className="size-5" />
              </div>
              <p className="mt-4 text-3xl font-bold text-white">{stat.value}</p>
              <p className="mt-1 text-sm text-zinc-400">{stat.label}</p>
            </div>
          ))}
        </div>

        {/* Inquiries */}
        <div className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Inbox className="size-5 text-orange-400" />
              <h2 className="text-lg font-semibold text-white">
                {dict.dashboard.yourBriefs}
              </h2>
            </div>
            <Link
              to="/#contact"
              className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs font-medium text-orange-300 transition-all hover:bg-orange-500/20"
            >
              <Send className="size-3.5" />
              {dict.dashboard.newBrief}
            </Link>
          </div>

          {inquiries === undefined ? (
            <div className="flex items-center justify-center gap-2 py-16 text-zinc-500">
              <Loader2 className="size-5 animate-spin" />
              {dict.dashboard.loadingBriefs}
            </div>
          ) : list.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <div className="flex size-14 items-center justify-center rounded-full border border-white/10 bg-white/[0.03]">
                <FileText className="size-6 text-zinc-500" />
              </div>
              <p className="mt-4 text-sm text-zinc-400">
                {dict.dashboard.noBriefs}
              </p>
              <Link
                to="/#contact"
                className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-black transition-all hover:-translate-y-0.5"
              >
                {dict.dashboard.startProject}
                <ArrowRight className="size-4 rtl:rotate-180" />
              </Link>
            </div>
          ) : (
            <ul className="mt-6 flex flex-col gap-3">
              {list.map((inquiry) => (
                <li
                  key={inquiry._id}
                  className="rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-colors hover:border-white/20"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-sm font-semibold text-white">
                        {inquiry.service}
                      </p>
                      <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                        {inquiry.message}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${BRIEF_STATUS_STYLES[inquiry.status] ?? BRIEF_STATUS_STYLES.new}`}
                    >
                      {inquiry.status === "in_review"
                        ? dict.dashboard.inReview
                        : inquiry.status === "completed"
                          ? dict.dashboard.completed
                          : dict.dashboard.pending}
                    </span>
                  </div>
                  <p className="mt-3 flex items-center gap-1.5 text-xs text-zinc-600">
                    <CalendarDays className="size-3.5" />
                    {dict.dashboard.submitted} {formatDate(inquiry.createdAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Consultations */}
        <div className="rounded-2xl border border-white/10 bg-zinc-900/40 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CalendarCheck className="size-5 text-orange-400" />
              <h2 className="text-lg font-semibold text-white">
                {dict.dashboard.consultations}
              </h2>
            </div>
            <Link
              to="/#consultation"
              className="inline-flex items-center gap-1.5 rounded-full border border-orange-500/40 bg-orange-500/10 px-4 py-2 text-xs font-medium text-orange-300 transition-all hover:bg-orange-500/20"
            >
              <CalendarCheck className="size-3.5" />
              {dict.dashboard.bookConsult}
            </Link>
          </div>

          {consultations === undefined ? (
            <div className="flex items-center justify-center gap-2 py-16 text-zinc-500">
              <Loader2 className="size-5 animate-spin" />
              {dict.dashboard.loadingBriefs}
            </div>
          ) : consultList.length === 0 ? (
            <div className="flex flex-col items-center py-16 text-center">
              <CalendarCheck className="size-8 text-zinc-600" />
              <p className="mt-4 text-sm text-zinc-400">
                {dict.dashboard.noConsults}
              </p>
            </div>
          ) : (
            <ul className="mt-6 flex flex-col gap-3">
              {consultList.map((consult) => (
                <li
                  key={consult._id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/10 bg-white/[0.02] p-5 transition-colors hover:border-white/20"
                >
                  <div>
                    <p className="text-sm font-semibold text-white">
                      {consult.topic}
                    </p>
                    <p className="mt-1 text-xs text-zinc-500">
                      {consult.date} · {consult.time}
                    </p>
                  </div>
                  <span
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${CONSULT_STATUS_STYLES[consult.status] ?? CONSULT_STATUS_STYLES.pending}`}
                  >
                    {consult.status === "confirmed"
                      ? dict.dashboard.confirmed
                      : consult.status === "done"
                        ? dict.dashboard.done
                        : dict.dashboard.pending}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Packages quick reference */}
        <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-orange-500/[0.07] to-transparent p-6">
          <h2 className="text-lg font-semibold text-white">
            {dict.dashboard.freshQuote}
          </h2>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-zinc-400">
            {dict.dashboard.freshQuoteDesc}
          </p>
          <Link
            to="/#packages"
            className="mt-5 inline-flex h-10 items-center gap-2 rounded-full border border-white/20 bg-black/40 px-6 text-sm font-medium text-white transition-all hover:border-orange-400/50 hover:bg-orange-500/10 hover:text-orange-200"
          >
            {dict.dashboard.viewPackages}
            <ArrowRight className="size-4 rtl:rotate-180" />
          </Link>
        </div>
      </div>
    </main>
  );
}
