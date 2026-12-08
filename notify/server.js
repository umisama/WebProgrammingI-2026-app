// 模擬通知サービス。本物のメールは送らず、受け取った通知を画面に並べるだけ。
// 外部の通知サービス（メール配信サービスなど）の代わりとして教材に入れている。
import express from "express";

const PORT = 4100;
const API_KEY = process.env.NOTIFY_API_KEY;
const WEB_ORIGIN = process.env.WEB_ORIGIN;

const received = [];
const app = express();
app.use(express.json());

// 作品投稿アプリの画面（別オリジン）から呼べるように CORS を許可する
app.use("/api", (req, res, next) => {
  res.set("Access-Control-Allow-Origin", WEB_ORIGIN);
  res.set("Access-Control-Allow-Headers", "Content-Type, Authorization");
  res.set("Access-Control-Allow-Methods", "POST");
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});

app.post("/api/send", (req, res) => {
  if (req.get("Authorization") !== `Bearer ${API_KEY}`) {
    return res.status(401).json({ error: "APIキーが違います" });
  }
  const { to, subject, text } = req.body ?? {};
  if (!to || !subject) {
    return res.status(400).json({ error: "to と subject は必須です" });
  }
  received.unshift({ at: new Date(), to, subject, text: text ?? "" });
  console.log(`[notify] ${to} 宛て: ${subject}`);
  res.json({ ok: true });
});

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// 受け取った通知の一覧
app.get("/", (req, res) => {
  const rows = received
    .map((item) => `
      <tr>
        <td>${item.at.toLocaleString("ja-JP")}</td>
        <td>${escapeHtml(item.to)}</td>
        <td>${escapeHtml(item.subject)}</td>
        <td>${escapeHtml(item.text)}</td>
      </tr>`)
    .join("");
  res.send(`<!doctype html>
<html lang="ja">
<head>
<meta charset="utf-8">
<meta http-equiv="refresh" content="5">
<title>模擬通知サービス</title>
<style>
  body { font-family: sans-serif; margin: 2rem; }
  table { border-collapse: collapse; width: 100%; }
  th, td { border: 1px solid #ccc; padding: .4rem .6rem; text-align: left; vertical-align: top; }
  th { background: #eee; }
</style>
</head>
<body>
<h1>模擬通知サービス</h1>
<p>作品投稿アプリから届いた通知です（本物のメールは送っていません。5秒ごとに再読み込み）。</p>
<table>
  <tr><th>受信日時</th><th>宛先</th><th>件名</th><th>本文</th></tr>
  ${rows || '<tr><td colspan="4">まだ通知はありません</td></tr>'}
</table>
</body>
</html>`);
});

app.listen(PORT, () => {
  console.log(`[notify] http://localhost:${PORT} で待ち受けています`);
});
