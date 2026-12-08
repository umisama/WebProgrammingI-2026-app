import request from "supertest";
import { createApp } from "../src/app.js";
import { prisma } from "../src/db.js";
import { insertSeedData, resetData } from "../prisma/seed-data.js";

export const app = createApp();
export { prisma };

// テストのたびに、初期データだけが入った状態に戻す
export async function resetToSeed() {
  await resetData(prisma);
  await insertSeedData(prisma);
}

// ログイン済みのエージェントを返す。Cookie を覚えて次のリクエストに付けてくれる
export async function loginAs(loginId, password) {
  const agent = request.agent(app);
  await agent.post("/login").type("form").send({ loginId, password }).expect(302);
  return agent;
}

export function findWorkByTitle(title) {
  return prisma.work.findFirstOrThrow({ where: { title } });
}
