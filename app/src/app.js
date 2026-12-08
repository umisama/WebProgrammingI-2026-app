import path from "node:path";
import express from "express";
import cookieParser from "cookie-parser";
import { loadUser } from "./auth.js";
import { clientConfig } from "./config.js";
import { formatDate, formatPreview } from "./format.js";
import { requestLogger } from "./logger.js";
import { authRouter } from "./routes/auth.js";
import { worksRouter } from "./routes/works.js";
import { meRouter } from "./routes/me.js";
import { settingsRouter } from "./routes/settings.js";

const ROOT = path.resolve(import.meta.dirname, "..");

export function createApp() {
  const app = express();

  app.set("view engine", "ejs");
  app.set("views", path.join(ROOT, "views"));

  // テンプレートのどこからでも使えるもの
  app.locals.config = clientConfig;
  app.locals.formatDate = formatDate;
  app.locals.formatPreview = formatPreview;

  // CSS や画面用の JS は public/ からそのまま返す
  app.use(express.static(path.join(ROOT, "public")));

  app.use(express.urlencoded({ extended: false }));
  app.use(cookieParser());
  app.use(loadUser);
  if (process.env.LOG_REQUESTS !== "off") {
    app.use(requestLogger);
  }

  app.use(authRouter);
  app.use(worksRouter);
  app.use(meRouter);
  app.use(settingsRouter);

  app.use((req, res) => {
    res.status(404).render("error", { message: "ページが見つかりません" });
  });

  app.use((error, req, res, next) => {
    console.error(error);
    res.status(500).render("error", { message: "サーバーでエラーが起きました" });
  });

  return app;
}
