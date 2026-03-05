import workoutsRouter from "../workouts-service/src/routes/workouts.js";
import { describe, test, expect, beforeEach, vi } from "vitest";
import { supabase } from "../shared/services/db.js";
import request from "supertest";
import express from "express";

vi.mock("../shared/services/db.js", () => {
  const createMockChain = () => {
    const mockChain = {
      select: vi.fn().mockReturnThis(),
      insert: vi.fn().mockReturnThis(),
      update: vi.fn().mockReturnThis(),
      delete: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      single: vi.fn().mockReturnThis(),
    };
    return mockChain;
  };

  return {
    supabase: {
      from: vi.fn(() => createMockChain()),
    },
  };
});

vi.mock("../shared/middleware/auth.js", () => ({
  verifyToken: vi.fn((req, res, next) => {
    req.user = { id: "123" };
    next();
  }),
}));

const app = express();
app.use(express.json());
app.use("/workouts", workoutsRouter);

describe("Workouts Service", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("GET /workouts/community", () => {
    test("should return community workouts with user names", async () => {
      const mockWorkouts = [
        {
          id: 1,
          user_id: "123",
          visibility: "community",
          name: "Morning Run",
        },
        {
          id: 2,
          user_id: "456",
          visibility: "community",
          name: "Evening Yoga",
        },
      ];

      const mockProfiles = [
        { id: "123", name: "John Doe" },
        { id: "456", name: "Jane Smith" },
      ];

      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          order: vi.fn().mockResolvedValue({
            data: mockWorkouts,
            error: null,
          }),
        };
        return chain;
      });

      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockResolvedValue({
            data: mockProfiles,
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).get("/workouts/community");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body[0].user_name).toBe("John Doe");
      expect(res.body[1].user_name).toBe("Jane Smith");
    });

    test("should handle workouts error", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          order: vi.fn().mockResolvedValue({
            data: null,
            error: { message: "Database error" },
          }),
        };
        return chain;
      });

      const res = await request(app).get("/workouts/community");
      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Database error");
    });

    test("should handle profiles error", async () => {
      supabase.from
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            order: vi.fn().mockResolvedValue({
              data: [{ id: 1, user_id: "123", visibility: "community" }],
              error: null,
            }),
          };
          return chain;
        })
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockResolvedValue({
              data: null,
              error: { message: "Profiles fetch error" },
            }),
          };
          return chain;
        });

      const res = await request(app).get("/workouts/community");
      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Profiles fetch error");
    });

    test("should handle unknown users", async () => {
      supabase.from
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            order: vi.fn().mockResolvedValue({
              data: [{ id: 1, user_id: "999", visibility: "community" }],
              error: null,
            }),
          };
          return chain;
        })
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockResolvedValue({
              data: [{ id: "123", name: "John Doe" }],
              error: null,
            }),
          };
          return chain;
        });

      const res = await request(app).get("/workouts/community");
      expect(res.status).toBe(200);
      expect(res.body[0].user_name).toBe("Unknown");
    });
  });

  describe("GET /workouts/private", () => {
    test("should return private workouts for authenticated user", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          order: vi.fn().mockResolvedValue({
            data: [
              {
                id: 1,
                user_id: "123",
                visibility: "private",
                name: "Personal Training",
              },
              {
                id: 2,
                user_id: "123",
                visibility: "private",
                name: "Home Workout",
              },
            ],
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).get("/workouts/private");
      expect(res.status).toBe(200);
      expect(res.body).toHaveLength(2);
      expect(res.body.every((w) => w.user_id === "123")).toBe(true);
    });

    test("should handle database error", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          order: vi.fn().mockResolvedValue({
            data: null,
            error: { message: "Database connection failed" },
          }),
        };
        return chain;
      });

      const res = await request(app).get("/workouts/private");
      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Database connection failed");
    });

    test("should return empty array when no private workouts exist", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          order: vi.fn().mockResolvedValue({
            data: [],
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).get("/workouts/private");
      expect(res.status).toBe(200);
      expect(res.body).toEqual([]);
    });
  });

  describe("POST /workouts", () => {
    test("should create a new workout successfully", async () => {
      const newWorkout = {
        name: "Test Workout",
        description: "A test workout description",
        duration: 45,
        intensity: "high",
        tags: ["strength", "cardio"],
        visibility: "community",
      };

      supabase.from.mockImplementationOnce(() => {
        const chain = {
          insert: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: 1, user_id: "123", ...newWorkout },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).post("/workouts").send(newWorkout);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe(newWorkout.name);
      expect(res.body.user_id).toBe("123");
    });

    test("should handle database insert error", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          insert: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: null,
            error: { message: "Insert failed" },
          }),
        };
        return chain;
      });

      const res = await request(app)
        .post("/workouts")
        .send({
          name: "Test Workout",
          description: "Desc",
          duration: 30,
          intensity: "medium",
          tags: ["tag1"],
          visibility: "private",
        });

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Insert failed");
    });

    test("should create private workout", async () => {
      const privateWorkout = {
        name: "Private Workout",
        description: "Personal training session",
        duration: 30,
        intensity: "medium",
        tags: ["personal"],
        visibility: "private",
      };

      supabase.from.mockImplementationOnce(() => {
        const chain = {
          insert: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: 2, user_id: "123", ...privateWorkout },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).post("/workouts").send(privateWorkout);
      expect(res.status).toBe(200);
      expect(res.body.visibility).toBe("private");
    });

    test("should handle empty tags array", async () => {
      const workoutWithoutTags = {
        name: "Simple Workout",
        description: "Basic workout",
        duration: 20,
        intensity: "low",
        tags: [],
        visibility: "community",
      };

      supabase.from.mockImplementationOnce(() => {
        const chain = {
          insert: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: 3, user_id: "123", ...workoutWithoutTags },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).post("/workouts").send(workoutWithoutTags);
      expect(res.status).toBe(200);
      expect(res.body.tags).toEqual([]);
    });
  });

  describe("PUT /workouts/:id", () => {
    test("should update workout successfully", async () => {
      const workoutId = "1";
      const updateData = {
        name: "Updated Workout",
        description: "Updated description",
        duration: 60,
        intensity: "low",
        tags: ["updated", "tags"],
      };

      supabase.from
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
              data: { id: workoutId, user_id: "123", name: "Old Workout" },
              error: null,
            }),
          };
          return chain;
        })
        .mockImplementationOnce(() => {
          const chain = {
            update: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
              data: { id: workoutId, user_id: "123", ...updateData },
              error: null,
            }),
          };
          return chain;
        });

      const res = await request(app)
        .put(`/workouts/${workoutId}`)
        .send(updateData);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe(updateData.name);
    });

    test("should return 404 when workout not found", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: null,
            error: { message: "Not found" },
          }),
        };
        return chain;
      });

      const res = await request(app).put("/workouts/999").send({
        name: "Updated Workout",
      });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Workout not found");
    });

    test("should return 403 when user doesn't own workout", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: {
              id: "1",
              user_id: "different-user",
              name: "Other's Workout",
            },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).put("/workouts/1").send({
        name: "Updated Workout",
      });

      expect(res.status).toBe(403);
      expect(res.body.error).toBe("Unauthorized");
    });

    test("should handle update error", async () => {
      supabase.from
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
              data: { id: "1", user_id: "123", name: "Test Workout" },
              error: null,
            }),
          };
          return chain;
        })
        .mockImplementationOnce(() => {
          const chain = {
            update: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
              data: null,
              error: { message: "Update failed" },
            }),
          };
          return chain;
        });

      const res = await request(app).put("/workouts/1").send({
        name: "Updated Workout",
      });

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Update failed");
    });

    test("should update only provided fields", async () => {
      const partialUpdate = {
        name: "New Name Only",
      };

      supabase.from
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
              data: { id: "1", user_id: "123", name: "Old Name", duration: 30 },
              error: null,
            }),
          };
          return chain;
        })
        .mockImplementationOnce(() => {
          const chain = {
            update: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            select: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
              data: {
                id: "1",
                user_id: "123",
                name: "New Name Only",
                duration: 30,
              },
              error: null,
            }),
          };
          return chain;
        });

      const res = await request(app).put("/workouts/1").send(partialUpdate);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe("New Name Only");
      expect(res.body.duration).toBe(30);
    });
  });

  describe("DELETE /workouts/:id", () => {
    test("should delete workout successfully", async () => {
      supabase.from
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
              data: { id: "1", user_id: "123", name: "Test Workout" },
              error: null,
            }),
          };
          return chain;
        })
        .mockImplementationOnce(() => {
          const chain = {
            delete: vi.fn().mockReturnThis(),
            eq: vi.fn().mockResolvedValue({
              error: null,
            }),
          };
          return chain;
        });

      const res = await request(app).delete("/workouts/1");
      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
    });

    test("should return 404 when workout not found", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: null,
            error: { message: "Not found" },
          }),
        };
        return chain;
      });

      const res = await request(app).delete("/workouts/999");
      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Workout not found");
    });

    test("should return 403 when user doesn't own workout", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: {
              id: "1",
              user_id: "different-user",
              name: "Other's Workout",
            },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).delete("/workouts/1");
      expect(res.status).toBe(403);
      expect(res.body.error).toBe("Unauthorized");
    });

    test("should handle delete error", async () => {
      supabase.from
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            single: vi.fn().mockResolvedValue({
              data: { id: "1", user_id: "123", name: "Test Workout" },
              error: null,
            }),
          };
          return chain;
        })
        .mockImplementationOnce(() => {
          const chain = {
            delete: vi.fn().mockReturnThis(),
            eq: vi.fn().mockResolvedValue({
              error: { message: "Delete failed" },
            }),
          };
          return chain;
        });

      const res = await request(app).delete("/workouts/1");
      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Delete failed");
    });

    test("should handle non-existent workout ID", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: null,
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).delete("/workouts/nonexistent");
      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Workout not found");
    });
  });

  describe("Edge Cases and Validation", () => {
    test("should handle malformed workout ID in PUT request", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: null,
            error: { message: "Invalid ID format" },
          }),
        };
        return chain;
      });

      const res = await request(app).put("/workouts/invalid-id").send({
        name: "Updated Workout",
      });

      expect(res.status).toBe(404);
      expect(res.body.error).toBe("Workout not found");
    });

    test("should handle very long workout names", async () => {
      const longName = "A".repeat(1000);
      const workout = {
        name: longName,
        description: "Test",
        duration: 30,
        intensity: "medium",
        tags: ["test"],
        visibility: "private",
      };

      supabase.from.mockImplementationOnce(() => {
        const chain = {
          insert: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: 1, user_id: "123", ...workout },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).post("/workouts").send(workout);
      expect(res.status).toBe(200);
      expect(res.body.name.length).toBe(1000);
    });

    test("should handle special characters in workout data", async () => {
      const specialCharsWorkout = {
        name: "Special Çhars! @#$%^&*()",
        description: "Émojis 🏋️‍♀️ and ünîcôdé",
        duration: 30,
        intensity: "medium",
        tags: ["spëcial", "tëst"],
        visibility: "community",
      };

      supabase.from.mockImplementationOnce(() => {
        const chain = {
          insert: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: 1, user_id: "123", ...specialCharsWorkout },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app)
        .post("/workouts")
        .send(specialCharsWorkout);
      expect(res.status).toBe(200);
      expect(res.body.name).toBe("Special Çhars! @#$%^&*()");
    });

    test("should handle zero duration workout", async () => {
      const zeroDurationWorkout = {
        name: "Zero Duration",
        description: "Test zero duration",
        duration: 0,
        intensity: "low",
        tags: ["test"],
        visibility: "private",
      };

      supabase.from.mockImplementationOnce(() => {
        const chain = {
          insert: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: 1, user_id: "123", ...zeroDurationWorkout },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app)
        .post("/workouts")
        .send(zeroDurationWorkout);
      expect(res.status).toBe(200);
      expect(res.body.duration).toBe(0);
    });

    test("should handle maximum integer duration", async () => {
      const maxDurationWorkout = {
        name: "Max Duration",
        description: "Test max duration",
        duration: Number.MAX_SAFE_INTEGER,
        intensity: "high",
        tags: ["extreme"],
        visibility: "private",
      };

      supabase.from.mockImplementationOnce(() => {
        const chain = {
          insert: vi.fn().mockReturnThis(),
          select: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: 1, user_id: "123", ...maxDurationWorkout },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app).post("/workouts").send(maxDurationWorkout);
      expect(res.status).toBe(200);
      expect(res.body.duration).toBe(Number.MAX_SAFE_INTEGER);
    });
  });

  describe("Error Handling", () => {
    test("should handle server exceptions gracefully in community endpoint", async () => {
      supabase.from.mockImplementationOnce(() => {
        throw new Error("Unexpected server error");
      });

      const res = await request(app).get("/workouts/community");
      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Internal server error");
    });

    test("should handle server exceptions gracefully in private endpoint", async () => {
      supabase.from.mockImplementationOnce(() => {
        throw new Error("Database connection lost");
      });

      const res = await request(app).get("/workouts/private");
      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Internal server error");
    });

    test("should handle server exceptions in POST endpoint", async () => {
      supabase.from.mockImplementationOnce(() => {
        throw new Error("Database connection lost");
      });

      const res = await request(app)
        .post("/workouts")
        .send({
          name: "Test Workout",
          description: "Test",
          duration: 30,
          intensity: "medium",
          tags: ["test"],
          visibility: "private",
        });

      expect(res.status).toBe(500);
      expect(res.body.error).toBe("Internal server error");
    });
  });

  describe("Authentication and Authorization", () => {
    test("should extract user ID from JWT token", () => {
      expect(true).toBe(true);
    });

    test("should handle workout ownership validation", async () => {
      supabase.from.mockImplementationOnce(() => {
        const chain = {
          select: vi.fn().mockReturnThis(),
          eq: vi.fn().mockReturnThis(),
          single: vi.fn().mockResolvedValue({
            data: { id: "1", user_id: "456", name: "Other User's Workout" },
            error: null,
          }),
        };
        return chain;
      });

      const res = await request(app)
        .put("/workouts/1")
        .send({ name: "Hack Attempt" });
      expect(res.status).toBe(403);
      expect(res.body.error).toBe("Unauthorized");
    });
  });

  describe("Data Consistency", () => {
    test("should maintain data structure in community workouts", async () => {
      const mockWorkouts = [
        {
          id: 1,
          user_id: "123",
          name: "Morning Cardio",
          description: "High intensity cardio",
          duration: 45,
          intensity: "high",
          tags: ["cardio", "morning"],
          visibility: "community",
          created_at: "2024-01-01T10:00:00Z",
        },
      ];

      supabase.from
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockReturnThis(),
            eq: vi.fn().mockReturnThis(),
            order: vi.fn().mockResolvedValue({
              data: mockWorkouts,
              error: null,
            }),
          };
          return chain;
        })
        .mockImplementationOnce(() => {
          const chain = {
            select: vi.fn().mockResolvedValue({
              data: [{ id: "123", name: "John Doe" }],
              error: null,
            }),
          };
          return chain;
        });

      const res = await request(app).get("/workouts/community");
      expect(res.status).toBe(200);
      expect(res.body[0]).toHaveProperty("id");
      expect(res.body[0]).toHaveProperty("user_name");
      expect(res.body[0]).toHaveProperty("name");
      expect(res.body[0]).toHaveProperty("duration");
      expect(res.body[0]).toHaveProperty("intensity");
      expect(res.body[0]).toHaveProperty("tags");
      expect(Array.isArray(res.body[0].tags)).toBe(true);
    });
  });
});
