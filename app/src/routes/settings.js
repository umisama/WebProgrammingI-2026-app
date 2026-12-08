import { Router } from "express";
import { prisma } from "../db.js";
import { requireLogin } from "../auth.js";

export const settingsRouter = Router();

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+$/;

// 通知設定の画面
settingsRouter.get("/settings", requireLogin, async (req, res) => {
  const setting = await prisma.notificationSetting.findUnique({ where: { userId: req.user.id } });
  res.render("settings", {
    values: setting ?? { email: "", notifyOnComment: false },
    saved: req.query.saved === "1",
    error: null,
  });
});

// 通知設定の保存
settingsRouter.post("/settings", requireLogin, async (req, res) => {
  const values = {
    email: String(req.body.email ?? "").trim(),
    // チェックボックスは、チェックされたときだけ "on" が届く
    notifyOnComment: req.body.notifyOnComment === "on",
  };
  if (!EMAIL_PATTERN.test(values.email)) {
    return res.status(400).render("settings", {
      values,
      saved: false,
      error: "メールアドレスの形式が正しくありません",
    });
  }
  await prisma.notificationSetting.upsert({
    where: { userId: req.user.id },
    update: values,
    create: { userId: req.user.id, ...values },
  });
  res.redirect("/settings?saved=1");
});
