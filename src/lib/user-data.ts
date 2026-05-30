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
      { id: "1", username: "zhangsan", password: "123456", role: "submitter", displayName: "张三" },
      { id: "2", username: "lisi", password: "123456", role: "dispatcher", displayName: "李四" },
      { id: "3", username: "wangwu", password: "123456", role: "completer", displayName: "王五" },
      { id: "4", username: "zhaoliu", password: "123456", role: "finance_staff", displayName: "赵六" },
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
