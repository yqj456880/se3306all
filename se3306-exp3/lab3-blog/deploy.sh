#!/usr/bin/env bash
# ============================================================
# 云服务器全栈部署脚本（Node 22 + pnpm + pm2 + Nginx）
#
#   服务器准备（一次性）：
#     curl -fsSL https://get.pnpm.io/install.sh | sh -   # 安装 pnpm
#     npm i -g pm2                                     # 安装 pm2
#     apt install -y nginx                              # 安装 Nginx
#
#   上传代码后执行：
#     bash deploy.sh
#
#   重新部署（代码更新后）：
#     bash deploy.sh
# ============================================================
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/lab3-blog}"
DATA_DIR="${DATA_DIR:-$APP_DIR/data}"
PORT="${PORT:-3000}"

echo "==> 目录：$APP_DIR"
mkdir -p "$APP_DIR" "$DATA_DIR"

cd "$APP_DIR"

echo "==> 安装依赖（pnpm）"
corepack enable 2>/dev/null || true
pnpm install --frozen-lockfile

echo "==> 构建（standalone 输出）"
pnpm build

echo "==> 同步 standalone 运行时需要的静态资源"
# standalone 产物不含 public/ 和 .next/static，需要手动拷贝
cp -r public .next/standalone/ 2>/dev/null || true
mkdir -p .next/standalone/.next
cp -r .next/static .next/standalone/.next/ 2>/dev/null || true

echo "==> 重启 pm2"
if pm2 describe lab3-blog >/dev/null 2>&1; then
  pm2 reload ecosystem.config.js --update-env
else
  pm2 start ecosystem.config.js
fi
pm2 save

echo "==> 检查健康状态"
sleep 3
curl -fsS "http://127.0.0.1:${PORT}/api/posts" >/dev/null && echo "服务正常" || echo "警告：健康检查未通过，请查看 pm2 logs lab3-blog"

echo "==> 完成。访问 http://<服务器IP>:${PORT}/"
