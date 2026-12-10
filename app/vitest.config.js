const { defineConfig } = require("vitest/config");

module.exports = defineConfig({
  test: {
    // describe・it・expect などを、require しなくても使えるようにする
    globals: true,
    // テストは本番用とは別のデータベース（app_test）で動かす
    env: {
      DATABASE_URL: process.env.TEST_DATABASE_URL,
      NOTIFY_URL: "",
      LOG_QUERIES: "off",
      LOG_REQUESTS: "off",
    },
    globalSetup: "./test/global-setup.js",
    // 同じデータベースを使うので、テストファイルは 1 つずつ順番に動かす
    fileParallelism: false,
  },
});
