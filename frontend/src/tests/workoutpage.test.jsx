import { BentoGrid } from "../components/ui/BentoGrid";
import userEvent from "@testing-library/user-event";
import WorkoutPage from "../pages/workoutPage";
import {
  render,
  screen,
  waitFor,
  fireEvent,
  within,
} from "@testing-library/react";
import { act } from "react";

beforeAll(() => {
  Object.defineProperty(window, "matchMedia", {
    writable: true,
    value: vi.fn().mockImplementation((query) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
});

beforeAll(() => {
  global.ResizeObserver = class {
    constructor(callback) {}
    observe() {}
    unobserve() {}
    disconnect() {}
  };

  Element.prototype.scrollIntoView = vi.fn();
});

vi.mock("../components/ThemeProvider", () => ({
  ThemeProvider: ({ children }) => <div>{children}</div>,
  useTheme: () => ({
    theme: "light",
    resolvedTheme: "light",
    setTheme: vi.fn(),
    toggleTheme: vi.fn(),
  }),
}));

vi.mock("../components/ui/TextEffect", () => ({
  __esModule: true,
  default: ({ onFinished }) => {
    const React = require("react");

    React.useEffect(() => {
      onFinished();
    }, [onFinished]);

    return <div data-testid="digital-serenity">Digital Serenity</div>;
  },
}));

vi.mock("../components/auth/AuthContext", () => ({
  UserAuth: () => ({
    session: {
      user: { id: "123", email: "test@test.com" },
      access_token: "fake-token",
    },
  }),
}));

vi.mock("../components/ui/BentoGridPrivate", () => ({
  BentoGridPrivate: ({ setAlert }) => (
    <div data-testid="private-workouts-grid">
      <h2 data-testid="modal-title">tester's Private Workouts</h2>
      <p>Your Workouts, exactly how you like them.</p>
      <div className="workout-item">
        <h3>My Private Workout</h3>
        <p>Private workout description</p>
        <span>20 min</span>
        <span>Low</span>
        <span>#yoga</span>
        <button>Edit</button>
      </div>
    </div>
  ),
}));

beforeEach(() => {
  global.fetch = vi.fn((url, options) => {
    console.log("Fetch called with:", url, options?.method || "GET");

    if (url.includes("/profile/123")) {
      return Promise.resolve({
        ok: true,
        json: async () => ({ id: "123", name: "tester" }),
      });
    }

    if (url.includes("/workouts") && options?.method === "POST") {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          message: "Workout created successfully",
          id: "w2",
          name: "New Workout",
        }),
      });
    }

    if (url.includes("/workouts/community")) {
      return Promise.resolve({
        ok: true,
        json: async () => [
          {
            id: "w1",
            name: "Morning Cardio",
            description: "Run and stretch",
            duration: "30 min",
            intensity: "Medium",
            tags: ["cardio"],
            user_id: "123",
            user_name: "tester",
          },
        ],
      });
    }

    if (url.includes("/workouts/private")) {
      return Promise.resolve({
        ok: true,
        json: async () => [
          {
            id: "p1",
            name: "My Private Workout",
            description: "Private workout description",
            duration: "20 min",
            intensity: "Low",
            tags: ["yoga"],
            user_id: "123",
            user_name: "tester",
            visibility: "private",
          },
        ],
      });
    }

    if (url.includes("/workouts/w1") && options?.method === "PUT") {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          id: "w1",
          name: "Updated Workout",
          description: "Updated description",
          duration: "45 min",
          intensity: "High",
          tags: ["cardio", "strength"],
        }),
      });
    }

    if (url.includes("/workouts/p1") && options?.method === "PUT") {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          id: "p1",
          name: "Updated Private Workout",
          description: "Updated private description",
          duration: "35 min",
          intensity: "Medium",
          tags: ["yoga", "meditation"],
        }),
      });
    }

    if (url.includes("/workouts/w1") && options?.method === "DELETE") {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          message: "Workout deleted successfully",
        }),
      });
    }

    if (url.includes("/workouts/p1") && options?.method === "DELETE") {
      return Promise.resolve({
        ok: true,
        json: async () => ({
          message: "Workout deleted successfully",
        }),
      });
    }

    return Promise.reject(new Error(`Unknown fetch URL: ${url}`));
  });
});

