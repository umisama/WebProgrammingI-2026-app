const prisma = require("./prisma");

const SESSION_COOKIE = "sid";
const SESSION_DAYS = 7;

// Cookie のセッション ID から、ログイン中の利用者を req.user に入れる。
// テンプレートからも user で読めるように、res.locals にも入れる
async function loadUser(req, res, next) {
  req.user = null;
  const sessionId = req.cookies[SESSION_COOKIE];
  if (sessionId) {
    const session = await prisma.session.findUnique({
      where: { id: sessionId },
      include: { user: true },
    });
    if (session && session.expiresAt > new Date()) {
      req.user = session.user;
    }
  }
  res.locals.user = req.user;
  next();
}

// ログインしていなければ、ログイン画面に移す
function requireLogin(req, res, next) {
  if (!req.user) {
    return res.redirect("/login");
  }
  next();
}

module.exports = { SESSION_COOKIE, SESSION_DAYS, loadUser, requireLogin };
