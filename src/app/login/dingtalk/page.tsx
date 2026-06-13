"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/components/session-provider";
import { ROLE_ROUTES } from "@/lib/role-config";
import type { UserRole } from "@/lib/types";

type ScanStatus = "loading" | "waiting" | "scanned" | "confirmed" | "expired" | "error";

export default function DingtalkLoginPage() {
  const router = useRouter();
  const { setUser } = useSession();
  const [status, setStatus] = useState<ScanStatus>("loading");
  const [error, setError] = useState("");
  const [qrMode, setQrMode] = useState<"dev" | "production" | "error">("dev");
  const [qrSvg, setQrSvg] = useState<string | null>(null);

  // 获取二维码数据
  useEffect(() => {
    fetch("/api/auth/dingtalk/qrcode")
      .then((r) => r.json())
      .then(async (data) => {
        if (data.mode === "production" && data.qrUrl) {
          setQrMode("production");
          // 动态导入 qrcode 生成 SVG
          const QRCode = (await import("qrcode")).default;
          const svg = await QRCode.toString(data.qrUrl, {
            type: "svg",
            width: 200,
            margin: 2,
            color: { dark: "#000", light: "#fff" },
          });
          setQrSvg(svg);
          setStatus("waiting");
        } else if (data.mode === "dev") {
          setQrMode("dev");
          setStatus("waiting");
        } else {
          setQrMode("error");
          setStatus("error");
          setError(data.message || "获取二维码失败");
        }
      })
      .catch(() => {
        setQrMode("error");
        setStatus("error");
        setError("网络错误");
      });
  }, []);

  const handleConfirm = useCallback(
    async (devCode?: string) => {
      setStatus("confirmed");
      try {
        const params = new URLSearchParams();
        params.set("code", "dev_code");
        if (devCode) params.set("devCode", devCode);

        const res = await fetch(`/api/auth/dingtalk/callback?${params.toString()}`);

        if (res.redirected || res.ok) {
          const meRes = await fetch("/api/auth/me");
          if (meRes.ok) {
            const user = await meRes.json();
            setUser(user);
            router.push(ROLE_ROUTES[user.role as UserRole] || "/");
            router.refresh();
            return;
          }
        }
        setStatus("error");
        setError("登录失败");
      } catch {
        setStatus("error");
        setError("网络错误");
      }
    },
    [router, setUser]
  );

  // 开发模式：自动模拟扫码
  useEffect(() => {
    if (qrMode !== "dev") return;

    const t1 = setTimeout(() => setStatus("scanned"), 1500);
    const t2 = setTimeout(() => handleConfirm("demo001"), 3000);

    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [qrMode, handleConfirm]);

  // 生产模式：轮询回调（简化：页面打开后，钉钉回调会设置 cookie，轮询检测）
  useEffect(() => {
    if (qrMode !== "production") return;

    const poll = setInterval(async () => {
      try {
        const res = await fetch("/api/auth/me");
        if (res.ok) {
          clearInterval(poll);
          setStatus("confirmed");
          const user = await res.json();
          setUser(user);
          router.push(ROLE_ROUTES[user.role as UserRole] || "/");
          router.refresh();
        }
      } catch { /* keep polling */ }
    }, 2000);

    return () => clearInterval(poll);
  }, [qrMode, router, setUser]);

  const statusText: Record<ScanStatus, string> = {
    loading: "加载中...",
    waiting: "请使用手机钉钉扫描二维码",
    scanned: "已扫描，请在手机上确认登录",
    confirmed: "登录成功，正在跳转...",
    expired: "二维码已过期，请刷新",
    error: error || "登录失败",
  };

  const statusColor: Record<ScanStatus, string> = {
    loading: "text-muted-foreground",
    waiting: "text-blue-600",
    scanned: "text-green-600",
    confirmed: "text-green-600",
    expired: "text-red-600",
    error: "text-red-600",
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-sm text-center">
        <h1 className="text-2xl font-bold mb-1">钉钉扫码登录</h1>
        <p className="text-sm text-muted-foreground mb-8">
          请使用手机钉钉扫描二维码
        </p>

        {/* 二维码 */}
        <div className="relative mx-auto mb-6 w-56 h-56 rounded-2xl border-2 border-border bg-white p-4 shadow-sm">
          {qrSvg ? (
            <div
              className="w-full h-full flex items-center justify-center"
              dangerouslySetInnerHTML={{ __html: qrSvg }}
            />
          ) : (
            <div className="w-full h-full rounded-xl bg-[#1677FF]/5 flex items-center justify-center">
              <svg className="w-32 h-32 text-[#1677FF]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.5 3h-15A1.5 1.5 0 003 4.5v15A1.5 1.5 0 004.5 21h15a1.5 1.5 0 001.5-1.5v-15A1.5 1.5 0 0019.5 3zM7 7h2v2H7V7zm4 0h2v2h-2V7zm4 0h2v2h-2V7zM7 11h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2zm-8 4h2v2H7v-2zm4 0h2v2h-2v-2zm4 0h2v2h-2v-2z" />
              </svg>
            </div>
          )}

          {status === "expired" && (
            <div className="absolute inset-0 rounded-2xl bg-black/50 flex items-center justify-center">
              <button
                onClick={() => window.location.reload()}
                className="text-sm bg-white text-black px-4 py-1 rounded-md font-medium"
              >
                点击刷新
              </button>
            </div>
          )}
        </div>

        {/* 状态 */}
        <div className="flex items-center justify-center gap-2 mb-4">
          {status === "waiting" && (
            <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
          )}
          {status === "scanned" && (
            <svg className="w-5 h-5 text-green-600" viewBox="0 0 24 24" fill="currentColor">
              <path d="M9 16.2L4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" />
            </svg>
          )}
          {status === "confirmed" && (
            <svg className="w-5 h-5 text-green-600 animate-bounce" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z" />
            </svg>
          )}
          <span className={`text-sm font-medium ${statusColor[status]}`}>
            {statusText[status]}
          </span>
        </div>

        {/* 说明 */}
        <div className="rounded-lg border border-border bg-muted/30 p-4 text-xs text-muted-foreground text-left space-y-1">
          <p className="font-medium text-foreground mb-2">使用说明</p>
          <p>1. 打开手机钉钉 App</p>
          <p>2. 点击右上角 + → 扫一扫</p>
          <p>3. 扫描屏幕上的二维码</p>
          <p>4. 在手机上确认登录</p>
          {qrMode === "dev" && (
            <p className="mt-2 text-[11px] italic text-amber-600">
              开发模式 · 3 秒后自动模拟扫码登录
            </p>
          )}
          {qrMode === "production" && (
            <p className="mt-2 text-[11px] italic text-green-600">
              生产模式 · 真实钉钉扫码登录
            </p>
          )}
        </div>

        <button
          onClick={() => router.push("/login")}
          className="mt-6 text-sm text-primary hover:underline"
        >
          ← 返回普通登录
        </button>
      </div>
    </div>
  );
}