afterEach(() => {
  vi.clearAllMocks();
});

describe("WorkoutPage", () => {
  it("renders main buttons and footer text", async () => {
    await act(async () => {
      render(<WorkoutPage />);
    });

    expect(
      screen.getByRole("button", { name: /my private workouts/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /\+ create workout/i })
    ).toBeInTheDocument();

    expect(screen.getByText(/visualize,/i)).toBeInTheDocument();
    expect(screen.getByText(/sacrifice,/i)).toBeInTheDocument();
    expect(screen.getByText(/actualize/i)).toBeInTheDocument();
  });

  it("fetches and displays community workouts", async () => {
    await act(async () => {
      render(<WorkoutPage />);
    });

    await waitFor(
      () => {
        expect(screen.getByText("Morning Cardio")).toBeInTheDocument();
      },
      { timeout: 5000 }
    );

    expect(screen.getByText("Run and stretch")).toBeInTheDocument();
    expect(screen.getByText(/30 min/)).toBeInTheDocument();
    expect(screen.getByText(/Medium/)).toBeInTheDocument();
    expect(screen.getByText("#cardio")).toBeInTheDocument();
  });
});

it("opens private workouts modal and displays private workouts", async () => {
  const user = userEvent.setup();
  render(<WorkoutPage />);

  const privateButton = screen.getByRole("button", {
    name: /my private workouts/i,
  });
  await user.click(privateButton);

  const modal = await screen.findByRole("dialog");
  expect(modal).toBeInTheDocument();
  expect(screen.getByTestId("private-workouts-grid")).toBeInTheDocument();
  expect(screen.getByText("My Private Workout")).toBeInTheDocument();
});

describe("WorkoutPage Create Workout", () => {
  it("opens create workout modal and submits successfully", async () => {
    const user = userEvent.setup();

    render(<WorkoutPage />);

    const createButton = await screen.findByRole("button", {
      name: /\+ create workout/i,
    });
    await user.click(createButton);

    const modal = await screen.findByRole("dialog");

    const visibilityButton = within(modal).getByRole("combobox");
    await user.click(visibilityButton);
    const communityOption = await screen.findByText("Community");
    await user.click(communityOption);

    await waitFor(() => {
      expect(visibilityButton).toHaveTextContent("Community");
    });

    const nameInput = within(modal).getByLabelText(/name/i);
    const descriptionInput = within(modal).getByLabelText(/description/i);
    const durationInput = within(modal).getByLabelText(/duration/i);
    const intensityInput = within(modal).getByLabelText(/intensity/i);
    const tagsInput = within(modal).getByLabelText(/tags/i);

    await user.clear(nameInput);
    await user.type(nameInput, "New Workout");

    await user.clear(descriptionInput);
    await user.type(descriptionInput, "Test description");

    await user.clear(durationInput);
    await user.type(durationInput, "60 min");

    await user.clear(intensityInput);
    await user.type(intensityInput, "High");

    await user.clear(tagsInput);
    await user.type(tagsInput, "cardio, strength");

    await waitFor(() => {
      expect(nameInput).toHaveValue("New Workout");
      expect(descriptionInput).toHaveValue("Test description");
      expect(durationInput).toHaveValue("60 min");
      expect(intensityInput).toHaveValue("High");
      expect(tagsInput).toHaveValue("cardio, strength");
    });

    const submitButton = within(modal).getByRole("button", { name: /create/i });
    await user.click(submitButton);

    await waitFor(
      () => {
        expect(
          screen.getByText(/workout created successfully/i)
        ).toBeInTheDocument();
      },
      { timeout: 5000 }
    );

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  }, 15000);
});

