import { Router } from "express";
import { prisma } from "../db.js";
import { requireLogin } from "../auth.js";

export const meRouter = Router();

// マイページ：自分の作品（下書きも含む）と、自分の作品に付いた新着コメント
meRouter.get("/me", requireLogin, async (req, res) => {
  const works = await prisma.work.findMany({
    where: { authorId: req.user.id },
    orderBy: { updatedAt: "desc" },
  });
  const comments = await prisma.comment.findMany({
    where: { work: { authorId: req.user.id } },
    orderBy: { createdAt: "desc" },
    take: 10,
    include: { author: true, work: true },
  });
  res.render("me", { works, comments });
});
