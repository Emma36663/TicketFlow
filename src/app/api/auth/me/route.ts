import { NextRequest, NextResponse } from "next/server";
import { getUserById } from "@/lib/user-data";

export async function GET(request: NextRequest) {
  const sessionId = request.cookies.get("tf_session")?.value;
  if (!sessionId) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const user = getUserById(sessionId);
  if (!user) {
    const response = NextResponse.json({ error: "用户不存在" }, { status: 401 });
    response.cookies.set("tf_session", "", { httpOnly: true, path: "/", maxAge: 0 });
    return response;
  }

  return NextResponse.json({
    id: user.id,
    username: user.username,
    role: user.role,
    displayName: user.displayName,
  });
}
