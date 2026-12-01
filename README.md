# Vicorp Review (`web-order`)

Website đặt đơn dịch vụ đánh giá 5 sao, xử lý đánh giá xấu & gói SEO địa phương tự động — **Vicorp Review**

🌐 Live: **https://vicorp-order.vercel.app**

## Tính năng nổi bật

- **Giao diện Song ngữ VI / EN & Sáng / Tối (Light / Dark Mode)** — tự động nhận diện ngôn ngữ trình duyệt, chuyển đổi mượt mà không tải lại trang.
- **Công cụ tính số sao Google Maps trực tiếp (Star Rating Calculator)** — kéo thanh trượt xem chính xác cần bao nhiêu đánh giá 5★ để lên 4.5★ / 4.7★ / 4.8★ / 4.9★ và áp dụng 1 chạm vào giỏ hàng.
- **Bảng giá minh bạch & Đặt trực tiếp 3 nhóm dịch vụ**:
  - ⭐ **Đánh giá 5 sao**: Google Việt Nam, Google Quốc Tế, TripAdvisor, Yelp (hỗ trợ nội dung tự động theo ngành nghề hoặc dán kịch bản review tuỳ chỉnh trực tiếp).
  - 🛡️ **Xoá đánh giá xấu**: Google Maps, TripAdvisor, Yelp (Tiêu chuẩn 4–5 ngày / Khẩn cấp 1–2 ngày).
  - 🚀 **Gói SEO & Hunting khách hàng hàng tháng**: Gói Cơ Bản (799k/tháng) & Gói Toàn Diện (1.299k/tháng) đặt & thanh toán trực tuyến.
- **Thanh toán VietQR tự xác nhận 5 giây (SePay HMAC Webhook) & PayPal Quốc Tế (USD)** — hỗ trợ tải ảnh QR 1 chạm & sao chép nhanh STK / số tiền / nội dung CK.
- **Tra cứu tiến độ đơn hàng trực tuyến (`Order Tracker`)** — lưu lịch sử đơn trên trình duyệt và kiểm tra trạng thái thực tế từ Redis trong 30 ngày.
- **Bảo mật giá phía Server (`api/_lib.js`)** — tính toán và xác thực lại đơn giá phía backend, chống can thiệp giá từ client.
- **Đồng bộ Telegram Admin + Google Sheets tự động**.

## Cấu trúc thư mục

```text
web-order/
├── index.html                # Giao diện chính + SEO JSON-LD Schema
├── styles.css                # Zero-runtime Design System CSS (Light/Dark + Responsive)
├── app.js                    # Logic máy tính sao, cấu hình đơn, thanh toán & tra cứu đơn
├── vercel.json               # Security & caching headers cho Vercel
├── favicon.svg
├── og-image.png
├── apple-touch-icon.png
├── google-apps-script.gs     # Webhook đồng bộ Google Sheet tự động
└── api/
    ├── _lib.js               # Canonical pricing + Helper Upstash Redis, Telegram, Sheet
    ├── create-order.js       # Xác thực giá & khởi tạo đơn hàng
    ├── order-status.js       # API polling & tra cứu trạng thái đơn
    └── sepay-webhook.js      # Xác thực HMAC SePay & tự động duyệt PAID (web & bot)
```

## Biến môi trường trên Vercel

| Biến | Ý nghĩa |
|------|---------|
| `TG_TOKEN` | Bot token Telegram nhận thông báo đơn |
| `TG_CHAT_ID` | Chat ID admin |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST Token |
| `SEPAY_WEBHOOK_SECRET` | Secret HMAC xác thực webhook SePay |
| `GOOGLE_SHEET_WEBHOOK_URL` | Web App URL của Google Apps Script (tuỳ chọn) |

## Liên hệ

- Zalo / Hotline: `0355448915`
- WhatsApp: `+84 355 448 915`
