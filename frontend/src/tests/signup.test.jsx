import { vi, beforeEach, describe, it, expect } from "vitest";
import { UserAuth } from "../components/auth/AuthContext";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { Signup } from "../pages/auth/signup";
vi.mock("../components/auth/AuthContext");

const mockNavigate = vi.fn();
vi.mock("react-router", () => ({
  useNavigate: () => mockNavigate,
}));

vi.mock("../components/ui/DotGrid", () => ({
  default: () => <div data-testid="dotgrid" />,
}));

beforeEach(() => {
  vi.clearAllMocks();
});

function setup() {
  const mockSignUpUser = vi.fn().mockResolvedValue({ success: true });
  UserAuth.mockReturnValue({
    session: null,
    user: null,
    loading: false,
    signUpUser: mockSignUpUser,
  });

  render(
    <MemoryRouter>
      <Signup />
    </MemoryRouter>
  );

  return { mockSignUpUser };
}

describe("Signup Page", () => {
  it("renders signup button", () => {
    setup();
    const signupButton = screen.getByRole("button", { name: /sign up/i });
    expect(signupButton).toBeInTheDocument();
  });

  it("calls signUpUser and navigates on signup button click", async () => {
    const { mockSignUpUser } = setup();

    const nameInput = screen.getByPlaceholderText("Name");
    const emailInput = screen.getByPlaceholderText("Email");
    const passwordInput = screen.getByPlaceholderText("Password");
    const signupButton = screen.getByRole("button", { name: /sign up/i });

    await userEvent.type(nameInput, "Test User");
    await userEvent.type(emailInput, "test@example.com");
    await userEvent.type(passwordInput, "password123");
    await userEvent.click(signupButton);

    expect(mockSignUpUser).toHaveBeenCalledWith(
      "Test User",
      "test@example.com",
      "password123"
    );
    expect(mockNavigate).toHaveBeenCalledWith("/dashboard");
  });
});
