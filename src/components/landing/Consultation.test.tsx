import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { renderWithProviders, screen, waitFor, fireEvent } from "@/tests/test-utils";
import Consultation from "./Consultation";
import { toast } from "sonner";

const mockCreateConsultation = vi.fn();
vi.mock("convex/react", () => ({
  useMutation: () => mockCreateConsultation,
  useAction: () => mockCreateConsultation,
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
  },
}));

// Mock Select to make options cleanly selectable in jsdom
const SelectCtx = React.createContext<{ onValueChange?: (val: string) => void }>({});

vi.mock("@/components/ui/select", () => ({
  Select: ({
    value,
    onValueChange,
    children,
  }: {
    value?: string;
    onValueChange?: (v: string) => void;
    children?: React.ReactNode;
  }) => (
    <SelectCtx.Provider value={{ onValueChange }}>
      <div data-select-value={value}>{children}</div>
    </SelectCtx.Provider>
  ),
  SelectTrigger: ({
    children,
    "aria-label": ariaLabel,
  }: {
    children?: React.ReactNode;
    "aria-label"?: string;
  }) => (
    <button type="button" aria-label={ariaLabel}>
      {children}
    </button>
  ),
  SelectValue: ({ placeholder }: { placeholder?: string }) => (
    <span>{placeholder}</span>
  ),
  SelectContent: ({ children }: { children?: React.ReactNode }) => (
    <div>{children}</div>
  ),
  SelectItem: ({
    value,
    children,
  }: {
    value: string;
    children?: React.ReactNode;
  }) => {
    const { onValueChange } = React.useContext(SelectCtx);
    return (
      <button
        type="button"
        role="option"
        data-value={value}
        onClick={() => onValueChange?.(value)}
      >
        {children}
      </button>
    );
  },
}));

describe("Consultation Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders booking form fields in English", () => {
    renderWithProviders(<Consultation />, { lang: "en" });

    expect(
      screen.getByRole("heading", { name: /Free Consultation/i }),
    ).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Your Name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Email Address/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Book Consultation/i }),
    ).toBeInTheDocument();
  });

  it("renders booking form in Persian (fa)", () => {
    renderWithProviders(<Consultation />, { lang: "fa" });

    expect(screen.getByPlaceholderText(/نام شما/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/^ایمیل$/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /رزرو مشاوره/i }),
    ).toBeInTheDocument();
  });

  it("enforces minimum date starting from tomorrow", () => {
    renderWithProviders(<Consultation />);

    const dateInput = screen.getByLabelText(/Preferred Date/i);
    const minDateAttr = dateInput.getAttribute("min");
    expect(minDateAttr).toBeTruthy();

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const expectedPrefix = tomorrow.toISOString().split("T")[0];
    expect(minDateAttr).toBe(expectedPrefix);
  });

  it("validates that required fields must be filled before submission", async () => {
    const { user } = renderWithProviders(<Consultation />);

    const submitBtn = screen.getByRole("button", { name: /Book Consultation/i });
    const form = submitBtn.closest("form")!;
    fireEvent.submit(form);

    expect(toast.error).toHaveBeenCalled();
    expect(mockCreateConsultation).not.toHaveBeenCalled();

    // Fill only name & email, missing date & time
    await user.type(screen.getByPlaceholderText(/Your Name/i), "John");
    await user.type(screen.getByPlaceholderText(/Email Address/i), "john@example.com");
    fireEvent.submit(form);

    expect(toast.error).toHaveBeenCalledTimes(2);
    expect(mockCreateConsultation).not.toHaveBeenCalled();
  });

  it("submits booking successfully when required fields are filled", async () => {
    mockCreateConsultation.mockResolvedValueOnce("consultation_123");
    const { user } = renderWithProviders(<Consultation />);

    const nameInput = screen.getByPlaceholderText(/Your Name/i);
    const emailInput = screen.getByPlaceholderText(/Email Address/i);
    const dateInput = screen.getByLabelText(/Preferred Date/i);

    await user.type(nameInput, "Sarah Connor");
    await user.type(emailInput, "sarah@example.com");

    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split("T")[0];
    fireEvent.change(dateInput, { target: { value: dateStr } });

    // Pick topic and time
    const topicOption = screen.getByRole("option", { name: "Landing Page" });
    await user.click(topicOption);

    const timeOption = screen.getByRole("option", { name: "14:00" });
    await user.click(timeOption);

    const submitBtn = screen.getByRole("button", { name: /Book Consultation/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(mockCreateConsultation).toHaveBeenCalledWith({
        name: "Sarah Connor",
        email: "sarah@example.com",
        topic: "Landing Page",
        date: dateStr,
        time: "14:00",
      });
    });

    expect(toast.success).toHaveBeenCalled();
    expect(nameInput).toHaveValue("");
    expect(emailInput).toHaveValue("");
  });
});
