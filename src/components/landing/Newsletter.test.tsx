import { describe, it, expect, vi, beforeEach } from "vitest";
import React from "react";
import { renderWithProviders, screen, waitFor } from "@/tests/test-utils";
import Newsletter from "./Newsletter";
import { toast } from "sonner";

// Mock convex useAction and useMutation
const mockSubscribe = vi.fn();
vi.mock("convex/react", () => ({
  useMutation: () => mockSubscribe,
  useAction: () => mockSubscribe,
}));

// Deliver a token the way the real widget would, so the assertion covers the
// form actually forwarding it rather than only rendering the placeholder.
vi.mock("@/components/ui/RecaptchaV2", () => ({
  RecaptchaV2: ({
    onVerify,
    resetKey,
  }: {
    onVerify: (token: string) => void;
    resetKey?: number;
  }) => {
    const notified = React.useRef<number | string | undefined>(undefined);
    React.useEffect(() => {
      if (notified.current === resetKey) return;
      notified.current = resetKey;
      onVerify("captcha-token-value");
    }, [resetKey, onVerify]);
    return <div data-testid="recaptcha-v2-mock" />;
  },
}));

// Mock sonner toast
vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
  },
}));

describe("Newsletter Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders the newsletter form and content correctly in English", () => {
    renderWithProviders(<Newsletter />, { lang: "en" });

    expect(screen.getByRole("heading", { level: 2 })).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/you@example\.com/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /subscribe/i }),
    ).toBeInTheDocument();
  });

  it("renders in Persian (fa) with appropriate translations", () => {
    renderWithProviders(<Newsletter />, { lang: "fa" });

    expect(screen.getByText(/با انتشار مطلب جدید/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /عضویت/i }),
    ).toBeInTheDocument();
  });

  it("rejects empty or invalid email with a validation toast without calling subscribe", async () => {
    const { user } = renderWithProviders(<Newsletter />);

    const submitBtn = screen.getByRole("button", { name: /subscribe/i });
    const input = screen.getByPlaceholderText(/you@example\.com/i);
    const form = submitBtn.closest("form")!;

    // Test with invalid format
    await user.type(input, "bademail@");
    const { fireEvent } = await import("@testing-library/react");
    fireEvent.submit(form);

    expect(toast.error).toHaveBeenCalledWith(expect.stringContaining("valid email"));
    expect(mockSubscribe).not.toHaveBeenCalled();
  });

  it("submits valid email successfully and clears the input", async () => {
    mockSubscribe.mockResolvedValueOnce({ status: "created" });
    const { user } = renderWithProviders(<Newsletter />);

    const input = screen.getByPlaceholderText(/you@example\.com/i);
    await user.type(input, "developer@example.com");

    const submitBtn = screen.getByRole("button", { name: /subscribe/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(mockSubscribe).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "developer@example.com",
          source: "blog",
        }),
      );
    });

    expect(toast.success).toHaveBeenCalled();
    expect(input).toHaveValue("");
  });

  it("handles existing subscriber response gracefully", async () => {
    mockSubscribe.mockResolvedValueOnce({ status: "already" });
    const { user } = renderWithProviders(<Newsletter />);

    const input = screen.getByPlaceholderText(/you@example\.com/i);
    await user.type(input, "existing@example.com");

    const submitBtn = screen.getByRole("button", { name: /subscribe/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(mockSubscribe).toHaveBeenCalled();
    });

    expect(toast.info).toHaveBeenCalled();
  });

  it("handles server submission error gracefully", async () => {
    mockSubscribe.mockRejectedValueOnce(new Error("Network error"));
    const { user } = renderWithProviders(<Newsletter />);

    const input = screen.getByPlaceholderText(/you@example\.com/i);
    await user.type(input, "error@example.com");

    const submitBtn = screen.getByRole("button", { name: /subscribe/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalled();
    });
  });

  it("forwards the CAPTCHA token to the subscribe action", async () => {
    mockSubscribe.mockResolvedValueOnce({ status: "subscribed" });
    const { user } = renderWithProviders(<Newsletter />);

    const input = screen.getByPlaceholderText(/you@example\.com/i);
    await user.type(input, "developer@example.com");
    await user.click(screen.getByRole("button", { name: /subscribe/i }));

    await waitFor(() => {
      expect(mockSubscribe).toHaveBeenCalledWith(
        expect.objectContaining({
          email: "developer@example.com",
          recaptchaToken: "captcha-token-value",
        }),
      );
    });
  });

  it("surfaces the CAPTCHA error when the server rejects the submission", async () => {
    mockSubscribe.mockRejectedValueOnce(new Error("Security check failed"));
    const { user } = renderWithProviders(<Newsletter />);

    const input = screen.getByPlaceholderText(/you@example\.com/i);
    await user.type(input, "developer@example.com");
    await user.click(screen.getByRole("button", { name: /subscribe/i }));

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith(
        expect.stringMatching(/security/i),
      );
    });
  });
});
