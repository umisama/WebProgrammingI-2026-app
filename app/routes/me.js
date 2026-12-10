var express = require("express");
var router = express.Router();
const prisma = require("../lib/prisma");
const { requireLogin } = require("../lib/auth");

// マイページ：自分の作品（下書きも含む）と、自分の作品に付いた新着コメント
router.get("/", requireLogin, async function (req, res, next) {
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

module.exports = router;
