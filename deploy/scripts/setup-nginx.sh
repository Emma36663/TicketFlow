#!/bin/bash
# ================================================================
# TicketFlow Nginx 配置 — 反向代理 + 可选 SSL
# ================================================================
set -euo pipefail

APP_PORT="${APP_PORT:-3000}"
DOMAIN="${DOMAIN:-}"
EMAIL="${EMAIL:-}"
ENABLE_SSL="${ENABLE_SSL:-}"

# 检测公网 IP
PUBLIC_IP=$(curl -s ifconfig.me 2>/dev/null || echo "127.0.0.1")

echo "============================================"
echo " TicketFlow — Nginx 反向代理配置"
echo "============================================"

# ── 1. 确认 Nginx 已安装 ──────────────────────────────────
if ! command -v nginx &>/dev/null; then
  echo "  ✗ Nginx 未安装，请先运行 install.sh"
  exit 1
fi

# ── 2. 生成 Nginx 配置 ────────────────────────────────────
echo "[1/3] 生成 Nginx 配置..."

if [ -n "$DOMAIN" ]; then
  SERVER_NAME="$DOMAIN"
  echo "  域名: $DOMAIN"
else
  SERVER_NAME="_"
  echo "  未设置域名，使用默认 server_name: _ (IP 直连)"
fi

# 选择配置目录（兼容不同 Nginx 路径约定）
if [ -d "/etc/nginx/sites-available" ]; then
  NGINX_AVAILABLE="/etc/nginx/sites-available"
  NGINX_ENABLED="/etc/nginx/sites-enabled"
elif [ -d "/etc/nginx/conf.d" ]; then
  NGINX_AVAILABLE="/etc/nginx/conf.d"
  NGINX_ENABLED="/etc/nginx/conf.d"
else
  mkdir -p /etc/nginx/conf.d
  NGINX_AVAILABLE="/etc/nginx/conf.d"
  NGINX_ENABLED="/etc/nginx/conf.d"
fi

cat > "$NGINX_AVAILABLE/ticketflow" << NGINXEOF
# TicketFlow 反向代理 — 由 setup-nginx.sh 生成
# $(date '+%Y-%m-%d %H:%M:%S')

upstream ticketflow_backend {
    server 127.0.0.1:${APP_PORT};
    keepalive 64;
}

server {
    listen 80;
    server_name ${SERVER_NAME};
    client_max_body_size 50m;

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    add_header Referrer-Policy "strict-origin-when-cross-origin" always;

    # 日志
    access_log /var/log/nginx/ticketflow-access.log;
    error_log /var/log/nginx/ticketflow-error.log;

    # 静态资源缓存（Next.js 构建产物）
    location /_next/static {
        proxy_pass http://ticketflow_backend;
        proxy_cache_valid 200 7d;
        add_header Cache-Control "public, max-age=604800, immutable";
        proxy_set_header Host \$host;
    }

    # API 路由、页面等
    location / {
        proxy_pass http://ticketflow_backend;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_cache_bypass \$http_upgrade;

        # 超时配置
        proxy_read_timeout 60s;
        proxy_send_timeout 60s;
        proxy_connect_timeout 10s;
    }

    # 健康检查端点 — 禁用缓冲
    location /api/health {
        proxy_pass http://ticketflow_backend;
        proxy_buffering off;
        proxy_http_version 1.1;
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
    }
}
NGINXEOF

# 启用站点
if [ "$NGINX_AVAILABLE" != "$NGINX_ENABLED" ]; then
  ln -sf "$NGINX_AVAILABLE/ticketflow" "$NGINX_ENABLED/ticketflow"
  # 移除默认站点
  rm -f "$NGINX_ENABLED/default"
fi

# ── 3. 测试并重载 ────────────────────────────────────────
echo "[2/3] 测试 Nginx 配置..."
if nginx -t 2>&1; then
  echo "  配置测试通过 ✓"
  systemctl reload nginx || nginx -s reload
  systemctl enable nginx 2>/dev/null || true
  echo "  Nginx 已重载 ✓"
else
  echo "  ✗ Nginx 配置错误，请检查 $NGINX_AVAILABLE/ticketflow"
  exit 1
fi

# ── 4. SSL (可选) ────────────────────────────────────────
echo "[3/3] SSL 证书配置..."

if [ -n "$DOMAIN" ] && ([ "$ENABLE_SSL" = "yes" ] || [ "$ENABLE_SSL" = "true" ] || [ "$ENABLE_SSL" = "1" ]); then
  if [ -n "$EMAIL" ]; then
    echo "  使用 certbot 申请 Let's Encrypt 证书..."
    if certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos --email "$EMAIL" --redirect; then
      echo "  SSL 证书配置成功 ✓"
      echo "  已启用自动续期 (certbot timer)"
      systemctl enable certbot.timer 2>/dev/null || true
    else
      echo "  ⚠ certbot 申请失败，请手动执行:"
      echo "    sudo certbot --nginx -d $DOMAIN"
    fi
  else
    echo "  ⚠ DOMAIN 已设置但 EMAIL 未提供，跳过 SSL"
    echo "  手动配置 SSL: sudo certbot --nginx -d $DOMAIN"
  fi
else
  echo "  SSL 未配置（未设置 DOMAIN 或 ENABLE_SSL）"
  echo "  手动配置 SSL: sudo certbot --nginx -d your-domain.com"
fi

echo ""
echo "============================================"
echo " Nginx 配置完成"
if [ -n "$DOMAIN" ]; then
  echo " 访问地址: http://${DOMAIN}"
  if [ "$ENABLE_SSL" = "yes" ] || [ "$ENABLE_SSL" = "true" ] || [ "$ENABLE_SSL" = "1" ]; then
    echo "            https://${DOMAIN}"
  fi
else
  echo " 访问地址: http://${PUBLIC_IP}"
fi
echo "============================================"
