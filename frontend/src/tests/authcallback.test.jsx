import { useNavigate, useSearchParams } from "react-router-dom";
import { describe, it, vi, expect, beforeEach } from "vitest";
import { UserAuth } from "../components/auth/AuthContext";
import AuthCallback from "../pages/auth/AuthCallback";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";

vi.mock("jwt-decode", () => ({
  jwtDecode: vi.fn(),
}));
import { jwtDecode } from "jwt-decode";

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: vi.fn(),
    useSearchParams: vi.fn(),
  };
});

vi.mock("../components/auth/AuthContext", () => ({
  UserAuth: vi.fn(),
}));

describe("AuthCallback", () => {
  const navigate = vi.fn();
  const saveSession = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    useNavigate.mockReturnValue(navigate);
    UserAuth.mockReturnValue({ saveSession });
  });

  it("should redirect home if no token is present", () => {
    useSearchParams.mockReturnValue([new URLSearchParams(), vi.fn()]);

    render(
      <MemoryRouter>
        <AuthCallback />
      </MemoryRouter>
    );

    expect(navigate).toHaveBeenCalledWith("/", { replace: true });
  });

  it("should save session and redirect to dashboard with valid token", () => {
    const token = "valid.token.here";
    const decoded = {
      id: 123,
      username: "testuser",
      email: "test@example.com",
    };

    useSearchParams.mockReturnValue([
      new URLSearchParams(`token=${token}`),
      vi.fn(),
    ]);
    jwtDecode.mockReturnValue(decoded);

    render(
      <MemoryRouter>
        <AuthCallback />
      </MemoryRouter>
    );

    expect(saveSession).toHaveBeenCalledWith(
      expect.objectContaining({
        access_token: token,
        user: expect.objectContaining({
          id: String(decoded.id),
          username: decoded.username,
          email: decoded.email,
        }),
      })
    );
    expect(navigate).toHaveBeenCalledWith("/dashboard", { replace: true });
  });

  it("should redirect home if jwtDecode throws", () => {
    const token = "bad.token";
    useSearchParams.mockReturnValue([
      new URLSearchParams(`token=${token}`),
      vi.fn(),
    ]);
    jwtDecode.mockImplementation(() => {
      throw new Error("Invalid token");
    });

    render(
      <MemoryRouter>
        <AuthCallback />
      </MemoryRouter>
    );

    expect(navigate).toHaveBeenCalledWith("/", { replace: true });
  });
});
