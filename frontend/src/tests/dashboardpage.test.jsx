import { render, screen, waitFor } from "@testing-library/react";
import { vi, describe, it, beforeEach, expect } from "vitest";
import { UserAuth } from "../components/auth/AuthContext.jsx";
import DashboardPage from "../pages/dashboardPage.jsx";

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
global.ResizeObserver = ResizeObserver;

vi.mock("../components/auth/AuthContext.jsx", () => {
  return {
    UserAuth: vi.fn(),
  };
});

describe("DashboardPage", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    global.fetch = vi.fn();
  });

  it("renders default name when no session", () => {
    UserAuth.mockReturnValue({ session: null });

    render(<DashboardPage />);

    expect(screen.getByText(/Welcome back, !/i)).toBeInTheDocument();
  });

  it("renders name derived from email when username exists", async () => {
    UserAuth.mockReturnValue({
      session: {
        user: { username: "testuser", email: "john.doe@example.com" },
        access_token: "token",
      },
    });

    render(<DashboardPage />);

    expect(
      await screen.findByText(/Welcome back, John Doe!/i)
    ).toBeInTheDocument();
  });

  it("fetches name from API when no username", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ name: "API User" }),
    });

    UserAuth.mockReturnValue({
      session: {
        user: { id: "123", email: "apiuser@example.com" },
        access_token: "token",
      },
    });

    render(<DashboardPage />);

    await waitFor(() =>
      expect(screen.getByText(/Welcome back, API User!/i)).toBeInTheDocument()
    );

    expect(global.fetch).toHaveBeenCalledWith(
      expect.stringMatching(/profile\/123/),
      expect.objectContaining({
        headers: { Authorization: "Bearer token" },
      })
    );
  });

  it("falls back to User when API call fails", async () => {
    global.fetch = vi.fn().mockRejectedValue(new Error("Network error"));

    UserAuth.mockReturnValue({
      session: {
        user: { id: "123", email: "apiuser@example.com" },
        access_token: "token",
      },
    });

    render(<DashboardPage />);

    await waitFor(() =>
      expect(screen.getByText(/Welcome back, User!/i)).toBeInTheDocument()
    );
  });
});