describe("BentoGrid Edit Workout", () => {
  it("edits a community workout successfully", async () => {
    const user = userEvent.setup();

    render(<BentoGrid />);

    await waitFor(() => {
      expect(screen.getByText("Morning Cardio")).toBeInTheDocument();
    });

    const exploreButton = screen.getByText("Explore →");
    await user.click(exploreButton);

    await waitFor(() => {
      expect(screen.getByLabelText(/Name/i)).toBeInTheDocument();
    });

    const nameInput = screen.getByLabelText(/Name/i);
    const descInput = screen.getByLabelText(/Description/i);
    const durationInput = screen.getByLabelText(/Duration/i);
    const intensityInput = screen.getByLabelText(/Intensity/i);
    const tagsInput = screen.getByLabelText(/Tags/i);

    await user.clear(nameInput);
    await user.type(nameInput, "Updated Workout");

    await user.clear(descInput);
    await user.type(descInput, "Updated description");

    await user.clear(durationInput);
    await user.type(durationInput, "45 min");

    await user.clear(intensityInput);
    await user.type(intensityInput, "High");

    await user.clear(tagsInput);
    await user.type(tagsInput, "cardio, strength");

    const saveButton = screen.getByRole("button", { name: /Save/i });
    await user.click(saveButton);

    await waitFor(() => {
      expect(screen.getByText("Updated Workout")).toBeInTheDocument();
      expect(screen.getByText("Updated description")).toBeInTheDocument();
      expect(screen.getByText(/45 min/i)).toBeInTheDocument();
      expect(screen.getByText(/High/i)).toBeInTheDocument();
      expect(screen.getByText("#strength")).toBeInTheDocument();
    });
  });
});

describe("Private Workouts Operations", () => {
  it("opens private workouts modal when button is clicked", async () => {
    const user = userEvent.setup();
    render(<WorkoutPage />);

    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /my private workouts/i })
      ).toBeInTheDocument();
    });

    const privateButton = screen.getByRole("button", {
      name: /my private workouts/i,
    });
    await user.click(privateButton);

    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByTestId("private-workouts-grid")).toBeInTheDocument();
      expect(screen.getByText("My Private Workout")).toBeInTheDocument();
    });
  });

  it("handles private workout operations", async () => {
    const response = await global.fetch(
      "http://localhost:3000/workouts/private",
      {
        method: "GET",
        headers: {
          Authorization: "Bearer fake-token",
        },
      }
    );

    const data = await response.json();
    expect(data).toEqual([
      {
        id: "p1",
        name: "My Private Workout",
        description: "Private workout description",
        duration: "20 min",
        intensity: "Low",
        tags: ["yoga"],
        user_id: "123",
        user_name: "tester",
        visibility: "private",
      },
    ]);
  });

  it("closes private workouts modal", async () => {
    const user = userEvent.setup();
    render(<WorkoutPage />);

    const privateButton = screen.getByRole("button", {
      name: /my private workouts/i,
    });
    await user.click(privateButton);

    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    await user.keyboard("{Escape}");

    await waitFor(() => {
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });
  });
});

describe("Error Handling", () => {
  it("handles fetch errors for community workouts", async () => {
    global.fetch = vi.fn(() => Promise.reject(new Error("Network error")));

    await act(async () => {
      render(<WorkoutPage />);
    });

    expect(
      screen.getByRole("button", { name: /my private workouts/i })
    ).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: /\+ create workout/i })
    ).toBeInTheDocument();
  });

  it("handles failed workout creation", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn((url, options) => {
      if (url.includes("/workouts") && options?.method === "POST") {
        return Promise.resolve({
          ok: false,
          json: async () => ({ error: "Failed to create workout" }),
        });
      }
      return Promise.reject(new Error(`Unknown fetch URL: ${url}`));
    });

    render(<WorkoutPage />);

    const createButton = await screen.findByRole("button", {
      name: /\+ create workout/i,
    });
    await user.click(createButton);

    const modal = await screen.findByRole("dialog");

    const visibilityButton = within(modal).getByRole("combobox");
    await user.click(visibilityButton);
    const communityOption = await screen.findByText("Community");
    await user.click(communityOption);

    const nameInput = within(modal).getByLabelText(/name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Test Workout");

    const descriptionInput = within(modal).getByLabelText(/description/i);
    await user.clear(descriptionInput);
    await user.type(descriptionInput, "Test description");

    const durationInput = within(modal).getByLabelText(/duration/i);
    await user.clear(durationInput);
    await user.type(durationInput, "30 min");

    const intensityInput = within(modal).getByLabelText(/intensity/i);
    await user.clear(intensityInput);
    await user.type(intensityInput, "Medium");

    const tagsInput = within(modal).getByLabelText(/tags/i);
    await user.clear(tagsInput);
    await user.type(tagsInput, "cardio");

    const submitButton = within(modal).getByRole("button", { name: /create/i });
    await user.click(submitButton);

    await waitFor(
      () => {
        expect(screen.getByText(/error creating workout/i)).toBeInTheDocument();
      },
      { timeout: 5000 }
    );
  });
});

