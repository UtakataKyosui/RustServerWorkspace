#!/bin/bash
# 開発環境起動スクリプト

set -e

echo "🚀 開発サーバーを起動します..."

# プロジェクトルートに移動
cd "$(dirname "$0")"

# バックエンドサーバーをバックグラウンドで起動
echo "📦 バックエンドサーバーを起動中..."
cargo loco start &
BACKEND_PID=$!

# 少し待つ
sleep 3

# フロントエンドサーバーを起動
echo "🎨 フロントエンドサーバーを起動中..."
cd frontend
bun run dev &
FRONTEND_PID=$!

# 終了時のクリーンアップ
cleanup() {
    echo ""
    echo "🛑 サーバーを停止しています..."
    kill $BACKEND_PID 2>/dev/null || true
    kill $FRONTEND_PID 2>/dev/null || true
    exit 0
}

trap cleanup SIGINT SIGTERM

echo ""
echo "✅ サーバーが起動しました！"
echo "   フロントエンド: http://localhost:3000/"
echo "   バックエンド:   http://localhost:5150"
echo ""
echo "Ctrl+C で停止します"

# 待機
wait
