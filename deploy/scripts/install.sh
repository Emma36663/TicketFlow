#!/bin/bash
# ================================================================
# TicketFlow 安装脚本 — 安装系统依赖并构建应用
# 适用于 Ubuntu 22.04 / 24.04
# ================================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/opt/ticketflow}"
APP_PORT="${APP_PORT:-3000}"
NODE_VERSION="${NODE_VERSION:-22}"

echo "============================================"
echo " TicketFlow — 安装系统依赖与构建应用"
echo "============================================"

# ── 必需工具检测 ─────────────────────────────────────────
if ! command -v curl &>/dev/null; then
  echo "[TicketFlow] 安装 curl..."
  apt-get update -qq && apt-get install -y -qq curl ca-certificates gnupg lsb-release wget
fi

# ── 1. 安装 Node.js ──────────────────────────────────────
echo "[1/5] 安装 Node.js ${NODE_VERSION} LTS..."
if ! command -v node &>/dev/null; then
  curl -fsSL https://deb.nodesource.com/setup_${NODE_VERSION}.x | bash -
  apt-get install -y nodejs
fi
echo "  Node.js $(node -v)"
echo "  npm $(npm -v)"

# ── 2. 安装系统工具 ──────────────────────────────────────
echo "[2/5] 安装 PM2 + Nginx + Git + Certbot..."
npm install -g pm2@latest 2>/dev/null
apt-get install -y -qq nginx git certbot python3-certbot-nginx
echo "  PM2 $(pm2 -v)"
echo "  Nginx $(nginx -v 2>&1 | grep -oP '\d+\.\d+\.\d+')"
echo "  Git $(git --version | awk '{print $3}')"

# ── 3. 安装 MySQL ────────────────────────────────────────
echo "[3/5] 安装 MySQL 8.0..."
if ! command -v mysql &>/dev/null; then
  apt-get install -y -qq mysql-server
  systemctl start mysql
  systemctl enable mysql
else
  echo "  MySQL 已安装，跳过"
  systemctl start mysql 2>/dev/null || true
fi

# ── 4. 部署项目文件 ──────────────────────────────────────
echo "[4/5] 部署项目代码..."
mkdir -p "$APP_DIR"

# 检测是否有 .git 目录（在源码目录运行 vs 远程部署）
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/../.." && pwd)"

if [ -d "$PROJECT_ROOT/.git" ] && [ "$PROJECT_ROOT" != "$APP_DIR" ]; then
  echo "  从本地项目目录复制: $PROJECT_ROOT → $APP_DIR"
  # 排除不需要的目录
  rsync -a --delete \
    --exclude='node_modules' \
    --exclude='.next' \
    --exclude='.git' \
    --exclude='data' \
    --exclude='*.db' \
    --exclude='*.db-wal' \
    --exclude='*.db-shm' \
    "$PROJECT_ROOT/" "$APP_DIR/"
else
  echo "  项目目录已是部署位置: $APP_DIR"
fi

cd "$APP_DIR"

# ── 5. 安装依赖并构建 ────────────────────────────────────
echo "[5/5] 安装 npm 依赖并构建..."
npm install
npm run build
echo "  构建完成"
echo ""

echo "============================================"
echo " 系统依赖安装完成"
echo " 项目目录: $APP_DIR"
echo " 运行 'sudo bash deploy/scripts/setup-mysql.sh' 配置 MySQL"
echo " 运行 'sudo bash deploy/scripts/setup-env.sh' 生成 .env 文件"
echo " 运行 'sudo bash deploy/scripts/start.sh' 启动应用"
echo "============================================"
