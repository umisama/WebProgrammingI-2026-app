var express = require("express");
var router = express.Router();
const prisma = require("../lib/prisma");
const { requireLogin } = require("../lib/auth");
const { sendNotification } = require("../lib/notify");

// app.js で app.use("/works", worksRouter) としているので、
// このファイルの "/" は /works、"/:id" は /works/7 のような URL になる

const TITLE_MAX = 100;
const BODY_MAX = 5000;
const COMMENT_MAX = 1000;
const STATUSES = ["DRAFT", "PUBLISHED"];

// フォームから届いた作品の入力をチェックして、保存する形にそろえる
function readWorkInput(body) {
  const values = {
    title: String(body.title ?? "").trim(),
    body: String(body.body ?? ""),
    status: String(body.status ?? "DRAFT"),
  };
  if (values.title.length === 0 || values.title.length > TITLE_MAX) {
    return { values, error: `タイトルは1〜${TITLE_MAX}文字で入力してください` };
  }
  if (values.body.length > BODY_MAX) {
    return { values, error: `本文は${BODY_MAX}文字までです` };
  }
  if (!STATUSES.includes(values.status)) {
    return { values, error: "公開状態の指定が正しくありません" };
  }
  return { values, error: null };
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 ? id : null;
}

function renderNotFound(res) {
  res.status(404).render("error", { message: "作品が見つかりません" });
}

// 作品の詳細ページに出すもの（作者とコメント付き）
function findWorkWithComments(id) {
  return prisma.work.findUnique({
    where: { id },
    include: {
      author: true,
      comments: { orderBy: { createdAt: "asc" }, include: { author: true } },
    },
  });
}

// 新規投稿の画面（/works/new）
router.get("/new", requireLogin, function (req, res, next) {
  res.render("work-form", { workId: null, values: { title: "", body: "", status: "DRAFT" }, error: null });
});

// 新規投稿（/works）
router.post("/", requireLogin, async function (req, res, next) {
  const { values, error } = readWorkInput(req.body);
  if (error) {
    return res.status(400).render("work-form", { workId: null, values, error });
  }
  const work = await prisma.work.create({
    data: {
      ...values,
      authorId: req.user.id,
      publishedAt: values.status === "PUBLISHED" ? new Date() : null,
    },
  });
  res.redirect(`/works/${work.id}`);
});

// 作品の詳細（/works/7 など）
router.get("/:id", async function (req, res, next) {
  const id = parseId(req.params.id);
  const work = id && (await findWorkWithComments(id));
  if (!work) {
    return renderNotFound(res);
  }
  res.render("work", { work, commentError: null });
});

// 編集の画面（/works/7/edit など）
router.get("/:id/edit", requireLogin, async function (req, res, next) {
  const id = parseId(req.params.id);
  const work = id && (await prisma.work.findUnique({ where: { id } }));
  if (!work) {
    return renderNotFound(res);
  }
  res.render("work-form", { workId: work.id, values: work, error: null });
});

// 編集の保存（/works/7 など）
router.post("/:id", requireLogin, async function (req, res, next) {
  const id = parseId(req.params.id);
  const current = id && (await prisma.work.findUnique({ where: { id } }));
  if (!current) {
    return renderNotFound(res);
  }
  const { values, error } = readWorkInput(req.body);
  if (error) {
    return res.status(400).render("work-form", { workId: id, values, error });
  }
  const isFirstPublish = values.status === "PUBLISHED" && !current.publishedAt;
  await prisma.work.update({
    where: { id },
    data: { ...values, ...(isFirstPublish && { publishedAt: new Date() }) },
  });
  res.redirect(`/works/${id}`);
});

// コメントの投稿（/works/7/comments など）。作品の作者に通知する
router.post("/:id/comments", requireLogin, async function (req, res, next) {
  const id = parseId(req.params.id);
  const work = id && (await prisma.work.findUnique({
    where: { id },
    include: { author: { include: { notificationSetting: true } } },
  }));
  if (!work) {
    return renderNotFound(res);
  }
  const body = String(req.body.body ?? "").trim();
  if (body.length === 0 || body.length > COMMENT_MAX) {
    const commentError = `コメントは1〜${COMMENT_MAX}文字で入力してください`;
    return res.status(400).render("work", { work: await findWorkWithComments(id), commentError });
  }

  await prisma.comment.create({ data: { body, workId: work.id, authorId: req.user.id } });

  const setting = work.author.notificationSetting;
  if (setting?.notifyOnComment && work.authorId !== req.user.id) {
    await sendNotification({
      to: setting.email,
      subject: `「${work.title}」にコメントが付きました`,
      text: `${req.user.displayName} さん: ${body}`,
    });
  }
  res.redirect(`/works/${id}#comments`);
});

module.exports = router;
