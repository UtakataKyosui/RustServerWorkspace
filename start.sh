#!/bin/bash
# 本番環境起動スクリプト

set -e

echo "🚀 本番サーバーを起動します..."

# プロジェクトルートに移動
cd "$(dirname "$0")"

# フロントエンドをビルド
echo "📦 フロントエンドをビルド中..."
cd frontend
bun run build
cd ..

# 本番モードでサーバーを起動
echo "🎯 本番サーバーを起動中..."
LOCO_ENV=production cargo run --release --bin utakata_server-cli start

echo "✅ サーバーが起動しました！"
echo "   アクセス: http://localhost:5150"
