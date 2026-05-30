import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/lib/user-data";
import type { UserRole } from "@/lib/types";

const VALID_ROLES: UserRole[] = [
  "resident",
  "property_manager",
  "dispatcher",
  "technician",
  "finance_staff",
];

export async function POST(request: NextRequest) {
  const { username, password, role, displayName } = await request.json();

  if (!username || !password || !role || !displayName) {
    return NextResponse.json({ error: "所有字段不能为空" }, { status: 400 });
  }

  if (typeof username !== "string" || username.trim().length < 2) {
    return NextResponse.json({ error: "用户名至少需要2个字符" }, { status: 400 });
  }

  if (typeof password !== "string" || password.length < 4) {
    return NextResponse.json({ error: "密码至少需要4个字符" }, { status: 400 });
  }

  if (!VALID_ROLES.includes(role as UserRole)) {
    return NextResponse.json({ error: "无效的角色" }, { status: 400 });
  }

  const user = createUser({
    username: username.trim(),
    password,
    role: role as UserRole,
    displayName: displayName.trim(),
  });

  if (!user) {
    return NextResponse.json({ error: "用户名已存在" }, { status: 409 });
  }

  return NextResponse.json(
    {
      id: user.id,
      username: user.username,
      role: user.role,
      displayName: user.displayName,
    },
    { status: 201 }
  );
}
