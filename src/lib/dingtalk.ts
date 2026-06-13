/**
 * 钉钉扫码登录集成
 *
 * 接入步骤：
 * 1. 打开 https://open-dev.dingtalk.com/
 * 2. 创建应用 → 选择"扫码登录"
 * 3. 获取 ClientID (AppKey) 和 ClientSecret (AppSecret)
 * 4. 设置回调域名: http://localhost:3000
 * 5. 创建 .env.local 填入:
 *    DINGTALK_APP_KEY=your_app_key
 *    DINGTALK_APP_SECRET=your_app_secret
 */

const DINGTALK_APP_KEY = process.env.DINGTALK_APP_KEY || "";
const DINGTALK_APP_SECRET = process.env.DINGTALK_APP_SECRET || "";
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "http://localhost:3000";

export function isConfigured(): boolean {
  return !!(DINGTALK_APP_KEY && DINGTALK_APP_SECRET);
}

export function isDevMode(): boolean {
  return !isConfigured();
}

/** 生成钉钉扫码授权 URL + state */
export function getDingtalkQrUrl(): { url: string; state: string } | null {
  if (!isConfigured()) return null;

  const state = crypto.randomUUID();
  const callbackUrl = `${BASE_URL}/api/auth/dingtalk/callback`;

  const params = new URLSearchParams({
    response_type: "code",
    client_id: DINGTALK_APP_KEY,
    redirect_uri: callbackUrl,
    scope: "openid corpid",
    state,
    prompt: "consent",
  });

  return {
    url: `https://login.dingtalk.com/oauth2/auth?${params.toString()}`,
    state,
  };
}

export interface DingtalkUserInfo {
  openId: string;
  unionId: string;
  nick: string;
  avatarUrl?: string;
  email?: string;
  mobile?: string;
  stateCode?: string;
}

/** 用授权码换取 access_token */
export async function exchangeCodeForToken(code: string): Promise<{ accessToken: string } | null> {
  if (!isConfigured()) return null;
  try {
    const res = await fetch("https://api.dingtalk.com/v1.0/oauth2/userAccessToken", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        clientId: DINGTALK_APP_KEY,
        clientSecret: DINGTALK_APP_SECRET,
        code,
        grantType: "authorization_code",
      }),
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** 用 access_token 获取钉钉用户信息 */
export async function getDingtalkUserInfo(accessToken: string): Promise<DingtalkUserInfo | null> {
  try {
    const res = await fetch("https://api.dingtalk.com/v1.0/contact/users/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  }
}

/** 开发模式模拟用户 */
export function getDevDingtalkUser(devCode: string): DingtalkUserInfo | null {
  const users: Record<string, DingtalkUserInfo> = {
    demo001: { openId: "dev_openid_001", unionId: "dev_union_001", nick: "张三(钉钉)", mobile: "13800001234" },
    demo002: { openId: "dev_openid_002", unionId: "dev_union_002", nick: "李四(钉钉)", mobile: "13900005678" },
  };
  return users[devCode] ?? null;
}

export function getConfig() {
  return { appKey: DINGTALK_APP_KEY, isConfigured: isConfigured(), baseUrl: BASE_URL };
}
