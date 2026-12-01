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

### Cách 2: Mọi người tự thêm ngay trên web

Dữ liệu gửi vào Google Form của admin (chỉ thêm được, không ai xóa được kênh người khác).

1. Tạo Google Form với 4 câu hỏi dạng trả lời ngắn: **Tên kênh**, **Link kênh**, **Nền tảng**, **Ghi chú**.
2. Form > tab **Câu trả lời** > **Liên kết với Trang tính**.
3. Sheet > **Tệp > Chia sẻ > Công bố lên web** > chọn sheet câu trả lời > **CSV** > Công bố.
4. Điền vào `config.js`: `FORM_ACTION` (link form đổi `viewform` thành `formResponse`), mã `entry.xxx` của từng câu, và `SHEET_CSV_URL`.

Muốn gỡ kênh thì admin xóa dòng trong Sheet.

## Chạy thử trên máy

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```
