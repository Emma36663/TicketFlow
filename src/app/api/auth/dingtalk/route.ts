import { NextRequest, NextResponse } from "next/server";
import { isConfigured, getDingtalkQrUrl, isDevMode } from "@/lib/dingtalk";

/** GET /api/auth/dingtalk — 重定向到钉钉授权页或返回开发模式跳转 */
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
  if (isConfigured()) {
    const qrData = getDingtalkQrUrl();
    if (qrData) {
      const response = NextResponse.redirect(qrData.url);
      response.cookies.set("dingtalk_state", qrData.state, {
        httpOnly: true,
        secure: true,
        path: "/",
        maxAge: 600,
        sameSite: "lax",
      });
      return response;
    }
  }

  return NextResponse.json({ error: "钉钉登录未配置" }, { status: 400 });
}
