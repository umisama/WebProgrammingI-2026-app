const bcrypt = require("bcryptjs");

// 教材用の架空の利用者。パスワードは README に載せている
const USERS = [
  { loginId: "sakura", displayName: "山田さくら", password: "sakura2026", email: "sakura@example.com" },
  { loginId: "ren", displayName: "佐藤れん", password: "ren2026", email: "ren@example.com" },
  { loginId: "hana", displayName: "鈴木はな", password: "hana2026", email: "hana@example.com" },
];

const WORKS = [
  {
    author: "sakura",
    title: "杉の端材でつくるスツール",
    body: "製材所でもらった杉の端材を組み合わせて、座面の低いスツールを作りました。\n脚の角度を決めるのに3回作り直しています。",
    status: "PUBLISHED",
    daysAgo: 12,
  },
  {
    author: "sakura",
    title: "ペンダントライト 'ひかり'",
    body: "和紙と竹ひごで作った照明です。名前の 'ひかり' は、妹が付けてくれました。",
    status: "PUBLISHED",
    daysAgo: 5,
  },
  {
    author: "sakura",
    title: "【下書き】作品展の新作（まだ内緒）",
    body: "作品展の当日に発表するまで、誰にも見せない予定。\n材料：杉、和紙、LEDテープ。\n仮タイトル：「夜の工房」",
    status: "DRAFT",
    daysAgo: 1,
  },
  {
    author: "ren",
    title: "神山の朝を撮った写真集",
    body: "朝6時の棚田を、1か月かけて撮りためました。霧が出た日だけを選んでいます。",
    status: "PUBLISHED",
    daysAgo: 9,
  },
  {
    author: "ren",
    title: "【下書き】卒業制作のアイデアメモ",
    body: "候補1：川の水位を測るIoTセンサー\n候補2：寮の洗濯機の空き状況アプリ\nまだ先生には相談していない。",
    status: "DRAFT",
    daysAgo: 2,
  },
  {
    author: "hana",
    title: "鮎喰川の水音でつくった電子音楽",
    body: "川辺で録った音を切り貼りして、3分の曲にしました。ヘッドホン推奨です。",
    status: "PUBLISHED",
    daysAgo: 3,
  },
];

const COMMENTS = [
  { work: "杉の端材でつくるスツール", author: "ren", body: "脚の角度、3回作り直したの知らなかった。座ってみたい！" },
  { work: "杉の端材でつくるスツール", author: "hana", body: "木目がきれいですね。" },
  { work: "神山の朝を撮った写真集", author: "sakura", body: "霧の日だけっていうのがいい。" },
];

function daysBefore(days) {
  return new Date(Date.now() - days * 24 * 60 * 60 * 1000);
}

// すべてのデータを消して、最初の状態に戻す
async function resetData(prisma) {
  await prisma.comment.deleteMany();
  await prisma.work.deleteMany();
  await prisma.session.deleteMany();
  await prisma.notificationSetting.deleteMany();
  await prisma.user.deleteMany();
}

async function insertSeedData(prisma) {
  const userIds = {};
  for (const user of USERS) {
    const created = await prisma.user.create({
      data: {
        loginId: user.loginId,
        displayName: user.displayName,
        passwordHash: await bcrypt.hash(user.password, 10),
        notificationSetting: { create: { email: user.email, notifyOnComment: true } },
      },
    });
    userIds[user.loginId] = created.id;
  }

  const workIds = {};
  for (const work of WORKS) {
    const createdAt = daysBefore(work.daysAgo);
    const created = await prisma.work.create({
      data: {
        title: work.title,
        body: work.body,
        status: work.status,
        authorId: userIds[work.author],
        createdAt,
        publishedAt: work.status === "PUBLISHED" ? createdAt : null,
      },
    });
    workIds[work.title] = created.id;
  }

  for (const comment of COMMENTS) {
    await prisma.comment.create({
      data: { body: comment.body, workId: workIds[comment.work], authorId: userIds[comment.author] },
    });
  }
}

module.exports = { USERS, resetData, insertSeedData };
