import { api } from "@/convex/_generated/api";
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
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { getAdminToken } from "@/lib/admin-session";
import { useLang } from "@/lib/i18n";
import { useAction } from "convex/react";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import type { EmailTarget } from "./shared";

const fieldClass =
  "rounded-xl border-white/10 bg-white/[0.04] text-white placeholder:text-zinc-500";

/**
 * Compose dialog plus its send confirmation. Mounted only while a target is
 * set, so the subject/message state resets between recipients without an
 * effect that copies props into state.
 */
export default function EmailComposer({
  target,
  onClose,
}: {
  target: EmailTarget;
  onClose: () => void;
}) {
  const { t } = useLang();
  const sendEmail = useAction(api.adminEmail.send);

  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);

  const handleSend = async () => {
    if (!subject.trim() || !message.trim()) {
      toast.error("Subject and message are required.");
      return;
    }
    setSending(true);
    try {
      const result = await sendEmail({
        toEmail: target.toEmail,
        toName: target.toName,
        subject: subject.trim(),
        body: message.trim(),
        relatedType: target.relatedType,
        relatedId: target.relatedId,
        token: getAdminToken() ?? undefined,
      });
      setConfirmOpen(false);
      if (result.sent) {
        toast.success(t("admin.email.sent"));
        onClose();
      } else {
        toast.error(
          `${t("admin.email.failed")}${result.reason ? ` (${result.reason})` : ""}`,
        );
      }
    } catch (error) {
      console.error("Failed to send email:", error);
      toast.error(t("admin.email.failed"));
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <Dialog open onOpenChange={(v) => !v && onClose()}>
        <DialogContent className="max-w-lg border-white/10 bg-zinc-950 text-white">
          <DialogHeader>
            <DialogTitle>{t("admin.email.title")}</DialogTitle>
            <DialogDescription className="text-zinc-400">
              {t("admin.email.desc")}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.02] px-4 py-3 text-sm">
              <span className="text-xs text-zinc-500">
                {t("admin.email.to")}:
              </span>
              <span className="font-medium text-orange-300">
                {target.toEmail}
              </span>
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">
                {t("admin.email.subject")}
              </Label>
              <Input
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className={`h-10 ${fieldClass}`}
              />
            </div>
            <div className="flex flex-col gap-1.5">
              <Label className="text-xs text-zinc-400">
                {t("admin.email.message")}
              </Label>
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className={`min-h-40 ${fieldClass}`}
              />
            </div>
          </div>
          <DialogFooter className="gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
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
              {sending ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                t("admin.email.send")
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent className="border-white/10 bg-zinc-950 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle>{t("admin.email.confirm")}</AlertDialogTitle>
            <AlertDialogDescription className="text-zinc-400">
              {t("admin.email.confirmDesc").replace("{email}", target.toEmail)}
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
    </>
  );
}
