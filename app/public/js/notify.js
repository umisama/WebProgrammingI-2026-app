// 通知設定の「テスト通知を送る」ボタン。
// ブラウザから模擬通知サービスに、テスト通知を直接送る
const button = document.getElementById("send-test");
const result = document.getElementById("test-result");

button.addEventListener("click", async () => {
  const { notifyUrl, notifyKey } = document.body.dataset;
  const email = document.querySelector('input[name="email"]').value;
  result.textContent = "";
  try {
    const res = await fetch(`${notifyUrl}/api/send`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${notifyKey}`,
      },
      body: JSON.stringify({
        to: email,
        subject: "テスト通知",
        text: "通知設定の確認のために送ったテスト通知です。",
      }),
    });
    if (!res.ok) {
      throw new Error(`テスト通知を送れませんでした（${res.status}）`);
    }
    result.textContent = `テスト通知を送りました。模擬通知サービス（${notifyUrl}）で確認できます。`;
  } catch (error) {
    result.textContent = error.message;
  }
});
