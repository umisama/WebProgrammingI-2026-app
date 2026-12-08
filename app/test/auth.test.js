import { beforeEach, describe, expect, it } from "vitest";
import request from "supertest";
import { app, loginAs, resetToSeed } from "./helpers.js";

beforeEach(resetToSeed);

describe("ログイン", () => {
  it("正しいパスワードならログインでき、Cookie にセッションIDが入ってトップに移る", async () => {
    const res = await request(app)
      .post("/login")
      .type("form")
      .send({ loginId: "sakura", password: "sakura2026" })
      .expect(302);

    expect(res.headers.location).toBe("/");
    expect(res.headers["set-cookie"][0]).toMatch(/^sid=/);
  });

  it("パスワードが違えばログインできない", async () => {
    const res = await request(app)
      .post("/login")
      .type("form")
      .send({ loginId: "sakura", password: "wrong-password" })
      .expect(401);

    expect(res.headers["set-cookie"]).toBeUndefined();
    expect(res.text).toContain("ログインIDかパスワードが違います");
  });

  it("ログイン後は、ヘッダーに自分の名前が出る", async () => {
    const agent = await loginAs("sakura", "sakura2026");
    const res = await agent.get("/").expect(200);

    expect(res.text).toContain("山田さくら さん");
  });

  it("ログインしていなければ、マイページはログイン画面に移る", async () => {
    const res = await request(app).get("/me").expect(302);
    expect(res.headers.location).toBe("/login");
  });
});
