import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, findWorkByTitle, loginAs, prisma, resetToSeed } from "./helpers.js";

beforeEach(resetToSeed);

describe("作品の一覧", () => {
  it("下書きは一覧に出てこない", async () => {
    const res = await request(app).get("/").expect(200);

    expect(res.text).not.toContain("【下書き】作品展の新作（まだ内緒）");
  });
});

describe("作品の詳細", () => {
  it("公開中の作品は、ログインしていなくても読める", async () => {
    const work = await findWorkByTitle("神山の朝を撮った写真集");
    const res = await request(app).get(`/works/${work.id}`).expect(200);

    expect(res.text).toContain("神山の朝を撮った写真集");
  });

  it("存在しない作品は 404", async () => {
    await request(app).get("/works/999999").expect(404);
  });
});

describe("作品の投稿", () => {
  it("ログインしていなければ投稿できず、ログイン画面に移る", async () => {
    const res = await request(app)
      .post("/works")
      .type("form")
      .send({ title: "テスト作品", body: "本文", status: "PUBLISHED" })
      .expect(302);

    expect(res.headers.location).toBe("/login");
    expect(await prisma.work.count({ where: { title: "テスト作品" } })).toBe(0);
  });

  it("ログインしていれば投稿でき、公開すると一覧に出る", async () => {
    const agent = await loginAs("hana", "hana2026");
    await agent
      .post("/works")
      .type("form")
      .send({ title: "テスト作品", body: "本文", status: "PUBLISHED" })
      .expect(302);

    const res = await request(app).get("/").expect(200);
    expect(res.text).toContain("テスト作品");
  });

  it("タイトルが空なら 400 で、保存されない", async () => {
    const agent = await loginAs("hana", "hana2026");
    const before = await prisma.work.count();
    await agent.post("/works").type("form").send({ title: "", body: "本文" }).expect(400);

    expect(await prisma.work.count()).toBe(before);
  });
});
