import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useNavigate } from "react-router";
import { AnimatePresence } from "framer-motion";
import {
  LanguageTransition,
  LANG_FADE_MS,
} from "@/components/LanguageTransition";
import { en, type Dict } from "./en";
import { fa } from "./fa";

export type Lang = "en" | "fa";

const translations: Record<Lang, Dict> = { en, fa };

type LangContextValue = {
  lang: Lang;
  switchLang: (next: Lang) => void;
  t: (key: string) => string;
  dict: Dict;
  dir: "ltr" | "rtl";
};

const LangContext = createContext<LangContextValue | null>(null);

/** How long the curtain stays up after the swap, so the logo gets a full,
 *  unhurried turn instead of a flicker. */
const LANG_HOLD_MS = 950;

export function LanguageProvider({ children }: { children: ReactNode }) {
  const navigate = useNavigate();
  const [lang, setLangState] = useState<Lang>(() => {
    if (typeof window === "undefined") return "en";
    const stored = window.localStorage.getItem("vidson-lang");
    return stored === "fa" ? "fa" : "en";
  });
  /** The language being switched *to*, or null when nothing is in flight. */
  const [switchingTo, setSwitchingTo] = useState<Lang | null>(null);
  const timers = useRef<number[]>([]);
  /** Guards against the animation callback and the fallback timer both firing. */
  const appliedRef = useRef<Lang | null>(null);

  useEffect(() => {
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
    window.localStorage.setItem("vidson-lang", lang);
  }, [lang]);

  useEffect(
    () => () => {
      timers.current.forEach((id) => window.clearTimeout(id));
    },
    [],
  );

  const t = (key: string) => {
    let node: unknown = translations[lang];
    for (const part of key.split(".")) {
      if (node && typeof node === "object" && part in node) {
        node = (node as Record<string, unknown>)[part];
      } else {
        return key;
      }
    }
    return typeof node === "string" ? node : key;
  };

  /**
   * Applies the pending language once the curtain is opaque. Runs once per
   * switch, whichever of its two triggers gets there first.
   */
  const applySwitch = (next: Lang) => {
    if (appliedRef.current === next) return;
    appliedRef.current = next;

    setLangState(next);
    // The public site restarts from the top in the new language; admins keep
    // their place, since ejecting them mid-edit would lose work. Read the path
    // here rather than via useLocation: subscribing the provider to the router
    // would re-render every consumer on every navigation.
    if (
      !window.location.pathname.startsWith("/admin") &&
      window.location.pathname !== "/"
    ) {
      navigate("/");
    }
    window.scrollTo({ top: 0, behavior: "auto" });

    timers.current.push(
      window.setTimeout(() => {
        setSwitchingTo(null);
        appliedRef.current = null;
      }, LANG_HOLD_MS),
    );
  };

  /**
   * Swapping `dir` mid-page yanks every line of text to the opposite side,
   * which is what made the old toggle feel broken. Raise the curtain first,
   * flip the language while nothing is visible, and let it linger a beat so the
   * switch reads as a deliberate reload rather than a glitch.
   */
  const switchLang = (next: Lang) => {
    if (next === lang || switchingTo) return;
    setSwitchingTo(next);
    // Safety net: if the curtain's animation never reports back (a backgrounded
    // tab freezes rAF, so the fade can stall), still finish the switch.
    timers.current.push(
      window.setTimeout(() => applySwitch(next), LANG_FADE_MS + 400),
    );
  };

  return (
    <LangContext.Provider
      value={{
        lang,
        switchLang,
        t,
        dict: translations[lang],
        dir: lang === "fa" ? "rtl" : "ltr",
      }}
    >
      {children}
      <AnimatePresence>
        {switchingTo && (
          <LanguageTransition
            // Greet the visitor in the language they are moving to, not the
            // one they are leaving.
            label={translations[switchingTo].langSwitch.loading}
            dir={switchingTo === "fa" ? "rtl" : "ltr"}
            onCovered={() => applySwitch(switchingTo)}
          />
        )}
      </AnimatePresence>
    </LangContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LangContext);
  if (!ctx) throw new Error("useLang must be used within LanguageProvider");
  return ctx;
}
