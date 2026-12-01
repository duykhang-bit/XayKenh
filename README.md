# XayKenh

Trang web tĩnh để anh em xây kênh vào tương tác chéo (follow, like, comment) cho nhau.
Chạy trên GitHub Pages: https://duykhang-bit.github.io/XayKenh/

## Bật GitHub Pages

Repo > **Settings** > **Pages** > Source: `Deploy from a branch` > Branch: `main` / `(root)` > Save.
Chờ khoảng 1 phút là có link.

## Thêm kênh

Có 2 cách, dùng một hoặc cả hai.

### Cách 1: Sửa `channels.json` (admin tự thêm)

```json
{ "name": "Tên kênh", "url": "https://...", "platform": "Facebook", "note": "Mô tả ngắn", "date": "2025-12-01" }
```

### Cách 2: Mọi người tự gửi, admin duyệt ở trang `admin.html`

Kênh gửi lên được lưu vào Google Sheet của admin với trạng thái "chờ duyệt". Người khác chỉ thêm được, không xóa hay sửa được kênh người khác.

1. Tạo 1 Google Sheet mới (sheets.new).
2. **Tiện ích mở rộng > Apps Script**. Xóa code mẫu, dán toàn bộ `apps-script/Code.gs`, bấm Lưu.
3. **Cài đặt dự án (bánh răng) > Thuộc tính tập lệnh > Thêm**: tên `ADMIN_KEY`, giá trị là mật khẩu admin.
4. **Triển khai > Tùy chọn triển khai mới > Ứng dụng web**: Thực thi với tư cách **Tôi**, Ai có quyền truy cập **Bất kỳ ai**. Cấp quyền khi Google hỏi.
5. Copy link Web App (đuôi `/exec`) dán vào `API_URL` trong `config.js`, commit và push.

Trang duyệt: `https://duykhang-bit.github.io/XayKenh/admin.html` (nhập mật khẩu ở bước 3).

Sửa `Code.gs` xong phải **Triển khai > Quản lý > Chỉnh sửa > Phiên bản mới** thì mới có hiệu lực.

## Chạy thử trên máy

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```
