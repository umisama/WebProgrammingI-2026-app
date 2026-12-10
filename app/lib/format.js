// テンプレートから使う整形用の関数

// 日時を「2026/12/11 10:45」の形にする
function formatDate(value) {
  if (!value) {
    return "";
  }
  return new Date(value).toLocaleString("ja-JP", {
    timeZone: "Asia/Tokyo",
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const PREVIEW_LENGTH = 80;

// コメントのプレビュー用の HTML を作る。**太字** と改行に対応し、長いものは省略する
function formatPreview(text) {
  const short = text.length > PREVIEW_LENGTH ? `${text.slice(0, PREVIEW_LENGTH)}…` : text;
  return short
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br>");
}

module.exports = { formatDate, formatPreview };
