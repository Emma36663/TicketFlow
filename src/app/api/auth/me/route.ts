import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-utils";

export async function GET(request: NextRequest) {
  const user = getSessionUser(request);
  if (!user) {
    const response = NextResponse.json(
      { error: "未登录" },
      { status: 401 }
    );
    response.cookies.set("tf_session", "", {
      httpOnly: true,
      secure: true,
      path: "/",
      maxAge: 0,
    });
    return response;
  }

  return NextResponse.json({
    id: user.id,
    username: user.username,
    role: user.role,
    displayName: user.displayName,
    room: user.room,
    phone: user.phone,
  });
}
