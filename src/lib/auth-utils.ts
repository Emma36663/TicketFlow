import { NextRequest, NextResponse } from "next/server";
import { getUserById } from "@/lib/user-data";
import type { User } from "@/lib/types";

// ── Session Management ──────────────────────────────────────

/**
 * In-memory session store: sessionToken → userId
 * Uses globalThis to survive Turbopack module isolation across API routes.
 */
declare global {
   
  var __sessionStore: Map<string, string> | undefined;
}

function getSessionStore(): Map<string, string> {
  if (!globalThis.__sessionStore) {
    globalThis.__sessionStore = new Map();
  }
  return globalThis.__sessionStore;
}

/** Generate a cryptographically random session token */
export function createSession(userId: string): string {
  const token = crypto.randomUUID();
  getSessionStore().set(token, userId);
  return token;
}

/** Look up user by session token. Returns null if invalid/expired. */
export async function getSessionUser(request: NextRequest): Promise<User | null> {
  const token = request.cookies.get("tf_session")?.value;
  if (!token) return null;

  const userId = getSessionStore().get(token);
  if (!userId) return null;

  return (await getUserById(userId)) ?? null;
}

/** Destroy a session token */
export function destroySession(token: string): void {
  getSessionStore().delete(token);
}

// ── Cookie Helpers ──────────────────────────────────────────

export function setSessionCookie(
  response: NextResponse,
  token: string
): void {
  const isProduction = process.env.NODE_ENV === "production";
  response.cookies.set("tf_session", token, {
    httpOnly: true,
    secure: isProduction,
    path: "/",
    maxAge: 60 * 60 * 24, // 1 day
    sameSite: isProduction ? "strict" : "lax",
  });
}

export function clearSessionCookie(response: NextResponse): void {
  const isProduction = process.env.NODE_ENV === "production";
  response.cookies.set("tf_session", "", {
    httpOnly: true,
    secure: isProduction,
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
