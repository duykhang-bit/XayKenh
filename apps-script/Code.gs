/**
 * Lưu kênh cho web Xây Kênh vào Google Sheet. Kênh gửi lên được duyệt tự động.
 * Người gửi chỉ THÊM được, không xóa/sửa được kênh người khác.
 * Muốn gỡ kênh: xóa dòng đó trong Google Sheet.
 */
const SHEET = "Channels";
const HEAD = ["time", "name", "url", "platform", "note"];
const MAX_ROWS = 5000; // chống spam

function sheet_() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sh = ss.getSheetByName(SHEET);
  if (!sh) {
    sh = ss.insertSheet(SHEET);
    sh.appendRow(HEAD);
    sh.setFrozenRows(1);
  }
  return sh;
}

function rows_() {
  return sheet_().getDataRange().getValues().slice(1).map((r) => ({
    name: String(r[1]), url: String(r[2]), platform: String(r[3]), note: String(r[4]),
  }));
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function normUrl_(u) {
  return u.toLowerCase().replace(/^https?:\/\/(www\.|m\.)?/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
}

// Danh sách kênh, mới nhất lên trước
function doGet() {
  return json_({ ok: true, items: rows_().filter((r) => r.name && r.url).reverse() });
}

// Thêm kênh
function doPost(e) {
  let b = {};
  try { b = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: "Dữ liệu sai" }); }
  const name = String(b.name || "").trim().slice(0, 80);
  const url = String(b.url || "").trim();
  const note = String(b.note || "").trim().slice(0, 150);
  const platform = String(b.platform || "").trim().slice(0, 20);
  if (!name) return json_({ ok: false, error: "Nhập tên kênh nhé" });
  if (!/^https?:\/\/\S+$/i.test(url) || url.length > 300) return json_({ ok: false, error: "Link kênh chưa đúng" });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const all = rows_();
    const n = normUrl_(url);
    if (all.some((r) => normUrl_(r.url) === n)) return json_({ ok: false, error: "Kênh này có trong danh sách rồi" });
    if (all.length >= MAX_ROWS) return json_({ ok: false, error: "Danh sách đầy, báo admin nhé" });
    // Thêm dấu ' để Sheet không hiểu nhầm thành công thức
    const safe = (s) => (/^[=+\-@]/.test(s) ? "'" + s : s);
    sheet_().appendRow([new Date(), safe(name), url, safe(platform), safe(note)]);
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
