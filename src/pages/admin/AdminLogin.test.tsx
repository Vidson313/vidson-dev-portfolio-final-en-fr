import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderWithProviders, screen, waitFor, fireEvent } from "@/tests/test-utils";
import AdminLogin from "./AdminLogin";
import * as adminSession from "@/lib/admin-session";

const mockLogin = vi.fn();
let mockMeData: { isAdmin?: boolean } | null = null;

vi.mock("convex/react", () => ({
  useMutation: () => mockLogin,
  useQuery: () => mockMeData,
}));

describe("AdminLogin Component", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockMeData = null;
    window.localStorage.clear();
  });

  it("renders the sign-in form correctly in English", () => {
    renderWithProviders(<AdminLogin />, { initialEntries: ["/admin/login"] });

    expect(
      screen.getByRole("heading", { name: /Admin Sign In/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/Username/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Password/i)).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /Sign in/i }),
    ).toBeInTheDocument();
  });

  it("renders correctly in Persian (fa)", () => {
    renderWithProviders(<AdminLogin />, {
      initialEntries: ["/admin/login"],
      lang: "fa",
    });

    expect(
      screen.getByRole("heading", { name: /ورود مدیر/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText(/نام کاربری/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/رمز عبور/i)).toBeInTheDocument();
  });

  it("displays expired session message and clears token when ?expired is present", () => {
    const clearSpy = vi.spyOn(adminSession, "clearAdminToken");

    renderWithProviders(<AdminLogin />, {
      initialEntries: ["/admin/login?expired=1"],
    });

    expect(
      screen.getByText(/Your session expired\. Please sign in again\./i),
    ).toBeInTheDocument();
    expect(clearSpy).toHaveBeenCalled();
  });

  it("validates empty username or password before submitting", async () => {
    const { user } = renderWithProviders(<AdminLogin />, {
      initialEntries: ["/admin/login"],
    });

    const submitBtn = screen.getByRole("button", { name: /Sign in/i });
    await user.click(submitBtn);

    expect(
      screen.getByText(/Invalid username or password\./i),
    ).toBeInTheDocument();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it("logs in successfully and persists token on valid credentials", async () => {
    mockLogin.mockResolvedValueOnce({ token: "test_bearer_token_xyz" });
    const setTokenSpy = vi.spyOn(adminSession, "setAdminToken");

    const { user } = renderWithProviders(<AdminLogin />, {
      initialEntries: ["/admin/login"],
    });

    await user.type(screen.getByLabelText(/Username/i), "admin");
    await user.type(screen.getByLabelText(/Password/i), "my-secret-pass");

    const submitBtn = screen.getByRole("button", { name: /Sign in/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith({
        username: "admin",
        password: "my-secret-pass",
      });
      expect(setTokenSpy).toHaveBeenCalledWith("test_bearer_token_xyz");
    });
  });

  it("handles lockout error when too many failed attempts occur", async () => {
    mockLogin.mockRejectedValueOnce(
      new Error("ConvexError: too_many_attempts: retry after 15 minutes"),
    );

    const { user } = renderWithProviders(<AdminLogin />, {
      initialEntries: ["/admin/login"],
    });

    await user.type(screen.getByLabelText(/Username/i), "admin");
    await user.type(screen.getByLabelText(/Password/i), "wrongpass");

    const submitBtn = screen.getByRole("button", { name: /Sign in/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/Too many failed attempts\. Please try again later\./i),
      ).toBeInTheDocument();
    });
  });

  it("handles disabled admin login error", async () => {
    mockLogin.mockRejectedValueOnce(
      new Error("ConvexError: admin_login_disabled"),
    );

    const { user } = renderWithProviders(<AdminLogin />, {
      initialEntries: ["/admin/login"],
    });

    await user.type(screen.getByLabelText(/Username/i), "admin");
    await user.type(screen.getByLabelText(/Password/i), "somepass");

    const submitBtn = screen.getByRole("button", { name: /Sign in/i });
    await user.click(submitBtn);

    await waitFor(() => {
      expect(
        screen.getByText(/Password login isn't configured/i),
      ).toBeInTheDocument();
    });
  });
});
