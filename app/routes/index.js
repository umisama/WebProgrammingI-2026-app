var express = require("express");
var router = express.Router();
const prisma = require("../lib/prisma");

// トップページ：公開中の作品の一覧
router.get("/", async function (req, res, next) {
  const works = await prisma.work.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: { author: true },
  });
  res.render("index", { works, q: "", sort: "publishedAt", searched: false });
});

module.exports = router;
