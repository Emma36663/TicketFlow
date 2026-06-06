import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { writeFileSync, unlinkSync, existsSync, readFileSync } from "fs";
import { join } from "path";
import type { User } from "@/lib/types";

const DATA_DIR = join(process.cwd(), "data");
const USER_FILE = join(DATA_DIR, "users.json");

let backup: string | null = null;

beforeEach(() => {
  if (existsSync(USER_FILE)) {
    backup = readFileSync(USER_FILE, "utf-8");
  }
  writeFileSync(USER_FILE, "[]", "utf-8");
});

afterEach(() => {
  if (backup !== null) {
    writeFileSync(USER_FILE, backup, "utf-8");
  } else if (existsSync(USER_FILE)) {
    unlinkSync(USER_FILE);
  }
});

describe("user-data", () => {
  describe("getUsers", () => {
    it("returns users array", async () => {
      const { getUsers } = await import("@/lib/user-data");
      const users = getUsers();
      expect(Array.isArray(users)).toBe(true);
    });
  });

  describe("authenticate", () => {
    it("returns null for invalid credentials", async () => {
      // with empty users file, no credentials work
      const { authenticate } = await import("@/lib/user-data");
      const result = authenticate("nobody", "wrong");
      expect(result).toBeNull();
    });

    it("returns user for valid credentials", async () => {
      // seed a user for auth test
      const seed: User[] = [
        { id: "1", username: "testuser", password: "pass123", role: "resident", displayName: "测试" },
      ];
      writeFileSync(USER_FILE, JSON.stringify(seed, null, 2), "utf-8");

      const { authenticate } = await import("@/lib/user-data");
      const result = authenticate("testuser", "pass123");
      expect(result).not.toBeNull();
      expect(result?.username).toBe("testuser");
      expect(result?.displayName).toBe("测试");
    });

    it("returns null for wrong password", async () => {
      const seed: User[] = [
        { id: "1", username: "testuser", password: "pass123", role: "resident", displayName: "测试" },
      ];
      writeFileSync(USER_FILE, JSON.stringify(seed, null, 2), "utf-8");

      const { authenticate } = await import("@/lib/user-data");
      expect(authenticate("testuser", "wrongpass")).toBeNull();
    });

    it("returns null for wrong username", async () => {
      const seed: User[] = [
        { id: "1", username: "testuser", password: "pass123", role: "resident", displayName: "测试" },
      ];
      writeFileSync(USER_FILE, JSON.stringify(seed, null, 2), "utf-8");

      const { authenticate } = await import("@/lib/user-data");
      expect(authenticate("wronguser", "pass123")).toBeNull();
    });
  });

  describe("getUsersByRole", () => {
    it("filters users by role", async () => {
      const seed: User[] = [
        { id: "1", username: "a", password: "1", role: "resident", displayName: "A" },
        { id: "2", username: "b", password: "1", role: "dispatcher", displayName: "B" },
        { id: "3", username: "c", password: "1", role: "technician", displayName: "C" },
      ];
      writeFileSync(USER_FILE, JSON.stringify(seed, null, 2), "utf-8");

      const { getUsersByRole } = await import("@/lib/user-data");
      const technicians = getUsersByRole("technician");
      expect(technicians).toHaveLength(1);
      expect(technicians[0].username).toBe("c");
    });
  });
});
