const { PrismaClient } = require("@prisma/client");
const { PrismaPg } = require("@prisma/adapter-pg");

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

const prisma = new PrismaClient({
  adapter,
  log: [{ emit: "event", level: "query" }],
});

// DB に流れた SQL をターミナルに出す。$1, $2 … の中身は params に出る
if (process.env.LOG_QUERIES !== "off") {
  prisma.$on("query", (event) => {
    console.log(`[db]  ${event.query}`);
    if (event.params !== "[]") {
      console.log(`[db]    params: ${event.params}`);
    }
  });
}

module.exports = prisma;
