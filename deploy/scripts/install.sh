#!/bin/bash
# ============================================================
# TicketFlow 安装脚本 — ECS 首次部署或更新时执行
# ============================================================
set -e

APP_DIR="/opt/ticketflow"
APP_PORT=3000

echo "[TicketFlow] 开始安装..."

# 安装 Node.js 22 (如果未安装)
if ! command -v node &> /dev/null; then
  echo "[TicketFlow] 安装 Node.js 22..."
  curl -fsSL https://deb.nodesource.com/setup_22.x | bash -
  apt-get install -y nodejs
fi

echo "[TicketFlow] Node.js 版本: $(node -v)"
echo "[TicketFlow] npm 版本: $(npm -v)"

# 创建应用目录
mkdir -p $APP_DIR

# 复制部署包到应用目录
cp -r ./* $APP_DIR/

cd $APP_DIR

# 安装生产依赖
echo "[TicketFlow] 安装依赖..."
npm install --omit=dev

echo "[TicketFlow] 安装完成!"
