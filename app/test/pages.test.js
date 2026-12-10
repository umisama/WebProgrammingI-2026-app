const request = require("supertest");
const { app, resetToSeed } = require("./helpers");

beforeEach(resetToSeed);

describe("トップページ（作品一覧）", () => {
  it("見出しが表示される", async () => {
    const res = await request(app).get("/").expect(200);

    expect(res.text).toContain("<h1>みんなの作品</h1>");
  });

  it("公開中の作品のタイトルと作者名が並ぶ", async () => {
    const res = await request(app).get("/").expect(200);

    expect(res.text).toContain("杉の端材でつくるスツール");
    expect(res.text).toContain("山田さくら");
  });
});
