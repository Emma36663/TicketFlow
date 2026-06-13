import { NextRequest, NextResponse } from "next/server";
import {
  getDingtalkAccessToken,
  getDingtalkUserInfo,
  getDevDingtalkUser,
  isDevMode,
} from "@/lib/dingtalk";
import { findByDingtalkId } from "@/lib/user-data";
import { createSession, setSessionCookie } from "@/lib/auth-utils";
import { getDb } from "@/lib/db";
import { createUser } from "@/lib/user-data";

/** GET /api/auth/dingtalk/callback — 钉钉 OAuth 回调 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");
  const devCode = searchParams.get("devCode");

  if (!code) {
    return NextResponse.redirect(
      new URL("/login?error=dingtalk_failed", request.url)
    );
  }

  let dingtalkUser;

  if (isDevMode() && devCode) {
    // 开发模式：使用模拟用户
    dingtalkUser = getDevDingtalkUser(devCode);
  } else {
    // 生产模式：换取 token 获取用户信息
    const tokenRes = await getDingtalkAccessToken(code);
    if (!tokenRes) {
      return NextResponse.redirect(
        new URL("/login?error=dingtalk_token", request.url)
      );
    }
    dingtalkUser = await getDingtalkUserInfo(tokenRes.accessToken);
  }

  if (!dingtalkUser) {
    return NextResponse.redirect(
      new URL("/login?error=dingtalk_user", request.url)
    );
  }

  // 查找已有用户（by dingtalkId）
  let user = findByDingtalkId(dingtalkUser.openId);

  if (!user) {
    // 新用户：自动创建，角色为 resident（可后续修改）
    const db = getDb();
    const id = String(Date.now());
    const username = `dingtalk_${dingtalkUser.openId.slice(0, 8)}`;

    const created = createUser({
      username,
      password: "",
      role: "resident",
      displayName: dingtalkUser.nick || "钉钉用户",
      phone: dingtalkUser.mobile || "",
    });

    if (created) {
      // 关联钉钉
      db.prepare(
        "UPDATE users SET dingtalk_id = ?, dingtalk_name = ? WHERE id = ?"
      ).run(dingtalkUser.openId, dingtalkUser.nick || "", created.id);
      user = { ...created, dingtalkId: dingtalkUser.openId, dingtalkName: dingtalkUser.nick };
    }
  }

  if (!user) {
    return NextResponse.redirect(
      new URL("/login?error=dingtalk_create", request.url)
    );
  }

  // 创建 session 并跳转
  const sessionToken = createSession(user.id);
  const redirectUrl = new URL("/", request.url);

  // 按角色跳转
  const routes: Record<string, string> = {
    resident: "/resident",
    property_manager: "/property-manager",
    dispatcher: "/dispatch-center",
    technician: "/technician-portal",
    finance_staff: "/finance-center",
    warehouse_manager: "/warehouse",
  };
  redirectUrl.pathname = routes[user.role] || "/";

  const response = NextResponse.redirect(redirectUrl);
  setSessionCookie(response, sessionToken);
  return response;
}
