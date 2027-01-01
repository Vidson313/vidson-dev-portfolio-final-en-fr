import {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { AnimatePresence } from "framer-motion";
import { useLocation } from "react-router";
import {
  LanguageTransition,
  LANG_FADE_MS,
} from "@/components/LanguageTransition";
import { localizePath, stripLocale } from "@/lib/seo/urls";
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

const STORAGE_KEY = "vidson-lang";

function storedLang(): Lang {
  if (typeof window === "undefined") return "en";
  return window.localStorage.getItem(STORAGE_KEY) === "fa" ? "fa" : "en";
}

/**
 * Language state for the app.
 *
 * On public pages the language *is* the URL: English lives at the root and
 * Persian under /fa, and main.tsx mounts the router with that basename and
 * passes `treeLang`. Switching language is then a real navigation to the same
 * page in the other language (/about ↔ /fa/about), so every page has one
 * address per language that crawlers and shared links can reach.
 *
 * The password-gated admin area has no localized URLs, so there the toggle
 * keeps working as a stored preference. When `treeLang` is omitted (unit
 * tests rendering a bare MemoryRouter) the stored preference is used as before.
 */
export function LanguageProvider({
  children,
  treeLang,
}: {
  children: ReactNode;
  treeLang?: Lang;
}) {
  const location = useLocation();
  const admin =
    location.pathname === "/admin" || location.pathname.startsWith("/admin/");

  /** Admin-only preference. Public pages take their language from the URL. */
  const [adminLang, setAdminLang] = useState<Lang>(storedLang);
  const lang: Lang = admin ? adminLang : (treeLang ?? storedLang());

  /** The language being switched *to*, or null when nothing is in flight. */
  const [switchingTo, setSwitchingTo] = useState<Lang | null>(null);
  const timers = useRef<number[]>([]);
  /** Guards against the animation callback and the fallback timer both firing. */
  const appliedRef = useRef<Lang | null>(null);

  useEffect(() => {
    document.documentElement.dir = lang === "fa" ? "rtl" : "ltr";
    document.documentElement.lang = lang === "fa" ? "fa-IR" : "en";
    window.localStorage.setItem(STORAGE_KEY, lang);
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

    if (admin) {
      setAdminLang(next);
    } else {
      // `location.pathname` is the logical path (the router strips the /fa
      // basename), so localizing it gives the same page in the other language.
      const target = `${localizePath(stripLocale(location.pathname), next)}${location.search}${location.hash}`;
      const current = `${window.location.pathname}${window.location.search}${window.location.hash}`;
      if (target !== current) {
        // The curtain is fully opaque at this point, so the reload that swaps
        // the language reads as a deliberate change rather than a glitch.
        window.location.assign(target);
      }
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
   * Raise the curtain first, swap behind it, and let it linger a beat so the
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
