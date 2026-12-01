// Cấu hình site. Chỉ cần sửa file này.
window.XAYKENH_CONFIG = {
  // Đăng ký kênh ngay trên web: dữ liệu được gửi ngầm vào Google Form của admin.
  // FORM_ACTION có dạng: https://docs.google.com/forms/d/e/XXXX/formResponse
  // ENTRY: mã "entry.xxxxx" của từng câu hỏi trong Form.
  // Để trống FORM_ACTION thì nút đăng ký sẽ mở trang admin để nhắn tin.
  FORM_ACTION: "",
  ENTRY: { name: "", url: "", platform: "", note: "" },

  // Link CSV của Google Sheet chứa câu trả lời Form
  // (Sheet > Tệp > Chia sẻ > Công bố lên web > chọn sheet > CSV).
  SHEET_CSV_URL: "",

  // Trang của admin (dùng khi chưa cấu hình Form).
  ADMIN_URL: "https://www.facebook.com/nhat.ky.trade.crypto",
  MESSENGER_URL: "https://m.me/nhat.ky.trade.crypto",
};
