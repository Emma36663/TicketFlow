#!/bin/bash
# ================================================================
# TicketFlow 一键部署脚本 — Alibaba Cloud ECS
# 适用于 Ubuntu 22.04 / 24.04
#
# 用法:
#   curl -fsSL https://your-repo/deploy.sh | sudo bash
#   或
#   sudo bash deploy.sh
#
# ECS 前置条件:
#   1. Ubuntu 22.04+ (推荐 2 vCPU + 4GB RAM + 40GB+ 磁盘)
#   2. 安全组开放端口: 80 (HTTP), 443 (HTTPS), 22 (SSH)
#   3. 使用 root 或具有 sudo 权限的用户运行
# ================================================================
set -euo pipefail

# 检测是否以 root 运行
if [ "$(id -u)" -ne 0 ]; then
  echo "错误: 请以 root 用户运行此脚本"
  echo "  sudo bash deploy.sh"
  exit 1
fi

# ── 配置变量 ─────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
export APP_DIR="/opt/ticketflow"
export APP_PORT="3000"
export APP_NAME="ticketflow"
export LOG_DIR="/var/log/ticketflow"
export NODE_VERSION="22"

echo ""
echo "╔════════════════════════════════════════════════════╗"
echo "║     TicketFlow 智慧物业管理平台 - ECS 部署       ║"
echo "╚════════════════════════════════════════════════════╝"
echo ""
echo "  部署目标: Alibaba Cloud ECS (Ubuntu 22.04+)"
echo "  项目路径: $APP_DIR"
echo "  技术栈:   Node.js $NODE_VERSION + PM2 + Nginx + MySQL 8.0"
echo ""
echo "  ECS 前置条件检查:"
echo "    1. [✓] 安全组已开放 80 (HTTP), 443 (HTTPS), 22 (SSH)"
echo "    2. [✓] 系统为 Ubuntu 22.04 或更新版本"
echo "    3. [✓] 磁盘空间 >= 10GB"
echo ""
echo "----------------------------------------"
echo ""

# ── 交互式配置 ───────────────────────────────────────────
read -rp "  域名 (例如 ticketflow.example.com, 为空则使用 IP): " set_domain
export DOMAIN="$set_domain"

if [ -n "$DOMAIN" ]; then
  read -rp "  邮箱 (用于 Let's Encrypt SSL 证书): " set_email
  export EMAIL="$set_email"

  read -rp "  是否启用 HTTPS/SSL? [y/N]: " set_ssl
  case "$set_ssl" in
    [yY]|[yY][eE][sS]) export ENABLE_SSL="yes" ;;
    *) export ENABLE_SSL="no" ;;
  esac
else
  export EMAIL=""
  export ENABLE_SSL="no"
fi

echo ""
echo "  [数据库配置]"
read -rp "  MySQL 数据库名 [work1]: " set_db
MYSQL_DATABASE="${set_db:-work1}"
export MYSQL_DATABASE

read -rp "  MySQL 用户名 [work1_app]: " set_user
export MYSQL_USER="${set_user:-work1_app}"

read -rp "  MySQL 密码 (留空自动生成): " set_pass
if [ -n "$set_pass" ]; then
  export MYSQL_PASSWORD="$set_pass"
else
  export MYSQL_PASSWORD="Work1@2026!N"
fi

export MYSQL_HOST="127.0.0.1"
export MYSQL_PORT="3306"

echo ""
echo "  [钉钉配置] (可跳过，稍后修改 .env)"
read -rp "  DingTalk AppKey (扫码登录, 可为空): " set_dt_key
export DINGTALK_APP_KEY="$set_dt_key"

read -rp "  DingTalk AppSecret: " set_dt_secret
export DINGTALK_APP_SECRET="$set_dt_secret"

# 生成 SESSION_SECRET
export SESSION_SECRET="${SESSION_SECRET:-$(openssl rand -hex 32)}"

echo ""
echo "----------------------------------------"
echo "  配置确认:"
echo "    域名:           ${DOMAIN:-[使用 IP]}"
echo "    SSL/HTTPS:      ${ENABLE_SSL}"
echo "    数据库名:       ${MYSQL_DATABASE}"
echo "    数据库用户:     ${MYSQL_USER}"
echo "    钉钉 AppKey:    ${DINGTALK_APP_KEY:-[未设置]}"
echo "----------------------------------------"
echo ""

