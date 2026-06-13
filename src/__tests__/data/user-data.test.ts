import { vi } from "vitest";

let userData: typeof import("@/lib/user-data") | null = null;

beforeEach(async () => {
  process.env.TEST_DB_PATH = ":memory:";
  vi.resetModules();
  userData = await import("@/lib/user-data");
});

afterEach(async () => {
  const { closeDb } = await import("@/lib/db");
  closeDb();
  delete process.env.TEST_DB_PATH;
});

function seedUser(user: { id: string; username: string; password: string; role: string; displayName: string }) {
  db.prepare("INSERT INTO users (id, username, password, role, display_name) VALUES (?, ?, ?, ?, ?)")
    .run(user.id, user.username, user.password, user.role, user.displayName);
}

describe("user-data", () => {
  describe("getUsers", () => {
    it("returns users array", () => {
      const users = userData!.getUsers();
      expect(Array.isArray(users)).toBe(true);
    });
  });

  describe("authenticate", () => {
    it("returns null for invalid credentials", () => {
      // with empty users, no credentials work
      const result = userData!.authenticate("nobody", "wrong");
      expect(result).toBeNull();
    });

    it("returns user for valid credentials", () => {
      // seed a user for auth test
      userData!.createUser({ username: "testuser", password: "pass123", role: "resident", displayName: "测试" });

      const result = userData!.authenticate("testuser", "pass123");
      expect(result).not.toBeNull();
      expect(result?.username).toBe("testuser");
    });

    it("returns null for wrong password", () => {
      userData!.createUser({ username: "testuser", password: "pass123", role: "resident", displayName: "测试" });

      expect(userData!.authenticate("testuser", "wrongpass")).toBeNull();
    });

    it("returns null for wrong username", () => {
      userData!.createUser({ username: "testuser", password: "pass123", role: "resident", displayName: "测试" });

      expect(userData!.authenticate("wronguser", "pass123")).toBeNull();
    });
  });

  describe("getUsersByRole", () => {
    it("filters users by role", () => {
      const before = userData!.getUsersByRole("technician").length;
      userData!.createUser({ username: "a", password: "1", role: "resident", displayName: "A" });
      userData!.createUser({ username: "b", password: "1", role: "dispatcher", displayName: "B" });
      userData!.createUser({ username: "c", password: "1", role: "technician", displayName: "C" });

      const technicians = userData!.getUsersByRole("technician");
      expect(technicians).toHaveLength(before + 1);
      expect(technicians.some((t) => t.username === "c")).toBe(true);
    });
  });
});
