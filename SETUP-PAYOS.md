# Bật tự động xác nhận thanh toán (PayOS + Upstash) — MIỄN PHÍ

Hiện web đã có sẵn code tự xác nhận. Chỉ cần nối 2 dịch vụ miễn phí:
- **PayOS**: tạo QR + webhook khi tiền vào (miễn phí với chuyển khoản ngân hàng)
- **Upstash Redis**: lưu đơn tạm để webhook tra cứu (free tier, không cần thẻ)

Khi chưa cấu hình, web vẫn chạy bình thường ở chế độ **thủ công** (khách bấm "Tôi đã chuyển khoản").

---

## Bước 1 — Tạo Upstash Redis (2 phút)

1. Vào https://console.upstash.com → đăng nhập Google/GitHub
2. **Create Database** → chọn region **Singapore** (gần VN) → Free
3. Vào database → tab **REST API**
4. Copy 2 giá trị:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

## Bước 2 — Tạo PayOS (5 phút)

1. Vào https://payos.vn → đăng ký tài khoản
2. Liên kết **tài khoản ngân hàng MB Bank** (số 0355448915)
3. Vào **Kênh thanh toán / Cấu hình** → lấy:
   - `PAYOS_CLIENT_ID`
   - `PAYOS_API_KEY`
   - `PAYOS_CHECKSUM_KEY`
4. Vào phần **Webhook** → nhập:
   ```
   https://vicorp-landing.vercel.app/api/payos-webhook
   ```

## Bước 3 — Dán biến môi trường vào Vercel

Vercel → project **vicorp-landing** → **Settings** → **Environment Variables** → thêm:

| Key | Giá trị |
|-----|---------|
| `PAYOS_CLIENT_ID` | từ PayOS |
| `PAYOS_API_KEY` | từ PayOS |
| `PAYOS_CHECKSUM_KEY` | từ PayOS |
| `UPSTASH_REDIS_REST_URL` | từ Upstash |
| `UPSTASH_REDIS_REST_TOKEN` | từ Upstash |

Bấm **Save** → vào tab **Deployments** → **Redeploy** deployment mới nhất.

## Bước 4 — Test

1. Mở web, đặt 1 đơn nhỏ (VD Google VN 5 bài = 250.000₫)
2. Quét QR bằng app MB Bank → chuyển đúng số tiền
3. Trong ~5–10 giây:
   - Web tự chuyển sang "Đã ghi nhận thanh toán"
   - Telegram của bạn nhận tin **"💰 ĐÃ NHẬN THANH TOÁN (PayOS)"** kèm chi tiết đơn

---

## Luồng hoạt động

```
Khách đặt đơn
   ↓
Server tạo payment request PayOS (lưu đơn vào Redis)
   ↓
Hiện QR PayOS + tự kiểm tra trạng thái mỗi 4 giây
   ↓
Khách quét QR chuyển khoản
   ↓
PayOS gọi webhook → /api/payos-webhook
   ↓
Cập nhật đơn = PAID + gửi Telegram cho admin
   ↓
Web tự hiện màn hình hoàn tất cho khách
```

## Nếu chưa muốn dùng PayOS

Không cần làm gì — web vẫn hoạt động:
- Hiện QR VietQR tĩnh (STK + số tiền + NDCK)
- Khách bấm "Tôi đã chuyển khoản" → báo Telegram cho admin
- Admin tự kiểm tra app ngân hàng

## Lưu ý

- PayOS **miễn phí** với giao dịch chuyển khoản ngân hàng (VietQR). Phí chỉ áp dụng cho thẻ/ví nếu bật.
- Upstash free tier: 10.000 lệnh/ngày — quá đủ cho quy mô nhỏ.
- Không commit các key này vào code.
