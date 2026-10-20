import { describe, it, expect } from "vitest";
import { renderWithProviders, screen } from "@/tests/test-utils";
import TechMarquee from "./TechMarquee";

describe("TechMarquee Component", () => {
  it("renders the stack label and every technology", () => {
    renderWithProviders(<TechMarquee />);

    expect(screen.getByText("Built with")).toBeInTheDocument();
    for (const tech of [
      "React",
      "TypeScript",
      "Python",
      "Node.js",
      "Convex",
      "WordPress",
      "Tailwind",
      "Framer Motion",
    ]) {
      expect(screen.getAllByText(tech).length).toBeGreaterThan(0);
    }
  });

  it("renders the trust stats", () => {
    renderWithProviders(<TechMarquee />);

    expect(screen.getByText("Available")).toBeInTheDocument();
    expect(screen.getByText("< 24h")).toBeInTheDocument();
    expect(screen.getByText("40+")).toBeInTheDocument();
  });

  it("renders the Persian variant", () => {
    renderWithProviders(<TechMarquee />, { lang: "fa" });

    expect(screen.getByText("ساخته‌شده با")).toBeInTheDocument();
    expect(screen.getByText("آماده")).toBeInTheDocument();
  });

  it("duplicates the list for a seamless loop and hides the copy from screen readers", () => {
    const { container } = renderWithProviders(<TechMarquee />);

    const track = container.querySelector(".marquee-track");
    expect(track).not.toBeNull();
    // Two identical rows: the animation shifts by exactly -50%.
    expect(track?.children).toHaveLength(2);
    expect(track?.children[1].getAttribute("aria-hidden")).toBe("true");
  });
});
