import { readFileSync, writeFileSync, existsSync, mkdirSync } from "fs";
import { join } from "path";
import type { User } from "./types";

const DATA_DIR = join(process.cwd(), "data");
const USER_FILE = join(DATA_DIR, "users.json");

function ensureUserFile(): void {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!existsSync(USER_FILE)) {
    const seed: User[] = [
      { id: "1", username: "zhangsan", password: "123456", role: "resident", displayName: "张三(住户)", room: "A-301", phone: "13800001234", address: "building-1" },
      { id: "2", username: "lisi", password: "123456", role: "property_manager", displayName: "李四(物业管理员)" },
      { id: "3", username: "wangwu", password: "123456", role: "dispatcher", displayName: "王五(调度员)" },
      { id: "4", username: "zhaoliu", password: "123456", role: "technician", displayName: "赵六(维修人员)", phone: "138-0000-0004" },
      { id: "5", username: "qianqi", password: "123456", role: "finance_staff", displayName: "钱七(财务)" },
      { id: "6", username: "sunba", password: "123456", role: "warehouse_manager", displayName: "孙八(仓库管理员)" },
    ];
    writeFileSync(USER_FILE, JSON.stringify(seed, null, 2), "utf-8");
  }
}

export function getUsers(): User[] {
  ensureUserFile();
  const raw = readFileSync(USER_FILE, "utf-8");
  return JSON.parse(raw);
}

export function getUserById(id: string): User | undefined {
  return getUsers().find((u) => u.id === id);
}

export function authenticate(username: string, password: string): User | null {
  const users = getUsers();
  return users.find((u) => u.username === username && u.password === password) ?? null;
}

export function getUsersByRole(role: User["role"]): User[] {
  return getUsers().filter((u) => u.role === role);
}

export function getUserByUsername(username: string): User | undefined {
  return getUsers().find((u) => u.username === username);
}

export function createUser(data: { username: string; password: string; role: User["role"]; displayName: string; phone?: string }): User | null {
  const users = getUsers();

  // Check duplicate username
  if (users.some((u) => u.username === data.username)) {
    return null;
  }

  const newUser: User = {
    id: String(Date.now()),
    username: data.username,
    password: data.password,
    role: data.role,
    displayName: data.displayName,
    phone: data.phone || "",
  };

  users.push(newUser);
  writeFileSync(USER_FILE, JSON.stringify(users, null, 2), "utf-8");
  return newUser;
}

export function updateUser(id: string, patch: Partial<Pick<User, "displayName" | "phone" | "room" | "address">>): User | undefined {
  const users = getUsers();
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return undefined;
  users[idx] = { ...users[idx], ...patch };
  writeFileSync(USER_FILE, JSON.stringify(users, null, 2), "utf-8");
  return users[idx];
}
