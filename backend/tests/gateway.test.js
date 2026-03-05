import { describe, test, expect, vi, beforeEach, afterEach } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";
import app from "../index.js";

process.env.OAUTH_CLIENT_ID = "test-client-id";
process.env.OAUTH_CLIENT_SECRET = "test-client-secret";
process.env.VITE_SUPABASE_JWT_SECRET = "test-jwt-secret";

global.fetch = vi.fn();

describe("Gateway", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  describe("404 Handler", () => {
    test("GET /unknown -> 404", async () => {
      const res = await request(app).get("/does-not-exist");
      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Endpoint not found");
    });

    test("POST /unknown -> 404", async () => {
      const res = await request(app).post("/invalid-endpoint");
      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Endpoint not found");
    });

    test("PUT /unknown -> 404", async () => {
      const res = await request(app).put("/another-invalid");
      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Endpoint not found");
    });
  });

  describe("OAuth Callback", () => {
    test("Missing code parameter -> redirect to frontend", async () => {
      const res = await request(app)
        .get("/oauth/callback")
        .set("Host", "localhost:3000");

      expect(res.status).toBe(302);
      expect(res.headers.location).toBe("http://localhost:5173/dev5/");
    });

    test("OAuth token error -> 400", async () => {
      fetch.mockResolvedValueOnce({
        json: () =>
          Promise.resolve({
            error: "invalid_grant",
            error_description: "The provided authorization grant is invalid",
          }),
      });

      const res = await request(app)
        .get("/oauth/callback?code=test-code")
        .set("Host", "localhost:3000");

      expect(res.status).toBe(400);
      expect(res.body.error).toBe(
        "The provided authorization grant is invalid"
      );
    });

    test("Successful OAuth flow -> redirect with token", async () => {
      const mockTokenResponse = {
        access_token: "mock-access-token",
        token_type: "Bearer",
      };

      const mockUserData = {
        id: 123,
        username: "testuser",
        email: "test@example.com",
        name: "Test User",
      };

      fetch
        .mockResolvedValueOnce({
          json: () => Promise.resolve(mockTokenResponse),
        })
        .mockResolvedValueOnce({
          json: () => Promise.resolve(mockUserData),
        });

      const res = await request(app)
        .get("/oauth/callback?code=valid-code")
        .set("Host", "localhost:3000");

      expect(res.status).toBe(302);
      expect(res.headers.location).toMatch(
        /^http:\/\/localhost:5173\/dev5\/auth\/callback\?token=.+/
      );

      const tokenMatch = res.headers.location.match(/token=([^&]+)/);
      if (tokenMatch) {
        const decodedToken = jwt.verify(
          tokenMatch[1],
          process.env.VITE_SUPABASE_JWT_SECRET
        );
        expect(String(decodedToken.id)).toBe("123");
        expect(decodedToken.username).toBe("testuser");
      }
    });

    test("Production host -> production URLs", async () => {
      const res = await request(app)
        .get("/oauth/callback")
        .set("Host", "devstud.imn.htwk-leipzig.de");

      expect(res.status).toBe(302);
      expect(res.headers.location).toBe(
        "http://devstud.imn.htwk-leipzig.de/dev5/"
      );
    });

    test("Network error during OAuth -> 500", async () => {
      fetch.mockRejectedValueOnce(new Error("Network error"));

      const res = await request(app)
        .get("/oauth/callback?code=test-code")
        .set("Host", "localhost:3000");

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Internal Server Error");
    });
  });

  describe("CORS Configuration", () => {
    test("Allowed origin localhost:5173", async () => {
      const res = await request(app)
        .options("/oauth/callback")
        .set("Origin", "http://localhost:5173");

      expect(res.headers["access-control-allow-origin"]).toBe(
        "http://localhost:5173"
      );
      expect(res.headers["access-control-allow-credentials"]).toBe("true");
    });

    test("Allowed origin devstud.imn.htwk-leipzig.de", async () => {
      const res = await request(app)
        .options("/oauth/callback")
        .set("Origin", "http://devstud.imn.htwk-leipzig.de");

      expect(res.headers["access-control-allow-origin"]).toBe(
        "http://devstud.imn.htwk-leipzig.de"
      );
    });

    test("Disallowed origin", async () => {
      const res = await request(app)
        .options("/oauth/callback")
        .set("Origin", "http://malicious-site.com");

      expect(res.headers["access-control-allow-origin"]).toBeUndefined();
    });
  });

  describe("Health Check Endpoints", () => {
    test("Auth service health check", async () => {
      const res = await request(app).get("/api/auth/health");

      expect([404, 502, 503, 504]).toContain(res.status);

      if (res.status === 404) {
        expect(res.body.error).toBe("Endpoint not found");
      }
    });

    test("Profile service health check", async () => {
      const res = await request(app).get("/api/profile/health");

      expect([404, 502, 503, 504]).toContain(res.status);

      if (res.status === 404) {
        expect(res.body.error).toBe("Endpoint not found");
      }
    });

    test("Workouts service health check", async () => {
      const res = await request(app).get("/api/workouts/health");

      expect([404, 502, 503, 504]).toContain(res.status);

      if (res.status === 404) {
        expect(res.body.error).toBe("Endpoint not found");
      }
    });
  });

  describe("JSON Body Parsing", () => {
    test("Valid JSON body", async () => {
      const testData = { name: "test", value: 123 };

      const res = await request(app)
        .post("/test-endpoint")
        .send(testData)
        .set("Content-Type", "application/json");

      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Endpoint not found");
    });

    test("Invalid JSON body -> should be handled gracefully", async () => {
      const res = await request(app)
        .post("/test-endpoint")
        .send("invalid json")
        .set("Content-Type", "application/json");

      expect(res.status).toBe(400);
    });
  });

  describe("Error Handler", () => {
    test("Server error -> 500", async () => {
      fetch.mockRejectedValueOnce(new Error("Mocked server error"));

      const res = await request(app)
        .get("/oauth/callback?code=error-test")
        .set("Host", "localhost:3000");

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Internal Server Error");
    });
  });

  describe("Proxy Path Rewriting", () => {
    test("Auth endpoint path rewrite", async () => {
      const res = await request(app).get("/api/auth/login");

      expect([404, 502, 503, 504]).toContain(res.status);
    });

    test("Profile endpoint path rewrite", async () => {
      const res = await request(app).get("/api/profile/user");

      expect([404, 502, 503, 504]).toContain(res.status);
    });

    test("Workouts endpoint path rewrite", async () => {
      const res = await request(app).get("/api/workouts/list");

      expect([404, 502, 503, 504]).toContain(res.status);
    });
  });

  describe("Request Logging", () => {
    test("Logs incoming requests", async () => {
      const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

      await request(app).get("/oauth/callback");

      expect(consoleSpy).toHaveBeenCalledWith(
        expect.stringContaining("[GATEWAY] GET /oauth/callback")
      );

      consoleSpy.mockRestore();
    });
  });

  describe("JWT Token Generation", () => {
    test("Valid JWT token structure", () => {
      const userData = {
        id: 123,
        username: "testuser",
        email: "test@example.com",
      };

      const token = jwt.sign(
        { id: String(userData.id), ...userData },
        process.env.VITE_SUPABASE_JWT_SECRET,
        { expiresIn: "24h" }
      );

      const decoded = jwt.verify(token, process.env.VITE_SUPABASE_JWT_SECRET);
      expect(String(decoded.id)).toBe("123");
      expect(decoded.username).toBe("testuser");
      expect(decoded.email).toBe("test@example.com");
    });

    test("JWT token expiration", async () => {
      vi.useFakeTimers();

      const userData = { id: 123 };

      const token = jwt.sign(
        { id: String(userData.id) },
        process.env.VITE_SUPABASE_JWT_SECRET,
        { expiresIn: "1s" }
      );

      expect(() => {
        jwt.verify(token, process.env.VITE_SUPABASE_JWT_SECRET);
      }).not.toThrow();

      vi.advanceTimersByTime(2000);

      expect(() => {
        jwt.verify(token, process.env.VITE_SUPABASE_JWT_SECRET);
      }).toThrow("jwt expired");

      vi.useRealTimers();
    });
  });

  describe("Environment Detection", () => {
    test("Local environment detection", async () => {
      const res = await request(app)
        .get("/oauth/callback")
        .set("Host", "localhost:3000");

      expect(res.headers.location).toContain("localhost");
    });

    test("Production environment detection", async () => {
      const res = await request(app)
        .get("/oauth/callback")
        .set("Host", "devstud.imn.htwk-leipzig.de");

      expect(res.headers.location).toContain("devstud.imn.htwk-leipzig.de");
    });
  });
});

