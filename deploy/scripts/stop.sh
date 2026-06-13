#!/bin/bash
# ================================================================
# TicketFlow 停止脚本 — 使用 PM2 停止应用
# ================================================================
set -euo pipefail

APP_NAME="${APP_NAME:-ticketflow}"
APP_PORT="${APP_PORT:-3000}"

echo "============================================"
echo " TicketFlow — 停止应用"
echo "============================================"

# ── 方式 1: PM2 停止 ─────────────────────────────────────
if command -v pm2 &>/dev/null; then
  if pm2 list 2>/dev/null | grep -q "$APP_NAME"; then
    echo "[PM2] 停止 $APP_NAME..."
    pm2 stop "$APP_NAME" 2>/dev/null && echo "  PM2 进程已停止 ✓" || echo "  PM2 进程未运行"
    pm2 delete "$APP_NAME" 2>/dev/null && echo "  PM2 进程已删除 ✓" || true
    pm2 save --force
    echo ""
    echo "============================================"
    echo " 应用已停止"
    echo "============================================"
    exit 0
  fi
fi

# ── 方式 2: 端口级别兜底停止 ─────────────────────────────
echo "[Fallback] 未找到 PM2 进程，尝试端口级别停止..."

# 查找占用端口的进程
PORT_PIDS=$(lsof -ti:"$APP_PORT" 2>/dev/null || true)
if [ -n "$PORT_PIDS" ]; then
  for PID in $PORT_PIDS; do
    echo "  停止进程 PID=$PID (端口 $APP_PORT)..."
    kill "$PID" 2>/dev/null || true
    sleep 2
    kill -9 "$PID" 2>/dev/null || true
  done
  echo "  端口 $APP_PORT 已释放 ✓"
fi

# ── 方式 3: 进程名兜底 ───────────────────────────────────
NODE_PIDS=$(pgrep -f "node.*server.js\|next.*start\|ticketflow" 2>/dev/null || true)
if [ -n "$NODE_PIDS" ]; then
  echo "  发现残留 node 进程，清理中..."
  for PID in $NODE_PIDS; do
    kill "$PID" 2>/dev/null || true
    sleep 1
    kill -9 "$PID" 2>/dev/null || true
  done
  echo "  残留进程已清理 ✓"
fi

echo ""
echo "============================================"
echo " 应用已停止"
echo "============================================"
