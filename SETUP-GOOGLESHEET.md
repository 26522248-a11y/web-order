# Hướng dẫn: ghi đơn tự động vào Google Sheet

Mục tiêu: mỗi đơn khách đặt trên web tự động thêm 1 dòng vào Google Sheet; khi SePay báo tiền vào, dòng đó tự chuyển sang **PAID**.

Bạn cần: tài khoản Google, quyền sửa project **vicorp-order** trên Vercel.

---

## Phần A — Tạo Google Sheet + Apps Script

1. Mở https://sheets.new để tạo Google Sheet mới. Đặt tên tuỳ ý, ví dụ **Vicorp Orders**.
2. Trên thanh menu của Sheet: **Extensions → Apps Script**. Một tab soạn code mở ra.
3. Trong file `Code.gs`, xoá hết code mẫu (`function myFunction() {...}`).
4. Mở file `google-apps-script.gs` trong thư mục `web-order`, copy **toàn bộ** nội dung, dán vào `Code.gs`.
5. Bấm **Ctrl + S** (hoặc biểu tượng 💾) để lưu. Đổi tên project thành `Vicorp Order Sheet` nếu muốn.
6. Bấm **Deploy → New deployment**.
7. Bấm biểu tượng bánh răng ⚙ cạnh chữ *Select type* → chọn **Web app**.
8. Điền:
   - **Description**: `Vicorp Order Sheet`
   - **Execute as**: `Me` (chính tài khoản Google của bạn)
   - **Who has access**: `Anyone` ← bắt buộc, nếu chọn "Anyone with Google account" server sẽ không gọi được
9. Bấm **Deploy**. Google hiện bảng xin quyền:
   - **Authorize access** → chọn tài khoản Google
   - Nếu thấy "Google hasn't verified this app": bấm **Advanced → Go to Vicorp Order Sheet (unsafe) → Allow**
10. Copy **Web app URL** ở bước cuối. Dạng:
    `https://script.google.com/macros/s/AKfycb.../exec`
11. Kiểm tra nhanh: mở URL đó bằng trình duyệt (nên thử cả tab ẩn danh) → phải thấy `{"ok":true,"service":"vicorp-order-sheet"}`.
    Nếu thấy trang đăng nhập Google → quay lại bước 8, đổi *Who has access* thành **Anyone** rồi Deploy lại.

---

## Phần B — Gắn URL vào Vercel

12. Vào https://vercel.com → project **vicorp-order** → tab **Settings** → **Environment Variables**.
13. Bấm **Add New** (hoặc **Create**):
    - **Key**: `GOOGLE_SHEET_WEBHOOK_URL`
    - **Value**: dán Web app URL ở bước 10
    - **Environments**: tick **Production** (nên tick cả **Preview**)
14. Bấm **Save**.
15. Vào tab **Deployments** → deployment mới nhất → menu **⋯** → **Redeploy** (biến môi trường chỉ có hiệu lực sau khi deploy lại).
16. Kiểm tra: đặt thử 1 đơn trên web. Mở Sheet → sheet **Orders** phải tự xuất hiện (kèm hàng tiêu đề) và có 1 dòng mới với Trạng thái `PENDING`.
17. Thanh toán thử bằng VietQR: khi SePay báo tiền vào, dòng đó tự đổi thành `PAID` và cột **Trả tiền lúc** có giờ nhận.

---

## Lưu ý quan trọng về đơn PayPal (khách nước ngoài)

- Đơn PayPal **không tự xác nhận** — PayPal không gửi webhook về hệ thống này.
- Khi có đơn PayPal, admin nhận **Telegram** ngay: `🌍 ĐƠN MỚI — PAYPAL (EN)` kèm mã đơn, USD, links, liên hệ.
- Admin vào hộp thư PayPal **nguyenxuanvi.0403.08@gmail.com**, kiểm tra đã nhận đúng số tiền chưa.
- Nhận tiền xong → mở Sheet, tìm dòng theo **Mã đơn**, tự sửa **Trạng thái** từ `PENDING` → `PAID`.
- Nếu sau này muốn tự động hoàn toàn: dùng PayPal IPN/webhook hoặc chuyển sang Stripe — cần viết thêm code, không nằm trong bản này.

---

## Khi cần sửa code Apps Script

- Sửa trong `Code.gs` → **Ctrl + S** → **Deploy → Manage deployments** → chọn deployment đang dùng → bút ✏️ **Edit** → **Version: New version** → **Deploy**.
- Làm đúng như vậy thì **Web app URL không đổi**, không phải sửa lại Vercel.
- Nếu bấm *New deployment* lần nữa, bạn sẽ có URL mới và phải cập nhật lại `GOOGLE_SHEET_WEBHOOK_URL`.

## Không thấy đơn trong Sheet?

1. Kiểm tra env `GOOGLE_SHEET_WEBHOOK_URL` đã lưu đúng và đã **Redeploy** chưa.
2. Mở lại Web app URL: phải trả `{"ok":true...}`. Nếu không, Deploy lại với *Who has access: Anyone*.
3. Trong Apps Script: **Executions** (biểu tượng đồng hồ bên trái) → xem lỗi của lần chạy gần nhất.
4. Trong Vercel: **Logs** của hàm `/api/create-order` → tìm dòng `sendSheet error`.
5. Sheet phải tên đúng **Orders** (script tự tạo nếu chưa có, nhưng đừng đổi tên sheet).
