import { describe, test, expect, beforeEach, vi } from "vitest";
import authRouter from "../auth-service/src/routes/auth.js";
import { supabase } from "../shared/services/db.js";
import request from "supertest";
import express from "express";
import { vi } from "vitest";

vi.mock("../shared/services/db.js", () => ({
  supabase: {
    auth: {
      signUp: vi.fn(),
      signInWithPassword: vi.fn(),
    },
    from: vi.fn(() => ({
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      single: vi.fn().mockReturnThis(),
    })),
  },
}));

const app = express();
app.use(express.json());
app.use("/auth", authRouter);

describe("Auth Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  test("POST /auth/signup -> success", async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: { id: "123" }, session: { access_token: "token" } },
      error: null,
    });
    supabase.from.mockReturnValue({
      insert: vi.fn().mockResolvedValue({ error: null }),
    });

    const res = await request(app).post("/auth/signup").send({
      name: "Test User",
      email: "test@example.com",
      password: "secret123",
    });

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe("123");
  });

  test("POST /auth/signup -> invalid email format", async () => {
    const res = await request(app).post("/auth/signup").send({
      name: "Test User",
      email: "invalid-email",
      password: "secret123",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Invalid email format");
  });

  test("POST /auth/signup -> supabase signup error", async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: null,
      error: { message: "Email already registered" },
    });

    const res = await request(app).post("/auth/signup").send({
      name: "Test User",
      email: "test@example.com",
      password: "secret123",
    });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Email already registered");
  });

  test("POST /auth/signup -> profile insert error", async () => {
    supabase.auth.signUp.mockResolvedValue({
      data: { user: { id: "123" }, session: { access_token: "token" } },
      error: null,
    });
    supabase.from.mockReturnValue({
      insert: vi.fn().mockResolvedValue({
        error: { message: "Profile creation failed" },
      }),
    });

    const res = await request(app).post("/auth/signup").send({
      name: "Test User",
      email: "test@example.com",
      password: "secret123",
    });

    expect(res.status).toBe(500);
    expect(res.body.error).toBe("Profile creation failed");
  });

  test("POST /auth/signin -> success", async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({
      data: {
        user: { id: "123", email: "test@example.com" },
        session: { access_token: "token" },
      },
      error: null,
    });

    const res = await request(app).post("/auth/signin").send({
      email: "test@example.com",
      password: "secret123",
    });

    expect(res.status).toBe(200);
    expect(res.body.user.id).toBe("123");
    expect(res.body.session.access_token).toBe("token");
  });

  test("POST /auth/signin -> invalid credentials", async () => {
    supabase.auth.signInWithPassword.mockResolvedValue({
      data: null,
      error: { message: "Invalid login credentials" },
    });

    const res = await request(app).post("/auth/signin").send({
      email: "test@example.com",
      password: "wrongpassword",
    });

    expect(res.status).toBe(401);
    expect(res.body.error).toBe("Invalid login credentials");
  });

  test("POST /auth/signout -> success", async () => {
    const res = await request(app).post("/auth/signout");

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
  });

  test("POST /auth/signup -> missing fields", async () => {
    const res = await request(app).post("/auth/signup").send({
      name: "Test User",
      password: "secret123",
    });

    expect(res.status).toBe(400);
  });

  test("POST /auth/signin -> missing fields", async () => {
    const res = await request(app).post("/auth/signin").send({
      email: "test@example.com",
    });

    expect(res.status).toBe(401);
  });
});
