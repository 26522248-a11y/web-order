# Vicorp Landing Page

Website đặt đơn dịch vụ đánh giá 5 sao - Vicorp Review

## 🚀 Deploy lên Vercel (Miễn phí)

### Cách 1: Deploy trực tiếp (nhanh nhất)

1. Truy cập https://vercel.com/new
2. Import project từ GitHub (hoặc drag & drop folder)
3. Vercel tự động detect và deploy
4. xong!

### Cách 2: Deploy qua Vercel CLI

```bash
# Cài Vercel CLI
npm i -g vercel

# Login
vercel login

# Deploy
vercel

# Follow hướng dẫn
```

### Cách 3: Deploy qua GitHub

1. Push code lên GitHub
2. Vào Vercel → New Project → Import GitHub repo
3. Click Deploy

## 📁 Cấu trúc

```
vicorp-landing/
├── index.html          # Landing page + form
├── api/
│   └── submit-order.js # Serverless function xử lý form
├── vercel.json         # Vercel config
└── README.md
```

## ⚙️ Cấu hình

Tất cả thông tin nhạy cảm nằm trong **Environment Variables** trên Vercel:

| Biến | Ý nghĩa |
|------|---------|
| `TG_TOKEN` | Bot token Telegram (lấy từ @BotFather) |
| `TG_CHAT_ID` | Chat ID admin nhận thông báo |
| `UPSTASH_REDIS_REST_URL` | Redis URL (lưu đơn tạm) |
| `UPSTASH_REDIS_REST_TOKEN` | Redis token |
| `SEPAY_WEBHOOK_SECRET` | Secret HMAC webhook SePay |

Webhook SePay: `https://<domain>/api/sepay-webhook`

## 🌐 Custom Domain

1. Vào Vercel Dashboard → Project Settings → Domains
2. Thêm domain (VD: vicorpreview.com)
3. Config DNS theo hướng dẫn

## 📝 Luồng hoạt động

```
Khách → Vào web → Điền form → Submit
                              ↓
                    Vercel Serverless Function
                              ↓
                    Gửi tin nhắn Telegram
                              ↓
                    Admin nhận thông báo
                              ↓
                    Admin xác nhận → Khách chuyển khoản
```

## 🔧 Sửa đổi

### Đổi thông tin ngân hàng
Sửa trong `api/submit-order.js` dòng 68-72

### Đổi bảng giá
Sửa trong `api/submit-order.js` dòng 4-11 và `index.html` dòng 57-82

### Đổi màu sắc
Sửa CSS trong `index.html` dòng 8-10

## 📞 Hỗ trợ

- Zalo/Hotline: 0355448915
- Whatsapp: +84 355 448 915
