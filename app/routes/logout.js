var express = require("express");
var router = express.Router();
const { SESSION_COOKIE } = require("../lib/auth");

// ログアウト
router.post("/", function (req, res, next) {
  // ブラウザの Cookie を消して、ログアウトしたことにする
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.redirect("/");
});

module.exports = router;
