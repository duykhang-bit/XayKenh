# XayKenh

Trang web tĩnh để anh em xây kênh vào tương tác chéo (follow, like, comment) cho nhau.
Chạy trên GitHub Pages: https://duykhang-bit.github.io/XayKenh/

## Bật GitHub Pages

Repo > **Settings** > **Pages** > Source: `Deploy from a branch` > Branch: `main` / `(root)` > Save.
Chờ khoảng 1 phút là có link.

## Thêm kênh (admin duyệt)

1. Người ta bấm **Thêm kênh của bạn** trên web, điền tên + link, bấm **Gửi**. Web copy sẵn tin nhắn và mở Messenger của admin, họ dán vào gửi.
2. Tin nhắn có 1 dòng cuối dạng `{"name":"...","url":"...",...},`.
3. Admin muốn duyệt thì mở https://github.com/duykhang-bit/XayKenh/edit/main/channels.json, dán dòng đó **ngay dưới dấu `[` ở dòng đầu tiên**, bấm **Commit changes**. Khoảng 1 phút sau kênh hiện trên web.

Gỡ kênh: mở link trên, xóa đoạn `{ ... },` của kênh đó, Commit.

## Chạy thử trên máy

```bash
python3 -m http.server 8000
# mở http://localhost:8000
```
