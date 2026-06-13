import { NextRequest, NextResponse } from "next/server";
import {
  exchangeCodeForToken,
  getDingtalkUserInfo,
  getDevDingtalkUser,
  isDevMode,
} from "@/lib/dingtalk";
import { findByDingtalkId, createDingtalkUser } from "@/lib/user-data";
import { createSession, setSessionCookie } from "@/lib/auth-utils";
import { ROLE_ROUTES } from "@/lib/role-config";

/** GET /api/auth/dingtalk/callback — 钉钉 OAuth 回调 / 开发模拟 */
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
    dingtalkUser = getDevDingtalkUser(devCode);
  } else {
    const tokenRes = await exchangeCodeForToken(code);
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

  let user = await findByDingtalkId(dingtalkUser.openId);

  if (!user) {
    user = await createDingtalkUser({
      dingtalkId: dingtalkUser.openId,
      dingtalkName: dingtalkUser.nick || "",
      displayName: dingtalkUser.nick || "钉钉用户",
      role: "resident",
    });
  }

  if (!user) {
    return NextResponse.redirect(new URL("/login?error=dingtalk_create", request.url));
  }

  const sessionToken = createSession(user.id);
  const redirectUrl = new URL(ROLE_ROUTES[user.role] || "/", request.url);

  const response = NextResponse.redirect(redirectUrl);
  setSessionCookie(response, sessionToken);
  return response;
}
