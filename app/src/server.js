import { createApp } from "./app.js";

const PORT = 3000;

createApp().listen(PORT, () => {
  console.log(`[app] http://localhost:${PORT} で待ち受けています`);
});
