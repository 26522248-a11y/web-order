# Hướng dẫn deploy

Domain hiện tại: **https://vicorp-order.vercel.app**
Repo: **https://github.com/26522248-a11y/web-order**

## Cách 1 — Vercel CLI

```bash
npm i -g vercel
vercel login
vercel --prod
```

## Cách 2 — GitHub + Vercel (khuyến nghị, auto-deploy)

1. Vercel → **Add New Project**
2. Import repo `web-order`
3. Framework: **Other**
4. Deploy

Mỗi lần push lên GitHub, Vercel tự deploy lại.

## Cách 3 — Vercel API (không cần cài gì)

Dùng `POST https://api.vercel.com/v13/deployments` với token Vercel và danh sách file base64.

---

## Sau khi deploy

1. Cấu hình Environment Variables (xem `SETUP-SEPAY.md`)
2. Cập nhật webhook SePay trỏ về domain mới:
   `https://vicorp-order.vercel.app/api/sepay-webhook`
3. Test bằng nút **Gửi thử** trong SePay

## Custom domain

Vercel → Project **vicorp-order** → Settings → Domains → Add
(VD: `order.vicorp.vn`) → trỏ DNS theo hướng dẫn.
