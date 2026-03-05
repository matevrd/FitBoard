import { AuthContextProvider } from "../components/auth/AuthContext";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { BrowserRouter } from "react-router-dom";
import { Login } from "../pages/auth/login";
import { Signup } from "../pages/auth/signup";

const mockNavigate = vi.fn();
vi.mock("react-router", () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock("../components/auth/AuthContext", () => ({
  UserAuth: () => ({
    session: null,
    user: null,
    loading: false,
    signInUser: vi.fn().mockResolvedValue({ success: true }),
    signUpUser: vi.fn().mockResolvedValue({ success: true }),
    signOutUser: vi.fn(),
    saveSession: vi.fn(),
  }),
  AuthContextProvider: ({ children }) => <>{children}</>,
}));

Object.defineProperty(window, "localStorage", {
  value: {
    getItem: vi.fn(() => null),
    setItem: vi.fn(),
    removeItem: vi.fn(),
  },
  writable: true,
});

describe("Auth Routes", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should render login page with FitBoard title and GitLab login button", () => {
    render(
      <BrowserRouter>
        <AuthContextProvider>
          <Login />
        </AuthContextProvider>
      </BrowserRouter>
    );

    const title = screen.getByRole("heading", { name: /fitboard/i });
    expect(title).toBeInTheDocument();

    const loginButton = screen.getByRole("button", { name: /^login$/i });
    expect(loginButton).toBeInTheDocument();

    const gitlabButton = screen.getByRole("button", {
      name: /login with gitlab/i,
    });
    expect(gitlabButton).toBeInTheDocument();
  });

  it("should render signup page with FitBoard title", () => {
    render(
      <BrowserRouter>
        <AuthContextProvider>
          <Signup />
        </AuthContextProvider>
      </BrowserRouter>
    );

    const title = screen.getByRole("heading", { name: /fitboard/i });
    expect(title).toBeInTheDocument();

    const signupButton = screen.getByRole("button", { name: /^sign up$/i });
    expect(signupButton).toBeInTheDocument();
  });
});
