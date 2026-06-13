import { NextRequest, NextResponse } from "next/server";
import { getSessionUser } from "@/lib/auth-utils";
import { updateUser } from "@/lib/user-data";

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) {
    const response = NextResponse.json(
      { error: "未登录" },
      { status: 401 }
    );
    response.cookies.set("tf_session", "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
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
    room: user.room || "",
    phone: user.phone || "",
    address: user.address || "",
  });
}

export async function PATCH(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) {
    return NextResponse.json({ error: "未登录" }, { status: 401 });
  }

  const body = await request.json();
  const { displayName, phone, room, address } = body;

  const updated = await updateUser(user.id, {
    displayName: displayName || user.displayName,
    phone: phone !== undefined ? phone : user.phone,
    room: room !== undefined ? room : user.room,
    address: address !== undefined ? address : user.address,
  });

  if (!updated) {
    return NextResponse.json({ error: "更新失败" }, { status: 500 });
  }

  return NextResponse.json({
    id: updated.id,
    username: updated.username,
    role: updated.role,
    displayName: updated.displayName,
    room: updated.room || "",
    phone: updated.phone || "",
    address: updated.address || "",
  });
}
