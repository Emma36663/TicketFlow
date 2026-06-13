import Database from "better-sqlite3";
import { setTestDb, resetDb } from "@/lib/db";

let db: InstanceType<typeof Database>;

beforeEach(() => {
  db = new Database(":memory:");
  setTestDb(db);
});

afterEach(() => {
  resetDb();
});

function seedUser(user: { id: string; username: string; password: string; role: string; displayName: string }) {
  db.prepare("INSERT INTO users (id, username, password, role, display_name) VALUES (?, ?, ?, ?, ?)")
    .run(user.id, user.username, user.password, user.role, user.displayName);
}

describe("user-data", () => {
  describe("getUsers", () => {
    it("returns users array", async () => {
      const { getUsers } = await import("@/lib/user-data");
      expect(Array.isArray(getUsers())).toBe(true);
    });
  });

  describe("authenticate", () => {
    it("returns null for invalid credentials", async () => {
      const { authenticate } = await import("@/lib/user-data");
      expect(authenticate("nobody", "wrong")).toBeNull();
    });

    it("returns user for valid credentials", async () => {
      seedUser({ id: "1", username: "testuser", password: "pass123", role: "resident", displayName: "测试" });

      const { authenticate } = await import("@/lib/user-data");
      const result = authenticate("testuser", "pass123");
      expect(result).not.toBeNull();
      expect(result?.username).toBe("testuser");
    });

    it("returns null for wrong password", async () => {
      seedUser({ id: "1", username: "testuser", password: "pass123", role: "resident", displayName: "测试" });

      const { authenticate } = await import("@/lib/user-data");
      expect(authenticate("testuser", "wrongpass")).toBeNull();
    });

    it("returns null for wrong username", async () => {
      seedUser({ id: "1", username: "testuser", password: "pass123", role: "resident", displayName: "测试" });

      const { authenticate } = await import("@/lib/user-data");
      expect(authenticate("wronguser", "pass123")).toBeNull();
    });
  });

  describe("getUsersByRole", () => {
    it("filters users by role", async () => {
      const insert = db.prepare("INSERT INTO users (id, username, password, role, display_name) VALUES (?, ?, ?, ?, ?)");
      insert.run("1", "a", "1", "resident", "A");
      insert.run("2", "b", "1", "dispatcher", "B");
      insert.run("3", "c", "1", "technician", "C");

      const { getUsersByRole } = await import("@/lib/user-data");
      const technicians = getUsersByRole("technician");
      expect(technicians).toHaveLength(1);
      expect(technicians[0].username).toBe("c");
    });
  });
});