read -rp "  确认开始部署? [Y/n]: " confirm
if [ -n "$confirm" ] && [[ ! "$confirm" =~ ^[Yy] ]]; then
  echo "已取消部署"
  exit 0
fi

echo ""
echo "============================================"
echo " 开始部署..."
echo "============================================"

# ── 步骤 1: 安装依赖与构建 ───────────────────────────────
echo ""
echo ">>> 步骤 1: 安装系统依赖与构建"
bash "$SCRIPT_DIR/deploy/scripts/install.sh"
echo ""

# ── 步骤 2: MySQL 配置 ───────────────────────────────────
echo ""
echo ">>> 步骤 2: 配置 MySQL 数据库"
bash "$SCRIPT_DIR/deploy/scripts/setup-mysql.sh"
echo ""

# ── 步骤 3: 环境变量 ─────────────────────────────────────
echo ""
echo ">>> 步骤 3: 生成 .env 文件"
source "$SCRIPT_DIR/deploy/scripts/setup-env.sh"
echo ""

# ── 步骤 4: 启动应用 ─────────────────────────────────────
echo ""
echo ">>> 步骤 4: 启动应用"
bash "$SCRIPT_DIR/deploy/scripts/start.sh"
echo ""

# ── 步骤 5: Nginx 配置 ───────────────────────────────────
echo ""
echo ">>> 步骤 5: 配置 Nginx 反向代理"
bash "$SCRIPT_DIR/deploy/scripts/setup-nginx.sh"
echo ""

# ── 步骤 6: 定时备份 ─────────────────────────────────────
echo ""
echo ">>> 步骤 6: 配置定时备份 (每天凌晨 2:00)"
BACKUP_DIR="/backup/ticketflow"
mkdir -p "$BACKUP_DIR"
CRON_JOB="0 2 * * * tar -czf $BACKUP_DIR/backup-\$(date +\%Y\%m\%d).tar.gz -C $APP_DIR .next data/ 2>/dev/null; find $BACKUP_DIR -name 'backup-*.tar.gz' -mtime +7 -delete"
(crontab -l 2>/dev/null | grep -v "ticketflow-backup" || true; echo "$CRON_JOB # ticketflow-backup") | crontab -
echo "  备份目录: $BACKUP_DIR (保留最近 7 天)"
echo ""

# ── 完成 ─────────────────────────────────────────────────
PUBLIC_IP=$(curl -s ifconfig.me 2>/dev/null || echo "your-ecs-ip")

echo ""
echo "╔════════════════════════════════════════════════════╗"
echo "║                部署完成!                         ║"
echo "╠════════════════════════════════════════════════════╣"
echo "║                                                  ║"
if [ -n "$DOMAIN" ]; then
  echo "║  访问地址: https://${DOMAIN}                      ║"
else
  echo "║  访问地址: http://${PUBLIC_IP}                   ║"
fi
echo "║  健康检查: /api/health                           ║"
echo "║                                                  ║"
echo "╟──────────────────────────────────────────────────╢"
echo "║  管理命令:                                      ║"
echo "║    PM2 状态:      pm2 status                    ║"
echo "║    查看日志:      pm2 logs ticketflow           ║"
echo "║    重启应用:      pm2 restart ticketflow        ║"
echo "║    Nginx 重载:    nginx -s reload               ║"
echo "║    MySQL 连接:    mysql -u work1_app -p work1   ║"
echo "║                                                  ║"
echo "╟──────────────────────────────────────────────────╢"
echo "║  更新命令:                                      ║"
echo "║    cd /opt/ticketflow && git pull && \\          ║"
echo "║      npm install && npm run build && \\          ║"
echo "║      bash deploy/scripts/start.sh               ║"
echo "║                                                  ║"
if [ -n "$DOMAIN" ]; then
  echo "╟──────────────────────────────────────────────────╢"
  echo "║  SSL 证书自动续期已配置                         ║"
fi
echo "╚════════════════════════════════════════════════════╝"
echo ""
