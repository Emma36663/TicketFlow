import { getDb } from "@/lib/db";
import type { User } from "./types";

function rowToUser(row: Record<string, unknown>): User {
  return {
    id: row.id as string,
    username: row.username as string,
    password: row.password as string,
    role: row.role as User["role"],
    displayName: row.display_name as string,
    room: (row.room as string) || undefined,
    phone: (row.phone as string) || undefined,
    address: (row.address as string) || undefined,
  };
}

export function getUsers(): User[] {
  const rows = getDb().prepare("SELECT * FROM users").all() as Record<string, unknown>[];
  return rows.map(rowToUser);
}

export function getUserById(id: string): User | undefined {
  const row = getDb().prepare("SELECT * FROM users WHERE id = ?").get(id) as Record<string, unknown> | undefined;
  return row ? rowToUser(row) : undefined;
}

export function authenticate(username: string, password: string): User | null {
  const row = getDb()
    .prepare("SELECT * FROM users WHERE username = ? AND password = ?")
    .get(username, password) as Record<string, unknown> | undefined;
  return row ? rowToUser(row) : null;
}

export function getUsersByRole(role: User["role"]): User[] {
  const rows = getDb()
    .prepare("SELECT * FROM users WHERE role = ?")
    .all(role) as Record<string, unknown>[];
  return rows.map(rowToUser);
}

export function getUserByUsername(username: string): User | undefined {
  const row = getDb()
    .prepare("SELECT * FROM users WHERE username = ?")
    .get(username) as Record<string, unknown> | undefined;
  return row ? rowToUser(row) : undefined;
}

export function createUser(data: {
  username: string;
  password: string;
  role: User["role"];
  displayName: string;
  phone?: string;
}): User | null {
  const db = getDb();
  const existing = db
    .prepare("SELECT id FROM users WHERE username = ?")
    .get(data.username);
  if (existing) return null;

  const id = String(Date.now());
  db.prepare(
    "INSERT INTO users (id, username, password, role, display_name, phone) VALUES (?, ?, ?, ?, ?, ?)"
  ).run(id, data.username, data.password, data.role, data.displayName, data.phone || "");

  return getUserById(id) ?? null;
}

export function updateUser(
  id: string,
  patch: Partial<Pick<User, "displayName" | "phone" | "room" | "address">>
): User | undefined {
  const db = getDb();
  const sets: string[] = [];
  const values: unknown[] = [];

  if (patch.displayName !== undefined) {
    sets.push("display_name = ?");
    values.push(patch.displayName);
  }
  if (patch.phone !== undefined) {
    sets.push("phone = ?");
    values.push(patch.phone);
  }
  if (patch.room !== undefined) {
    sets.push("room = ?");
    values.push(patch.room);
  }
  if (patch.address !== undefined) {
    sets.push("address = ?");
    values.push(patch.address);
  }

  if (sets.length === 0) return getUserById(id);

  values.push(id);
  db.prepare(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`).run(...values);

  return getUserById(id);
}
