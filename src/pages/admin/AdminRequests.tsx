import { api } from "@/convex/_generated/api";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import ConsultationsTab from "@/pages/admin/requests/ConsultationsTab";
import EmailComposer from "@/pages/admin/requests/EmailComposer";
import InquiriesTab from "@/pages/admin/requests/InquiriesTab";
import SubscribersTab from "@/pages/admin/requests/SubscribersTab";
import type { EmailTarget } from "@/pages/admin/requests/shared";
import { useQuery } from "convex/react";
import { motion } from "framer-motion";
import { CalendarCheck, Mail, Users } from "lucide-react";
import { useState } from "react";

const triggerClass =
  "flex items-center gap-2 rounded-lg data-[state=active]:bg-orange-500/15 data-[state=active]:text-orange-300";

/**
 * Shell for /admin/requests. It owns the queries and the email target; the
 * three tab panels and the compose dialog live in ./requests/.
 */
export default function AdminRequests() {
  const { t } = useLang();
  const token = getAdminToken() ?? undefined;
  const subscribers = useQuery(api.adminRequests.listSubscribers, { token });
  const consultations = useQuery(api.adminRequests.listConsultations, { token });
  const inquiries = useQuery(api.adminRequests.listInquiries, { token });
  const emailLogs = useQuery(api.emailLogs.list, { token });

  const [emailTarget, setEmailTarget] = useState<EmailTarget | null>(null);

  const logsFor = (id: string) =>
    (emailLogs ?? []).filter((log) => log.relatedId === id);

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
        <p className="mt-2 text-sm text-zinc-400">
          {t("admin.requests.subtitle")}
        </p>
      </motion.div>

      <Tabs defaultValue="subscribers">
        <TabsList className="grid w-full grid-cols-3 rounded-xl border border-white/10 bg-zinc-900/40 p-1 text-zinc-400">
          <TabsTrigger value="subscribers" className={triggerClass}>
            <Users className="size-3.5" />
            {t("admin.requests.tabs.subscribers")}
            <span className="text-[10px] text-zinc-600">
              {subscribers?.length ?? ""}
            </span>
          </TabsTrigger>
          <TabsTrigger value="consultations" className={triggerClass}>
            <CalendarCheck className="size-3.5" />
            {t("admin.requests.tabs.consultations")}
            <span className="text-[10px] text-zinc-600">
              {consultations?.length ?? ""}
            </span>
          </TabsTrigger>
          <TabsTrigger value="inquiries" className={triggerClass}>
            <Mail className="size-3.5" />
            {t("admin.requests.tabs.inquiries")}
            <span className="text-[10px] text-zinc-600">
              {inquiries?.length ?? ""}
            </span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="subscribers" className="mt-4">
          <SubscribersTab
            subscribers={subscribers}
            logsFor={logsFor}
            onEmail={setEmailTarget}
          />
        </TabsContent>

        <TabsContent value="consultations" className="mt-4">
          <ConsultationsTab
            consultations={consultations}
            logsFor={logsFor}
            onEmail={setEmailTarget}
          />
        </TabsContent>

        <TabsContent value="inquiries" className="mt-4">
          <InquiriesTab
            inquiries={inquiries}
            logsFor={logsFor}
            onEmail={setEmailTarget}
          />
        </TabsContent>
      </Tabs>

      {emailTarget && (
        <EmailComposer
          target={emailTarget}
          onClose={() => setEmailTarget(null)}
        />
      )}
    </div>
  );
}
