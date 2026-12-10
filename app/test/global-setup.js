const { execSync } = require("child_process");

// テスト用データベースのテーブルを、最新のスキーマで作り直す
module.exports = function setup() {
  execSync("prisma migrate reset --force", {
    env: { ...process.env, DATABASE_URL: process.env.TEST_DATABASE_URL },
    stdio: "ignore",
  });
};
