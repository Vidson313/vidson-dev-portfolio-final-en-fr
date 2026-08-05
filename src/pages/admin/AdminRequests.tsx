import { api } from "@/convex/_generated/api";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAction, useMutation, useQuery } from "convex/react";
import { motion } from "framer-motion";
import {
  CalendarCheck,
  Inbox,
  Loader2,
  Mail,
  MailCheck,
  MailX,
  Trash2,
  Users,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

type EmailTarget = {
  toEmail: string;
  toName?: string;
  relatedType: "subscriber" | "consultation" | "inquiry";
  relatedId: string;
};

const STATUS_STYLES: Record<string, string> = {
  new: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  in_review: "bg-amber-500/15 text-amber-300 border-amber-500/30",
  answered: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  closed: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
  completed: "bg-sky-500/15 text-sky-300 border-sky-500/30",
  pending: "bg-orange-500/15 text-orange-300 border-orange-500/30",
  confirmed: "bg-emerald-500/15 text-emerald-300 border-emerald-500/30",
  done: "bg-zinc-500/15 text-zinc-300 border-zinc-500/30",
};

function formatDate(ms: number, lang: "en" | "fa") {
  return new Intl.DateTimeFormat(lang === "fa" ? "fa-IR" : "en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ms));
}

export default function AdminRequests() {
  const { t, lang } = useLang();
  const adminToken = getAdminToken() ?? undefined;
  const subscribers = useQuery(api.adminRequests.listSubscribers, {
    token: adminToken,
  });
  const consultations = useQuery(api.adminRequests.listConsultations, {
    token: adminToken,
  });
  const inquiries = useQuery(api.adminRequests.listInquiries, {
    token: adminToken,
  });
  const emailLogs = useQuery(api.emailLogs.list, { token: adminToken });

  const deleteSubscriber = useMutation(api.adminRequests.deleteSubscriber);
  const setConsultationStatus = useMutation(
    api.adminRequests.setConsultationStatus,
  );
  const setInquiryStatus = useMutation(api.adminRequests.setInquiryStatus);
  const sendEmail = useAction(api.adminEmail.send);

  type ConsultationStatus = Parameters<typeof setConsultationStatus>[0]["status"];
  type InquiryStatus = Parameters<typeof setInquiryStatus>[0]["status"];

  const [emailTarget, setEmailTarget] = useState<EmailTarget | null>(null);
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const logsFor = (id: string) =>
    (emailLogs ?? []).filter((log) => log.relatedId === id);

  const openEmail = (target: EmailTarget) => {
    setEmailTarget(target);
    setSubject("");
    setMessage("");
  };

  const handleSend = async () => {
    if (!emailTarget) return;
    if (!subject.trim() || !message.trim()) {
      toast.error("Subject and message are required.");
      return;
    }
    setSending(true);
    try {
      const result = await sendEmail({
        token: adminToken,
        toEmail: emailTarget.toEmail,
        toName: emailTarget.toName,
        subject: subject.trim(),
        body: message.trim(),
        relatedType: emailTarget.relatedType,
        relatedId: emailTarget.relatedId,
      });
      if (result.sent) {
        toast.success(t("admin.email.sent"));
        setEmailTarget(null);
        setConfirmOpen(false);
      } else {
        toast.error(
          `${t("admin.email.failed")}${result.reason ? ` (${result.reason})` : ""}`,
        );
        setConfirmOpen(false);
      }
    } catch (error) {
      console.error("Failed to send email:", error);
      toast.error(t("admin.email.failed"));
    } finally {
      setSending(false);
    }
  };

  const renderEmpty = (label: string) => (
    <div className="flex flex-col items-center py-20 text-center">
      <Inbox className="size-9 text-zinc-600" />
      <p className="mt-3 text-sm text-zinc-400">{label}</p>
    </div>
  );

  const loading = (
    <div className="flex items-center justify-center gap-2 py-20 text-zinc-500">
      <Loader2 className="size-5 animate-spin" />
      <span className="text-sm">{t("admin.common.loading")}</span>
    </div>
  );

  return (
    <div className="flex flex-col gap-6">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <p className="text-sm font-medium text-orange-400">
          {t("admin.title")} <span className="mx-2 text-zinc-600">/</span>
          <span className="text-zinc-500">{t("admin.requests.title")}</span>
        </p>
        <h1 className="mt-3 text-3xl font-bold tracking-tight text-white">
          {t("admin.requests.title")}
        </h1>
        <p className="mt-2 text-sm text-zinc-400">{t("admin.requests.subtitle")}</p>
      </motion.div>

      <Tabs defaultValue="subscribers">
        <TabsList className="grid w-full grid-cols-3 rounded-xl border border-white/10 bg-zinc-900/40 p-1 text-zinc-400">
          <TabsTrigger value="subscribers" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-orange-500/15 data-[state=active]:text-orange-300">
            <Users className="size-3.5" />
            {t("admin.requests.tabs.subscribers")}
            <span className="text-[10px] text-zinc-600">{subscribers?.length ?? ""}</span>
          </TabsTrigger>
          <TabsTrigger value="consultations" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-orange-500/15 data-[state=active]:text-orange-300">
            <CalendarCheck className="size-3.5" />
            {t("admin.requests.tabs.consultations")}
            <span className="text-[10px] text-zinc-600">{consultations?.length ?? ""}</span>
          </TabsTrigger>
          <TabsTrigger value="inquiries" className="flex items-center gap-2 rounded-lg data-[state=active]:bg-orange-500/15 data-[state=active]:text-orange-300">
            <Mail className="size-3.5" />
            {t("admin.requests.tabs.inquiries")}
            <span className="text-[10px] text-zinc-600">{inquiries?.length ?? ""}</span>
          </TabsTrigger>
        </TabsList>

        {/* Subscribers */}
        <TabsContent value="subscribers" className="mt-4">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/40">
            {subscribers === undefined ? (
              loading
            ) : subscribers.length === 0 ? (
              renderEmpty(t("admin.requests.noSubscribers"))
            ) : (
              <ul className="flex flex-col divide-y divide-white/5">
                {subscribers.map((sub) => {
                  const logs = logsFor(sub._id);
                  const last = logs[0];
                  return (
                    <li key={sub._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white">{sub.email}</p>
                        <p className="mt-0.5 text-xs text-zinc-500">
                          {t("admin.requests.fields.source")}: {sub.source ?? "blog"} ·{" "}
                          {t("admin.requests.fields.submitted")}: {formatDate(sub.createdAt, lang)}
                        </p>
                        {logs.length > 0 && (
                          <p className="mt-1 flex items-center gap-1 text-[11px] text-zinc-600">
                            {last?.status === "sent" ? (
                              <MailCheck className="size-3 text-emerald-500" />
                            ) : (
                              <MailX className="size-3 text-red-500" />
                            )}
                            {t("admin.requests.lastEmail")}: {formatDate(last?.sentAt ?? 0, lang)} · {logs.length} {t("admin.requests.emailsSent")}
                          </p>
                        )}
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            openEmail({
                              toEmail: sub.email,
                              toName: sub.email,
                              relatedType: "subscriber",
                              relatedId: sub._id,
                            })
                          }
                          className="h-8 gap-1.5 rounded-full border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
                        >
                          <Mail className="size-3.5" />
                          {t("admin.requests.email")}
                        </Button>
                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              await deleteSubscriber({
                                id: sub._id,
                                token: adminToken,
                              });
                              toast.success(t("admin.common.deleted"));
                            } catch (error) {
                              console.error(error);
                            }
                          }}
                          className="flex size-8 items-center justify-center rounded-lg border border-white/10 text-zinc-400 transition-colors hover:border-red-500/40 hover:text-red-300"
                          aria-label={t("admin.common.delete")}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </TabsContent>

        {/* Consultations */}
        <TabsContent value="consultations" className="mt-4">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/40">
            {consultations === undefined ? (
              loading
            ) : consultations.length === 0 ? (
              renderEmpty(t("admin.requests.noConsultations"))
            ) : (
              <ul className="flex flex-col divide-y divide-white/5">
                {consultations.map((c) => {
                  const logs = logsFor(c._id);
                  const last = logs[0];
                  return (
                    <li key={c._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-white">
                          {c.name} <span className="ms-1 text-xs font-normal text-zinc-500">{c.email}</span>
                        </p>
                        <p className="mt-1 truncate text-xs text-zinc-400">
                          {c.topic} · {c.date} {c.time}
                        </p>
                        <p className="mt-0.5 text-[11px] text-zinc-600">
                          {t("admin.requests.fields.submitted")}: {formatDate(c.createdAt, lang)}
                          {logs.length > 0 &&
                            ` · ${t("admin.requests.lastEmail")}: ${formatDate(last?.sentAt ?? 0, lang)} (${logs.length} ${t("admin.requests.emailsSent")})`}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Select
                          value={c.status}
                          onValueChange={async (value) => {
                            try {
                              await setConsultationStatus({
                                id: c._id,
                                status: value as ConsultationStatus,
                                token: adminToken,
                              });
                            } catch (error) {
                              console.error(error);
                            }
                          }}
                        >
                          <SelectTrigger className={`h-8 w-36 rounded-full border px-3 text-xs ${STATUS_STYLES[c.status] ?? STATUS_STYLES.pending}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="border-white/10 bg-zinc-950 text-white">
                            <SelectItem value="pending">{t("admin.status.pending")}</SelectItem>
                            <SelectItem value="confirmed">{t("admin.status.confirmed")}</SelectItem>
                            <SelectItem value="answered">{t("admin.status.answered")}</SelectItem>
                            <SelectItem value="done">{t("admin.status.done")}</SelectItem>
                            <SelectItem value="closed">{t("admin.status.closed")}</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            openEmail({
                              toEmail: c.email,
                              toName: c.name,
                              relatedType: "consultation",
                              relatedId: c._id,
                            })
                          }
                          className="h-8 gap-1.5 rounded-full border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
                        >
                          <Mail className="size-3.5" />
                          {t("admin.requests.email")}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </TabsContent>

        {/* Inquiries */}
        <TabsContent value="inquiries" className="mt-4">
          <div className="rounded-2xl border border-white/10 bg-zinc-900/40">
            {inquiries === undefined ? (
              loading
            ) : inquiries.length === 0 ? (
              renderEmpty(t("admin.requests.noInquiries"))
            ) : (
              <ul className="flex flex-col divide-y divide-white/5">
                {inquiries.map((inq) => {
                  const logs = logsFor(inq._id);
                  const last = logs[0];
                  return (
                    <li key={inq._id} className="flex flex-wrap items-center justify-between gap-3 p-4">
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-white">
                          {inq.name} <span className="ms-1 text-xs font-normal text-zinc-500">{inq.email}</span>
                        </p>
                        <p className="mt-0.5 text-xs text-orange-300/90">{inq.service}</p>
                        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                          {inq.message}
                        </p>
                        <p className="mt-1.5 text-[11px] text-zinc-600">
                          {t("admin.requests.fields.submitted")}: {formatDate(inq.createdAt, lang)}
                          {logs.length > 0 &&
                            ` · ${t("admin.requests.lastEmail")}: ${formatDate(last?.sentAt ?? 0, lang)} (${logs.length} ${t("admin.requests.emailsSent")})`}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        <Select
                          value={inq.status}
                          onValueChange={async (value) => {
                            try {
                              await setInquiryStatus({
                                id: inq._id,
                                status: value as InquiryStatus,
                                token: adminToken,
                              });
                            } catch (error) {
                              console.error(error);
                            }
                          }}
                        >
                          <SelectTrigger className={`h-8 w-36 rounded-full border px-3 text-xs ${STATUS_STYLES[inq.status] ?? STATUS_STYLES.new}`}>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="border-white/10 bg-zinc-950 text-white">
                            <SelectItem value="new">{t("admin.status.new")}</SelectItem>
                            <SelectItem value="in_review">{t("admin.status.inReview")}</SelectItem>
                            <SelectItem value="answered">{t("admin.status.answered")}</SelectItem>
                            <SelectItem value="completed">{t("admin.status.done")}</SelectItem>
                            <SelectItem value="closed">{t("admin.status.closed")}</SelectItem>
                          </SelectContent>
                        </Select>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() =>
                            openEmail({
                              toEmail: inq.email,
                              toName: inq.name,
                              relatedType: "inquiry",
                              relatedId: inq._id,
                            })
                          }
                          className="h-8 gap-1.5 rounded-full border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white"
                        >
                          <Mail className="size-3.5" />
                          {t("admin.requests.email")}
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Compose email dialog */}
      <Dialog open={emailTarget !== null} onOpenChange={(v) => !v && setEmailTarget(null)}>
        <DialogContent className="max-w-lg border-white/10 bg-zinc-950 text-white">
          <DialogHeader>
            <DialogTitle>{t("admin.email.title")}</DialogTitle>
            <DialogDescription className="text-zinc-400">
              {t("admin.email.desc")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
              <span className="text-xs text-zinc-500">{t("admin.email.to")}:</span>
              <span className="font-medium text-orange-300">{emailTarget?.toEmail}</span>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">{t("admin.email.subject")}</Label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="h-10 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500"
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">{t("admin.email.message")}</Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="min-h-40 rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500"
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEmailTarget(null)}
              className="text-zinc-300 hover:bg-white/10 hover:text-white"
            >
              {t("admin.common.cancel")}
            </Button>
            <Button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={sending || !subject.trim() || !message.trim()}
              className="rounded-full bg-white text-black hover:bg-white/90"
            >
              {sending ? <Loader2 className="size-4 animate-spin" /> : t("admin.email.send")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Send confirmation */}
      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="border-white/10 bg-zinc-950 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("admin.email.confirm")}</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              {t("admin.email.confirmDesc").replace("{email}", emailTarget?.toEmail ?? "")}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="gap-2">
            <AlertDialogCancel className="border-white/10 bg-transparent text-zinc-300 hover:bg-white/10">
              {t("admin.common.cancel")}
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleSend}
              className="rounded-full bg-orange-500 text-black hover:bg-orange-400"
            >
              {t("admin.common.send")}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
