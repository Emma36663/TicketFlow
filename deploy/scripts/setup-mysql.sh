#!/bin/bash
# ================================================================
# TicketFlow MySQL 配置脚本 — 创建数据库和用户
# ================================================================
set -euo pipefail

# 可覆盖的环境变量
MYSQL_DATABASE="${MYSQL_DATABASE:-work1}"
MYSQL_USER="${MYSQL_USER:-work1_app}"
MYSQL_PASSWORD="${MYSQL_PASSWORD:-Work1@2026!N}"
MYSQL_ROOT_USER="${MYSQL_ROOT_USER:-root}"

echo "============================================"
echo " TicketFlow — MySQL 数据库配置"
echo "============================================"

# ── 1. 确保 MySQL 运行中 ──────────────────────────────────
echo "[1/4] 检查 MySQL 服务..."
if ! systemctl is-active --quiet mysql 2>/dev/null; then
  echo "  启动 MySQL..."
  systemctl start mysql
  systemctl enable mysql
fi
echo "  MySQL 服务运行中 ✓"

# ── 2. 使用多种方式连接 MySQL ────────────────────────────
echo "[2/4] 连接 MySQL 服务器..."

mysql_cmd=""
MYSQL_ROOT_PASS=""

# 尝试 sudo mysql（无密码，Ubuntu 默认方式）
if sudo mysql -u "$MYSQL_ROOT_USER" -e "SELECT 1" &>/dev/null; then
  echo "  使用 sudo mysql（Unix socket）方式连接"
  mysql_cmd="sudo mysql"
# 尝试 root + 密码环境变量
elif [ -n "${MYSQL_ROOT_PASSWORD:-}" ]; then
  if mysql -u "$MYSQL_ROOT_USER" -p"$MYSQL_ROOT_PASSWORD" -e "SELECT 1" &>/dev/null; then
    echo "  使用 root 密码连接"
    MYSQL_ROOT_PASS="$MYSQL_ROOT_PASSWORD"
  fi
fi

if [ -z "$mysql_cmd" ]; then
  echo ""
  echo "  ⚠ 无法自动连接 MySQL。请手动输入 MySQL root 密码："
  echo ""
  # 交互式输入密码
  read -rsp "  MySQL root 密码: " MYSQL_ROOT_PASS
  echo ""
  if mysql -u "$MYSQL_ROOT_USER" -p"$MYSQL_ROOT_PASS" -e "SELECT 1" &>/dev/null; then
    mysql_cmd="mysql -u $MYSQL_ROOT_USER -p$MYSQL_ROOT_PASS"
  else
    echo "  ✗ 密码错误，无法连接 MySQL"
    exit 1
  fi
fi

# 构建 MySQL 执行函数
_do_mysql() {
  if [ "$mysql_cmd" = "sudo mysql" ]; then
    sudo mysql -u "$MYSQL_ROOT_USER" -e "$1"
  else
    mysql -u "$MYSQL_ROOT_USER" -p"$MYSQL_ROOT_PASS" -e "$1"
  fi
}

# ── 3. 创建数据库和用户 ──────────────────────────────────
echo "[3/4] 创建数据库 $MYSQL_DATABASE 和用户 $MYSQL_USER..."

_do_mysql "
CREATE DATABASE IF NOT EXISTS \`${MYSQL_DATABASE}\`
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
"

# 检查用户是否存在，创建或更新密码
USER_EXISTS=$(_do_mysql "SELECT COUNT(*) FROM mysql.user WHERE user='${MYSQL_USER}' AND host='localhost';" 2>/dev/null | tail -1 || echo "0")

if [ "$USER_EXISTS" = "0" ]; then
  echo "  创建新用户 $MYSQL_USER@localhost..."
  _do_mysql "
CREATE USER '${MYSQL_USER}'@'localhost' IDENTIFIED BY '${MYSQL_PASSWORD}';
GRANT ALL PRIVILEGES ON \`${MYSQL_DATABASE}\`.* TO '${MYSQL_USER}'@'localhost';
"
else
  echo "  用户 $MYSQL_USER@localhost 已存在，更新密码并确保权限..."
  _do_mysql "
ALTER USER '${MYSQL_USER}'@'localhost' IDENTIFIED BY '${MYSQL_PASSWORD}';
GRANT ALL PRIVILEGES ON \`${MYSQL_DATABASE}\`.* TO '${MYSQL_USER}'@'localhost';
"
fi

_do_mysql "FLUSH PRIVILEGES;"
echo "  数据库和用户配置完成 ✓"

# ── 4. 验证连接 ──────────────────────────────────────────
echo "[4/4] 验证连接..."
if mysql -u "$MYSQL_USER" -p"$MYSQL_PASSWORD" -h 127.0.0.1 "$MYSQL_DATABASE" -e "SELECT 1 AS connection_test" &>/dev/null; then
  echo "  MySQL 连接验证成功 ✓"
else
  echo "  ⚠ 使用 127.0.0.1 连接失败，尝试 localhost..."
  if mysql -u "$MYSQL_USER" -p"$MYSQL_PASSWORD" "$MYSQL_DATABASE" -e "SELECT 1 AS connection_test" &>/dev/null; then
    echo "  MySQL 连接验证成功 (localhost) ✓"
  else
    echo "  ✗ MySQL 连接测试失败，请检查凭据"
    exit 1
  fi
fi

echo ""
echo "============================================"
echo " MySQL 配置完成"
echo " 数据库: $MYSQL_DATABASE"
echo " 用户: $MYSQL_USER@localhost"
echo " 密码: [已设置]"
echo "============================================"
