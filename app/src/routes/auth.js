import crypto from "node:crypto";
import { Router } from "express";
import bcrypt from "bcryptjs";
import { prisma } from "../db.js";
import { SESSION_COOKIE, SESSION_DAYS } from "../auth.js";

export const authRouter = Router();

authRouter.get("/login", (req, res) => {
  res.render("login", { loginId: "", error: null });
});

authRouter.post("/login", async (req, res) => {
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

authRouter.post("/logout", (req, res) => {
  // ブラウザの Cookie を消して、ログアウトしたことにする
  res.clearCookie(SESSION_COOKIE, { path: "/" });
  res.redirect("/");
});
