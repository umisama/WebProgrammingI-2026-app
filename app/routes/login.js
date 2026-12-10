var express = require("express");
var router = express.Router();
const crypto = require("crypto");
const bcrypt = require("bcryptjs");
const prisma = require("../lib/prisma");
const { SESSION_COOKIE, SESSION_DAYS } = require("../lib/auth");

// ログインの画面
router.get("/", function (req, res, next) {
  res.render("login", { loginId: "", error: null });
});

// ログイン
router.post("/", async function (req, res, next) {
  const loginId = String(req.body.loginId ?? "");
  const password = String(req.body.password ?? "");
  const user = await prisma.user.findUnique({ where: { loginId } });
  const passwordOk = user && (await bcrypt.compare(password, user.passwordHash));
  if (!passwordOk) {
    return res.status(401).render("login", { loginId, error: "ログインIDかパスワードが違います" });
  }

  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  const session = await prisma.session.create({
    data: { id: crypto.randomBytes(32).toString("hex"), userId: user.id, expiresAt },
  });

  res.cookie(SESSION_COOKIE, session.id, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: expiresAt,
  });
  res.redirect("/");
});

module.exports = router;
