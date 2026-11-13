# 🚀 HƯỚNG DẪN DEPLOY LÊN VERCEL (5 PHÚT)

## Bước 1: Tạo tài khoản Vercel
1. Truy cập https://vercel.com
2. Click "Sign Up" → Chọn GitHub
3. Authorize Vercel access GitHub

## Bước 2: Upload code lên GitHub
```bash
cd vicorp-landing
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/vicorp-landing.git
git push -u origin main
```

Hoặc drag & drop folder vào GitHub web interface.

## Bước 3: Deploy trên Vercel
1. Vào https://vercel.com/new
2. Click "Import Git Repository"
3. Chọn repo `vicorp-landing`
4. Click "Deploy"
5. Chờ 1-2 phút
6. Xong! Website live tại: https://vicorp-landing.vercel.app

## Bước 4: Test
1. Mở https://vicorp-landing.vercel.app
2. Điền form test
3. Check Telegram xem có nhận thông báo không

## Bước 5: Custom Domain (optional)
1. Mua domain (VD: vicorpreview.com) ~$10/năm
2. Vercel Dashboard → Settings → Domains
3. Add domain → Follow DNS instructions
4. Chờ 10-30 phút DNS propagate

## 🎉 Xong!

Website đã live và hoạt động. Khách có thể truy cập và đặt đơn 24/7.

---

## 📊 Chi phí
- Vercel Hobby Plan: **MIỄN PHÍ** (100GB bandwidth/tháng)
- Domain: ~$10/năm (optional)
- Telegram Bot: **MIỄN PHÍ**

**Tổng: $0 - $10/năm**
