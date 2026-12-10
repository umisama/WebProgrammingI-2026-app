var path = require("path");
var express = require("express");
var cookieParser = require("cookie-parser");
var { loadUser } = require("./lib/auth");
var { clientConfig } = require("./lib/config");
var { formatDate, formatPreview } = require("./lib/format");
var { requestLogger } = require("./lib/logger");

var indexRouter = require("./routes/index");
var searchRouter = require("./routes/search");
var loginRouter = require("./routes/login");
var logoutRouter = require("./routes/logout");
var worksRouter = require("./routes/works");
var meRouter = require("./routes/me");
var settingsRouter = require("./routes/settings");

var app = express();

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "ejs");

// テンプレートのどこからでも使えるもの
app.locals.config = clientConfig;
app.locals.formatDate = formatDate;
app.locals.formatPreview = formatPreview;

// CSS や画面用の JS は public/ からそのまま返す
app.use(express.static(path.join(__dirname, "public")));

app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(loadUser);
if (process.env.LOG_REQUESTS !== "off") {
  app.use(requestLogger);
}

// URL ごとに、どのファイル（routes/ の中）で処理するかを決める
app.use("/", indexRouter);
app.use("/search", searchRouter);
app.use("/login", loginRouter);
app.use("/logout", logoutRouter);
app.use("/works", worksRouter);
app.use("/me", meRouter);
app.use("/settings", settingsRouter);

// どのルートにも当てはまらなかったときは 404
app.use(function (req, res, next) {
  res.status(404).render("error", { message: "ページが見つかりません" });
});

// error handler
app.use(function (err, req, res, next) {
  console.error(err);
  res.status(500).render("error", { message: "サーバーでエラーが起きました" });
});

module.exports = app;
