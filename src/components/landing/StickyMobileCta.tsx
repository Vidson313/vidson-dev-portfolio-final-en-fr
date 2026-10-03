import { CalendarClock, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLang } from "@/lib/i18n";
import { useContactModal } from "./ContactModal";

export default function StickyMobileCta() {
  const { t, dir } = useLang();
  const contactModal = useContactModal();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const heroThreshold = 380;

          // Check if user is currently viewing the contact or consultation section
          const contactEl = document.getElementById("contact");
          const consultationEl = document.getElementById("consultation");

          const isNearContact =
            contactEl &&
            window.innerHeight + scrollY >= contactEl.offsetTop + 100;

          const isNearConsultation =
            consultationEl &&
            scrollY >= consultationEl.offsetTop - 150 &&
            scrollY <= consultationEl.offsetTop + consultationEl.offsetHeight - 50;

          // Show floating bar only after scrolling past hero and when not already on a form
          if (scrollY > heroThreshold && !isNearContact && !isNearConsultation) {
            setIsVisible(true);
          } else {
            setIsVisible(false);
          }

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToConsultation = () => {
    document
      .querySelector("#consultation")
      ?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          dir={dir}
          initial={{ y: 80, opacity: 0, scale: 0.95 }}
          animate={{ y: 0, opacity: 1, scale: 1 }}
          exit={{ y: 80, opacity: 0, scale: 0.95 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 inset-x-3 z-40 md:hidden"
        >
          <div className="mx-auto flex max-w-sm items-center justify-between gap-2 rounded-2xl border border-white/15 bg-zinc-950/92 p-2 shadow-2xl shadow-black/80 backdrop-blur-xl">
            <button
              type="button"
              onClick={scrollToConsultation}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-2.5 text-xs font-semibold text-zinc-200 transition-colors active:bg-white/[0.12]"
            >
              <CalendarClock className="size-3.5 text-orange-400" />
              <span>{t("nav.consultation")}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                if (contactModal) {
                  contactModal.open();
                } else {
                  document
                    .querySelector("#contact")
                    ?.scrollIntoView({ behavior: "smooth" });
                }
              }}
              className="flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2.5 text-xs font-semibold text-black shadow-lg shadow-white/10 transition-transform active:scale-[0.98]"
            >
              <Send className="size-3.5" />
              <span>{t("contact.getInTouch")}</span>
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
