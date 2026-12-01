# XayKenh

Trang web tĩnh để anh em xây kênh vào tương tác chéo (follow, like, comment) cho nhau.
Chạy trên GitHub Pages: https://duykhang-bit.github.io/XayKenh/

## Bật GitHub Pages

Repo > **Settings** > **Pages** > Source: `Deploy from a branch` > Branch: `main` / `(root)` > Save.
Chờ khoảng 1 phút là có link.

## Thêm kênh (tự động)

Người ta bấm **Thêm kênh của bạn**, điền tên + link, bấm **Gửi** là kênh hiện liền. Chỉ thêm được, không ai xóa được kênh người khác.
Gỡ kênh: xóa dòng đó trong Google Sheet.

Cài 1 lần:
1. Mở https://sheets.new
2. **Tiện ích mở rộng > Apps Script**, xóa code mẫu, dán `apps-script/Code.gs`, Lưu.
3. **Triển khai > Tùy chọn triển khai mới > Ứng dụng web**, quyền truy cập **Bất kỳ ai** > Triển khai > Cho phép.
4. Dán link `/exec` vào `API_URL` trong `config.js`.

Kênh admin ghim đầu danh sách nằm trong `channels.json`.

## Chạy thử trên máy

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```
