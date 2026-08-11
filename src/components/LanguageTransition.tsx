import { motion } from "framer-motion";

/**
 * How long the curtain takes to become fully opaque. `LanguageProvider` waits
 * exactly this long before flipping `dir`, so the two must stay in sync.
 */
export const LANG_FADE_MS = 340;

const LOGO_SRC = "/assets/vidson-logo-transparent-orange.svg";

/** The Persian face is only wired up through `[dir="rtl"] body`, which the
 *  overlay does not inherit until the flip lands halfway through the fade. */
const FA_FONT = '"Dana", "Vazirmatn", ui-sans-serif, system-ui, sans-serif';

/**
 * Full-screen curtain shown while the site changes language. It exists so the
 * right-to-left flip happens behind something instead of snapping every line of
 * text across the viewport in place.
 *
 * `onCovered` fires the moment the fade reaches full opacity — the caller waits
 * for it rather than guessing with a timer, so the flip can never show through
 * a half-transparent curtain on a slow frame.
 */
export function LanguageTransition({
  label,
  dir,
  onCovered,
}: {
  label: string;
  dir: "ltr" | "rtl";
  onCovered: () => void;
}) {
  return (
    <motion.div
      dir={dir}
      role="status"
      aria-live="polite"
      className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden bg-[#060606]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: LANG_FADE_MS / 1000, ease: "easeOut" }}
      onAnimationComplete={(definition) => {
        // AnimatePresence fires this for the exit too; only the fade *in*
        // means the screen is actually covered.
        if ((definition as { opacity?: number })?.opacity === 1) onCovered();
      }}
    >
      {/* Warm bloom so the black reads as "working", not as a dead screen. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute left-1/2 top-1/2 size-[40rem] max-w-[150vw] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,122,26,0.18),transparent_65%)] blur-2xl"
        animate={{ scale: [1, 1.12, 1], opacity: [0.65, 1, 0.65] }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
      />

      <div className="relative flex flex-col items-center gap-8">
        <div className="relative flex size-32 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-white/[0.07]" />
          <motion.div
            aria-hidden
            className="absolute inset-0 rounded-full border-2 border-transparent border-r-orange-500/25 border-t-orange-500"
            animate={{ rotate: 360 }}
            transition={{ duration: 1.4, repeat: Infinity, ease: "linear" }}
          />
          <motion.div
            aria-hidden
            className="absolute inset-3 rounded-full border border-transparent border-b-orange-400/45"
            animate={{ rotate: -360 }}
            transition={{ duration: 2.8, repeat: Infinity, ease: "linear" }}
          />
          <motion.img
            src={LOGO_SRC}
            alt=""
            aria-hidden
            className="size-14 drop-shadow-[0_0_24px_rgba(255,122,26,0.55)]"
            animate={{ rotate: 360, scale: [1, 1.07, 1] }}
            transition={{
              // Eased rather than linear: the logo swings round and settles for
              // a beat each turn instead of grinding like a spinner.
              rotate: {
                duration: 2.4,
                repeat: Infinity,
                ease: [0.65, 0, 0.35, 1],
              },
              scale: { duration: 2.4, repeat: Infinity, ease: "easeInOut" },
            }}
          />
        </div>

        <div className="flex flex-col items-center gap-3">
          <p
            className="text-sm font-medium tracking-wide text-zinc-300"
            style={dir === "rtl" ? { fontFamily: FA_FONT } : undefined}
          >
            {label}
          </p>
          <div className="h-px w-44 overflow-hidden rounded-full bg-white/10">
            <motion.div
              className="h-full w-1/3 rounded-full bg-gradient-to-r from-transparent via-orange-400 to-transparent"
              animate={{ x: ["-100%", "300%"] }}
              transition={{ duration: 1.3, repeat: Infinity, ease: "easeInOut" }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}
