import { getDb } from "./db";
import type { User } from "./types";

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
  const rows = getDb().prepare("SELECT * FROM users WHERE role = ?").all(role) as Record<string, unknown>[];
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
  // Check duplicate username
  const existing = getDb()
    .prepare("SELECT id FROM users WHERE username = ?")
    .get(data.username);
  if (existing) return null;

  const id = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  getDb()
    .prepare(
      "INSERT INTO users (id, username, password, role, displayName, phone) VALUES (?, ?, ?, ?, ?, ?)"
    )
    .run(id, data.username, data.password, data.role, data.displayName, data.phone || "");

  return getUserById(id) ?? null;
}

export function updateUser(
  id: string,
  patch: Partial<Pick<User, "displayName" | "phone" | "room" | "address">>
): User | undefined {
  const existing = getUserById(id);
  if (!existing) return undefined;

  const merged = { ...existing, ...patch };
  getDb()
    .prepare(
      "UPDATE users SET displayName = ?, phone = ?, room = ?, address = ? WHERE id = ?"
    )
    .run(merged.displayName, merged.phone || "", merged.room || "", merged.address || "", id);

  return getUserById(id);
}

function rowToUser(row: Record<string, unknown>): User {
  return {
    id: row.id as string,
    username: row.username as string,
    password: row.password as string,
    role: row.role as User["role"],
    displayName: row.displayName as string,
    room: (row.room as string) || undefined,
    phone: (row.phone as string) || undefined,
    address: (row.address as string) || undefined,
    dingtalkId: (row.dingtalkId as string) || undefined,
    dingtalkName: (row.dingtalkName as string) || undefined,
  };
}

// ── DingTalk OAuth ──────────────────────────────────────────

export function findByDingtalkId(dingtalkId: string): User | undefined {
  const row = getDb()
    .prepare("SELECT * FROM users WHERE dingtalkId = ?")
    .get(dingtalkId) as Record<string, unknown> | undefined;
  return row ? rowToUser(row) : undefined;
}

export function createDingtalkUser(data: {
  dingtalkId: string;
  dingtalkName: string;
  displayName: string;
  role?: User["role"];
}): User {
  const username = `dingtalk_${data.dingtalkId.slice(-8)}`;
  const id = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;

  getDb()
    .prepare(
      `INSERT INTO users (id, username, password, role, displayName, dingtalkId, dingtalkName)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      id,
      username,
      "OAUTH_DINGTALK",
      data.role || "resident",
      data.displayName,
      data.dingtalkId,
      data.dingtalkName
    );

  return getUserById(id)!;
}
