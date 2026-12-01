/**
 * Backend cho web Xây Kênh. Dán file này vào Google Apps Script của 1 Google Sheet.
 * Sau khi dán vào Apps Script, sửa dòng ADMIN_KEY bên dưới thành mật khẩu của bạn.
 * (Chỉ sửa trong Apps Script, đừng sửa trên GitHub vì repo ai cũng xem được.)
 *
 * Sheet "Channels": id | time | name | url | platform | note | status
 * status: pending (chờ duyệt) | approved (đã duyệt) | rejected (từ chối)
 */
const ADMIN_KEY = "DOI_MAT_KHAU_O_DAY"; // 👈 SỬA DÒNG NÀY thành mật khẩu của bạn

const SHEET = "Channels";
const HEAD = ["id", "time", "name", "url", "platform", "note", "status"];
const MAX_PENDING = 300; // chống spam: quá số này thì tạm ngưng nhận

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
  const values = sheet_().getDataRange().getValues();
  return values.slice(1).map((r, i) => {
    const o = { row: i + 2 };
    HEAD.forEach((h, j) => (o[h] = r[j] instanceof Date ? r[j].toISOString() : String(r[j])));
    return o;
  });
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function isAdmin_(key) {
  const real = PropertiesService.getScriptProperties().getProperty("ADMIN_KEY") || ADMIN_KEY;
  // Chưa đổi mật khẩu mặc định thì khóa luôn, tránh người khác đoán được
  return Boolean(real) && real !== "DOI_MAT_KHAU_O_DAY" && key === real;
}

function cleanUrl_(u) {
  u = String(u || "").trim();
  return /^https?:\/\/[^\s]+$/i.test(u) && u.length <= 300 ? u : "";
}

function normUrl_(u) {
  return u.toLowerCase().replace(/^https?:\/\/(www\.|m\.)?/, "").replace(/[?#].*$/, "").replace(/\/+$/, "");
}

const pub_ = (r) => ({ id: r.id, name: r.name, url: r.url, platform: r.platform, note: r.note, time: r.time });

function doGet(e) {
  const p = e.parameter || {};
  if (p.action === "admin") {
    if (!isAdmin_(p.key)) return json_({ ok: false, error: "Sai mật khẩu" });
    return json_({ ok: true, items: rows_().map((r) => ({ ...pub_(r), status: r.status })).reverse() });
  }
  // Mặc định: danh sách đã duyệt, mới nhất lên trước
  return json_({ ok: true, items: rows_().filter((r) => r.status === "approved").map(pub_).reverse() });
}

function doPost(e) {
  let body = {};
  try { body = JSON.parse(e.postData.contents); } catch (err) { return json_({ ok: false, error: "Dữ liệu sai" }); }

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = sheet_();
    const all = rows_();

    if (body.action === "submit") {
      const name = String(body.name || "").trim().slice(0, 80);
      const url = cleanUrl_(body.url);
      const note = String(body.note || "").trim().slice(0, 150);
      const platform = String(body.platform || "").trim().slice(0, 20);
      if (!name || !url) return json_({ ok: false, error: "Thiếu tên hoặc link kênh" });
      const n = normUrl_(url);
      const dup = all.find((r) => normUrl_(r.url) === n && r.status !== "rejected");
      if (dup) return json_({ ok: false, error: dup.status === "approved" ? "Kênh này có trong danh sách rồi" : "Kênh này đang chờ duyệt rồi" });
      if (all.filter((r) => r.status === "pending").length >= MAX_PENDING)
        return json_({ ok: false, error: "Đang có nhiều kênh chờ duyệt, thử lại sau nhé" });
      // Thêm dấu ' để Sheet không hiểu nhầm thành công thức
      const safe = (s) => (/^[=+\-@]/.test(s) ? "'" + s : s);
      sh.appendRow([Utilities.getUuid().slice(0, 8), new Date(), safe(name), url, safe(platform), safe(note), "pending"]);
      return json_({ ok: true });
    }

    // Các thao tác còn lại chỉ admin làm được
    if (!isAdmin_(body.key)) return json_({ ok: false, error: "Sai mật khẩu" });
    const r = all.find((x) => x.id === String(body.id));
    if (!r) return json_({ ok: false, error: "Không tìm thấy kênh" });
    const col = HEAD.indexOf("status") + 1;
    if (body.action === "approve") sh.getRange(r.row, col).setValue("approved");
    else if (body.action === "reject") sh.getRange(r.row, col).setValue("rejected");
    else if (body.action === "delete") sh.deleteRow(r.row);
    else return json_({ ok: false, error: "Thao tác không hợp lệ" });
    return json_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}
