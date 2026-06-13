import { NextResponse } from "next/server";
import { getDingtalkQrUrl, isDevMode } from "@/lib/dingtalk";

/** GET /api/auth/dingtalk/qrcode — 返回钉钉扫码登录 URL */
export async function GET() {
  if (isDevMode()) {
    return NextResponse.json({
      mode: "dev",
      qrUrl: null,
      message: "开发模式 — 3秒后自动模拟扫码",
      devCodes: ["demo001", "demo002"],
    });
  }

  const qrData = getDingtalkQrUrl();
  if (!qrData) {
    return NextResponse.json({ mode: "error", message: "钉钉配置错误" }, { status: 500 });
  }

  return NextResponse.json({
    mode: "production",
    qrUrl: qrData.url,
    state: qrData.state,
  });
}
