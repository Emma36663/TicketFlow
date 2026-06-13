#!/bin/bash
set -e

echo "=== TicketFlow 服务器初始化 ==="

# 更新系统
echo "[1/5] 更新系统包..."
apt-get update && apt-get upgrade -y

# 安装 Docker
echo "[2/5] 安装 Docker..."
if ! command -v docker &> /dev/null; then
    curl -fsSL https://get.docker.com -o get-docker.sh
    sh get-docker.sh
    rm get-docker.sh
    systemctl enable docker
    systemctl start docker
fi

# 安装 Docker Compose
echo "[3/5] 安装 Docker Compose..."
if ! command -v docker compose &> /dev/null; then
    apt-get install -y docker-compose-plugin
fi

# 创建项目目录
echo "[4/5] 创建项目目录..."
mkdir -p /opt/ticketflow/data
mkdir -p /opt/ticketflow/certbot/conf
mkdir -p /opt/ticketflow/certbot/www

# 设置数据目录权限
chmod 755 /opt/ticketflow/data

# 验证
echo "[5/5] 验证安装..."
docker --version
docker compose version

echo ""
echo "=== 初始化完成 ==="
echo "项目目录: /opt/ticketflow"
echo ""
echo "下一步:"
echo "1. 将项目文件上传到 /opt/ticketflow"
echo "2. 创建 .env 文件: cp .env.example .env && 编辑 .env"
echo "3. 启动服务: docker compose -f docker-compose.prod.yml up -d --build"
echo "4. 初始化 SSL 证书（见下方命令）"
echo ""
echo "=== SSL 证书初始化命令 ==="
echo "docker compose -f docker-compose.prod.yml run --rm certbot certonly --webroot \\"
echo "  --webroot-path=/var/www/certbot \\"
echo "  --email your-email@example.com \\"
echo "  --agree-tos --no-eff-email \\"
echo "  -d your-domain.com"
echo ""
echo "获取证书后重启 nginx: docker compose -f docker-compose.prod.yml restart nginx"
