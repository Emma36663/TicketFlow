#!/bin/bash
# ============================================================
# TicketFlow 启动脚本 — 部署物启动命令
# ============================================================
set -e

APP_DIR="/opt/ticketflow"
APP_PORT=3000
LOG_DIR="/var/log/ticketflow"

mkdir -p $LOG_DIR

cd $APP_DIR

echo "[TicketFlow] 启动应用 (端口: $APP_PORT)..."

# 使用 nohup 后台运行，日志写入文件
nohup npm start -- -p $APP_PORT > $LOG_DIR/app.log 2>&1 &

# 保存 PID
echo $! > $LOG_DIR/app.pid

echo "[TicketFlow] 应用已启动, PID=$(cat $LOG_DIR/app.pid)"

# 等待应用就绪
for i in $(seq 1 30); do
  if curl -s http://localhost:$APP_PORT/api/health > /dev/null 2>&1; then
    echo "[TicketFlow] ✓ 应用就绪 (http://localhost:$APP_PORT)"
    exit 0
  fi
  sleep 2
done

echo "[TicketFlow] ⚠ 应用启动超时, 请检查日志: tail -f $LOG_DIR/app.log"
exit 1
