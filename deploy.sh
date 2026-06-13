#!/bin/bash
# ============================================================
#  智慧物业管理平台 — 一键部署脚本
#  用法: ssh root@服务器IP, 然后粘贴此脚本
# ============================================================
set -e

echo "╔══════════════════════════════════════════╗"
echo "║   智慧物业管理平台 — 一键部署           ║"
echo "╚══════════════════════════════════════════╝"
echo ""

# ── 1. 基础环境 ──────────────────────────────────────
echo "[1/6] 安装 Node.js 22..."
if ! command -v node &>/dev/null; then
    curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
    sudo apt-get install -y nodejs
fi
echo "  Node.js $(node -v) ✅"

echo "[2/6] 安装 PM2 + Nginx + Git..."
command -v pm2 &>/dev/null || npm install -g pm2
sudo apt-get install -y nginx git 2>/dev/null
echo "  ✅"

# ── 2. 克隆项目 ──────────────────────────────────────
echo "[3/6] 克隆项目..."
PROJECT_DIR="/opt/work-1"
if [ -d "$PROJECT_DIR" ]; then
    echo "  项目已存在，拉取最新..."
    cd "$PROJECT_DIR"
    git pull origin main
else
    mkdir -p /opt
    cd /opt
    git clone git@gitee.com:asset-ai-hedge/work-1.git work-1
    cd work-1
fi
echo "  ✅"

# ── 3. 构建 ──────────────────────────────────────────
echo "[4/6] 安装依赖 + 构建..."
npm install
npm run build
echo "  ✅"

# ── 4. PM2 启动 ──────────────────────────────────────
echo "[5/6] PM2 启动..."
pm2 delete work-1 2>/dev/null || true
pm2 start npm --name "work-1" -- run start
pm2 save
pm2 startup systemd -u root --hp /root 2>/dev/null || true
echo "  ✅"

# ── 5. Nginx 反向代理 ────────────────────────────────
echo "[6/6] Nginx 配置..."
cat > /etc/nginx/sites-available/work-1 << 'NGINX'
server {
    listen 80;
    server_name _;

    client_max_body_size 10m;

    # 静态资源缓存
    location /_next/static {
        proxy_pass http://127.0.0.1:3000;
        proxy_cache_valid 200 1d;
        add_header Cache-Control "public, max-age=86400";
    }

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINX

ln -sf /etc/nginx/sites-available/work-1 /etc/nginx/sites-enabled/
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx
echo "  ✅"

# ── 6. 定时备份 ──────────────────────────────────────
mkdir -p /backup
(crontab -l 2>/dev/null | grep -v "work-1-data" || true; echo "0 2 * * * tar -czf /backup/work-1-data-\$(date +\%Y\%m\%d).tar.gz -C /opt/work-1 data/") | crontab -
echo "  备份: 每天凌晨2点 → /backup/"

echo ""
echo "╔══════════════════════════════════════════╗"
echo "║          🎉 部署完成！                  ║"
echo "║                                        ║"
echo "║  访问地址: http://$(curl -s ifconfig.me)          ║"
echo "║  PM2 状态: pm2 status                  ║"
echo "║  查看日志: pm2 logs work-1             ║"
echo "║  重启服务: pm2 restart work-1          ║"
echo "║                                        ║"
echo "║  更新命令:                             ║"
echo "║  cd /opt/work-1 && git pull && \\       ║"
echo "║    npm install && npm run build && \\   ║"
echo "║    pm2 restart work-1                  ║"
echo "╚══════════════════════════════════════════╝"
