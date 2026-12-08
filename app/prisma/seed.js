// 初期データを入れる。
//   node prisma/seed.js            … 今のデータを消して入れ直す
//   node prisma/seed.js --if-empty … データが空のときだけ入れる（起動時に使う）
import { prisma } from "../src/db.js";
import { insertSeedData, resetData } from "./seed-data.js";

const onlyIfEmpty = process.argv.includes("--if-empty");

if (onlyIfEmpty && (await prisma.user.count()) > 0) {
  console.log("[seed] データがあるので、初期データは入れません");
} else {
  await resetData(prisma);
  await insertSeedData(prisma);
  console.log("[seed] 初期データを入れました");
}
await prisma.$disconnect();
