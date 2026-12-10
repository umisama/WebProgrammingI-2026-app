// サーバーに届いたリクエストを 1 行ずつターミナルに出す
function requestLogger(req, res, next) {
  res.on("finish", () => {
    const time = new Date().toLocaleTimeString("ja-JP", { timeZone: "Asia/Tokyo", hour12: false });
    const who = req.user ? req.user.loginId : "未ログイン";
    const moved = res.get("Location") ? ` ${res.get("Location")} へ` : "";
    console.log(`[app] ${time} ${req.method} ${req.originalUrl} → ${res.statusCode}${moved}（${who}）`);
  });
  next();
}

module.exports = { requestLogger };