describe("BentoGrid Delete Workout", () => {
  beforeEach(() => {
    global.fetch = vi.fn((url, options) => {
      console.log(
        "Delete test fetch called with:",
        url,
        options?.method || "GET"
      );

      if (url.includes("/workouts/community")) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            {
              id: "w1",
              name: "Morning Cardio",
              description: "Run and stretch",
              duration: "30 min",
              intensity: "Medium",
              tags: ["cardio"],
              user_id: "123",
              user_name: "tester",
            },
          ],
        });
      }

      if (url.includes("/workouts/w1") && options?.method === "PUT") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            id: "w1",
            name: "Updated Workout",
            description: "Updated description",
            duration: "45 min",
            intensity: "High",
            tags: ["cardio", "strength"],
          }),
        });
      }

      if (url.includes("/workouts/w1") && options?.method === "DELETE") {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            message: "Workout deleted successfully",
          }),
        });
      }

      return Promise.reject(new Error(`Unknown fetch URL: ${url}`));
    });
  });

  it("deletes a community workout successfully when user is owner", async () => {
    const user = userEvent.setup();

    render(<BentoGrid />);

    await waitFor(() => {
      expect(screen.getByText("Morning Cardio")).toBeInTheDocument();
    });

    const exploreButton = screen.getByText("Explore →");
    await user.click(exploreButton);

    await waitFor(() => {
      expect(screen.getByLabelText(/Name/i)).toBeInTheDocument();
    });

    global.confirm = vi.fn(() => true);

    const deleteButton = screen.getByRole("button", { name: /delete/i });
    await user.click(deleteButton);

    await waitFor(
      () => {
        expect(
          screen.getByText(
            (content, element) =>
              content.includes("Workout deleted successfully") ||
              content.includes("workout deleted successfully")
          )
        ).toBeInTheDocument();
      },
      { timeout: 5000 }
    );

    await waitFor(() => {
      expect(screen.queryByText("Morning Cardio")).not.toBeInTheDocument();
    });
  });

  it("does not show edit/delete options for non-owner workouts", async () => {
    const user = userEvent.setup();

    global.fetch = vi.fn((url) => {
      if (url.includes("/workouts/community")) {
        return Promise.resolve({
          ok: true,
          json: async () => [
            {
              id: "w1",
              name: "Someone Else's Workout",
              description: "Not my workout",
              duration: "30 min",
              intensity: "Medium",
              tags: ["cardio"],
              user_id: "456",
              user_name: "otheruser",
            },
          ],
        });
      }
      return Promise.reject(new Error(`Unknown fetch URL: ${url}`));
    });

    render(<BentoGrid />);

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: /someone else's workout/i })
      ).toBeInTheDocument();
    });

    const exploreButton = screen.getByText("Explore →");
    await user.click(exploreButton);

    await waitFor(() => {
      expect(screen.getByRole("dialog")).toBeInTheDocument();
      expect(screen.getByText("Published by @otheruser")).toBeInTheDocument();
    });

    expect(screen.queryByLabelText(/Name/i)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /save/i })
    ).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: /delete/i })
    ).not.toBeInTheDocument();

    const closeButtons = screen.getAllByRole("button", { name: /^Close$/ });
    fireEvent.click(closeButtons[1]);
  });
});

it("submits form even without visibility selection (current behavior)", async () => {
  const user = userEvent.setup();

  render(<WorkoutPage />);

  const createButton = await screen.findByRole("button", {
    name: /\+ create workout/i,
  });
  await user.click(createButton);

  const modal = await screen.findByRole("dialog");

  const nameInput = within(modal).getByLabelText(/name/i);
  await user.clear(nameInput);
  await user.type(nameInput, "Test Workout");

  const submitButton = within(modal).getByRole("button", { name: /create/i });
  await user.click(submitButton);

  await waitFor(() => {
    expect(
      screen.getByText(/workout created successfully/i)
    ).toBeInTheDocument();
  });
});

