import { NextRequest, NextResponse } from "next/server";
import { getDingtalkAuthUrl, isDevMode } from "@/lib/dingtalk";

/** GET /api/auth/dingtalk — 重定向到钉钉授权页 */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const devCode = searchParams.get("devCode");

  // 开发模式：直接跳转 callback 带上模拟 code
  if (isDevMode() && devCode) {
    const callbackUrl = new URL("/api/auth/dingtalk/callback", request.url);
    callbackUrl.searchParams.set("code", "dev_code");
    callbackUrl.searchParams.set("devCode", devCode);
    return NextResponse.redirect(callbackUrl);
  }

  // 生产模式：跳转钉钉授权页
  if (!isDevMode()) {
    const state = crypto.randomUUID();
    const authUrl = getDingtalkAuthUrl(state);
    const response = NextResponse.redirect(authUrl);
    response.cookies.set("dingtalk_state", state, {
      httpOnly: true,
      secure: true,
      path: "/",
      maxAge: 600,
      sameSite: "lax",
    });
    return response;
  }

  return NextResponse.json({ error: "钉钉登录未配置" }, { status: 400 });
}
