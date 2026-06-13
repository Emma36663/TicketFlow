import { NextRequest, NextResponse } from "next/server";
import { getUserById } from "@/lib/user-data";
import { getDb } from "@/lib/db";
import type { User } from "@/lib/types";

// ── Session Management ──────────────────────────────────────

/** Generate a cryptographically random session token */
export function createSession(userId: string): string {
  const token = crypto.randomUUID();
  getDb()
    .prepare("INSERT INTO sessions (token, userId, createdAt) VALUES (?, ?, ?)")
    .run(token, userId, new Date().toISOString());
  return token;
}

/** Look up user by session token. Returns null if invalid/expired. */
export function getSessionUser(request: NextRequest): User | null {
  const token = request.cookies.get("tf_session")?.value;
  if (!token) return null;

  const row = getDb()
    .prepare("SELECT userId FROM sessions WHERE token = ?")
    .get(token) as { userId: string } | undefined;
  if (!row) return null;

  return getUserById(row.userId) ?? null;
}

/** Destroy a session token */
export function destroySession(token: string): void {
  getDb().prepare("DELETE FROM sessions WHERE token = ?").run(token);
}

// ── Cookie Helpers ──────────────────────────────────────────

export function setSessionCookie(
  response: NextResponse,
  token: string
): void {
  response.cookies.set("tf_session", token, {
    httpOnly: true,
    secure: true,
    path: "/",
    maxAge: 60 * 60 * 24, // 1 day
    sameSite: "strict",
  });
}

export function clearSessionCookie(response: NextResponse): void {
  response.cookies.set("tf_session", "", {
    httpOnly: true,
    secure: true,
    path: "/",
    maxAge: 0,
  });
}

// ── Rate Limiting ───────────────────────────────────────────

const loginAttempts = new Map<
  string,
  { count: number; lockedUntil: number }
>();

const MAX_ATTEMPTS = 5;
const LOCK_DURATION_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Check rate limit for login attempts.
 * Returns an error message if blocked, or null if allowed.
 */
export function checkLoginRateLimit(key: string): string | null {
  const now = Date.now();
  const record = loginAttempts.get(key);

  if (record) {
    // Check if still locked
    if (record.lockedUntil > now) {
      const minutes = Math.ceil((record.lockedUntil - now) / 60000);
      return `登录尝试次数过多，请在 ${minutes} 分钟后重试`;
    }
    // Lock expired, reset
    if (record.lockedUntil <= now && record.count >= MAX_ATTEMPTS) {
      loginAttempts.delete(key);
    }
  }

  return null;
}

/** Record a failed login attempt. May trigger a lock. */
export function recordLoginFailure(key: string): void {
  const now = Date.now();
  const record = loginAttempts.get(key);

  if (!record || record.lockedUntil <= now) {
    const count = (record?.count ?? 0) + 1;
    if (count >= MAX_ATTEMPTS) {
      loginAttempts.set(key, {
        count,
        lockedUntil: now + LOCK_DURATION_MS,
      });
    } else {
      loginAttempts.set(key, { count, lockedUntil: 0 });
    }
  }
}

/** Clear login attempts for a key after successful login */
export function clearLoginAttempts(key: string): void {
  loginAttempts.delete(key);
}
