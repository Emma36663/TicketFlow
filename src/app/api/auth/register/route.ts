import { NextRequest, NextResponse } from "next/server";
import { createUser } from "@/lib/user-data";
import type { UserRole } from "@/lib/types";

const VALID_ROLES: UserRole[] = [
  "resident",
  "property_manager",
  "dispatcher",
  "technician",
  "finance_staff",
  "warehouse_manager",
];

export async function POST(request: NextRequest) {
  const { username, password, confirmPassword, role, displayName, phone } =
    await request.json();

  if (!username || !password || !confirmPassword || !role || !displayName) {
    return NextResponse.json(
      { error: "所有字段不能为空" },
      { status: 400 }
    );
  }

  if (typeof username !== "string" || username.trim().length < 2) {
    return NextResponse.json(
      { error: "用户名至少需要2个字符" },
      { status: 400 }
    );
  }

  if (typeof password !== "string" || password.length < 8) {
    return NextResponse.json(
      { error: "密码至少需要8个字符，且需包含字母和数字" },
      { status: 400 }
    );
  }

  // Password complexity: must contain at least one letter and one digit
  if (!/[a-zA-Z]/.test(password) || !/[0-9]/.test(password)) {
    return NextResponse.json(
      { error: "密码必须包含至少一个字母和一个数字" },
      { status: 400 }
    );
  }

  // Confirm password match
  if (password !== confirmPassword) {
    return NextResponse.json(
      { error: "两次输入的密码不一致" },
      { status: 400 }
    );
  }

  if (typeof displayName !== "string" || displayName.trim().length < 1) {
    return NextResponse.json(
      { error: "显示名称不能为空" },
      { status: 400 }
    );
  }

  if (!VALID_ROLES.includes(role as UserRole)) {
    return NextResponse.json(
      { error: "无效的身份" },
      { status: 400 }
    );
  }

  const user = createUser({
    username: username.trim(),
    password,
    role: role as UserRole,
    displayName: displayName.trim(),
    phone: typeof phone === "string" ? phone.trim() : "",
  });

  if (!user) {
    return NextResponse.json(
      { error: "注册失败，请检查输入信息" },
      { status: 409 }
    );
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
