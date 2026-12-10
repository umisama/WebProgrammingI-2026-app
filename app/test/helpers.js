const request = require("supertest");
const app = require("../app");
const prisma = require("../lib/prisma");
const { insertSeedData, resetData } = require("../prisma/seed-data");

// テストのたびに、初期データだけが入った状態に戻す
async function resetToSeed() {
  await resetData(prisma);
  await insertSeedData(prisma);
}

// ログイン済みのエージェントを返す。Cookie を覚えて次のリクエストに付けてくれる
async function loginAs(loginId, password) {
  const agent = request.agent(app);
  await agent.post("/login").type("form").send({ loginId, password }).expect(302);
  return agent;
}

function findWorkByTitle(title) {
  return prisma.work.findFirstOrThrow({ where: { title } });
}

module.exports = { app, prisma, resetToSeed, loginAs, findWorkByTitle };
