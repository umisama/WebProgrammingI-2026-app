var express = require("express");
var router = express.Router();
const prisma = require("../lib/prisma");

// 作品検索（タイトルか作者名の部分一致）
router.get("/", async function (req, res, next) {
  const q = String(req.query.q ?? "");
  const sort = String(req.query.sort ?? "publishedAt");
  const direction = sort === "title" ? "ASC" : "DESC";

  // タイトルと作者名をまとめて探したいので、SQL を直接書いている
  const rows = await prisma.$queryRawUnsafe(`
    SELECT w.id, w.title, w."publishedAt", u."displayName"
    FROM "Work" w
    JOIN "User" u ON u.id = w."authorId"
    WHERE w.status = 'PUBLISHED'
      AND (w.title LIKE '%${q}%' OR u."displayName" LIKE '%${q}%')
    ORDER BY w."${sort}" ${direction}
  `);

  const works = rows.map((row) => ({
    id: row.id,
    title: row.title,
    publishedAt: row.publishedAt,
    author: { displayName: row.displayName },
  }));
  res.render("index", { works, q, sort, searched: true });
});

module.exports = router;
