import { api } from "@/convex/_generated/api";
import { useLang } from "@/lib/i18n";
import { FunctionReturnType } from "convex/server";
import { Inbox, Loader2 } from "lucide-react";

/** Who an admin email is addressed to, plus what record it relates to. */
export type EmailTarget = {
  toEmail: string;
  toName?: string;
  relatedType: "subscriber" | "consultation" | "inquiry";
  relatedId: string;
};

export type EmailLog = FunctionReturnType<typeof api.emailLogs.list>[number];
export type Subscriber = FunctionReturnType<
  typeof api.adminRequests.listSubscribers
>[number];
export type Consultation = FunctionReturnType<
  typeof api.adminRequests.listConsultations
>[number];
export type Inquiry = FunctionReturnType<
  typeof api.adminRequests.listInquiries
>[number];

/** Chip colours shared by the consultation and inquiry status pickers. */
export const STATUS_STYLES: Record<string, string> = {
  new: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  in_review: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  answered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  closed: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  completed: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  pending: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  confirmed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  done: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
};

export function formatDate(ms: number, lang: "en" | "fa") {
  return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ms));
}

export function EmptyState({ label }: { label: string }) {
  return (
    <div className="flex flex-col items-center py-20 text-center">
      <Inbox className="size-9 text-zinc-600" />
      <p className="mt-3 text-sm text-zinc-400">{label}</p>
    </div>
  );
}

export function LoadingState() {
  const { t } = useLang();
  return (
    <div className="flex items-center justify-center gap-2 py-20 text-zinc-500">
      <Loader2 className="size-5 animate-spin" />
      <span className="text-sm">{t("admin.common.loading")}</span>
    </div>
  );
}

/** Shell every tab list shares. */
export function TabPanel({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-zinc-900/40">
      {children}
    </div>
  );
}