describe("Gateway Integration", () => {
  test("Full OAuth flow simulation", async () => {
    const mockTokenResponse = {
      access_token: "integration-test-token",
    };

    const mockUserData = {
      id: 999,
      username: "integrationuser",
      email: "integration@test.com",
    };

    fetch
      .mockResolvedValueOnce({
        json: () => Promise.resolve(mockTokenResponse),
      })
      .mockResolvedValueOnce({
        json: () => Promise.resolve(mockUserData),
      });

    const res = await request(app)
      .get("/oauth/callback?code=integration-test-code")
      .set("Host", "localhost:3000");

    expect(res.status).toBe(302);
    expect(res.headers.location).toMatch(/token=/);

    const tokenMatch = res.headers.location.match(/token=([^&]+)/);
    if (tokenMatch) {
      const decodedToken = jwt.verify(
        tokenMatch[1],
        process.env.VITE_SUPABASE_JWT_SECRET
      );
      expect(decodedToken.username).toBe("integrationuser");
    }
  });
});

describe("Gateway Performance", () => {
  test("Multiple concurrent requests", async () => {
    const requests = Array(10)
      .fill()
      .map(() => request(app).get("/does-not-exist"));

    const responses = await Promise.all(requests);

    responses.forEach((res) => {
      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Endpoint not found");
    });
  });
});
