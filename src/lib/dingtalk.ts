/**
 * 钉钉集成配置
 *
 * 生产环境：在钉钉开放平台 (open-dev.dingtalk.com) 创建应用，获取 AppKey 和 AppSecret
 * 开发环境：使用 DEV_DINGTALK_MODE 模拟钉钉登录
 */

const DINGTALK_APP_KEY = process.env.DINGTALK_APP_KEY || "";
const DINGTALK_APP_SECRET = process.env.DINGTALK_APP_SECRET || "";
const DINGTALK_REDIRECT_URI = process.env.DINGTALK_REDIRECT_URI || "http://localhost:3000/api/auth/dingtalk/callback";

/** 是否开启开发模式（本地模拟钉钉登录） */
export function isDevMode(): boolean {
  return !DINGTALK_APP_KEY || !DINGTALK_APP_SECRET;
}

/** 生成钉钉授权 URL */
export function getDingtalkAuthUrl(state: string): string {
  const params = new URLSearchParams({
    response_type: "code",
    client_id: DINGTALK_APP_KEY,
    redirect_uri: DINGTALK_REDIRECT_URI,
    scope: "openid corpid",
    state,
    prompt: "consent",
  });
  return `https://login.dingtalk.com/oauth2/auth?${params.toString()}`;
}

interface DingtalkTokenResponse {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

interface DingtalkUserInfo {
  openId: string;
  unionId: string;
  nick: string;
  avatarUrl?: string;
  email?: string;
  mobile?: string;
  stateCode?: string;
}

/** 用授权码换取 access_token */
export async function getDingtalkAccessToken(code: string): Promise<DingtalkTokenResponse | null> {
  if (isDevMode()) return null;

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
  if (isDevMode()) return null;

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

/** 开发模式：模拟钉钉用户信息 */
export function getDevDingtalkUser(devCode: string): DingtalkUserInfo | null {
  const devUsers: Record<string, DingtalkUserInfo> = {
    demo001: {
      openId: "dev_dingtalk_openid_001",
      unionId: "dev_dingtalk_unionid_001",
      nick: "张三(钉钉)",
      mobile: "13800001234",
    },
    demo002: {
      openId: "dev_dingtalk_openid_002",
      unionId: "dev_dingtalk_unionid_002",
      nick: "李四(钉钉)",
      mobile: "13900005678",
    },
  };
  return devUsers[devCode] ?? null;
}