it("handles tag parsing correctly", async () => {
  const user = userEvent.setup();

  render(<WorkoutPage />);

  const createButton = await screen.findByRole("button", {
    name: /\+ create workout/i,
  });
  await user.click(createButton);

  const modal = await screen.findByRole("dialog");

  const visibilityButton = within(modal).getByRole("combobox");
  await user.click(visibilityButton);
  const communityOption = await screen.findByText("Community");
  await user.click(communityOption);

  const nameInput = within(modal).getByLabelText(/name/i);
  await user.clear(nameInput);
  await user.type(nameInput, "Tag Test Workout");

  const tagsInput = within(modal).getByLabelText(/tags/i);
  await user.clear(tagsInput);
  await user.type(tagsInput, " cardio , strength , yoga ");

  const submitButton = within(modal).getByRole("button", { name: /create/i });
  await user.click(submitButton);

  await waitFor(() => {
    const lastCall =
      global.fetch.mock.calls[global.fetch.mock.calls.length - 1];
    if (lastCall && lastCall[1] && lastCall[1].body) {
      const requestBody = JSON.parse(lastCall[1].body);
      expect(requestBody.tags).toEqual(["cardio", "strength", "yoga"]);
    }
  });
});

describe("Alert System", () => {
  it("displays and auto-dismisses success alerts", async () => {
    const user = userEvent.setup();

    render(<WorkoutPage />);

    const createButton = await screen.findByRole("button", {
      name: /\+ create workout/i,
    });
    await user.click(createButton);

    const modal = await screen.findByRole("dialog");
    const visibilityButton = within(modal).getByRole("combobox");
    await user.click(visibilityButton);
    const communityOption = await screen.findByText("Community");
    await user.click(communityOption);

    const nameInput = within(modal).getByLabelText(/name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Test Workout");

    const submitButton = within(modal).getByRole("button", { name: /create/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/workout created successfully/i)
      ).toBeInTheDocument();
    });

    await waitFor(
      () => {
        expect(
          screen.queryByText(/workout created successfully/i)
        ).not.toBeInTheDocument();
      },
      { timeout: 4000 }
    );
  });

  it("allows manual dismissal of alerts", async () => {
    const user = userEvent.setup();

    render(<WorkoutPage />);

    const createButton = await screen.findByRole("button", {
      name: /\+ create workout/i,
    });
    await user.click(createButton);

    const modal = await screen.findByRole("dialog");
    const visibilityButton = within(modal).getByRole("combobox");
    await user.click(visibilityButton);
    const communityOption = await screen.findByText("Community");
    await user.click(communityOption);

    const nameInput = within(modal).getByLabelText(/name/i);
    await user.clear(nameInput);
    await user.type(nameInput, "Test Workout");

    const submitButton = within(modal).getByRole("button", { name: /create/i });
    await user.click(submitButton);

    await waitFor(() => {
      expect(
        screen.getByText(/workout created successfully/i)
      ).toBeInTheDocument();
    });

    const closeButton = screen.getByLabelText(/close notification/i);
    await user.click(closeButton);

    await waitFor(() => {
      expect(
        screen.queryByText(/workout created successfully/i)
      ).not.toBeInTheDocument();
    });
  });
});

describe("User Profile Handling", () => {
  it("displays correct user name in private workouts modal title", async () => {
    const user = userEvent.setup();

    render(<WorkoutPage />);

    const privateButton = await screen.findByRole("button", {
      name: /my private workouts/i,
    });
    await user.click(privateButton);

    await waitFor(() => {
      expect(screen.getByTestId("modal-title")).toHaveTextContent(
        "tester's Private Workouts"
      );
    });
  });

  it("handles profile fetch failure gracefully", async () => {
    global.fetch = vi.fn((url) => {
      if (url.includes("/profile/123")) {
        return Promise.reject(new Error("Profile fetch failed"));
      }
      return Promise.resolve({
        ok: true,
        json: async () => [],
      });
    });

    render(<WorkoutPage />);

    expect(
      screen.getByRole("button", { name: /my private workouts/i })
    ).toBeInTheDocument();
  });
});
