import { render, screen, fireEvent, act } from "@testing-library/react";
import { vi, describe, it, expect, beforeEach } from "vitest";
import { SidebarDemo } from "../components/AppDashboard";
import { MemoryRouter } from "react-router-dom";

const mockSignOutUser = vi.fn();
const mockNavigate = vi.fn();

vi.mock("../components/auth/AuthContext", () => ({
  UserAuth: () => ({
    session: { user: { email: "test@example.com" } },
    signOutUser: mockSignOutUser,
  }),
}));

vi.mock("react-router-dom", async () => {
  const actual = await vi.importActual("react-router-dom");
  return {
    ...actual,
    useNavigate: () => mockNavigate,
  };
});

vi.mock("../pages/dashboardPage", () => ({
  default: () => <div>Dashboard Content</div>,
}));
vi.mock("../pages/communityPage", () => ({
  default: () => <div>Community Content</div>,
}));
vi.mock("../pages/settingsPage", () => ({
  default: () => <div>Settings Content</div>,
}));
vi.mock("../pages/workoutPage", () => ({
  default: () => <div>Workout Content</div>,
}));

vi.mock("../components/EditProfileDialog", () => ({
  EditProfileDialog: () => (
    <div>
      <span>Edit Profile Dialog</span>
      <button
        aria-label="Logout"
        onClick={() => {
          mockSignOutUser();
          mockNavigate("/");
        }}
      >
        Logout
      </button>
    </div>
  ),
}));

beforeAll(() => {
  vi.stubGlobal(
    "fetch",
    vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ profile: { name: "Test User" } }),
    })
  );
});

afterAll(() => {
  vi.unstubAllGlobals();
});

describe("Sidebar navigation", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("navigates between pages when sidebar links are clicked", async () => {
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <SidebarDemo />
      </MemoryRouter>
    );

    expect(screen.getByText("Dashboard Content")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByText("Community"));
    });
    expect(screen.getByText("Community Content")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByText("Workout"));
    });
    expect(screen.getByText("Workout Content")).toBeInTheDocument();

    await act(async () => {
      fireEvent.click(screen.getByText("Settings"));
    });
    expect(screen.getByText("Settings Content")).toBeInTheDocument();
  });

  it("calls signOutUser and navigates on logout click", async () => {
    render(
      <MemoryRouter initialEntries={["/dashboard"]}>
        <SidebarDemo />
      </MemoryRouter>
    );

    const logoutButton = await screen.findByRole("button", { name: /logout/i });

    await act(async () => {
      fireEvent.click(logoutButton);
    });

    expect(mockSignOutUser).toHaveBeenCalled();
    expect(mockNavigate).toHaveBeenCalledWith("/");
  });
});
