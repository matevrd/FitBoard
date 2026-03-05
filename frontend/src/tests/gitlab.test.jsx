import { render, screen, fireEvent } from "@testing-library/react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import WebEngOauth25 from "../components/auth/WebEngOauth25";

const originalLocation = window.location;

beforeEach(() => {
  delete window.location;
  window.location = { href: "" };
});

describe("WebEngOauth25", () => {
  it("should redirect to GitLab OAuth on button click", () => {
    render(<WebEngOauth25 />);

    const button = screen.getByRole("button", { name: /login with gitlab/i });
    fireEvent.click(button);

    expect(window.location.href).toContain(
      "https://git.imn.htwk-leipzig.de/oauth/authorize"
    );
    expect(window.location.href).toContain("response_type=code");
    expect(window.location.href).toContain("scope=read_user");
  });
});

afterAll(() => {
  window.location = originalLocation;
});
