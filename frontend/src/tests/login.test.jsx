import { vi, beforeEach, describe, it, expect } from "vitest";
import { UserAuth } from "../components/auth/AuthContext";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { Login } from "../pages/auth/login";

vi.mock("../components/auth/AuthContext");

const mockNavigate = vi.fn();
vi.mock("react-router", () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock("../components/ui/DotGrid", () => ({
  default: () => <div data-testid="dotgrid" />,
}));
vi.mock("../components/auth/WebEngOauth25", () => ({
  default: () => <div data-testid="oauth-btn" />,
}));

beforeEach(() => {
  vi.clearAllMocks();
});

function setup() {
  const mockSignInUser = vi.fn().mockResolvedValue({ success: true });
  UserAuth.mockReturnValue({
    session: null,
    user: null,
    loading: false,
    signInUser: mockSignInUser,
  });

  render(
    <MemoryRouter>
      <Login />
    </MemoryRouter>
  );

  return { mockSignInUser };
}

describe("Login Page", () => {
  it("renders login button", () => {
    setup();
    const loginButton = screen.getByRole("button", { name: /login/i });
    expect(loginButton).toBeInTheDocument();
  });

  it("calls signInUser and navigates on login button click", async () => {
    const { mockSignInUser } = setup();

    const emailInput = screen.getByPlaceholderText("Email");
    const passwordInput = screen.getByPlaceholderText("Password");
    const loginButton = screen.getByRole("button", { name: /login/i });

    await userEvent.type(emailInput, "test@example.com");
    await userEvent.type(passwordInput, "password123");
    await userEvent.click(loginButton);

    expect(mockSignInUser).toHaveBeenCalledWith(
      "test@example.com",
      "password123"
    );
    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });
});
