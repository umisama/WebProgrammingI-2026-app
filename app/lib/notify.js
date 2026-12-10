// 模擬通知サービス（notify コンテナ）に、メール通知の送信を頼む
async function sendNotification({ to, subject, text }) {
  if (!process.env.NOTIFY_URL) {
    return;
  }
  try {
    const res = await fetch(`${process.env.NOTIFY_URL}/api/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.NOTIFY_API_KEY}`,
      },
      body: JSON.stringify({ to, subject, text }),
    });
    if (!res.ok) {
      console.warn(`[app] 通知の送信に失敗しました（${res.status}）`);
    }
  } catch (error) {
    // 通知が送れなくても、コメントの投稿自体は成功させる
    console.warn(`[app] 通知サービスにつながりません: ${error.message}`);
  }
}

module.exports = { sendNotification };
