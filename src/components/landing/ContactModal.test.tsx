import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders, screen, waitFor, fireEvent } from "@/tests/test-utils";
import { ContactModalProvider, useContactModal } from "./ContactModal";
import { toast } from "sonner";

const mockCreateInquiry = vi.fn();
vi.mock("convex/react", () => ({
  useMutation: () => mockCreateInquiry,
  useAction: () => mockCreateInquiry,
}));

vi.mock("sonner", () => ({
  toast: {
    error: vi.fn(),
    success: vi.fn(),
    info: vi.fn(),
  },
}));

function TriggerButton() {
  const modal = useContactModal();
  return (
    <button type="button" onClick={() => modal?.open()}>
      Open Modal
    </button>
  );
}

function renderModal(lang: "en" | "fa" = "en") {
  return renderWithProviders(
    <ContactModalProvider>
      <TriggerButton />
    </ContactModalProvider>,
    { lang },
  );
}

describe("ContactModal Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("is hidden by default and opens when trigger is clicked", async () => {
    const { user } = renderModal("en");

    expect(screen.queryByText(/Start a project/i)).not.toBeInTheDocument();

    const trigger = screen.getByRole("button", { name: /Open Modal/i });
    await user.click(trigger);

    expect(screen.getByText(/Start a project/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Your Name/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Email Address/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/Tell me about your project/i)).toBeInTheDocument();
  });

  it("renders correctly in Persian (fa)", async () => {
    const { user } = renderModal("fa");

    const trigger = screen.getByRole("button", { name: /Open Modal/i });
    await user.click(trigger);

    expect(screen.getByText(/شروع یک پروژه/i)).toBeInTheDocument();
    expect(screen.getByPlaceholderText(/نام شما/i)).toBeInTheDocument();
  });

  it("rejects empty submission with a validation toast", async () => {
    const { user } = renderModal("en");

    await user.click(screen.getByRole("button", { name: /Open Modal/i }));

    const submitBtn = screen.getByRole("button", { name: /Send Message/i });
    const form = submitBtn.closest("form")!;
    fireEvent.submit(form);

    expect(toast.error).toHaveBeenCalled();
    expect(mockCreateInquiry).not.toHaveBeenCalled();
  });

  it("submits inquiry successfully, notifies user, and closes modal", async () => {
    mockCreateInquiry.mockResolvedValueOnce("inquiry_id_123");
    const { user } = renderModal("en");

    await user.click(screen.getByRole("button", { name: /Open Modal/i }));

    const nameInput = screen.getByPlaceholderText(/Your Name/i);
    const emailInput = screen.getByPlaceholderText(/Email Address/i);
    const messageInput = screen.getByPlaceholderText(/Tell me about your project/i);

    fireEvent.change(nameInput, { target: { value: "Ali Rezaei" } });
    fireEvent.change(emailInput, { target: { value: "ali@example.com" } });
    fireEvent.change(messageInput, { target: { value: "We need a custom full-stack web application." } });

    const submitBtn = screen.getByRole("button", { name: /Send Message/i });
    const form = submitBtn.closest("form")!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(mockCreateInquiry).toHaveBeenCalledWith({
        name: "Ali Rezaei",
        email: "ali@example.com",
        service: "",
        message: "We need a custom full-stack web application.",
      });
    });

    expect(toast.success).toHaveBeenCalled();

    // After success, modal closes
    await waitFor(() => {
      expect(screen.queryByText(/Start a project/i)).not.toBeInTheDocument();
    });
  });

  it("handles mutation failure gracefully", async () => {
    mockCreateInquiry.mockRejectedValueOnce(new Error("Rate limit exceeded"));
    const { user } = renderModal("en");

    await user.click(screen.getByRole("button", { name: /Open Modal/i }));

    const nameInput = screen.getByPlaceholderText(/Your Name/i);
    const emailInput = screen.getByPlaceholderText(/Email Address/i);
    const messageInput = screen.getByPlaceholderText(/Tell me about your project/i);

    fireEvent.change(nameInput, { target: { value: "Test User" } });
    fireEvent.change(emailInput, { target: { value: "test@example.com" } });
    fireEvent.change(messageInput, { target: { value: "Test message" } });

    const submitBtn = screen.getByRole("button", { name: /Send Message/i });
    const form = submitBtn.closest("form")!;
    fireEvent.submit(form);

    await waitFor(() => {
      expect(toast.error).toHaveBeenCalledWith("Rate limit exceeded");
    });

    // Modal stays open so user doesn't lose inputs
    expect(screen.getByText(/Start a project/i)).toBeInTheDocument();
  });
});
