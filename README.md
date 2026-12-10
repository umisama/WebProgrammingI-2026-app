# 神山 作品投稿アプリ（WebプログラミングⅠ Q4 教材）

Q4 の7回を通して使う「作品投稿アプリ」です。毎回、その回の開始版をブランチで配ります。

> **この教材の中のデータ・パスワード・鍵は、すべて教材用の架空のものです。**
> 試してよいのは、この教材環境の中だけです。他人のサイトや学校のシステムでは試さないでください。

## 構成

| 役割 | 技術 | 場所 | URL |
|---|---|---|---|
| Webサーバー | Express + EJS + Prisma | `app/` | http://localhost:3000 |
| データベース | PostgreSQL | （`db` コンテナ） | — |
| 模擬通知サービス | Express | `notify/` | http://localhost:4100 |
| DB の中身を見る | Prisma Studio | （`studio` コンテナ） | http://localhost:5555 |

画面は Webサーバーが EJS のテンプレートから HTML を作って返します。
模擬通知サービスは、外部のメール配信サービスの代わりです。本物のメールは送らず、届いた通知を画面に並べます。

`app/` の中はこうなっています。

```
app/
├── bin/www            … サーバーを起動する（ポート 3000）
├── app.js             … Express の設定（どの URL をどのルートで処理するか）
├── routes/            … URL ごとの処理（トップ・検索・ログイン・作品・マイページ・通知設定）
├── lib/
│   ├── prisma.js      … Prisma（DB への接続）
│   └── auth.js        … ログイン中の利用者を Cookie から調べる
├── views/             … EJS のテンプレート（画面）
├── public/            … CSS と、ブラウザで動く JS
├── prisma/            … DB のテーブル定義と初期データ
└── test/              … テスト（Vitest + supertest）
```

## 起動する

Docker Desktop を起動してから、次を実行します。

```sh
git clone <配布されたURL> works-app
cd works-app
git switch week01
docker compose up --build
```

ターミナルに `[app] http://localhost:3000 で待ち受けています` と出たら、http://localhost:3000 を開きます。
止めるときは、そのターミナルで `Ctrl + C` を押します。

## ログインできる利用者（架空）

| ログインID | パスワード | 名前 |
|---|---|---|
| `sakura` | `sakura2026` | 山田さくら |
| `ren` | `ren2026` | 佐藤れん |
| `hana` | `hana2026` | 鈴木はな |

## ソースを書き換える

`app/` のファイルを、手元のエディタで直接書き換えて保存してください。

- `views/` と `public/` の変更は、ブラウザを再読み込みすれば反映されます
- `app.js`・`routes/`・`lib/` の変更は、保存するとサーバーが自動で再起動して反映されます

## テストを動かす

別のターミナルを開いて、`docker compose up` したまま実行します。

```sh
docker compose exec app npm test
```

テストは、普段のデータとは別のデータベース（`app_test`）を毎回作り直して使います。

## 記録を見る

- **ブラウザ**：開発者ツール（`Cmd + Option + I`）の Network タブ
- **Webサーバー**：`docker compose up` したターミナル。`[app]` が届いたリクエスト、`[db]` が実際に流れた SQL です
- **データベース**：ブラウザで http://localhost:5555 （Prisma Studio）を開き、左の一覧から表を選びます。表のマスはクリックすると書き換えられるので、見るだけのときは気を付けてください

SQL を自分で打ちたいときは、psql も使えます。

```sh
docker compose exec db psql -U app app
```

```sql
\dt                                   -- テーブルの一覧
SELECT id, title, status FROM "Work"; -- 作品の一覧
\q                                    -- 終わる
```

## 最初の状態に戻す

データを初期データに戻すとき：

```sh
docker compose exec app npm run db:reset
```

回が変わってブランチを切り替えたときや、調子がおかしいとき：

```sh
docker compose down
git switch week02            # 次の回のブランチ
docker compose up --build
```

それでも直らないときは、データベースごと消して作り直します（初期データに戻ります）。

```sh
docker compose down -v
docker compose up --build
```

## ブランチ

| ブランチ | 内容 |
|---|---|
| `week01` | 第1回 導入・HTTP・CIA の開始版 |
| `week01-extra` | 第1回の発展課題用（テスト通知をサーバー側から送る版） |
