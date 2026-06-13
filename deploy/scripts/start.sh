#!/bin/bash
# ================================================================
# TicketFlow 启动脚本 — 使用 PM2 启动应用
# ================================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/ticketflow}"
APP_PORT="${APP_PORT:-3000}"
APP_NAME="${APP_NAME:-ticketflow}"
LOG_DIR="${LOG_DIR:-/var/log/ticketflow}"

echo "============================================"
echo " TicketFlow — 启动应用"
echo "============================================"

mkdir -p "$LOG_DIR"
cd "$APP_DIR"

# ── 检查 .env 文件 ───────────────────────────────────────
if [ ! -f "$APP_DIR/.env" ]; then
  echo "  ⚠ .env 文件不存在，请先运行 setup-env.sh"
  echo "  生成默认配置..."
  bash "$(dirname "$0")/setup-env.sh"
fi

# ── 停止已有实例 ─────────────────────────────────────────
echo "[1/3] 检查并停止已有 PM2 实例..."
if pm2 list 2>/dev/null | grep -q "$APP_NAME"; then
  echo "  停止已有 $APP_NAME 进程..."
  pm2 delete "$APP_NAME" 2>/dev/null || (pm2 kill && sleep 1 && pm2 delete "$APP_NAME" 2>/dev/null) || true
fi

# ── 启动应用 ─────────────────────────────────────────────
echo "[2/3] PM2 启动应用 (端口: $APP_PORT, 名称: $APP_NAME)..."

# 使用 standalone 输出: 先复制静态资源到 standalone 目录，再运行 server.js
if [ -d ".next/standalone" ] && [ -f ".next/standalone/server.js" ]; then
  echo "  检测到 standalone 构建输出"

  # 复制静态资源到 standalone 目录
  if [ -d ".next/static" ]; then
    mkdir -p ".next/standalone/.next"
    cp -r .next/static ".next/standalone/.next/static"
    echo "  已复制 .next/static -> standalone/.next/static"
  fi

  if [ -d "public" ]; then
    mkdir -p ".next/standalone/public"
    cp -r public/* ".next/standalone/public/" 2>/dev/null || true
    echo "  已复制 public/ -> standalone/public/"
  fi

  # 复制 .env 到 standalone 目录
  cp "$APP_DIR/.env" ".next/standalone/.env"

  pm2 start node --name "$APP_NAME" -- server.js \
    --cwd "$APP_DIR/.next/standalone" \
    --error "$LOG_DIR/app-error.log" \
    --output "$LOG_DIR/app-output.log" \
    --time \
    --max-memory-restart 512M \
    --restart-delay 5000 \
    --max-restarts 10 \
    --env production
else
  echo "  standalone 输出不存在，使用 next start 方式"
  pm2 start npm --name "$APP_NAME" -- run start -- -p "$APP_PORT" -H 0.0.0.0
fi

# ── PM2 自启动配置 ───────────────────────────────────────
echo "[3/3] 配置 PM2 开机自启..."
pm2 save --force

# 配置 systemd 自启动（检测当前用户）
CURRENT_USER=$(whoami)
if [ "$CURRENT_USER" = "root" ]; then
  pm2 startup systemd -u root --hp /root 2>/dev/null || true
else
  HOME_DIR=$(eval echo ~"$CURRENT_USER")
  pm2 startup systemd -u "$CURRENT_USER" --hp "$HOME_DIR" 2>/dev/null || true
  echo "  PM2 startup 已为用户 $CURRENT_USER 配置"
fi

# ── 等待应用就绪 ─────────────────────────────────────────
echo ""
echo "  等待应用就绪 (最多 60 秒)..."
for i in $(seq 1 30); do
  STATUS_CODE=$(curl -s -o /dev/null -w "%{http_code}" "http://localhost:$APP_PORT/api/health" 2>/dev/null || echo "000")
  if [ "$STATUS_CODE" = "200" ]; then
    echo ""
    echo "  ✓ 应用就绪 (http://localhost:$APP_PORT)"
    echo ""
    pm2 status "$APP_NAME"
    echo ""
    echo "============================================"
    echo " 应用启动成功"
    echo " 健康检查: curl http://localhost:$APP_PORT/api/health"
    echo " 查看日志: pm2 logs $APP_NAME"
    echo " 查看状态: pm2 status"
    echo " 重启应用: pm2 restart $APP_NAME"
    echo "============================================"
    exit 0
  fi
  echo -n "."
  sleep 2
done

echo ""
echo "  ⚠ 应用启动超时 (状态码: $STATUS_CODE)"
echo "  检查日志: pm2 logs $APP_NAME"
echo "  错误日志: tail -50 $LOG_DIR/app-error.log"
exit 1
