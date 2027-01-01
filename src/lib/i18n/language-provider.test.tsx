import { act, render, renderHook, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LanguageProvider, useLang } from "./index";
import { LANG_FADE_MS } from "@/components/LanguageTransition";

function Probe() {
  const { lang, t, dir } = useLang();
  const location = useLocation();
  return (
    <p data-testid="probe">
      {lang}|{dir}|{t("a11y.skipToContent")}|{location.pathname}
    </p>
  );
}

afterEach(() => {
  window.localStorage.clear();
});

describe("LanguageProvider", () => {
  it("takes the language from the URL tree, not the stored preference", () => {
    window.localStorage.setItem("vidson-lang", "en");
    render(
      <MemoryRouter initialEntries={["/fa/about"]} basename="/fa">
        <LanguageProvider treeLang="fa">
          <Probe />
        </LanguageProvider>
      </MemoryRouter>,
    );
    expect(screen.getByTestId("probe").textContent).toBe(
      "fa|rtl|پرش به محتوا|/about",
    );
    expect(document.documentElement.lang).toBe("fa-IR");
    expect(document.documentElement.dir).toBe("rtl");
  });

  it("navigates to the other language's URL when switching on public pages", () => {
    const assign = vi.fn();
    const scrollTo = vi
      .spyOn(window, "scrollTo")
      .mockImplementation(() => undefined);
    const original = window.location;
    Object.defineProperty(window, "location", {
      configurable: true,
      value: { ...original, assign, pathname: "/fa/about", search: "", hash: "" },
    });
    try {
      const { result } = renderHook(() => useLang(), {
        wrapper: ({ children }) => (
          <MemoryRouter initialEntries={["/fa/about"]} basename="/fa">
            <LanguageProvider treeLang="fa">{children}</LanguageProvider>
          </MemoryRouter>
        ),
      });
      vi.useFakeTimers();
      act(() => result.current.switchLang("en"));
      // The safety-net timer finishes the switch if the curtain never reports.
      act(() => {
        vi.advanceTimersByTime(LANG_FADE_MS + 400);
      });
      vi.useRealTimers();
      expect(assign).toHaveBeenCalledWith("/about");
      scrollTo.mockRestore();
    } finally {
      Object.defineProperty(window, "location", {
        configurable: true,
        value: original,
      });
    }
  });
});
