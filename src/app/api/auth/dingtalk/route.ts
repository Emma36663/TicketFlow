import { NextRequest, NextResponse } from "next/server";
import { findByDingtalkId, createDingtalkUser } from "@/lib/user-data";
import { createSession, setSessionCookie } from "@/lib/auth-utils";

const DINGTALK_APP_KEY = process.env.DINGTALK_APP_KEY || "";
const DINGTALK_APP_SECRET = process.env.DINGTALK_APP_SECRET || "";

/**
 * GET /api/auth/dingtalk
 * Generate DingTalk OAuth authorization URL and redirect
 */
export async function GET() {
  if (!DINGTALK_APP_KEY) {
    return NextResponse.json(
      { error: "钉钉登录未配置 (缺少 DINGTALK_APP_KEY)" },
      { status: 500 }
    );
  }

  const redirectUri = `${process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000"}/api/auth/dingtalk`;

  const authUrl =
    `https://login.dingtalk.com/oauth2/auth?` +
    `redirect_uri=${encodeURIComponent(redirectUri)}&` +
    `response_type=code&` +
    `client_id=${DINGTALK_APP_KEY}&` +
    `scope=openid&` +
    `prompt=consent`;

  return NextResponse.redirect(authUrl);
}

/**
 * POST /api/auth/dingtalk
 * Handle OAuth callback — exchange code for token, get user info, login
 */

export async function POST(request: NextRequest) {
  try {
    const { code } = await request.json();

    if (!code) {
      return NextResponse.json({ error: "缺少授权码" }, { status: 400 });
    }

    // Step 1: Exchange code for accessToken
    const tokenRes = await fetch("https://api.dingtalk.com/v1.0/oauth2/userAccessToken", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: DINGTALK_APP_KEY,
        clientSecret: DINGTALK_APP_SECRET,
        code,
        grantType: "authorization_code",
      }),
    });

    if (!tokenRes.ok) {
      console.error("DingTalk token error:", await tokenRes.text());
      return NextResponse.json(
        { error: "钉钉授权失败，请重试" },
        { status: 401 }
      );
    }

    const tokenData = await tokenRes.json();
    const { accessToken, unionId } = tokenData;
    if (!unionId || !accessToken) {
      return NextResponse.json(
        { error: "获取钉钉用户信息失败" },
        { status: 401 }
      );
    }

    // Step 2: Get user info (use unionId to find by mobile)
    const userRes = await fetch(
      `https://api.dingtalk.com/v1.0/contact/users/${unionId}`,
      {
        headers: {
          "x-acs-dingtalk-access-token": accessToken,
        },
      }
    );

    if (!userRes.ok) {
      // Fallback: use unionId as identifier if contact API fails
      console.error("DingTalk user info error:", await userRes.text());
    }

    let nick = "";
    let mobile = "";
    if (userRes.ok) {
      const userInfo = await userRes.json();
      nick = userInfo.nick || "";
      mobile = userInfo.mobile || "";
    }

    // Step 3: Find or create local user
    let user = await findByDingtalkId(unionId);
    if (!user) {
      user = await createDingtalkUser({
        dingtalkId: unionId,
        dingtalkName: nick,
        displayName: nick || `钉钉用户${unionId.slice(-6)}`,
        role: "resident",
      });
    }

    // Step 4: Create session
    const sessionToken = createSession(user.id);
    const response = NextResponse.json({
      id: user.id,
      username: user.username,
      role: user.role,
      displayName: user.displayName,
      room: user.room || "",
      phone: mobile || user.phone || "",
      address: user.address || "",
    });

    setSessionCookie(response, sessionToken);
    return response;
  } catch (err) {
    console.error("DingTalk auth error:", err);
    return NextResponse.json(
      { error: "钉钉登录异常，请稍后重试" },
      { status: 500 }
    );
  }
}
