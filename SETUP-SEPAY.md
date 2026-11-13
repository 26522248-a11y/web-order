# Bật tự động xác nhận thanh toán (SePay + Upstash) — MIỄN PHÍ

Web tự xác nhận khi tiền vào tài khoản MB Bank nhờ webhook SePay.

## Kiến trúc

```
Khách đặt đơn → lưu vào Upstash Redis
        ↓
Khách quét QR chuyển khoản (đúng NDCK YF...)
        ↓
MB Bank → SePay phát hiện → POST webhook (ký HMAC-SHA256)
        ↓
/api/sepay-webhook xác thực chữ ký → khớp mã đơn
        ↓
- Đơn web: cập nhật PAID → web tự hiện "Đã xác nhận"
- Đơn bot: đẩy vào queue Redis → bot cập nhật SQLite
- Telegram: báo admin + (đơn bot) báo khách
```

---

## Bước 1 — Upstash Redis (miễn phí)

1. https://console.upstash.com → đăng nhập
2. **Create Database** → region **Singapore** → Free
3. Tab **REST API** → copy:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

## Bước 2 — SePay webhook

1. https://my.sepay.vn/webhooks → **+ Thêm webhook**
2. Cấu hình:

| Trường | Giá trị |
|--------|---------|
| Tên | `web` |
| Sự kiện | **Có tiền vào** |
| URL | `https://vicorp-order.vercel.app/api/sepay-webhook` |
| Tài khoản | MB Bank — `0355448915` |
| Xác thực | **HMAC-SHA256** |
| Secret | dán secret `whsec_...` |

3. Bấm **Gửi thử** → phải nhận HTTP 200.

## Bước 3 — Biến môi trường trên Vercel

Project **vicorp-order** → Settings → Environment Variables:

| Key | Giá trị |
|-----|---------|
| `UPSTASH_REDIS_REST_URL` | từ Upstash |
| `UPSTASH_REDIS_REST_TOKEN` | từ Upstash |
| `SEPAY_WEBHOOK_SECRET` | `whsec_...` của SePay |
| `TG_TOKEN` | bot token Telegram |
| `TG_CHAT_ID` | chat id admin |

Sau khi thêm → **Redeploy**.

---

## Kiểm tra

1. Vào web, đặt đơn nhỏ, chuyển khoản đúng NDCK
2. Trong 5–10 giây:
   - Web tự chuyển "Đã xác nhận thanh toán"
   - Telegram nhận "✅ ĐÃ NHẬN THANH TOÁN"

## Lưu ý

- Webhook URL **phải** là domain hiện tại: `https://vicorp-order.vercel.app/api/sepay-webhook`
- SePay ký theo `X-SePay-Signature: sha256=HMAC(secret, "{timestamp}.{raw_body}")`
- Không commit secret/token vào code — chỉ đặt trong Environment Variables
