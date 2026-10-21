import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { TestimonialsSection, type Testimonial } from "./testimonials-3";

const sample: Testimonial[] = [
  {
    quote: "We just acquired Efferd for 3 gazillion dollars.",
    name: "Tim Cook",
    role: "CEO",
    company: "Apple",
    image: "https://example.com/tim.jpg",
    rating: 5,
  },
  {
    quote: "2-day shipping on beautiful UIs? Done.",
    name: "Jeff Bezos",
    role: "Founder",
    company: "Amazon",
  },
  {
    quote: "The AGI told us it's the only logical choice.",
    name: "Sam Altman",
    role: "CEO",
    company: "OpenAI",
  },
];

describe("TestimonialsSection", () => {
  it("renders a card per testimonial with its quote and attribution", () => {
    const { container } = render(<TestimonialsSection testimonials={sample} />);

    for (const testimonial of sample) {
      expect(screen.getByText(testimonial.quote)).toBeInTheDocument();
      expect(screen.getByText(testimonial.name)).toBeInTheDocument();
    }

    // The role and company share one line, so they are asserted on the
    // caption's text rather than on separate elements.
    const captions = Array.from(container.querySelectorAll("figcaption")).map(
      (node) => node.textContent,
    );
    expect(captions[0]).toContain("Tim Cook");
    expect(captions[0]).toContain("CEO");
    expect(captions[0]).toContain("Apple");
    expect(captions[1]).toContain("Founder");
    expect(captions[1]).toContain("Amazon");
  });

  it("lays out three columns for three testimonials", () => {
    const { container } = render(<TestimonialsSection testimonials={sample} />);

    const grid = container.firstElementChild;
    expect(grid?.className).toContain("md:grid-cols-3");
  });

  it("keeps the staircase inside a row and clears it between rows", () => {
    const { container } = render(<TestimonialsSection testimonials={sample} />);

    const grid = container.firstElementChild as HTMLElement;
    expect(grid.style.getPropertyValue("--t-stagger-step")).toBe("2.5rem");

    const cards = screen.getAllByRole("figure");
    expect(cards).toHaveLength(3);
    // The offset belongs to the column, so every row repeats the staircase.
    expect(cards[0].style.getPropertyValue("--t-card-column")).toBe("0");
    expect(cards[1].style.getPropertyValue("--t-card-column")).toBe("1");
    expect(cards[2].style.getPropertyValue("--t-card-column")).toBe("2");
  });

  it("repeats the same staircase on the second row", () => {
    const five = [
      ...sample,
      { quote: "A fifth quote.", name: "Fifth Person", role: "CTO" },
      { quote: "A sixth quote.", name: "Sixth Person", role: "CFO" },
    ];
    const { container } = render(<TestimonialsSection testimonials={five} />);

    const cards = Array.from(container.querySelectorAll("figure"));
    expect(cards[3].style.getPropertyValue("--t-card-column")).toBe("0");
    expect(cards[4].style.getPropertyValue("--t-card-column")).toBe("1");
  });

  it("falls back to initials when a testimonial has no image", () => {
    render(<TestimonialsSection testimonials={[sample[1]]} />);

    expect(screen.getByText("JB")).toBeInTheDocument();
  });

  it("renders the rating only when one is present", () => {
    const { container, rerender } = render(
      <TestimonialsSection testimonials={[sample[0]]} />,
    );
    expect(container.querySelectorAll("[aria-label$='/ 5']")).toHaveLength(1);

    rerender(<TestimonialsSection testimonials={[sample[1]]} />);
    expect(container.querySelectorAll("[aria-label$='/ 5']")).toHaveLength(0);
  });

  it("links out when the testimonial has a project URL", () => {
    render(
      <TestimonialsSection
        testimonials={[{ ...sample[0], href: "https://example.com" }]}
      />,
    );

    const link = screen.getByRole("link", { name: "Tim Cook" });
    expect(link).toHaveAttribute("href", "https://example.com");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
  });
});
