#!/bin/sh
# コンテナ起動時に実行する。スキーマの反映 → 初期データ投入 → 開発サーバー起動
set -e
prisma generate
prisma migrate deploy
LOG_QUERIES=off node prisma/seed.js --if-empty
exec nodemon --legacy-watch --watch app.js --watch bin --watch routes --watch lib ./bin/www
