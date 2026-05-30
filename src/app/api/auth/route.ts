import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/user-data";

export async function POST(request: NextRequest) {
  const { username, password, role } = await request.json();

  if (!username || !password || !role) {
    return NextResponse.json({ error: "用户名、密码和角色不能为空" }, { status: 400 });
  }

  const user = authenticate(username, password);
  if (!user) {
    return NextResponse.json({ error: "用户名或密码错误" }, { status: 401 });
  }

  if (user.role !== role) {
    return NextResponse.json({ error: "角色不匹配，请选择正确的角色" }, { status: 403 });
  }

  const response = NextResponse.json({
    id: user.id,
    username: user.username,
    role: user.role,
    displayName: user.displayName,
  });

  response.cookies.set("tf_session", user.id, {
    httpOnly: true,
    path: "/",
    maxAge: 60 * 60 * 24, // 1 day
    sameSite: "lax",
  });

  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ success: true });
  response.cookies.set("tf_session", "", { httpOnly: true, path: "/", maxAge: 0 });
  return response;
}
