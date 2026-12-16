#!/usr/bin/env bash
# 一键启动「Le Petit Four · 小可颂面包店」
set -e
cd "$(dirname "$0")"

if [ ! -d node_modules ]; then
  echo "首次启动，正在安装依赖…"
  npm install
fi

# 如果已有构建产物则使用生产预览，否则启动开发服务器
if [ "${1:-}" = "dev" ] || [ ! -d dist ]; then
  echo "开发模式： http://localhost:5173"
  exec npm run dev -- --host 0.0.0.0
else
  echo "预览模式： http://localhost:4174"
  exec npm run preview -- --port 4174 --host 0.0.0.0
fi
