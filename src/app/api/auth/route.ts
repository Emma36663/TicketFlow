import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/user-data";
import {
  createSession,
  clearSessionCookie,
  setSessionCookie,
  checkLoginRateLimit,
  recordLoginFailure,
  clearLoginAttempts,
} from "@/lib/auth-utils";

export async function POST(request: NextRequest) {
  const { username, password, role } = await request.json();

  if (!username || !password || !role) {
    return NextResponse.json(
      { error: "用户名、密码和角色不能为空" },
      { status: 400 }
    );
  }

  // Rate limit check (by IP + username)
  const rateLimitKey = `${request.headers.get("x-forwarded-for") || "unknown"}_${username}`;
  const rateError = checkLoginRateLimit(rateLimitKey);
  if (rateError) {
    return NextResponse.json({ error: rateError }, { status: 429 });
  }

  const user = authenticate(username, password);
  if (!user) {
    recordLoginFailure(rateLimitKey);
    return NextResponse.json(
      { error: "用户名或密码错误" },
      { status: 401 }
    );
  }

  if (user.role !== role) {
    return NextResponse.json(
      { error: "角色不匹配，请选择正确的角色" },
      { status: 403 }
    );
  }

  clearLoginAttempts(rateLimitKey);

  const sessionToken = createSession(user.id);
  const response = NextResponse.json({
    id: user.id,
    username: user.username,
    role: user.role,
    displayName: user.displayName,
    room: user.room,
    phone: user.phone,
  });

  setSessionCookie(response, sessionToken);
  return response;
}

export async function DELETE(request: NextRequest) {
  const token = request.cookies.get("tf_session")?.value;
  if (token) {
    const { destroySession } = await import("@/lib/auth-utils");
    destroySession(token);
  }

  const response = NextResponse.json({ success: true });
  clearSessionCookie(response);
  return response;
}
