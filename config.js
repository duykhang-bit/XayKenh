// Cấu hình site. Chỉ cần sửa file này.
window.XAYKENH_CONFIG = {
  // Link Google Form để mọi người tự đăng ký kênh (không cần tài khoản GitHub).
  // Để trống "" thì nút "Đăng ký kênh" sẽ mở trang của admin để nhắn tin.
  FORM_URL: "",

  // Link CSV của Google Sheet chứa câu trả lời Form
  // (Sheet > Tệp > Chia sẻ > Công bố lên web > chọn sheet > CSV).
  // Để trống "" thì site chỉ đọc danh sách trong channels.json.
  SHEET_CSV_URL: "",

  // Trang của admin (dùng khi chưa có FORM_URL).
  ADMIN_URL: "https://www.facebook.com/share/1HB6Si87tH/?mibextid=wwXIfr",
};
