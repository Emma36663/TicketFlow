import { getPool, initDb } from "@/lib/db";
import type { User } from "./types";
import type { RowDataPacket, ResultSetHeader } from "mysql2/promise";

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

export async function getUsers(): Promise<User[]> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM users");
  return rows.map(rowToUser);
}

export async function getUserById(id: string): Promise<User | undefined> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM users WHERE id = ?", [id]);
  return rows[0] ? rowToUser(rows[0]) : undefined;
}

export async function authenticate(username: string, password: string): Promise<User | null> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>(
    "SELECT * FROM users WHERE username = ? AND password = ?",
    [username, password]
  );
  return rows[0] ? rowToUser(rows[0]) : null;
}

export async function getUsersByRole(role: User["role"]): Promise<User[]> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM users WHERE role = ?", [role]);
  return rows.map(rowToUser);
}

export async function getUserByUsername(username: string): Promise<User | undefined> {
  await initDb();
  const [rows] = await getPool().execute<RowDataPacket[]>("SELECT * FROM users WHERE username = ?", [username]);
  return rows[0] ? rowToUser(rows[0]) : undefined;
}

export async function createUser(data: {
  username: string;
  password: string;
  role: User["role"];
  displayName: string;
  phone?: string;
}): Promise<User | null> {
  await initDb();
  const pool = getPool();

  const [existing] = await pool.execute<RowDataPacket[]>(
    "SELECT id FROM users WHERE username = ?", [data.username]
  );
  if (existing[0]) return null;

  const id = String(Date.now());
  await pool.execute(
    "INSERT INTO users (id, username, password, role, display_name, phone) VALUES (?, ?, ?, ?, ?, ?)",
    [id, data.username, data.password, data.role, data.displayName, data.phone || ""]
  );

  return getUserById(id);
}

export async function updateUser(
  id: string,
  patch: Partial<Pick<User, "displayName" | "phone" | "room" | "address">>
): Promise<User | undefined> {
  await initDb();
  const pool = getPool();
  const sets: string[] = [];
  const values: unknown[] = [];

  if (patch.displayName !== undefined) { sets.push("display_name = ?"); values.push(patch.displayName); }
  if (patch.phone !== undefined) { sets.push("phone = ?"); values.push(patch.phone); }
  if (patch.room !== undefined) { sets.push("room = ?"); values.push(patch.room); }
  if (patch.address !== undefined) { sets.push("address = ?"); values.push(patch.address); }

  if (sets.length === 0) return getUserById(id);

  values.push(id);
  await pool.execute(`UPDATE users SET ${sets.join(", ")} WHERE id = ?`, values);

  return getUserById(id);
}

// ── Dingtalk integration ─────────────────────────────────

export async function findByDingtalkId(dingtalkId: string): Promise<User | undefined> {
  const pool = await getPool();
  const [rows] = await pool.execute<RowDataPacket[]>(
    "SELECT * FROM users WHERE dingtalk_id = ?",
    [dingtalkId]
  );
  return rows.length > 0 ? rowToUser(rows[0] as Record<string, unknown>) : undefined;
}

export async function createDingtalkUser(data: {
  dingtalkId: string;
  dingtalkName: string;
  displayName: string;
  role: User["role"];
}): Promise<User> {
  const pool = await getPool();
  const id = `${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  const username = `dingtalk_${data.dingtalkId.slice(0, 8)}`;

  await pool.execute(
    "INSERT INTO users (id, username, password, role, displayName, dingtalk_id, dingtalk_name) VALUES (?, ?, ?, ?, ?, ?, ?)",
    [id, username, "", data.role, data.displayName, data.dingtalkId, data.dingtalkName]
  );

  return (await getUserById(id))!;
}
