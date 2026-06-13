#!/bin/bash
# ================================================================
# TicketFlow 环境变量配置 — 生成 .env 文件
# 用法: 通过环境变量传入或交互式输入
# ================================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/ticketflow}"
ENV_FILE="$APP_DIR/.env"

# 清理不必要的 SUDO_* 前缀变量，避免写入 .env
unset SUDO_COMMAND SUDO_USER SUDO_UID SUDO_GID 2>/dev/null || true

echo "============================================"
echo " TicketFlow — 配置环境变量"
echo "============================================"

# ── 收集变量 ─────────────────────────────────────────────

# SESSION_SECRET: 自动生成或使用现有值
if [ -z "${SESSION_SECRET:-}" ]; then
  if [ -f "$ENV_FILE" ] && grep -q "^SESSION_SECRET=" "$ENV_FILE" 2>/dev/null; then
    SESSION_SECRET=$(grep "^SESSION_SECRET=" "$ENV_FILE" | cut -d= -f2-)
    echo "  使用现有 SESSION_SECRET (来自 $ENV_FILE)"
  else
    SESSION_SECRET=$(openssl rand -hex 32)
    echo "  自动生成 SESSION_SECRET"
  fi
fi

# MySQL
MYSQL_HOST="${MYSQL_HOST:-127.0.0.1}"
MYSQL_PORT="${MYSQL_PORT:-3306}"
MYSQL_USER="${MYSQL_USER:-work1_app}"
MYSQL_PASSWORD="${MYSQL_PASSWORD:-Work1@2026!N}"
MYSQL_DATABASE="${MYSQL_DATABASE:-work1}"

# 域名
DOMAIN="${DOMAIN:-}"

# 钉钉
DINGTALK_APP_KEY="${DINGTALK_APP_KEY:-}"
DINGTALK_APP_SECRET="${DINGTALK_APP_SECRET:-}"

# 显示配置摘要
echo ""
echo "  配置摘要:"
echo "    MYSQL_HOST:      $MYSQL_HOST"
echo "    MYSQL_PORT:      $MYSQL_PORT"
echo "    MYSQL_USER:      $MYSQL_USER"
echo "    MYSQL_DATABASE:  $MYSQL_DATABASE"
echo "    DOMAIN:          ${DOMAIN:-[未设置]}"
echo "    DINGTALK_APP_KEY: ${DINGTALK_APP_KEY:0:4}**** (${#DINGTALK_APP_KEY} chars)"$([ -n "$DINGTALK_APP_KEY" ] || echo " [未设置]")
echo "    SESSION_SECRET:  ${SESSION_SECRET:0:8}****"
echo ""

# ── 写入 .env ────────────────────────────────────────────
mkdir -p "$APP_DIR"

cat > "$ENV_FILE" << EOF
# TicketFlow 环境变量 — 由 setup-env.sh 生成
# $(date '+%Y-%m-%d %H:%M:%S')

# 会话密钥（用于加密 cookie）
SESSION_SECRET=${SESSION_SECRET}

# MySQL 数据库连接
MYSQL_HOST=${MYSQL_HOST}
MYSQL_PORT=${MYSQL_PORT}
MYSQL_USER=${MYSQL_USER}
MYSQL_PASSWORD=${MYSQL_PASSWORD}
MYSQL_DATABASE=${MYSQL_DATABASE}

# 部署域名（不含 https:// 前缀）
DOMAIN=${DOMAIN}

# 钉钉开放平台凭证（用于 DingTalk 扫码登录）
DINGTALK_APP_KEY=${DINGTALK_APP_KEY}
DINGTALK_APP_SECRET=${DINGTALK_APP_SECRET}

# Node.js 环境
NODE_ENV=production
HOSTNAME=0.0.0.0
PORT=${APP_PORT:-3000}
EOF

chmod 600 "$ENV_FILE"
echo "  .env 文件已写入: $ENV_FILE"
echo "  文件权限: 600 (仅 root 可读写)"
echo ""
echo "============================================"
echo " 环境变量配置完成"
echo "============================================"
