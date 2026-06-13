#!/bin/bash
# ============================================================
# TicketFlow 停止脚本 — 部署物停止命令
# ============================================================
set -e

APP_DIR="/opt/ticketflow"
APP_PORT=3000
LOG_DIR="/var/log/ticketflow"
PID_FILE="$LOG_DIR/app.pid"

echo "[TicketFlow] 停止应用..."

# 方式1: 通过 PID 文件停止
if [ -f "$PID_FILE" ]; then
  PID=$(cat "$PID_FILE")
  if kill -0 $PID 2>/dev/null; then
    echo "[TicketFlow] 停止进程 PID=$PID..."
    kill $PID
    # 等待进程退出
    for i in $(seq 1 10); do
      if ! kill -0 $PID 2>/dev/null; then
        echo "[TicketFlow] 进程已停止"
        rm -f "$PID_FILE"
        exit 0
      fi
      sleep 1
    done
    # 强制停止
    echo "[TicketFlow] 强制停止 PID=$PID"
    kill -9 $PID 2>/dev/null || true
    rm -f "$PID_FILE"
    exit 0
  fi
  rm -f "$PID_FILE"
fi

# 方式2: 通过端口查找并停止
PORT_PID=$(lsof -ti:$APP_PORT 2>/dev/null || true)
if [ -n "$PORT_PID" ]; then
  echo "[TicketFlow] 停止占用端口 $APP_PORT 的进程 PID=$PORT_PID..."
  kill $PORT_PID 2>/dev/null || true
  sleep 2
  kill -9 $PORT_PID 2>/dev/null || true
fi

echo "[TicketFlow] 应用已停止"
