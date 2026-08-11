import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { useMutation } from "convex/react";
import { Mail } from "lucide-react";
import {
  EmptyState,
  LoadingState,
  STATUS_STYLES,
  TabPanel,
  formatDate,
  type EmailLog,
  type EmailTarget,
  type Inquiry,
} from "./shared";

export default function InquiriesTab({
  inquiries,
  logsFor,
  onEmail,
}: {
  inquiries: Inquiry[] | undefined;
  logsFor: (id: string) => EmailLog[];
  onEmail: (target: EmailTarget) => void;
}) {
  const { t, lang } = useLang();
  const setStatus = useMutation(api.adminRequests.setInquiryStatus);
  type Status = Parameters<typeof setStatus>[0]["status"];

  if (inquiries === undefined)
    return (
      <TabPanel>
        <LoadingState />
      </TabPanel>
    );
  if (inquiries.length === 0)
    return (
      <TabPanel>
        <EmptyState label={t("admin.requests.noInquiries")} />
      </TabPanel>
    );

  return (
    <TabPanel>
      <ul className="flex flex-col divide-y divide-white/5">
        {inquiries.map((inq) => {
          const logs = logsFor(inq._id);
          const last = logs[0];
          return (
            <li
              key={inq._id}
              className="flex flex-wrap items-center justify-between gap-3 p-4"
            >
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">
                  {inq.name}{" "}
                  <span className="ms-1 text-xs font-normal text-zinc-500">
                    {inq.email}
                  </span>
                </p>
                <p className="mt-0.5 text-xs text-orange-300/90">
                  {inq.service}
                </p>
                <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-400">
                  {inq.message}
                </p>
                <p className="mt-1.5 text-[11px] text-zinc-600">
                  {t("admin.requests.fields.submitted")}:{" "}
                  {formatDate(inq.createdAt, lang)}
                  {logs.length > 0 &&
                    ` · ${t("admin.requests.lastEmail")}: ${formatDate(last?.sentAt ?? 0, lang)} (${logs.length} ${t("admin.requests.emailsSent")})`}
                </p>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <Select
                  value={inq.status}
                  onValueChange={async (value) => {
                    try {
                      await setStatus({
                        id: inq._id,
                        status: value as Status,
                        token: getAdminToken() ?? undefined,
                      });
                    } catch (error) {
                      console.error(error);
                    }
                  }}
                >
                  <SelectTrigger
                    className={`h-8 w-36 rounded-full border px-3 text-xs ${STATUS_STYLES[inq.status] ?? STATUS_STYLES.new}`}
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="border-white/10 bg-zinc-950 text-white">
                    <SelectItem value="new">{t("admin.status.new")}</SelectItem>
                    <SelectItem value="in_review">
                      {t("admin.status.inReview")}
                    </SelectItem>
                    <SelectItem value="answered">
                      {t("admin.status.answered")}
                    </SelectItem>
                    <SelectItem value="completed">
                      {t("admin.status.done")}
                    </SelectItem>
                    <SelectItem value="closed">
                      {t("admin.status.closed")}
                    </SelectItem>
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    onEmail({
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
    </TabPanel>
  );
}
