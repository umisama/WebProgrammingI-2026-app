import { Router } from "express";
import { prisma } from "../db.js";
import { requireLogin } from "../auth.js";
import { sendNotification } from "../notify.js";

export const worksRouter = Router();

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

// トップページ：公開中の作品の一覧
worksRouter.get("/", async (req, res) => {
  const works = await prisma.work.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: { author: true },
  });
  res.render("index", { works, q: "", sort: "publishedAt", searched: false });
});

// 作品検索（タイトルか作者名の部分一致）
worksRouter.get("/search", async (req, res) => {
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

// 新規投稿の画面
worksRouter.get("/works/new", requireLogin, (req, res) => {
  res.render("work-form", { workId: null, values: { title: "", body: "", status: "DRAFT" }, error: null });
});

// 新規投稿
worksRouter.post("/works", requireLogin, async (req, res) => {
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

// 作品の詳細
worksRouter.get("/works/:id", async (req, res) => {
  const id = parseId(req.params.id);
  const work = id && (await findWorkWithComments(id));
  if (!work) {
    return renderNotFound(res);
  }
  res.render("work", { work, commentError: null });
});

// 編集の画面
worksRouter.get("/works/:id/edit", requireLogin, async (req, res) => {
  const id = parseId(req.params.id);
  const work = id && (await prisma.work.findUnique({ where: { id } }));
  if (!work) {
    return renderNotFound(res);
  }
  res.render("work-form", { workId: work.id, values: work, error: null });
});

// 編集の保存
worksRouter.post("/works/:id", requireLogin, async (req, res) => {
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

// コメントの投稿。作品の作者に通知する
worksRouter.post("/works/:id/comments", requireLogin, async (req, res) => {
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
