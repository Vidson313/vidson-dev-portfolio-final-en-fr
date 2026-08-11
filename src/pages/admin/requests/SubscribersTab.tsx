import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { useMutation } from "convex/react";
import { Mail, MailCheck, MailX, Trash2 } from "lucide-react";
import { toast } from "sonner";
import {
  EmptyState,
  LoadingState,
  TabPanel,
  formatDate,
  type EmailLog,
  type EmailTarget,
  type Subscriber,
} from "./shared";

export default function SubscribersTab({
  subscribers,
  logsFor,
  onEmail,
}: {
  subscribers: Subscriber[] | undefined;
  logsFor: (id: string) => EmailLog[];
  onEmail: (target: EmailTarget) => void;
}) {
  const { t, lang } = useLang();
  const deleteSubscriber = useMutation(api.adminRequests.deleteSubscriber);

  if (subscribers === undefined)
    return (
      <TabPanel>
        <LoadingState />
      </TabPanel>
    );
  if (subscribers.length === 0)
    return (
      <TabPanel>
        <EmptyState label={t("admin.requests.noSubscribers")} />
      </TabPanel>
    );

  return (
    <TabPanel>
      <ul className="flex flex-col divide-y divide-white/5">
        {subscribers.map((sub) => {
          const logs = logsFor(sub._id);
          const last = logs[0];
          return (
            <li
              key={sub._id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0">
                <p className="text-sm font-medium text-white">{sub.email}</p>
                <p className="mt-0.5 text-xs text-zinc-500">
                  {t("admin.requests.fields.source")}: {sub.source ?? "blog"} ·{" "}
                  {t("admin.requests.fields.submitted")}:{" "}
                  {formatDate(sub.createdAt, lang)}
                </p>
                {logs.length > 0 && (
                  <p className="mt-1 flex items-center gap-1 text-[11px] text-zinc-600">
                    {last?.status === "sent" ? (
                      <MailCheck className="size-3 text-emerald-500" />
                    ) : (
                      <MailX className="size-3 text-red-500" />
                    )}
                    {t("admin.requests.lastEmail")}:{" "}
                    {formatDate(last?.sentAt ?? 0, lang)} · {logs.length}{" "}
                    {t("admin.requests.emailsSent")}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 items-center gap-1.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    onEmail({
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
                        token: getAdminToken() ?? undefined,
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
    </TabPanel>
  );
}
