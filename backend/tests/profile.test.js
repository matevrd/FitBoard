import profileRouter from "../profile-service/src/routes/profile.js";
import { describe, test, expect, beforeEach, vi } from "vitest";
import { getProfile } from "../shared/services/db.js";
import request from "supertest";
import express from "express";

vi.mock("../shared/services/db.js", () => ({
  getProfile: vi.fn(),
}));

vi.mock("../shared/middleware/auth.js", () => ({
  verifyToken: vi.fn((req, res, next) => {
    req.user = { id: "123" };
    next();
  }),
}));

const app = express();
app.use(express.json());
app.use("/profile", profileRouter);

describe("Profile Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /profile/me", () => {
    test("returns user profile successfully", async () => {
      const mockProfile = {
        id: "123",
        name: "Test User",
        email: "test@example.com",
        bio: "Test bio",
        avatar: "avatar.jpg",
      };
      getProfile.mockResolvedValue(mockProfile);

      const res = await request(app).get("/profile/me");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockProfile);
      expect(getProfile).toHaveBeenCalledWith("123");
    });

    test("returns 500 when database throws error", async () => {
      getProfile.mockRejectedValue(new Error("Database connection failed"));

      const res = await request(app).get("/profile/me");

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Database connection failed");
    });

    test("returns 500 when profile not found", async () => {
      getProfile.mockRejectedValue(new Error("Profile not found"));

      const res = await request(app).get("/profile/me");

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Profile not found");
    });
  });

  describe("GET /profile/:id", () => {
    test("returns specific user profile by id", async () => {
      const mockProfile = {
        id: "456",
        name: "Other User",
        email: "other@example.com",
        bio: "Other user bio",
        avatar: "other-avatar.jpg",
      };
      getProfile.mockResolvedValue(mockProfile);

      const res = await request(app).get("/profile/456");

      expect(res.status).toBe(200);
      expect(res.body).toEqual(mockProfile);
      expect(getProfile).toHaveBeenCalledWith("456");
    });

    test("returns 500 when user profile not found", async () => {
      getProfile.mockRejectedValue(new Error("User not found"));

      const res = await request(app).get("/profile/999");

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("User not found");
    });

    test("handles invalid user id format", async () => {
      getProfile.mockRejectedValue(new Error("Invalid user ID format"));

      const res = await request(app).get("/profile/invalid-id");

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Invalid user ID format");
    });

    test("handles empty user id", async () => {
      const res = await request(app).get("/profile/");

      expect(res.status).toBe(404);
    });
  });

  describe("Authentication", () => {
    test("requires authentication for /me endpoint", async () => {
      const { verifyToken } = await import("../shared/middleware/auth.js");
      vi.mocked(verifyToken).mockImplementationOnce((req, res, next) => {
        res.status(401).json({ error: "Unauthorized" });
      });

      const res = await request(app).get("/profile/me");

      expect(res.status).toBe(401);
      expect(res.body.error).toBe("Unauthorized");
    });

    test("requires authentication for /:id endpoint", async () => {
      const { verifyToken } = await import("../shared/middleware/auth.js");
      vi.mocked(verifyToken).mockImplementationOnce((req, res, next) => {
        res.status(401).json({ error: "Unauthorized" });
      });

      const res = await request(app).get("/profile/123");

      expect(res.status).toBe(401);
      expect(res.body.error).toBe("Unauthorized");
    });
  });

  describe("Edge Cases", () => {
    test("handles null profile response", async () => {
      getProfile.mockResolvedValue(null);

      const res = await request(app).get("/profile/me");

      expect(res.status).toBe(200);
      expect(res.body).toBeNull();
    });

    test("handles empty profile response", async () => {
      getProfile.mockResolvedValue({});

      const res = await request(app).get("/profile/me");

      expect(res.status).toBe(200);
      expect(res.body).toEqual({});
    });

    test("handles large profile data", async () => {
      const largeProfile = {
        id: "123",
        name: "Test User",
        bio: "x".repeat(10000),
        data: new Array(1000).fill("test"),
      };
      getProfile.mockResolvedValue(largeProfile);

      const res = await request(app).get("/profile/me");

      expect(res.status).toBe(200);
      expect(res.body.bio).toHaveLength(10000);
    });
  });

  describe("Performance", () => {
    test("handles multiple concurrent requests", async () => {
      getProfile.mockResolvedValue({ id: "123", name: "Test User" });

      const requests = Array(10)
        .fill()
        .map(() => request(app).get("/profile/me"));

      const responses = await Promise.all(requests);

      responses.forEach((res) => {
        expect(res.status).toBe(200);
        expect(res.body.name).toBe("Test User");
      });

      expect(getProfile).toHaveBeenCalledTimes(10);
    });

    test("handles slow database response", async () => {
      getProfile.mockImplementation(
        () =>
          new Promise((resolve) =>
            setTimeout(() => resolve({ id: "123", name: "Slow User" }), 1000)
          )
      );

      const start = Date.now();
      const res = await request(app).get("/profile/me");
      const duration = Date.now() - start;

      expect(res.status).toBe(200);
      expect(duration).toBeGreaterThan(990);
    });
  });
});
