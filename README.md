# Vicorp Order

Website đặt đơn dịch vụ đánh giá 5 sao — **Vicorp Review**

🌐 Live: **https://vicorp-order.vercel.app**

## Tính năng

- Chọn loại dịch vụ → nền tảng → nhập link (có hướng dẫn lấy link từng nền tảng)
- Đơn đánh giá 5 sao: số lượng tối thiểu 5, nội dung Random/Tuỳ chỉnh
- Đơn xoá đánh giá xấu: nhiều link, mức ưu tiên Thường/Khẩn
- Tính tiền realtime, hiện QR VietQR + NDCK
- **Thanh toán tự xác nhận qua SePay webhook** (khách không cần bấm gì)
- Thông báo Telegram cho admin

## Cấu trúc

```
web-order/
├── index.html                # Landing page + form + luồng thanh toán
├── vercel.json
├── api/
│   ├── _lib.js               # Helper Redis + Telegram
│   ├── create-order.js       # Lưu đơn vào Redis
│   ├── order-status.js       # Polling trạng thái PAID
│   └── sepay-webhook.js      # Xác thực HMAC + tự xác nhận (web & bot)
├── README.md
├── DEPLOY.md
└── SETUP-SEPAY.md
```

## Deploy

Xem `DEPLOY.md` — nhanh nhất: import repo vào Vercel.

## Cấu hình

Toàn bộ key nằm trong **Environment Variables** trên Vercel:

| Biến | Ý nghĩa |
|------|---------|
| `TG_TOKEN` | Bot token Telegram |
| `TG_CHAT_ID` | Chat ID admin |
| `UPSTASH_REDIS_REST_URL` | Redis URL |
| `UPSTASH_REDIS_REST_TOKEN` | Redis token |
| `SEPAY_WEBHOOK_SECRET` | Secret HMAC webhook SePay |

Webhook SePay: `https://vicorp-order.vercel.app/api/sepay-webhook`

## Liên hệ

- Zalo/Hotline: 0355448915
- Whatsapp: +84 355 448 915
