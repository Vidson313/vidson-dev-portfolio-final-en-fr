import type { ReactElement, ReactNode } from "react";
import { render, type RenderOptions } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, type MemoryRouterProps } from "react-router";
import { LanguageProvider } from "@/lib/i18n";
import { axe } from "jest-axe";
import { expect } from "vitest";

export interface ExtendedRenderOptions extends Omit<RenderOptions, "wrapper"> {
  initialEntries?: MemoryRouterProps["initialEntries"];
  lang?: "en" | "fa";
}

export function renderWithProviders(
  ui: ReactElement,
  options: ExtendedRenderOptions = {},
) {
  const { initialEntries = ["/"], lang = "en", ...renderOptions } = options;

  if (typeof window !== "undefined") {
    window.localStorage.setItem("vidson-lang", lang);
  }

  function Wrapper({ children }: { children: ReactNode }) {
    return (
      <MemoryRouter initialEntries={initialEntries}>
        <LanguageProvider>{children}</LanguageProvider>
      </MemoryRouter>
    );
  }

  return {
    user: userEvent.setup(),
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  };
}

export async function checkA11y(container: HTMLElement) {
  const results = await axe(container);
  expect(results).toHaveNoViolations();
}

export * from "@testing-library/react";
export { userEvent };
