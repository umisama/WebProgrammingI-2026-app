// 画面（ブラウザで動く JS）でも使う設定。
// 全ページの <body> に data 属性として埋め込んでいる（views/partials/header.ejs）
const clientConfig = {
  appTitle: process.env.APP_TITLE ?? "作品投稿アプリ",
  notifyUrl: process.env.NOTIFY_PUBLIC_URL,
  notifyApiKey: process.env.NOTIFY_API_KEY,
};

module.exports = { clientConfig };
