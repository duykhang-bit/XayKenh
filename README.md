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

### Cách 2: Google Form (mọi người tự đăng ký, không cần GitHub)

1. Tạo Google Form với các câu hỏi: **Tên kênh**, **Link kênh**, **Nền tảng** (Facebook/TikTok/YouTube...), **Ghi chú**.
2. Trong Form > tab **Câu trả lời** > **Liên kết với Trang tính**.
3. Trong Sheet: **Tệp > Chia sẻ > Công bố lên web** > chọn sheet câu trả lời > định dạng **CSV** > Công bố. Copy link.
4. Mở `config.js`, điền:
   - `FORM_URL`: link Form (nút Gửi > biểu tượng link).
   - `SHEET_CSV_URL`: link CSV vừa copy.
5. Commit và push. Người đăng ký xong sẽ hiện trên web sau vài phút (Google cache CSV khoảng 5 phút).

Kênh có link trùng sẽ chỉ hiện một lần. Muốn gỡ kênh nào thì xóa dòng đó trong Sheet.

## Chạy thử trên máy

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```
