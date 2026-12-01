/* ==========================================================================
   VICORP REVIEW — INTERACTIVE STOREFRONT, CALCULATOR, TRACKER & CHECKOUT
   ========================================================================== */
(function () {
  'use strict';

  /* ================= CONSTANTS ================= */
  const BANK = { code: '970422', name: 'MB Bank', acc: '0355448915', holder: 'NGUYEN XUAN VI' };
  const PAYPAL_EMAIL = 'nguyenxuanvi.0403.08@gmail.com';
  const ZALO_URL = 'https://zalo.me/0355448915';
  const WA_URL = 'https://wa.me/84355448915';
  const DAILY_RATE = 3;

  const LANG_KEY = 'vicorp_lang';
  const THEME_KEY = 'vicorp_theme';
  const ORDER_KEY = 'vicorp_pending_order';
  const HISTORY_KEY = 'vicorp_order_history';

  /* ================= SVG BRAND ICONS ================= */
  const ICONS = {
    google: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M21.8 12.23c0-.72-.06-1.4-.19-2.05H12v3.88h5.5a4.7 4.7 0 0 1-2.04 3.09v2.56h3.3c1.93-1.78 3.04-4.4 3.04-7.48Z" fill="#4285F4"/><path d="M12 22c2.76 0 5.07-.91 6.76-2.47l-3.3-2.56c-.91.61-2.08.98-3.46.98-2.66 0-4.92-1.8-5.72-4.22H2.87v2.65A10 10 0 0 0 12 22Z" fill="#34A853"/><path d="M6.28 13.73a6.02 6.02 0 0 1 0-3.46V7.62H2.87a10 10 0 0 0 0 8.76l3.41-2.65Z" fill="#FBBC05"/><path d="M12 6.05c1.5 0 2.85.52 3.91 1.53l2.93-2.93C17.06 3 14.75 2 12 2A10 10 0 0 0 2.87 7.62l3.41 2.65C7.08 7.85 9.34 6.05 12 6.05Z" fill="#EA4335"/></svg>`,
    tripadvisor: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#00AF87"/><circle cx="8.5" cy="12.5" r="2.6" fill="#fff"/><circle cx="15.5" cy="12.5" r="2.6" fill="#fff"/><circle cx="8.5" cy="12.5" r="1.2" fill="#0f172a"/><circle cx="15.5" cy="12.5" r="1.2" fill="#0f172a"/><path d="M12 14.2 10.6 16h2.8L12 14.2Z" fill="#fff"/><path d="M6.2 9.2C7.8 7.9 9.8 7.3 12 7.3s4.2.6 5.8 1.9" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>`,
    yelp: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="#FF1A1A"/><path d="M11.3 6.2v4.6l-2.8-3.6c-.4-.5-1.1-.4-1.4.2l-.9 1.9c-.3.5-.1 1.1.4 1.4l4.1 1.8-4.2 1.3c-.6.2-.8.8-.6 1.3l.8 1.9c.2.5.9.7 1.4.3l3.1-3.1v4.4c0 .6.5 1 1.1 1h1.8c.6 0 1-.5.9-1.1l-.9-4.3 3.6 2.4c.5.3 1.2.1 1.4-.4l.8-1.8c.2-.5 0-1.1-.5-1.4l-3.9-1.8 3.9-1.7c.5-.2.7-.8.5-1.4l-.8-1.8c-.2-.5-.9-.7-1.4-.3l-3.6 2.5.8-4.2c.1-.6-.3-1.1-.9-1.1h-1.8c-.6 0-1.1.4-1.1 1Z" fill="#fff"/></svg>`,
    seo_basic: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect width="24" height="24" rx="7" fill="#6D28D9"/><path d="M13 5 7 13.5h4.5L10.5 19l6.5-8.5h-4.5L13 5Z" fill="#FDE68A"/></svg>`,
    seo_pro: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect width="24" height="24" rx="7" fill="#4F46E5"/><circle cx="12" cy="12" r="6.5" stroke="#fff" stroke-width="1.7"/><circle cx="12" cy="12" r="2.7" fill="#FBBF24"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2" stroke="#A5B4FC" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  };

  const PLATFORMS = {
    '5star': [
      { id: 'google_vn',   icon: 'google',      emoji: '🔵', label: 'Google Việt Nam',   labelEn: 'Google Vietnam',       price: 50000,  usd: 2,  subVi: 'Tài khoản Local Guide VN thật', subEn: 'Real VN Local Guide profiles' },
      { id: 'google_intl', icon: 'google',      emoji: '🔵', label: 'Google Quốc Tế',    labelEn: 'Google International', price: 200000, usd: 8,  subVi: 'US, UK, AU, CA, EU — IP bản địa', subEn: 'US, UK, AU, CA, EU native IPs' },
      { id: 'tripadvisor', icon: 'tripadvisor', emoji: '🟢', label: 'TripAdvisor',       labelEn: 'TripAdvisor',          price: 250000, usd: 10, subVi: 'Tối ưu Nhà hàng, Hotel, Spa, Tour', subEn: 'Ideal for Hotels, Dining, Tours, Spas' },
      { id: 'yelp',        icon: 'yelp',        emoji: '🔴', label: 'Yelp',              labelEn: 'Yelp',                 price: 350000, usd: 14, subVi: 'Tài khoản aged chống lọc Recommendation', subEn: 'Aged profiles built to stick' },
    ],
    badreview: [
      { id: 'google',      icon: 'google',      emoji: '🔵', label: 'Google Maps', labelEn: 'Google Maps', price: 1500000, urgentPrice: 2000000, usd: 60, urgentUsd: 80, subVi: 'Nhận đơn là xoá 100%, không cần vi phạm', subEn: '100% removal commitment once accepted' },
      { id: 'tripadvisor', icon: 'tripadvisor', emoji: '🟢', label: 'TripAdvisor', labelEn: 'TripAdvisor', price: 1500000, urgentPrice: 2000000, usd: 60, urgentUsd: 80, subVi: 'Xử lý review 1★ bôi nhọ đối thủ', subEn: 'Clean up unfair 1★ competitor attacks' },
      { id: 'yelp',        icon: 'yelp',        emoji: '🔴', label: 'Yelp',        labelEn: 'Yelp',        price: 1500000, urgentPrice: 2000000, usd: 60, urgentUsd: 80, subVi: 'Gỡ triệt để, hoàn tiền nếu không thành công', subEn: 'Full refund guarantee if not removed' },
    ],
    seo: [
      { id: 'seo_basic', icon: 'seo_basic', emoji: '🚀', label: 'Gói SEO Cơ Bản (100+ bài/tháng)',       labelEn: 'Starter SEO (100+ posts/mo)',        price: 799000,  usd: 32, subVi: 'Facebook, Instagram, TikTok · Duyệt trước khi đăng', subEn: 'FB, IG, TikTok · Pre-approved content' },
      { id: 'seo_pro',   icon: 'seo_pro',   emoji: '🔥', label: 'Gói SEO & Hunting Toàn Diện (300+ bài)', labelEn: 'Full SEO & Hunting (300+ posts/mo)', price: 1299000, usd: 52, subVi: '7 nền tảng + Săn khách bán kính địa phương + Inbox 1-1', subEn: '7 platforms + Local Client Hunting + 1-on-1 DM' },
    ],
  };

  const GUIDES = {
    vi: {
      '5star': {
        google_vn:   { title: 'Cách lấy link Google Maps (Việt Nam)', steps: ['Mở ứng dụng <b>Google Maps</b> trên điện thoại hoặc máy tính', 'Tìm đúng tên địa điểm doanh nghiệp của bạn', 'Bấm nút <b>Chia sẻ (Share)</b> → chọn <b>Sao chép liên kết</b>', 'Dán liên kết vừa sao chép vào ô bên dưới'], example: 'https://maps.app.goo.gl/xxxxx  hoặc  https://g.page/r/xxxxx' },
        google_intl: { title: 'Cách lấy link Google Maps (Quốc tế)', steps: ['Mở <b>Google Maps</b> và tìm tên tiệm / doanh nghiệp tại nước ngoài', 'Bấm vào địa điểm → chọn nút <b>Share</b>', 'Chọn <b>Copy link</b> và dán vào ô bên dưới'], example: 'https://maps.app.goo.gl/xxxxx  hoặc  https://goo.gl/maps/xxxxx' },
        tripadvisor: { title: 'Cách lấy link TripAdvisor', steps: ['Truy cập <b>tripadvisor.com</b> hoặc mở ứng dụng TripAdvisor', 'Mở trang Nhà hàng / Khách sạn / Spa của bạn', 'Sao chép đường dẫn (URL) trên thanh địa chỉ rồi dán vào bên dưới'], example: 'https://www.tripadvisor.com/Restaurant_Review-...' },
        yelp:        { title: 'Cách lấy link doanh nghiệp Yelp', steps: ['Truy cập <b>yelp.com</b> hoặc mở app Yelp', 'Vào đúng trang doanh nghiệp của bạn', 'Sao chép URL có dạng <b>yelp.com/biz/...</b> và dán vào bên dưới'], example: 'https://www.yelp.com/biz/your-business-name' },
      },
      badreview: {
        google:      { title: 'Cách lấy link từng đánh giá xấu trên Google Maps', steps: ['Mở <b>Google Maps</b> → vào địa điểm → chuyển sang tab <b>Đánh giá (Reviews)</b>', 'Tìm đánh giá xấu cần gỡ → bấm dấu <b>⋮</b> (3 chấm) cạnh đánh giá đó', 'Chọn <b>Chia sẻ đánh giá</b> → <b>Sao chép liên kết</b>', 'Dán vào ô bên dưới (nếu xoá nhiều đánh giá, xuống dòng cho mỗi link)'], example: 'https://maps.app.goo.gl/xxxxx  hoặc  https://www.google.com/maps/reviews/data=...' },
        tripadvisor: { title: 'Cách lấy link đánh giá xấu trên TripAdvisor', steps: ['Mở trang doanh nghiệp trên <b>TripAdvisor</b> → cuộn tới mục <b>Reviews</b>', 'Tìm đánh giá cần gỡ → bấm nút <b>Share</b> ngay dưới đánh giá đó', 'Chọn <b>Copy link</b> và dán mỗi link trên 1 dòng'], example: 'https://www.tripadvisor.com/ShowUserReviews-...#review...' },
        yelp:        { title: 'Cách lấy link đánh giá xấu trên Yelp', steps: ['Mở trang doanh nghiệp trên <b>Yelp</b> → tìm đánh giá xấu cần xử lý', 'Bấm biểu tượng <b>Share / ⋯</b> của đánh giá đó để lấy URL chứa <b>?hrid=</b>', 'Dán mỗi link 1 dòng vào ô bên dưới'], example: 'https://www.yelp.com/biz/...?hrid=xxxxx' },
      },
      seo: {
        seo_basic: { title: 'Thông tin kênh để triển khai Gói SEO Cơ Bản', steps: ['Dán link <b>Fanpage Facebook</b>, <b>Google Maps</b> hoặc <b>Website</b> chính của bạn', 'Ghi thêm ngành nghề (VD: Spa, Nha khoa, Nhà hàng, Nail...) để đội ngũ biên tập nội dung sát nhất', 'Sau khi thanh toán, quản lý dự án sẽ kết nối Zalo/WhatsApp trong 15 phút để gửi kế hoạch nội dung'], example: 'https://www.facebook.com/tenfanpage  hoặc  https://maps.app.goo.gl/xxxxx' },
        seo_pro:   { title: 'Thông tin triển khai Gói SEO & Hunting Toàn Diện', steps: ['Dán link <b>Google Maps</b> hoặc <b>Fanpage / Website</b> chính của doanh nghiệp', 'Nhập ngành nghề + khu vực bán kính bạn muốn kéo khách (VD: Nha khoa Quận 3, bán kính 5km)', 'Đội ngũ Vicorp sẽ thiết lập hệ thống 300+ bài/tháng đa kênh + chiến dịch Hunting khách địa phương'], example: 'https://maps.app.goo.gl/xxxxx  hoặc  https://www.facebook.com/tenfanpage' },
      },
    },
    en: {
      '5star': {
        google_vn:   { title: 'How to copy your Google Maps (Vietnam) link', steps: ['Open <b>Google Maps</b> on mobile or desktop', 'Search and select your business listing', 'Tap <b>Share</b> → <b>Copy link</b>', 'Paste the link in the field below'], example: 'https://maps.app.goo.gl/xxxxx  or  https://g.page/r/xxxxx' },
        google_intl: { title: 'How to copy your Google Maps (International) link', steps: ['Open <b>Google Maps</b> and locate your business profile', 'Click <b>Share</b> → <b>Copy link</b>', 'Paste your link into the field below'], example: 'https://maps.app.goo.gl/xxxxx  or  https://goo.gl/maps/xxxxx' },
        tripadvisor: { title: 'How to copy your TripAdvisor business URL', steps: ['Open <b>tripadvisor.com</b> or the TripAdvisor app', 'Navigate to your Restaurant, Hotel, Spa, or Tour page', 'Copy the full browser URL and paste it below'], example: 'https://www.tripadvisor.com/Restaurant_Review-...' },
        yelp:        { title: 'How to copy your Yelp business URL', steps: ['Open <b>yelp.com</b> and go to your business listing', 'Copy the URL containing <b>yelp.com/biz/...</b> from the address bar', 'Paste the URL below'], example: 'https://www.yelp.com/biz/your-business-name' },
      },
      badreview: {
        google:      { title: 'How to copy specific bad Google review links', steps: ['Open <b>Google Maps</b> → your business → <b>Reviews</b> tab', 'Locate the unfair review → tap the <b>⋮</b> (three dots) icon on that review', 'Select <b>Share review</b> → <b>Copy link</b>', 'Paste below — put each review link on a separate line'], example: 'https://maps.app.goo.gl/xxxxx  or  https://www.google.com/maps/reviews/data=...' },
        tripadvisor: { title: 'How to copy a bad TripAdvisor review link', steps: ['Open your listing on <b>TripAdvisor</b> and scroll to <b>Reviews</b>', 'Click <b>Share</b> on the specific review you want removed → <b>Copy link</b>', 'Paste one link per line below'], example: 'https://www.tripadvisor.com/ShowUserReviews-...#review...' },
        yelp:        { title: 'How to copy a bad Yelp review link', steps: ['Open your <b>Yelp</b> listing and find the review to remove', 'Copy its direct share link (contains <b>?hrid=</b>)', 'Paste one link per line below'], example: 'https://www.yelp.com/biz/...?hrid=xxxxx' },
      },
      seo: {
        seo_basic: { title: 'Channel details for Starter SEO Package', steps: ['Paste your primary <b>Facebook Page</b>, <b>Google Maps</b>, or <b>Website</b> URL', 'Add your business niche so our editors craft tailored posts & visuals', 'Our account manager will reach out via WhatsApp/Zalo within 15 minutes of checkout'], example: 'https://www.facebook.com/yourpage  or  https://maps.app.goo.gl/xxxxx' },
        seo_pro:   { title: 'Channel details for Full SEO & Local Hunting', steps: ['Paste your <b>Google Maps</b> or primary <b>Facebook / Website</b> URL', 'Specify your niche + target local radius (e.g. MedSpa in Austin, 10-mile radius)', 'We set up 300+ monthly multi-platform posts + active 1-on-1 local lead outreach'], example: 'https://maps.app.goo.gl/xxxxx  or  https://www.facebook.com/yourpage' },
      },
    },
  };

  /* ================= BILINGUAL DICTIONARY ================= */
  const I18N = {
    vi: {
      'doc.title': 'Vicorp Review — Đánh Giá 5 Sao Google, TripAdvisor, Yelp | Xoá Review Xấu & Gói SEO Từ 799k',
      'nav.pricing': 'Bảng giá',
      'nav.seo': 'Gói SEO',
      'nav.process': 'Quy trình',
      'nav.faq': 'Hỏi đáp',
      'nav.track': 'Tra cứu đơn',
      'nav.cta': 'Đặt đơn ngay',

      'hero.pillBadge': 'Bảo hành 30 ngày',
      'hero.pillText': 'Bị gỡ đền bù 1:1 · Xác nhận QR tự động 5 giây',
      'hero.title': 'Nâng tầm uy tín <span class="hero-accent">5 sao</span> &amp; thống lĩnh tìm kiếm địa phương',
      'hero.sub': 'Tăng đánh giá 5★ tự nhiên từ người dùng thật trên Google Maps, TripAdvisor & Yelp, xử lý triệt để review xấu và phủ sóng nội dung SEO đa kênh cho doanh nghiệp.',
      'hero.cta1': 'Đặt đơn ngay',
      'hero.cta2': 'Xem bảng giá minh bạch',
      'hero.chipFast': 'Drip-feed an toàn mỗi ngày',
      'stat.1.val': '1.200+',
      'stat.1.lbl': 'Doanh nghiệp tin dùng',
      'stat.2.val': '4.95★',
      'stat.2.lbl': 'Điểm hài lòng khách hàng',
      'stat.3.val': '30 ngày',
      'stat.3.lbl': 'Bảo hành 1 đổi 1 minh bạch',
      'stat.4.val': '24/7',
      'stat.4.lbl': 'Hỗ trợ Zalo & WhatsApp',

      'calc.title': 'Công cụ tính số sao Google Maps',
      'calc.badge': 'Miễn phí',
      'calc.currLbl': 'Điểm hiện tại',
      'calc.targetLbl': 'Mục tiêu mới',
      'calc.sliderRating': 'Số sao trung bình hiện tại',
      'calc.sliderCount': 'Tổng số đánh giá đang có',
      'calc.reviewsUnit': 'đánh giá',
      'calc.goalPick': 'Chọn mức sao bạn muốn đạt:',
      'calc.needLabel': 'Cần bổ sung thêm',
      'calc.needUnit': 'đánh giá 5★',
      'calc.estCost': 'Chi phí ước tính:',
      'calc.estTime': 'Lộ trình rải tự nhiên: ~{days} ngày',
      'calc.applyBtn': 'Đặt ngay {n} đánh giá 5★ này →',

      'cat.eyebrow': 'Bảng giá niêm yết',
      'cat.title': 'Chi phí minh bạch, cam kết rõ ràng',
      'cat.sub': 'Không phí ẩn. Chọn đúng nền tảng bạn cần để chuyển thẳng xuống biểu mẫu đặt đơn nhanh.',
      'cat.tab5': '⭐ Đánh giá 5 Sao',
      'cat.tabBad': '🛡️ Xoá Đánh Giá Xấu',
      'cat.warrantyBadge': 'Bảo hành 30 ngày',
      'cat.removalBadge': 'Cam kết 100%',
      'cat.perReview': '/ đánh giá',
      'cat.perLink': '/ link xoá thành công',
      'cat.selectBtn': 'Chọn dịch vụ này →',
      'cat.f5.1': 'Rải tự nhiên 2–4 review/ngày chống quét',
      'cat.f5.2': 'Nội dung sát ngành nghề hoặc tự biên soạn',
      'cat.f5.3': 'Bảo hành 30 ngày — tụt là bù miễn phí 1:1',
      'cat.fbad.1': 'Thường (4–5 ngày): 1.500.000₫ / $60',
      'cat.fbad.2': 'Khẩn cấp (1–2 ngày): 2.000.000₫ / $80',
      'cat.fbad.3': 'Đã nhận là gỡ sạch 100%, không cần chứng minh vi phạm',

      'seo.eyebrow': 'Tăng trưởng dài hạn',
      'seo.title': 'Gói SEO Đa Kênh & Săn Khách Địa Phương',
      'seo.sub': 'Duy trì hiện diện mỗi ngày trên mạng xã hội và chủ động kéo khách thực tế quanh khu vực về Google Maps & Fanpage của bạn.',
      'seo.p1.tag': 'Gói Cơ Bản · Phổ biến',
      'seo.p1.name': 'SEO Doanh Nghiệp Cơ Bản',
      'seo.p1.price': '799.000₫',
      'seo.perMonth': '/ tháng',
      'seo.p1.usd': '≈ $32 / tháng · Huỷ bất kỳ lúc nào',
      'seo.p1.f1': '<b>100+ bài đăng/tháng</b> đều đặn mỗi ngày',
      'seo.p1.f2': 'Triển khai trên <b>Facebook Fanpage, Instagram, TikTok</b>',
      'seo.p1.f3': 'Biên soạn trọn gói nội dung + thiết kế ảnh theo thương hiệu',
      'seo.p1.f4': 'Gửi lịch nội dung duyệt trước khi xuất bản',
      'seo.p2.ribbon': 'Toàn diện & Hiệu quả nhất',
      'seo.p2.tag': 'Gói Tăng Trưởng · Có Hunting',
      'seo.p2.name': 'SEO & Hunting Khách Hàng Toàn Diện',
      'seo.p2.price': '1.299.000₫',
      'seo.p2.usd': '≈ $52 / tháng · Tối ưu chuyển đổi địa phương',
      'seo.p2.f1': '<b>300+ bài đăng/tháng</b> phủ sóng tần suất cao',
      'seo.p2.f2': 'Đa nền tảng: <b>FB, IG, TikTok, X, Threads, Zalo & Google Maps</b>',
      'seo.p2.f3': '<b>Hunting Local Client:</b> tìm & tiếp cận khách hàng tiềm năng trong bán kính quanh bạn',
      'seo.p2.f4': '<b>Direct Marketing 1-1:</b> chủ động inbox, tương tác comment & chăm sóc lead nóng',
      'seo.orderWeb': 'Đặt gói & Thanh toán ngay →',
      'seo.chatZalo': 'Tư vấn Zalo',
      'seo.chatWa': 'WhatsApp',

      'proc.eyebrow': 'Quy trình chuẩn an toàn',
      'proc.title': 'Vì sao hơn 1.200 chủ doanh nghiệp chọn Vicorp?',
      'proc.sub': 'Chúng tôi ưu tiên độ bền vững của Map và độ tự nhiên tuyệt đối thay vì chạy bot hàng loạt gây khoá trang.',
      'proc.s1.t': 'Cấu hình đơn trong 30 giây',
      'proc.s1.d': 'Chọn nền tảng, dán link theo hướng dẫn trực quan và xem báo giá tức thì ngay trên web.',
      'proc.s2.t': 'Thanh toán QR tự động 24/7',
      'proc.s2.d': 'Quét mã VietQR hoặc PayPal. Hệ thống SePay tự động khớp lệnh và kích hoạt đơn sau 3–5 giây.',
      'proc.s3.t': 'Rải review tự nhiên (Drip-feed)',
      'proc.s3.d': 'Người dùng thật, IP sạch đúng quốc gia, văn phong đa dạng theo ngành nghề để hiển thị bền vững.',
      'proc.s4.t': 'Bàn giao & Bảo hành 30 ngày',
      'proc.s4.d': 'Theo dõi mã đơn trực tuyến. Bất kỳ đánh giá nào bị ẩn trong 30 ngày đều được bù mới miễn phí.',

      'proof.1.badge': '3.6★ → 4.8★ sau 3 tuần',
      'proof.1.title': 'Chuỗi Nha Khoa & Spa tại TP.HCM',
      'proof.1.body': '“Trước đây phòng khám bị đối thủ chơi xấu 4 đánh giá 1 sao liên tiếp. Vicorp gỡ sạch trong 36 giờ và bổ sung 35 review có tâm, lượng khách gọi từ Google Maps tăng gấp đôi.”',
      'proof.2.badge': 'Top 5 khu vực trên TripAdvisor',
      'proof.2.title': 'Boutique Hotel & Rooftop Bar (Đà Nẵng)',
      'proof.2.body': '“Khách quốc tế cực kỳ xem trọng review tiếng Anh trên TripAdvisor và Google. Nội dung bên Vicorp viết rất tự nhiên, đúng trải nghiệm thực tế của khách lưu trú.”',
      'proof.3.badge': '+180 khách inbox/tháng',
      'proof.3.title': 'Nail & Lash Lounge (California & Sydney)',
      'proof.3.body': '“Mình dùng combo Google Quốc Tế + Gói SEO Hunting 1.299k. Không cần thuê nhân sự social riêng mà fanpage ngày nào cũng có bài đẹp và khách địa phương đặt lịch đều.”',

      'form.eyebrow': 'Khởi tạo đơn hàng tự động',
      'form.title': 'Đặt đơn dịch vụ trực tuyến',
      'form.sub': 'Điền thông tin bên dưới — hệ thống tạo mã VietQR / PayPal và xác nhận tự động ngay lập tức.',
      'step.1': 'Chọn loại dịch vụ',
      'step.2': 'Chọn nền tảng / gói dịch vụ',
      'step.3': 'Chi tiết triển khai & Liên hệ',

      'type.5.title': 'Đánh giá 5 Sao',
      'type.5.desc': 'Tăng review 5★ tự nhiên · Bảo hành 30 ngày',
      'type.bad.title': 'Xoá Đánh Giá Xấu',
      'type.bad.desc': 'Gỡ review 1★ xấu trên Maps, TripAdvisor, Yelp',
      'type.seo.title': 'Gói SEO Hàng Tháng',
      'type.seo.desc': '100–300+ bài đăng đa kênh & Hunting khách',

      'guide.toggleHint': 'Xem / Ẩn hướng dẫn',
      'form.exampleLabel': 'Định dạng hợp lệ:',
      'form.linkLabel': 'Link địa điểm doanh nghiệp',
      'form.linkPlaceholder': 'https://maps.app.goo.gl/...',
      'form.linkValid': '✓ Liên kết hợp lệ với nền tảng đã chọn',
      'form.linkMismatch': '⚠ Liên kết chưa khớp nền tảng — hãy kiểm tra hướng dẫn phía trên',
      'form.qtyLabel': 'Số lượng đánh giá 5★',
      'form.qtyHint': 'Tối thiểu 5 đánh giá · Tốc độ an toàn ~3 đánh giá/ngày (dự kiến ~{days} ngày)',
      'form.contentLabel': 'Phương thức nội dung đánh giá',
      'form.contentRandomTitle': '🎲 Tự động theo ngành nghề',
      'form.contentRandomDesc': 'Biên soạn tự nhiên, đa dạng văn phong khách thật',
      'form.contentCustomTitle': '✏️ Nội dung tự soạn',
      'form.contentCustomDesc': 'Dán sẵn nội dung tại đây hoặc gửi qua Zalo/Telegram',
      'form.industryLabel': 'Ngành nghề / Điểm mạnh muốn nhấn mạnh (tuỳ chọn)',
      'form.industryPlaceholder': 'VD: Nhà hàng hải sản, nhân viên nhiệt tình, không gian thoáng...',
      'form.customReviewsLabel': 'Danh sách nội dung bạn muốn đăng (tuỳ chọn — mỗi đánh giá 1 dòng)',
      'form.customReviewsPlaceholder': 'Đánh giá 1: Dịch vụ chu đáo, giá hợp lý...\nĐánh giá 2: Không gian sạch đẹp, sẽ quay lại...\n(Hoặc để trống và gửi kèm hình ảnh cho Admin qua Zalo sau khi đặt)',

      'form.badLabel': 'Danh sách link đánh giá xấu cần xoá',
      'form.badPlaceholder': 'Dán mỗi link đánh giá xấu trên 1 dòng:\nhttps://maps.app.goo.gl/...\nhttps://maps.app.goo.gl/...',
      'form.validLinks': 'Đã nhận diện: {n} link hợp lệ',
      'form.priorityLabel': 'Tốc độ xử lý',
      'form.prioNormalTitle': '🟡 Tiêu chuẩn (4–5 ngày)',
      'form.prioNormalSub': '1.500.000₫ / link ($60)',
      'form.prioUrgentTitle': '🔴 Khẩn cấp ưu tiên (1–2 ngày)',
      'form.prioUrgentSub': '2.000.000₫ / link ($80)',

      'form.seoLinkLabel': 'Link Fanpage / Google Maps / Website của bạn',
      'form.seoLinkPlaceholder': 'https://facebook.com/... hoặc https://maps.app.goo.gl/...',
      'form.seoMonthsLabel': 'Thời hạn đăng ký (tháng)',
      'form.seoMonthUnit': '{n} tháng',
      'form.seoAreaLabel': 'Ngành nghề & Khu vực muốn kéo khách',
      'form.seoAreaPlaceholder': 'VD: Spa trị liệu Quận 1, bán kính 5km...',

      'form.contactLabel': 'Số điện thoại / Zalo / WhatsApp / Telegram nhận báo cáo',
      'form.contactPlaceholder': 'VD: 0901234567 hoặc @username',
      'form.noteLabel': 'Ghi chú thêm cho đội ngũ triển khai (không bắt buộc)',
      'form.notePlaceholder': 'Yêu cầu đặc biệt về khung giờ đăng, ngôn ngữ review, hoá đơn...',
      'form.payMethodLabel': 'Phương thức thanh toán',
      'form.pmVietqr': '🏦 Chuyển khoản VietQR (Tự xác nhận 5s)',
      'form.pmPaypal': '💳 PayPal Quốc Tế (USD)',
      'form.submit': 'Tạo đơn & Nhận mã thanh toán →',
      'form.creating': 'Đang khởi tạo đơn hàng...',

      'sum.title': 'Tóm tắt đơn hàng',
      'sum.live': 'Trực tiếp',
      'sum.service': 'Dịch vụ',
      'sum.platform': 'Nền tảng / Gói',
      'sum.qty': 'Quy mô',
      'sum.eta': 'Thời gian dự kiến',
      'sum.etaDays': '~{days} ngày',
      'sum.etaUrgent': '1–2 ngày làm việc',
      'sum.etaNormal': '4–5 ngày làm việc',
      'sum.etaSeo': 'Kích hoạt trong 24h · {m} tháng',
      'sum.empty': 'Chưa chọn',
      'sum.total': 'Tổng thanh toán',
      'sum.g1': '🛡️ Bảo hành 30 ngày — tụt review đền mới 100%',
      'sum.g2': '⚡ Tự động xác nhận qua SePay 24/7 không cần chờ',
      'sum.g3': '🔒 Bảo mật tuyệt đối thông tin doanh nghiệp khách hàng',

      'err.type': 'Vui lòng chọn loại dịch vụ ở Bước 1.',
      'err.platform': 'Vui lòng chọn nền tảng hoặc gói dịch vụ ở Bước 2.',
      'err.contact': 'Vui lòng nhập Số điện thoại / Zalo / WhatsApp hoặc Telegram để nhận báo cáo.',
      'err.link': 'Vui lòng dán link doanh nghiệp của bạn.',
      'err.linkInvalid': 'Link không hợp lệ (cần bắt đầu bằng http:// hoặc https://).',
      'err.linkPlatform': 'Link bạn dán chưa đúng với nền tảng đã chọn. Hãy mở hướng dẫn lấy link phía trên.',
      'err.min': 'Số lượng tối thiểu là 5 đánh giá để đảm bảo độ phủ tự nhiên.',
      'err.max': 'Số lượng tối đa mỗi đơn trực tuyến là 1.000. Liên hệ Zalo 0355448915 để nhận giá sỉ.',
      'err.badLinks': 'Vui lòng dán ít nhất 1 link đánh giá xấu hợp lệ.',
      'err.badPlatform': 'Có link chưa khớp nền tảng đã chọn: ',

      'pay.step1': '1. Tạo đơn',
      'pay.step2': '2. Thanh toán',
      'pay.step3': '3. Hoàn tất',
      'pay.title': 'Thanh toán đơn hàng {id}',
      'pay.sub': 'Mở ứng dụng Ngân hàng / MoMo bất kỳ để quét mã VietQR hoặc sao chép thông tin bên cạnh',
      'pay.expires': 'Mã giao dịch có hiệu lực trong',
      'pay.expired': 'Đã hết hạn',
      'pay.radar': 'Đang lắng nghe giao dịch tự động (mỗi 4 giây)...',
      'pay.downloadQr': '⬇ Tải ảnh QR về máy',
      'pay.bank': 'Ngân hàng thụ hưởng',
      'pay.holder': 'Chủ tài khoản',
      'pay.acc': 'Số tài khoản',
      'pay.amount': 'Số tiền chính xác',
      'pay.noteLabel': 'Nội dung CK (bắt buộc giữ nguyên)',
      'pay.copy': 'Sao chép',
      'pay.copied': 'Đã chép!',
      'pay.tip1': 'Giữ nguyên chính xác mã nội dung <b>{note}</b> để hệ thống SePay tự xác nhận sau vài giây.',
      'pay.tip2': 'Không cần chụp màn hình gửi admin nếu chuyển đúng số tiền & nội dung.',
      'pay.toPaypal': 'Khách quốc tế? Chuyển sang thanh toán PayPal (USD) →',
      'pay.toVietqr': 'Có tài khoản ngân hàng Việt Nam? Chuyển sang quét VietQR (VND) →',
      'pay.rejected': '❌ Chưa ghi nhận được giao dịch hợp lệ. Vui lòng kiểm tra lại hoặc nhắn Zalo 0355448915.',
      'form.cancel': 'Huỷ & tạo lại đơn khác',
      'form.cancelConfirm': 'Bạn muốn huỷ phiên thanh toán của đơn này để tạo đơn mới?',
      'form.newOrder': '+ Đặt thêm đơn hàng mới',

      'pp.sub': 'Thanh toán quốc tế qua PayPal (chế độ Friends & Family)',
      'pp.emailLabel': 'Tài khoản nhận PayPal',
      'pp.instr': 'Vui lòng gửi đúng số tiền qua <b>PayPal (Friends & Family)</b> tới email trên và ghi mã tham chiếu <b>{note}</b> (hoặc mã đơn <b>{orderId}</b>) vào phần ghi chú. Đội ngũ nhận thông báo Telegram tức thì và xác nhận sớm nhất.',
      'pp.pingWa': 'Nhắn WhatsApp báo đã chuyển nhanh',
      'pp.waiting': 'Đang chờ Admin xác nhận giao dịch PayPal...',

      'fin.confirmed': 'Thanh toán thành công — Đơn đã kích hoạt!',
      'fin.recorded': 'Đã ghi nhận đơn hàng!',
      'fin.sub': 'Cảm ơn bạn đã tin tưởng Vicorp Review. Đội ngũ kỹ thuật đã nhận lệnh triển khai.',
      'fin.orderCode': 'Mã đơn hàng',
      'fin.amount': 'Tổng thanh toán',
      'fin.contact': 'Kênh nhận báo cáo',
      'fin.warranty': 'Chế độ bảo hành',
      'fin.warrantyVal': '30 ngày (1 đổi 1)',
      'fin.copyOrder': 'Sao chép mã đơn',

      'faq.eyebrow': 'Giải đáp thắc mắc',
      'faq.title': 'Câu hỏi thường gặp',
      'faq.q1': 'Đánh giá 5 sao có bị Google / TripAdvisor / Yelp quét xoá không?',
      'faq.a1': 'Vicorp sử dụng mạng lưới người dùng thật (bao gồm tài khoản Google Local Guides lâu năm) kết hợp IP dân cư sạch và cơ chế rải tự nhiên 2–4 đánh giá/ngày. Tỷ lệ hiển thị bền vững đạt trên 95%, đi kèm bảo hành 30 ngày — nếu bất kỳ review nào bị ẩn sẽ được bù mới miễn phí 1:1.',
      'faq.q2': 'Chuyển khoản xong tôi có cần gửi biên lai cho Admin không?',
      'faq.a2': 'Với chuyển khoản ngân hàng Việt Nam (VietQR), bạn chỉ cần giữ đúng Nội dung chuyển khoản (dạng YFXXXX). Hệ thống SePay tự động khớp lệnh và chuyển trạng thái đơn sang ĐÃ THANH TOÁN ngay trên màn hình trong 3–5 giây mà không cần chờ đợi.',
      'faq.q3': 'Dịch vụ xoá đánh giá xấu có cần review đó vi phạm chính sách không?',
      'faq.a3': 'Không cần. Với Google Maps, TripAdvisor và Yelp, ngay khi Vicorp tiếp nhận đơn là cam kết xử lý gỡ thành công. Trường hợp hy hữu không gỡ được trong khung cam kết, chúng tôi hoàn tiền 100%.',
      'faq.q4': 'Tôi có thể tự gửi nội dung đánh giá hoặc hình ảnh thực tế của quán không?',
      'faq.a4': 'Hoàn toàn được! Ở Bước 3, bạn có thể chọn “Nội dung tự soạn” để dán trực tiếp kịch bản review ngay trên web, hoặc gửi kèm bộ ảnh thực tế qua Zalo 0355448915 kèm Mã đơn hàng.',
      'faq.q5': 'Gói SEO 799k và 1.299k/tháng triển khai như thế nào?',
      'faq.a5': 'Sau khi đăng ký, quản lý dự án sẽ liên hệ tiếp nhận thông tin thương hiệu, lên lịch biên tập 100+ hoặc 300+ bài đăng/tháng đa nền tảng. Riêng gói 1.299k bao gồm đội ngũ Hunting chủ động tìm kiếm, bình luận và nhắn tin trực tiếp kéo khách hàng tiềm năng trong khu vực địa phương về fanpage/Maps của bạn.',

      'trk.title': 'Tra cứu tiến độ đơn hàng',
      'trk.placeholder': 'Nhập mã đơn (VD: WEB-20261201-ABCD)',
      'trk.btn': 'Kiểm tra',
      'trk.notFound': 'Không tìm thấy đơn hàng với mã này. Vui lòng kiểm tra lại mã đơn.',
      'trk.recentTitle': 'Đơn hàng gần đây trên thiết bị này',
      'trk.emptyRecent': 'Chưa có đơn hàng nào được lưu trên trình duyệt này.',
      'trk.statusPaid': 'ĐÃ THANH TOÁN · ĐANG TRIỂN KHAI',
      'trk.statusPending': 'CHỜ THANH TOÁN',
      'trk.resumeBtn': 'Tiếp tục thanh toán đơn này →',

      'footer.desc': 'Giải pháp tăng trưởng uy tín đánh giá 5 sao, xử lý khủng hoảng review xấu và SEO địa phương tự động hoá hàng đầu cho doanh nghiệp Việt Nam & Quốc tế.',
      'footer.quickLinks': 'Liên kết nhanh',
      'footer.support': 'Hỗ trợ trực tiếp 24/7',
    },

    en: {
      'doc.title': 'Vicorp Review — 5-Star Google, TripAdvisor & Yelp Reviews | Bad Review Removal & Local SEO',
      'nav.pricing': 'Pricing',
      'nav.seo': 'Monthly SEO',
      'nav.process': 'How It Works',
      'nav.faq': 'FAQ',
      'nav.track': 'Track Order',
      'nav.cta': 'Order Now',

      'hero.pillBadge': '30-Day Warranty',
      'hero.pillText': 'Free 1:1 replacement · Instant QR & PayPal checkout',
      'hero.title': 'Build an unstoppable <span class="hero-accent">5-Star</span> reputation &amp; win local search',
      'hero.sub': 'Grow authentic, natural-paced 5★ reviews on Google Maps, TripAdvisor & Yelp, permanently remove unfair bad reviews, and scale daily multi-platform local SEO.',
      'hero.cta1': 'Start Your Order',
      'hero.cta2': 'Explore Transparent Pricing',
      'hero.chipFast': 'Safe daily drip-feed delivery',
      'stat.1.val': '1,200+',
      'stat.1.lbl': 'Businesses served',
      'stat.2.val': '4.95★',
      'stat.2.lbl': 'Client satisfaction',
      'stat.3.val': '30 Days',
      'stat.3.lbl': '1-for-1 drop warranty',
      'stat.4.val': '24/7',
      'stat.4.lbl': 'WhatsApp & Zalo support',

      'calc.title': 'Google Maps Star Calculator',
      'calc.badge': 'Interactive',
      'calc.currLbl': 'Current Rating',
      'calc.targetLbl': 'Target Rating',
      'calc.sliderRating': 'Your current average star rating',
      'calc.sliderCount': 'Current total review count',
      'calc.reviewsUnit': 'reviews',
      'calc.goalPick': 'Target rating goal:',
      'calc.needLabel': '5★ reviews needed',
      'calc.needUnit': '5★ reviews',
      'calc.estCost': 'Est. investment:',
      'calc.estTime': 'Safe drip-feed pace: ~{days} days',
      'calc.applyBtn': 'Order these {n} 5★ reviews now →',

      'cat.eyebrow': 'Transparent Pricing',
      'cat.title': 'Simple, upfront rates with zero hidden fees',
      'cat.sub': 'Click any platform card below to pre-load it directly into the smart order configurator.',
      'cat.tab5': '⭐ 5-Star Reviews',
      'cat.tabBad': '🛡️ Bad Review Removal',
      'cat.warrantyBadge': '30-Day Warranty',
      'cat.removalBadge': '100% Guaranteed',
      'cat.perReview': '/ review',
      'cat.perLink': '/ removed link',
      'cat.selectBtn': 'Select & Order →',
      'cat.f5.1': 'Natural 2–4 reviews/day drip-feed schedule',
      'cat.f5.2': 'Niche-tailored copy or your custom scripts',
      'cat.f5.3': '30-day warranty — free 1:1 replacement if dropped',
      'cat.fbad.1': 'Standard (4–5 days): $60 / link',
      'cat.fbad.2': 'Urgent Priority (1–2 days): $80 / link',
      'cat.fbad.3': '100% removal once accepted — full refund if unsuccessful',

      'seo.eyebrow': 'Monthly Organic Growth',
      'seo.title': 'Done-For-You Local SEO & Client Hunting',
      'seo.sub': 'Consistent daily social publishing combined with proactive local outreach that drives real nearby customers straight to your listing.',
      'seo.p1.tag': 'Starter Plan · Popular',
      'seo.p1.name': 'Starter Business SEO Package',
      'seo.p1.price': '$32',
      'seo.perMonth': '/ month',
      'seo.p1.usd': '≈ 799,000₫ / mo · Cancel anytime',
      'seo.p1.f1': '<b>100+ published posts/month</b> across channels',
      'seo.p1.f2': 'Covers <b>Facebook Page, Instagram & TikTok</b>',
      'seo.p1.f3': 'Done-for-you copywriting + branded graphics',
      'seo.p1.f4': 'Review & approve content calendar before publishing',
      'seo.p2.ribbon': 'Most Complete Growth Engine',
      'seo.p2.tag': 'Full Service · Includes Hunting',
      'seo.p2.name': 'Full SEO & Local Client Hunting',
      'seo.p2.price': '$52',
      'seo.p2.usd': '≈ 1,299,000₫ / mo · Maximum local lead generation',
      'seo.p2.f1': '<b>300+ published posts/month</b> high-frequency presence',
      'seo.p2.f2': '7 platforms: <b>FB, IG, TikTok, X, Threads, Zalo & Google Maps</b>',
      'seo.p2.f3': '<b>Local Client Hunting:</b> find & engage prospects inside your local radius',
      'seo.p2.f4': '<b>1-on-1 Direct Marketing:</b> active DMs, comments & warm lead nurturing',
      'seo.orderWeb': 'Subscribe & Checkout Now →',
      'seo.chatZalo': 'Chat on Zalo',
      'seo.chatWa': 'WhatsApp',

      'proc.eyebrow': 'Safe & Proven Workflow',
      'proc.title': 'Why 1,200+ businesses trust Vicorp Review',
      'proc.sub': 'Every campaign is engineered around platform safety, aged real accounts, and natural human velocity.',
      'proc.s1.t': 'Configure in 30 seconds',
      'proc.s1.d': 'Pick your platform, paste your listing link using our built-in visual guide, and see instant pricing.',
      'proc.s2.t': 'Instant PayPal or VietQR Checkout',
      'proc.s2.d': 'Pay securely via PayPal (USD) or instant automated VietQR bank transfer.',
      'proc.s3.t': 'Natural Drip-Feed Execution',
      'proc.s3.d': 'Real local profiles with clean residential IPs post 2–4 contextual reviews per day.',
      'proc.s4.t': 'Live Tracking & 30-Day Warranty',
      'proc.s4.d': 'Track your order code anytime. Any review filtered within 30 days is replaced free of charge.',

      'proof.1.badge': '3.6★ → 4.8★ in 3 weeks',
      'proof.1.title': 'Dental & Aesthetics Clinic',
      'proof.1.body': '“After a competitor hit us with four 1-star reviews overnight, Vicorp removed them within 36 hours and drip-fed 35 detailed 5-star reviews. Inbound map calls doubled.”',
      'proof.2.badge': 'Top 5 Local Ranking on TripAdvisor',
      'proof.2.title': 'Boutique Hotel & Rooftop Lounge',
      'proof.2.body': '“International travelers check TripAdvisor and Google religiously. Every review read naturally and matched our actual guest experience.”',
      'proof.3.badge': '+180 local leads / month',
      'proof.3.title': 'Nail & Lash Studio (California & Sydney)',
      'proof.3.body': '“Combining Google International reviews with the $52/mo Full SEO & Hunting plan keeps our pages active daily and brings steady local bookings without hiring an agency.”',

      'form.eyebrow': 'Automated Self-Serve Checkout',
      'form.title': 'Configure Your Order',
      'form.sub': 'Select your service below for instant pricing and automated payment confirmation.',
      'step.1': 'Choose Service Category',
      'step.2': 'Select Platform or Package',
      'step.3': 'Campaign Details & Contact',

      'type.5.title': '5-Star Reviews',
      'type.5.desc': 'Natural drip-feed 5★ reviews · 30-day warranty',
      'type.bad.title': 'Remove Bad Reviews',
      'type.bad.desc': '100% removal on Google Maps, TripAdvisor & Yelp',
      'type.seo.title': 'Monthly SEO & Hunting',
      'type.seo.desc': '100–300+ monthly posts & local lead outreach',

      'guide.toggleHint': 'Show / Hide guide',
      'form.exampleLabel': 'Valid URL format:',
      'form.linkLabel': 'Your Business Listing URL',
      'form.linkPlaceholder': 'https://maps.app.goo.gl/...',
      'form.linkValid': '✓ Valid link for the selected platform',
      'form.linkMismatch': '⚠ URL does not match selected platform — check the guide above',
      'form.qtyLabel': 'Number of 5★ Reviews',
      'form.qtyHint': 'Minimum 5 reviews · Safe pace ~3 reviews/day (est. ~{days} days)',
      'form.contentLabel': 'Review Copy Preference',
      'form.contentRandomTitle': '🎲 Smart Niche-Tailored Copy',
      'form.contentRandomDesc': 'Authentic, varied human-written reviews for your niche',
      'form.contentCustomTitle': '✏️ Your Custom Review Text',
      'form.contentCustomDesc': 'Paste your own texts below or send via WhatsApp/Zalo',
      'form.industryLabel': 'Business Niche / Key Highlights (optional)',
      'form.industryPlaceholder': 'e.g. Seafood restaurant, friendly staff, cozy patio...',
      'form.customReviewsLabel': 'Your custom review texts (optional — one review per line)',
      'form.customReviewsPlaceholder': 'Review 1: Amazing service and super friendly team...\nReview 2: Best spot in town, highly recommend...\n(Or leave blank and send texts/photos via WhatsApp/Zalo after ordering)',

      'form.badLabel': 'Bad Review Links to Remove',
      'form.badPlaceholder': 'Paste one review link per line:\nhttps://maps.app.goo.gl/...\nhttps://maps.app.goo.gl/...',
      'form.validLinks': 'Detected: {n} valid link(s)',
      'form.priorityLabel': 'Turnaround Speed',
      'form.prioNormalTitle': '🟡 Standard (4–5 days)',
      'form.prioNormalSub': '$60 / link (1,500,000₫)',
      'form.prioUrgentTitle': '🔴 Urgent Priority (1–2 days)',
      'form.prioUrgentSub': '$80 / link (2,000,000₫)',

      'form.seoLinkLabel': 'Your Facebook Page / Google Maps / Website URL',
      'form.seoLinkPlaceholder': 'https://facebook.com/... or https://maps.app.goo.gl/...',
      'form.seoMonthsLabel': 'Subscription Duration (months)',
      'form.seoMonthUnit': '{n} mo',
      'form.seoAreaLabel': 'Business Niche & Target Local Area',
      'form.seoAreaPlaceholder': 'e.g. MedSpa in Downtown Austin, 10-mile radius...',

      'form.contactLabel': 'WhatsApp / Phone / Zalo / Telegram (for updates)',
      'form.contactPlaceholder': 'e.g. +1 555 234 5678 or @username',
      'form.noteLabel': 'Additional Notes (optional)',
      'form.notePlaceholder': 'Preferred language for reviews, scheduling notes, etc.',
      'form.payMethodLabel': 'Payment Method',
      'form.pmVietqr': '🏦 VietQR Bank Transfer (VND · Auto-verified)',
      'form.pmPaypal': '💳 PayPal International (USD)',
      'form.submit': 'Create Order & Proceed to Payment →',
      'form.creating': 'Creating secure order...',

      'sum.title': 'Order Summary',
      'sum.live': 'Live Estimate',
      'sum.service': 'Service',
      'sum.platform': 'Platform / Plan',
      'sum.qty': 'Volume',
      'sum.eta': 'Estimated Turnaround',
      'sum.etaDays': '~{days} days',
      'sum.etaUrgent': '1–2 business days',
      'sum.etaNormal': '4–5 business days',
      'sum.etaSeo': 'Starts within 24h · {m} mo',
      'sum.empty': 'Not selected',
      'sum.total': 'Total Due',
      'sum.g1': '🛡️ 30-day warranty — 100% free drop replacement',
      'sum.g2': '⚡ Instant Telegram & automated webhook dispatch',
      'sum.g3': '🔒 100% confidential & safe for your business profile',

      'err.type': 'Please select a service category in Step 1.',
      'err.platform': 'Please select a platform or package in Step 2.',
      'err.contact': 'Please provide your WhatsApp, Phone, Zalo, or Telegram handle.',
      'err.link': 'Please paste your business listing URL.',
      'err.linkInvalid': 'Invalid URL (must start with http:// or https://).',
      'err.linkPlatform': 'The URL does not match the selected platform. Please check the guide above.',
      'err.min': 'Minimum order is 5 reviews.',
      'err.max': 'Maximum online self-serve order is 1,000 reviews. Contact WhatsApp for bulk pricing.',
      'err.badLinks': 'Please paste at least 1 valid bad review URL.',
      'err.badPlatform': 'One of the links does not match the selected platform: ',

      'pay.step1': '1. Order Created',
      'pay.step2': '2. Payment',
      'pay.step3': '3. Activated',
      'pay.title': 'Complete Payment — {id}',
      'pay.sub': 'Scan the VietQR code with any Vietnamese banking app or copy the exact transfer details',
      'pay.expires': 'Payment window expires in',
      'pay.expired': 'Expired',
      'pay.radar': 'Listening for instant bank confirmation (every 4s)...',
      'pay.downloadQr': '⬇ Download QR Image',
      'pay.bank': 'Bank Name',
      'pay.holder': 'Account Holder',
      'pay.acc': 'Account Number',
      'pay.amount': 'Exact Amount',
      'pay.noteLabel': 'Transfer Note (keep exact)',
      'pay.copy': 'Copy',
      'pay.copied': 'Copied!',
      'pay.tip1': 'Keep the exact transfer note <b>{note}</b> so our system confirms your order automatically in seconds.',
      'pay.tip2': 'No screenshot needed once transferred with the exact amount & note.',
      'pay.toPaypal': 'Paying internationally? Switch to PayPal (USD) →',
      'pay.toVietqr': 'Have a Vietnamese bank app? Switch to instant VietQR (VND) →',
      'pay.rejected': '❌ Transaction not verified yet. Please double-check or contact WhatsApp +84 355 448 915.',
      'form.cancel': 'Cancel & start a new order',
      'form.cancelConfirm': 'Cancel this pending payment session and start a new order?',
      'form.newOrder': '+ Place Another Order',

      'pp.sub': 'International checkout via PayPal (Friends & Family)',
      'pp.emailLabel': 'PayPal Recipient Email',
      'pp.instr': 'Send the exact USD amount via <b>PayPal (Friends & Family)</b> to the email above and put reference <b>{note}</b> (or order code <b>{orderId}</b>) in the payment note. Our team receives an instant alert to verify and start right away.',
      'pp.pingWa': 'Notify us on WhatsApp for faster check',
      'pp.waiting': 'Waiting for admin PayPal verification...',

      'fin.confirmed': 'Payment Confirmed — Campaign Active!',
      'fin.recorded': 'Order Recorded!',
      'fin.sub': 'Thank you for choosing Vicorp Review. Our fulfillment team has received your order.',
      'fin.orderCode': 'Order ID',
      'fin.amount': 'Total Paid',
      'fin.contact': 'Updates Sent To',
      'fin.warranty': 'Warranty Coverage',
      'fin.warrantyVal': '30 Days (1:1 Replacement)',
      'fin.copyOrder': 'Copy Order ID',

      'faq.eyebrow': 'Got Questions?',
      'faq.title': 'Frequently Asked Questions',
      'faq.q1': 'Will the 5-star reviews stick without getting filtered?',
      'faq.a1': 'Yes. We use aged real user profiles (including Google Local Guides), clean country-matched IPs, and natural 2–4 reviews/day drip-feeding. Every order is backed by a full 30-day 1-for-1 replacement warranty.',
      'faq.q2': 'Do I need to send a payment screenshot after transferring?',
      'faq.a2': 'For VietQR bank transfers, confirmation is 100% automatic within 3–5 seconds as long as you include the exact Transfer Note (YFXXXX). For PayPal orders, our admin receives an instant Telegram ping and verifies your transfer promptly.',
      'faq.q3': 'Does a bad review need to violate platform rules to be removed?',
      'faq.a3': 'No. Once we accept your Google Maps, TripAdvisor, or Yelp removal order, we commit to full removal. If a review cannot be removed within the agreed window, you receive a 100% refund.',
      'faq.q4': 'Can I provide my own custom review texts or real photos?',
      'faq.a4': 'Absolutely! Select “Your Custom Review Text” in Step 3 to paste your scripts right into the checkout form, or send photos directly to our WhatsApp (+84 355 448 915) quoting your Order ID.',
      'faq.q5': 'How do the Monthly SEO & Local Client Hunting packages work?',
      'faq.a5': 'Within 24 hours of subscribing, your dedicated manager aligns on your brand voice and schedules 100+ or 300+ monthly posts across platforms. On the $52/mo Full Plan, our outreach specialists also actively find and message local prospects in your target radius.',

      'trk.title': 'Track Your Order Status',
      'trk.placeholder': 'Enter Order ID (e.g. WEB-20261201-ABCD)',
      'trk.btn': 'Track',
      'trk.notFound': 'No order found with that code. Please double-check your Order ID.',
      'trk.recentTitle': 'Recent orders on this device',
      'trk.emptyRecent': 'No orders saved on this browser yet.',
      'trk.statusPaid': 'PAID · IN PROGRESS',
      'trk.statusPending': 'AWAITING PAYMENT',
      'trk.resumeBtn': 'Resume payment for this order →',

      'footer.desc': 'Trusted 5-star reputation management, guaranteed bad review removal, and done-for-you local SEO automation for businesses in Vietnam & worldwide.',
      'footer.quickLinks': 'Quick Navigation',
      'footer.support': '24/7 Direct Support',
    },
  };

  /* ================= STATE ================= */
  const $ = (id) => document.getElementById(id);

  function detectLang() {
    try {
      const saved = localStorage.getItem(LANG_KEY);
      if (saved === 'vi' || saved === 'en') return saved;
    } catch (e) { /* ignore */ }
    return (navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en';
  }

  let LANG = detectLang();
  let state = {
    type: '5star',
    platform: PLATFORMS['5star'][0],
    contentMode: 'random',
    priority: 'normal',
    seoMonths: 1,
    paymentMethod: LANG === 'en' ? 'paypal' : 'vietqr',
    userPickedPayMethod: false,
    catalogTab: '5star',
    calcTarget: 4.7,
    calcNeeded: 10,
  };

  let currentOrder = null;
  let finalShown = false;
  let lastConfirmed = false;
  let countdownTimer = null;
  let pollTimer = null;

  /* ================= HELPERS ================= */
  function t(key, vars) {
    const dict = I18N[LANG] || I18N.vi;
    let s = dict[key];
    if (s === undefined) s = I18N.vi[key];
    if (s === undefined) return key;
    if (vars) {
      Object.keys(vars).forEach((k) => {
        s = s.split('{' + k + '}').join(vars[k]);
      });
    }
    return s;
  }

  function escHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  const fmtVnd = (n) => Number(n || 0).toLocaleString('vi-VN') + '₫';
  const fmtUsd = (n) => '$' + Number(n || 0).toLocaleString('en-US');

  function showToast(msg) {
    const el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function copyToClipboard(text, btn) {
    const done = () => {
      showToast('✓ ' + t('pay.copied') + ' ' + text);
      if (btn) {
        const orig = btn.dataset.origLabel || btn.textContent;
        btn.dataset.origLabel = orig;
        btn.textContent = '✓ ' + t('pay.copied');
        setTimeout(() => {
          btn.textContent = orig;
        }, 1600);
      }
    };
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); done(); } catch (e) { /* ignore */ }
      document.body.removeChild(ta);
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(fallback);
    } else {
      fallback();
    }
  }

  /* ================= THEME ================= */
  function initTheme() {
    let saved = 'light';
    try {
      saved = localStorage.getItem(THEME_KEY) || 'light';
    } catch (e) { /* ignore */ }
    applyTheme(saved);
  }

  function applyTheme(theme) {
    const dark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    const btn = $('themeToggle');
    if (btn) {
      btn.innerHTML = dark
        ? '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/></svg>'
        : '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
    }
  }

  /* ================= ORDER HISTORY STORAGE ================= */
  function getHistory() {
    try {
      const raw = localStorage.getItem(HISTORY_KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function saveToHistory(order) {
    if (!order || !order.orderId) return;
    try {
      const list = getHistory().filter((x) => x && x.orderId !== order.orderId);
      list.unshift({
        orderId: order.orderId,
        transferNote: order.transferNote,
        type: order.type,
        is5: order.is5,
        platform: order.platform,
        qty: order.qty,
        total: order.total,
        totalUsd: order.totalUsd,
        currency: order.currency,
        paymentMethod: order.paymentMethod,
        contact: order.contact,
        status: order.status || 'PENDING',
        createdAt: order.createdAt || Date.now(),
        saved: !!order.saved,
      });
      localStorage.setItem(HISTORY_KEY, JSON.stringify(list.slice(0, 15)));
      updateHistoryBadge();
    } catch (e) { /* ignore */ }
  }

  function updateHistoryBadge() {
    const badge = $('trackCountBadge');
    if (!badge) return;
    const count = getHistory().length;
    badge.textContent = String(count);
    badge.classList.toggle('hidden', count === 0);
  }

  function persistOrder(order) {
    if (!order) return;
    try {
      localStorage.setItem(ORDER_KEY, JSON.stringify(order));
    } catch (e) { /* ignore */ }
    saveToHistory(order);
  }

  /* ================= HERO RATING CALCULATOR ================= */
  function updateCalculator() {
    const ratingEl = $('calcCurrentRating');
    const countEl = $('calcCurrentCount');
    if (!ratingEl || !countEl) return;

    const r0 = parseFloat(ratingEl.value) || 3.8;
    const n0 = parseInt(countEl.value, 10) || 24;
    const target = state.calcTarget || 4.7;

    $('calcRatingVal').textContent = r0.toFixed(1) + ' ★';
    $('calcCountVal').textContent = n0 + ' ' + t('calc.reviewsUnit');
    $('calcPreviewBefore').textContent = r0.toFixed(1) + '★';

    let needed = 5;
    if (r0 < target) {
      needed = Math.max(5, Math.ceil((n0 * (target - r0)) / (5 - target)));
    }
    state.calcNeeded = needed;

    const projected = ((r0 * n0 + 5 * needed) / (n0 + needed)).toFixed(2);
    $('calcPreviewAfter').textContent = projected + '★';
    $('calcNeededVal').textContent = '+' + needed + ' ' + t('calc.needUnit');

    const unitVnd = LANG === 'en' ? 200000 : 50000;
    const unitUsd = LANG === 'en' ? 8 : 2;
    const costStr = LANG === 'en' ? fmtUsd(needed * unitUsd) : fmtVnd(needed * unitVnd);
    const days = Math.max(2, Math.ceil(needed / DAILY_RATE));

    $('calcCostText').textContent = t('calc.estCost') + ' ' + costStr;
    $('calcTimeText').textContent = t('calc.estTime', { days });
    $('calcApplyBtn').textContent = t('calc.applyBtn', { n: needed });

    document.querySelectorAll('[data-calc-target]').forEach((btn) => {
      const val = parseFloat(btn.getAttribute('data-calc-target'));
      btn.classList.toggle('active', Math.abs(val - target) < 0.01);
    });
  }

  /* ================= PRICING CATALOG SECTION ================= */
  function renderCatalog() {
    const grid = $('catalogGrid');
    if (!grid) return;

    document.querySelectorAll('[data-cat-tab]').forEach((b) => {
      b.classList.toggle('active', b.getAttribute('data-cat-tab') === state.catalogTab);
    });

    if (state.catalogTab === '5star') {
      grid.className = 'pricing-grid-4';
      grid.innerHTML = PLATFORMS['5star']
        .map((p) => {
          const title = LANG === 'en' ? p.labelEn : p.label;
          const sub = LANG === 'en' ? p.subEn : p.subVi;
          const mainPrice = LANG === 'en' ? fmtUsd(p.usd) : fmtVnd(p.price);
          const altPrice = LANG === 'en' ? fmtVnd(p.price) : fmtUsd(p.usd);
          return `
            <article class="price-card">
              <div class="price-card-top">
                <span class="platform-icon-wrap">${ICONS[p.icon] || ''}</span>
                <span class="badge-mini">${t('cat.warrantyBadge')}</span>
              </div>
              <h3 class="price-card-name">${escHtml(title)}</h3>
              <div>
                <span class="price-card-amount mono">${mainPrice}</span>
                <span class="price-card-unit">${t('cat.perReview')}</span>
              </div>
              <div class="price-card-sub">${escHtml(sub)} · (${altPrice})</div>
              <ul class="price-features">
                <li><span class="check-ic">✓</span><span>${t('cat.f5.1')}</span></li>
                <li><span class="check-ic">✓</span><span>${t('cat.f5.2')}</span></li>
                <li><span class="check-ic">✓</span><span>${t('cat.f5.3')}</span></li>
              </ul>
              <button type="button" class="btn-card-select" data-quick-pick="5star:${p.id}">${t('cat.selectBtn')}</button>
            </article>
          `;
        })
        .join('');
    } else {
      grid.className = 'pricing-grid-3';
      grid.innerHTML = PLATFORMS.badreview
        .map((p) => {
          const title = LANG === 'en' ? p.labelEn : p.label;
          const sub = LANG === 'en' ? p.subEn : p.subVi;
          const mainPrice = LANG === 'en' ? fmtUsd(p.usd) : fmtVnd(p.price);
          return `
            <article class="price-card">
              <div class="price-card-top">
                <span class="platform-icon-wrap">${ICONS[p.icon] || ''}</span>
                <span class="badge-mini">${t('cat.removalBadge')}</span>
              </div>
              <h3 class="price-card-name">${escHtml(title)}</h3>
              <div>
                <span class="price-card-amount mono">${mainPrice}</span>
                <span class="price-card-unit">${t('cat.perLink')}</span>
              </div>
              <div class="price-card-sub">${escHtml(sub)}</div>
              <ul class="price-features">
                <li><span class="check-ic">✓</span><span>${t('cat.fbad.1')}</span></li>
                <li><span class="check-ic">✓</span><span>${t('cat.fbad.2')}</span></li>
                <li><span class="check-ic">✓</span><span>${t('cat.fbad.3')}</span></li>
              </ul>
              <button type="button" class="btn-card-select" data-quick-pick="badreview:${p.id}">${t('cat.selectBtn')}</button>
            </article>
          `;
        })
        .join('');
    }

    grid.querySelectorAll('[data-quick-pick]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const [type, pid] = btn.getAttribute('data-quick-pick').split(':');
        selectServiceAndPlatform(type, pid, true);
      });
    });
  }

  /* ================= FORM CONFIGURATOR ================= */
  function selectServiceAndPlatform(type, platformId, scrollToForm) {
    if (!PLATFORMS[type]) return;
    state.type = type;
    const found = PLATFORMS[type].find((p) => p.id === platformId) || PLATFORMS[type][0];
    state.platform = found;

    // Show form if currently viewing a completed/cancelled result? Only if not waiting on active order, or if user explicitly clicks a service card!
    if (currentOrder && finalShown) {
      currentOrder = null;
      finalShown = false;
      document.body.classList.remove('in-payment');
      $('resultSection').classList.add('hidden');
      $('checkoutStudio').classList.remove('hidden');
    }

    syncFormUI();
    if (scrollToForm) {
      const target = $('dat-don');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function renderPlatformOptions() {
    const list = $('platformList');
    if (!list || !state.type) return;
    const items = PLATFORMS[state.type] || [];
    list.innerHTML = items
      .map((p) => {
        const active = state.platform && state.platform.id === p.id;
        const label = LANG === 'en' ? p.labelEn : p.label;
        const sub = LANG === 'en' ? p.subEn : p.subVi;
        let priceLine = '';
        if (state.type === '5star') {
          priceLine = LANG === 'en' ? `$${p.usd} / review` : `${fmtVnd(p.price)} / đánh giá`;
        } else if (state.type === 'seo') {
          priceLine = LANG === 'en' ? `$${p.usd} / month` : `${fmtVnd(p.price)} / tháng`;
        } else {
          const uVnd = state.priority === 'urgent' ? p.urgentPrice : p.price;
          const uUsd = state.priority === 'urgent' ? p.urgentUsd : p.usd;
          priceLine = LANG === 'en' ? `$${uUsd} / link` : `${fmtVnd(uVnd)} / link`;
        }
        return `
          <button type="button" class="pick-card ${active ? 'active' : ''}" data-plat-id="${p.id}">
            <span class="pick-check">✓</span>
            <div style="display:flex;align-items:center;gap:10px;">
              <span class="platform-icon-wrap" style="width:36px;height:36px;border-radius:10px;">${ICONS[p.icon] || ''}</span>
              <div>
                <div style="font-weight:800;font-size:0.93rem;">${escHtml(label)}</div>
                <div class="mono" style="font-size:0.8rem;font-weight:700;color:var(--brand-600);">${priceLine}</div>
              </div>
            </div>
            <div style="font-size:0.75rem;color:var(--text-muted);margin-top:8px;">${escHtml(sub)}</div>
          </button>
        `;
      })
      .join('');

    list.querySelectorAll('[data-plat-id]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-plat-id');
        state.platform = (PLATFORMS[state.type] || []).find((x) => x.id === pid) || null;
        syncFormUI();
      });
    });
  }

  function refreshGuide() {
    const box = $('guideCard');
    if (!box || !state.type || !state.platform) return;
    const byLang = GUIDES[LANG] || GUIDES.vi;
    const guide = (byLang[state.type] || {})[state.platform.id];
    if (!guide) {
      box.classList.add('hidden');
      return;
    }
    box.classList.remove('hidden');
    $('guideTitle').textContent = guide.title;
    $('guideSteps').innerHTML = guide.steps
      .map(
        (s, i) =>
          `<li style="display:flex;gap:8px;align-items:flex-start;"><span style="width:19px;height:19px;border-radius:99px;background:var(--brand-600);color:#fff;font-size:0.68rem;font-weight:800;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;margin-top:2px;">${i + 1}</span><span>${s}</span></li>`
      )
      .join('');
    $('guideExample').textContent = guide.example;
  }

  function validateUrlForPlatform(url, platformId) {
    const u = String(url || '').trim().toLowerCase();
    if (!/^https?:\/\/\S+$/.test(u)) return false;
    if (platformId.startsWith('google')) {
      return (
        u.includes('google.com/maps') ||
        u.includes('google.') && u.includes('/maps') ||
        u.includes('g.page') ||
        u.includes('goo.gl/maps') ||
        u.includes('maps.app.goo.gl')
      );
    }
    if (platformId.includes('tripadvisor')) return u.includes('tripadvisor.');
    if (platformId.includes('yelp')) return u.includes('yelp.');
    return true;
  }

  function validBadLinks() {
    const el = $('linksBad');
    if (!el) return [];
    return el.value
      .split(/\s+/)
      .map((s) => s.trim())
      .filter((s) => /^https?:\/\/\S+$/i.test(s));
  }

  function checkLiveLink5() {
    const input = $('link5');
    const feedback = $('link5Feedback');
    if (!input || !feedback || !state.platform) return;
    const val = input.value.trim();
    if (!val) {
      input.classList.remove('valid', 'invalid');
      feedback.textContent = '';
      feedback.className = 'field-hint';
      return;
    }
    const ok = validateUrlForPlatform(val, state.platform.id);
    input.classList.toggle('valid', ok);
    input.classList.toggle('invalid', !ok);
    feedback.textContent = ok ? t('form.linkValid') : t('form.linkMismatch');
    feedback.style.color = ok ? 'var(--emerald-600)' : 'var(--danger-600)';
  }

  function computeTotals() {
    const p = state.platform;
    if (!p) return { vnd: 0, usd: 0, qty: 0 };

    if (state.type === '5star') {
      const q = Math.max(parseInt($('quantity').value, 10) || 5, 5);
      return { vnd: p.price * q, usd: p.usd * q, qty: q };
    }
    if (state.type === 'seo') {
      const m = Math.max(parseInt(state.seoMonths, 10) || 1, 1);
      return { vnd: p.price * m, usd: p.usd * m, qty: m };
    }
    const count = Math.max(validBadLinks().length, 1);
    const vndUnit = state.priority === 'urgent' ? p.urgentPrice : p.price;
    const usdUnit = state.priority === 'urgent' ? p.urgentUsd : p.usd;
    return { vnd: vndUnit * count, usd: usdUnit * count, qty: count };
  }

  function syncFormUI() {
    // Step 1 cards
    document.querySelectorAll('[data-service-type]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-service-type') === state.type);
    });

    // Ensure platform belongs to active type
    const validPlats = PLATFORMS[state.type] || [];
    if (!state.platform || !validPlats.some((x) => x.id === state.platform.id)) {
      state.platform = validPlats[0] || null;
    }

    renderPlatformOptions();
    refreshGuide();

    // Toggle type-specific field blocks
    $('field5star').classList.toggle('hidden', state.type !== '5star');
    $('fieldBad').classList.toggle('hidden', state.type !== 'badreview');
    $('fieldSeo').classList.toggle('hidden', state.type !== 'seo');

    // Content mode cards
    document.querySelectorAll('[data-content-mode]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-content-mode') === state.contentMode);
    });
    $('customReviewsWrap').classList.toggle('hidden', state.contentMode !== 'custom');

    // Priority cards
    document.querySelectorAll('[data-prio]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-prio') === state.priority);
    });

    // Quantity presets
    const currentQty = parseInt($('quantity').value, 10) || 5;
    document.querySelectorAll('[data-qty-preset]').forEach((btn) => {
      btn.classList.toggle('active', parseInt(btn.getAttribute('data-qty-preset'), 10) === currentQty);
    });
    const days5 = Math.max(2, Math.ceil(Math.max(currentQty, 5) / DAILY_RATE));
    $('qtyHintDynamic').textContent = t('form.qtyHint', { days: days5 });

    // SEO month pills
    document.querySelectorAll('[data-seo-months]').forEach((btn) => {
      const m = parseInt(btn.getAttribute('data-seo-months'), 10);
      btn.textContent = t('form.seoMonthUnit', { n: m });
      btn.classList.toggle('active', m === state.seoMonths);
    });

    // Bad link counter
    if (state.type === 'badreview') {
      const n = validBadLinks().length;
      const el = $('badCount');
      el.textContent = t('form.validLinks', { n });
      el.style.color = n > 0 ? 'var(--emerald-600)' : 'var(--text-muted)';
    }

    // Payment method selector
    document.querySelectorAll('[data-pay-method]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-pay-method') === state.paymentMethod);
    });

    checkLiveLink5();
    updateSummaryPanel();
  }

  function updateSummaryPanel() {
    const { vnd, usd, qty } = computeTotals();
    const isUsd = state.paymentMethod === 'paypal';
    const primaryStr = isUsd ? fmtUsd(usd) : fmtVnd(vnd);
    const secondaryStr = isUsd ? fmtVnd(vnd) : fmtUsd(usd);

    const typeMap = {
      '5star': t('type.5.title'),
      badreview: t('type.bad.title'),
      seo: t('type.seo.title'),
    };
    $('sumService').textContent = typeMap[state.type] || t('sum.empty');
    $('sumPlatform').textContent = state.platform
      ? LANG === 'en'
        ? state.platform.labelEn
        : state.platform.label
      : t('sum.empty');

    if (state.type === '5star') {
      $('sumQty').textContent = `${qty} ${LANG === 'en' ? 'reviews' : 'đánh giá'}`;
      $('sumEta').textContent = t('sum.etaDays', { days: Math.max(2, Math.ceil(qty / DAILY_RATE)) });
    } else if (state.type === 'seo') {
      $('sumQty').textContent = t('form.seoMonthUnit', { n: qty });
      $('sumEta').textContent = t('sum.etaSeo', { m: qty });
    } else {
      $('sumQty').textContent = `${qty} link`;
      $('sumEta').textContent = state.priority === 'urgent' ? t('sum.etaUrgent') : t('sum.etaNormal');
    }

    $('sumTotalPrimary').textContent = primaryStr;
    $('sumTotalSecondary').textContent = `≈ ${secondaryStr}`;
    $('mobileBarTotal').textContent = primaryStr;
  }

  /* ================= VALIDATE & CREATE ORDER ================= */
  function showError(msg) {
    const el = $('formError');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden');
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  function clearError() {
    const el = $('formError');
    if (el) el.classList.add('hidden');
  }

  function buildOrder() {
    if (!state.type) { showError(t('err.type')); return null; }
    if (!state.platform) { showError(t('err.platform')); return null; }

    const contact = $('contact').value.trim();
    if (!contact) {
      $('contact').focus();
      showError(t('err.contact'));
      return null;
    }

    let links = [];
    let qty = 1;
    let content = '-';
    let priority = '-';
    let industry = '';
    let customReviews = '';

    if (state.type === '5star') {
      const link = $('link5').value.trim();
      if (!link) { $('link5').focus(); showError(t('err.link')); return null; }
      if (!/^https?:\/\/\S+$/i.test(link)) { $('link5').focus(); showError(t('err.linkInvalid')); return null; }
      if (!validateUrlForPlatform(link, state.platform.id)) { $('link5').focus(); showError(t('err.linkPlatform')); return null; }

      qty = parseInt($('quantity').value, 10) || 0;
      if (qty < 5) { showError(t('err.min')); return null; }
      if (qty > 1000) { showError(t('err.max')); return null; }

      content = state.contentMode;
      industry = $('industry5').value.trim();
      if (content === 'custom') customReviews = $('customReviews').value.trim();
      links = [link];
    } else if (state.type === 'badreview') {
      links = validBadLinks();
      if (links.length === 0) { $('linksBad').focus(); showError(t('err.badLinks')); return null; }
      const bad = links.find((l) => !validateUrlForPlatform(l, state.platform.id));
      if (bad) { showError(t('err.badPlatform') + bad); return null; }
      qty = links.length;
      priority = state.priority;
    } else if (state.type === 'seo') {
      const linkSeo = $('linkSeo').value.trim();
      if (!linkSeo) { $('linkSeo').focus(); showError(t('err.link')); return null; }
      if (!/^https?:\/\/\S+$/i.test(linkSeo)) { $('linkSeo').focus(); showError(t('err.linkInvalid')); return null; }
      links = [linkSeo];
      qty = Math.max(parseInt(state.seoMonths, 10) || 1, 1);
      industry = $('industrySeo').value.trim();
    }

    const totals = computeTotals();
    const now = new Date();
    const dateStr = now.toISOString().slice(0, 10).replace(/-/g, '');
    const rnd = Math.random().toString(36).substring(2, 6).toUpperCase();
    const payMethod = state.paymentMethod === 'paypal' ? 'paypal' : 'vietqr';

    return {
      orderId: `WEB-${dateStr}-${rnd}`,
      transferNote: `YF${rnd}`,
      type: state.type,
      is5: state.type === '5star',
      platform: {
        id: state.platform.id,
        label: LANG === 'en' ? state.platform.labelEn : state.platform.label,
        emoji: state.platform.emoji,
      },
      qty,
      total: totals.vnd,
      totalUsd: totals.usd,
      currency: payMethod === 'paypal' ? 'USD' : 'VND',
      paymentMethod: payMethod,
      lang: LANG,
      content,
      priority,
      links,
      industry,
      customReviews,
      contact,
      note: $('note').value.trim(),
      createdAt: Date.now(),
    };
  }

  /* ================= PAYMENT & POLLING ================= */
  function orderMoneyStr(order) {
    if (order.paymentMethod === 'paypal' || order.currency === 'USD') {
      return fmtUsd(order.totalUsd || 0);
    }
    return fmtVnd(order.total || 0);
  }

  function startCountdown(order) {
    if (countdownTimer) clearInterval(countdownTimer);
    const end = (order.createdAt || Date.now()) + 60 * 60 * 1000;
    const tick = () => {
      const el = $('countdown');
      if (!el) { clearInterval(countdownTimer); countdownTimer = null; return; }
      const left = end - Date.now();
      if (left <= 0) {
        el.textContent = t('pay.expired');
        el.style.color = 'var(--danger-600)';
        clearInterval(countdownTimer);
        countdownTimer = null;
        return;
      }
      const m = Math.floor(left / 60000);
      const s = Math.floor((left % 60000) / 1000);
      el.textContent = `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };
    tick();
    countdownTimer = setInterval(tick, 1000);
  }

  async function downloadQrImage(qrUrl, orderId) {
    try {
      const resp = await fetch(qrUrl);
      const blob = await resp.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `VietQR-${orderId}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 3000);
    } catch (e) {
      window.open(qrUrl, '_blank', 'noopener');
    }
  }

  function renderPayment(order, opts) {
    opts = opts || {};
    currentOrder = order;
    finalShown = false;

    $('checkoutStudio').classList.add('hidden');
    $('mobileCheckoutBar').classList.add('hidden');
    document.body.classList.add('in-payment');
    const sec = $('resultSection');
    sec.classList.remove('hidden');

    const method = order.paymentMethod === 'paypal' ? 'paypal' : 'vietqr';
    const switchTarget = method === 'paypal' ? 'vietqr' : 'paypal';
    const switchLabel = method === 'paypal' ? t('pay.toVietqr') : t('pay.toPaypal');

    let bodyHtml = '';

    if (method === 'paypal') {
      if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
      const waMsg = encodeURIComponent(
        `Hello Vicorp Review, I just sent PayPal (${fmtUsd(order.totalUsd)}) for order ${order.orderId} (Ref: ${order.transferNote}).`
      );
      bodyHtml = `
        <div style="max-width:560px;margin:0 auto;">
          <div style="text-align:center;margin-bottom:20px;">
            <h3 style="font-size:1.35rem;font-weight:800;margin:0;">${escHtml(t('pay.title', { id: order.orderId }))}</h3>
            <p style="color:var(--text-secondary);font-size:0.88rem;margin:6px 0 0;">${escHtml(t('pp.sub'))}</p>
          </div>

          <div class="bank-detail-list">
            <div class="bank-row bank-row-highlight">
              <div>
                <div style="font-size:0.72rem;color:var(--text-muted);text-transform:uppercase;font-weight:700;">${escHtml(t('pp.emailLabel'))}</div>
                <div class="mono" style="font-weight:800;font-size:0.95rem;word-break:break-all;">${PAYPAL_EMAIL}</div>
              </div>
              <button type="button" class="copy-mini-btn" data-copy="${PAYPAL_EMAIL}">${t('pay.copy')}</button>
            </div>

            <div class="bank-row">
              <div>
                <div style="font-size:0.72rem;color:var(--text-muted);">${escHtml(t('pay.amount'))}</div>
                <div class="mono" style="font-weight:800;font-size:1.2rem;color:var(--brand-600);">${fmtUsd(order.totalUsd)}</div>
              </div>
              <button type="button" class="copy-mini-btn" data-copy="${order.totalUsd}">${t('pay.copy')}</button>
            </div>

            <div class="bank-row bank-row-highlight">
              <div>
                <div style="font-size:0.72rem;color:var(--text-muted);">${escHtml(t('pay.noteLabel'))}</div>
                <div class="mono" style="font-weight:800;font-size:1.08rem;color:var(--brand-700);">${escHtml(order.transferNote)}</div>
              </div>
              <button type="button" class="copy-mini-btn" data-copy="${escHtml(order.transferNote)}">${t('pay.copy')}</button>
            </div>
          </div>

          <p style="margin:16px 0;font-size:0.84rem;color:var(--text-secondary);line-height:1.6;">
            ${t('pp.instr', { note: escHtml(order.transferNote), orderId: escHtml(order.orderId) })}
          </p>

          <div style="text-align:center;">
            <div id="payStatus" class="radar-pill">
              <span class="pulse-dot"></span>
              <span>${escHtml(t('pp.waiting'))}</span>
            </div>
          </div>

          <div style="margin-top:18px;display:grid;gap:10px;">
            <a href="${WA_URL}?text=${waMsg}" target="_blank" rel="noopener" class="btn-primary-grad">
              💬 ${escHtml(t('pp.pingWa'))}
            </a>
          </div>
        </div>
      `;
    } else {
      const qrUrl = `https://img.vietqr.io/image/${BANK.code}-${BANK.acc}-compact2.png?amount=${order.total}&addInfo=${encodeURIComponent(order.transferNote)}&accountName=${encodeURIComponent(BANK.holder)}`;
      bodyHtml = `
        <div style="text-align:center;margin-bottom:22px;">
          <h3 style="font-size:1.35rem;font-weight:800;margin:0;">${escHtml(t('pay.title', { id: order.orderId }))}</h3>
          <p style="color:var(--text-secondary);font-size:0.88rem;margin:6px 0 0;">${escHtml(t('pay.sub'))}</p>
        </div>

        <div class="pay-grid">
          <div class="qr-stage">
            <div class="qr-frame">
              <div class="qr-scan-line"></div>
              <img src="${qrUrl}" alt="VietQR ${escHtml(order.orderId)}">
            </div>
            <div id="payStatus" class="radar-pill">
              <span class="pulse-dot"></span>
              <span>${escHtml(t('pay.radar'))}</span>
            </div>
            <div style="margin-top:12px;font-size:0.8rem;color:var(--text-secondary);">
              ⏳ ${escHtml(t('pay.expires'))}: <b id="countdown" class="mono" style="color:var(--brand-600);">59:59</b>
            </div>
            <button type="button" id="downloadQrBtn" class="btn-outline-sm" style="margin-top:12px;width:100%;">
              ${escHtml(t('pay.downloadQr'))}
            </button>
          </div>

          <div>
            <div class="bank-detail-list">
              <div class="bank-row">
                <div>
                  <div style="font-size:0.72rem;color:var(--text-muted);">${escHtml(t('pay.bank'))}</div>
                  <div style="font-weight:800;">${BANK.name} — ${BANK.holder}</div>
                </div>
              </div>

              <div class="bank-row">
                <div>
                  <div style="font-size:0.72rem;color:var(--text-muted);">${escHtml(t('pay.acc'))}</div>
                  <div class="mono" style="font-weight:800;font-size:1.05rem;">${BANK.acc}</div>
                </div>
                <button type="button" class="copy-mini-btn" data-copy="${BANK.acc}">${t('pay.copy')}</button>
              </div>

              <div class="bank-row">
                <div>
                  <div style="font-size:0.72rem;color:var(--text-muted);">${escHtml(t('pay.amount'))}</div>
                  <div class="mono" style="font-weight:800;font-size:1.2rem;color:var(--brand-600);">${fmtVnd(order.total)}</div>
                </div>
                <button type="button" class="copy-mini-btn" data-copy="${order.total}">${t('pay.copy')}</button>
              </div>

              <div class="bank-row bank-row-highlight">
                <div>
                  <div style="font-size:0.72rem;color:var(--brand-700);font-weight:700;">${escHtml(t('pay.noteLabel'))}</div>
                  <div class="mono" style="font-weight:800;font-size:1.18rem;color:var(--brand-700);letter-spacing:0.04em;">${escHtml(order.transferNote)}</div>
                </div>
                <button type="button" class="copy-mini-btn" data-copy="${escHtml(order.transferNote)}">${t('pay.copy')}</button>
              </div>
            </div>

            <div style="margin-top:14px;padding:12px 14px;border-radius:12px;background:var(--gold-bg);border:1px solid var(--gold-border);font-size:0.8rem;color:var(--gold-text);line-height:1.55;">
              <div>• ${t('pay.tip1', { note: escHtml(order.transferNote) })}</div>
              <div style="margin-top:4px;">• ${escHtml(t('pay.tip2'))}</div>
            </div>
          </div>
        </div>
      `;
    }

    sec.innerHTML = `
      <div class="payment-shell">
        <div class="pay-stepper">
          <span class="pay-step-pill done">✓ ${escHtml(t('pay.step1'))}</span>
          <span>→</span>
          <span class="pay-step-pill current">${escHtml(t('pay.step2'))}</span>
          <span>→</span>
          <span class="pay-step-pill">${escHtml(t('pay.step3'))}</span>
        </div>

        ${bodyHtml}

        <div style="margin-top:24px;padding-top:18px;border-top:1px solid var(--border-subtle);display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;">
          <button type="button" id="switchPayMethodBtn" style="font-size:0.84rem;font-weight:700;color:var(--brand-600);text-decoration:underline;text-underline-offset:3px;">
            ${escHtml(switchLabel)}
          </button>
          <button type="button" id="cancelOrderBtn" class="btn-outline-sm">
            ${escHtml(t('form.cancel'))}
          </button>
        </div>
      </div>
    `;

    sec.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', () => copyToClipboard(btn.getAttribute('data-copy'), btn));
    });

    if (method === 'vietqr') {
      startCountdown(order);
      const dlBtn = $('downloadQrBtn');
      if (dlBtn) {
        const qrImgUrl = `https://img.vietqr.io/image/${BANK.code}-${BANK.acc}-compact2.png?amount=${order.total}&addInfo=${encodeURIComponent(order.transferNote)}&accountName=${encodeURIComponent(BANK.holder)}`;
        dlBtn.addEventListener('click', () => downloadQrImage(qrImgUrl, order.orderId));
      }
    }

    $('switchPayMethodBtn').addEventListener('click', () => {
      order.paymentMethod = switchTarget;
      order.currency = switchTarget === 'paypal' ? 'USD' : 'VND';
      persistOrder(order);
      renderPayment(order, { scroll: false });
    });

    $('cancelOrderBtn').addEventListener('click', () => {
      if (!confirm(t('form.cancelConfirm'))) return;
      stopPolling();
      if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
      localStorage.removeItem(ORDER_KEY);
      currentOrder = null;
      document.body.classList.remove('in-payment');
      sec.classList.add('hidden');
      $('checkoutStudio').classList.remove('hidden');
      $('mobileCheckoutBar').classList.remove('hidden');
      syncFormUI();
    });

    if (opts.scroll !== false) {
      sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    if (order.saved) startPolling(order);
  }

  function stopPolling() {
    if (pollTimer) {
      clearInterval(pollTimer);
      pollTimer = null;
    }
  }

  function startPolling(order) {
    if (!order || !order.saved) return;
    stopPolling();
    const startedAt = Date.now();
    const check = async () => {
      if (Date.now() - startedAt > 60 * 60 * 1000) { stopPolling(); return; }
      try {
        const r = await fetch(`/api/order-status?code=${encodeURIComponent(order.orderId)}`);
        if (!r.ok) return;
        const d = await r.json();
        if (d.status === 'PAID') {
          stopPolling();
          if (countdownTimer) { clearInterval(countdownTimer); countdownTimer = null; }
          order.status = 'PAID';
          order.paidAt = d.paidAt || Date.now();
          saveToHistory(order);
          localStorage.removeItem(ORDER_KEY);
          renderFinal(order, true);
        } else if (d.status === 'REJECTED') {
          stopPolling();
          const st = $('payStatus');
          if (st) {
            st.textContent = t('pay.rejected');
            st.style.background = 'var(--danger-bg)';
            st.style.color = 'var(--danger-600)';
          }
        }
      } catch (e) { /* ignore transient network glitches */ }
    };
    pollTimer = setInterval(check, 4000);
    check();
  }

  function renderFinal(order, confirmed, opts) {
    opts = opts || {};
    currentOrder = order;
    finalShown = true;
    lastConfirmed = !!confirmed;

    $('checkoutStudio').classList.add('hidden');
    $('mobileCheckoutBar').classList.add('hidden');
    document.body.classList.add('in-payment');
    const sec = $('resultSection');
    sec.classList.remove('hidden');

    sec.innerHTML = `
      <div class="payment-shell" style="max-width:620px;text-align:center;">
        <div class="pay-stepper">
          <span class="pay-step-pill done">✓ ${escHtml(t('pay.step1'))}</span>
          <span>→</span>
          <span class="pay-step-pill done">✓ ${escHtml(t('pay.step2'))}</span>
          <span>→</span>
          <span class="pay-step-pill done">✓ ${escHtml(t('pay.step3'))}</span>
        </div>

        <div style="width:64px;height:64px;border-radius:99px;background:var(--emerald-bg);border:2px solid var(--emerald-border);color:var(--emerald-600);font-size:1.9rem;display:inline-flex;align-items:center;justify-content:center;">
          ✓
        </div>

        <h3 style="font-size:1.45rem;font-weight:800;margin:14px 0 6px;">
          ${escHtml(confirmed ? t('fin.confirmed') : t('fin.recorded'))}
        </h3>
        <p style="font-size:0.9rem;color:var(--text-secondary);margin:0 auto 20px;max-width:460px;">
          ${escHtml(t('fin.sub'))}
        </p>

        <div class="bank-detail-list" style="text-align:left;">
          <div class="bank-row bank-row-highlight">
            <div>
              <div style="font-size:0.74rem;color:var(--text-muted);">${escHtml(t('fin.orderCode'))}</div>
              <div class="mono" style="font-weight:800;font-size:1.05rem;color:var(--brand-700);">${escHtml(order.orderId)}</div>
            </div>
            <button type="button" class="copy-mini-btn" id="copyFinalCodeBtn">${escHtml(t('fin.copyOrder'))}</button>
          </div>
          <div class="bank-row">
            <span style="color:var(--text-muted);font-size:0.86rem;">${escHtml(t('fin.amount'))}</span>
            <b class="mono" style="color:var(--emerald-600);font-size:1.05rem;">${orderMoneyStr(order)}</b>
          </div>
          <div class="bank-row">
            <span style="color:var(--text-muted);font-size:0.86rem;">${escHtml(t('fin.contact'))}</span>
            <b>${escHtml(order.contact)}</b>
          </div>
          <div class="bank-row">
            <span style="color:var(--text-muted);font-size:0.86rem;">${escHtml(t('fin.warranty'))}</span>
            <b style="color:var(--emerald-600);">🛡️ ${escHtml(t('fin.warrantyVal'))}</b>
          </div>
        </div>

        <div style="margin-top:22px;display:grid;grid-template-columns:1fr 1fr;gap:10px;">
          <a href="${ZALO_URL}" target="_blank" rel="noopener" class="btn-outline-sm">📱 Zalo: 0355448915</a>
          <a href="${WA_URL}" target="_blank" rel="noopener" class="btn-outline-sm">💬 WhatsApp</a>
        </div>

        <button type="button" id="startNewOrderBtn" class="btn-primary-grad" style="margin-top:14px;">
          ${escHtml(t('form.newOrder'))}
        </button>
      </div>
    `;

    $('copyFinalCodeBtn').addEventListener('click', (e) => copyToClipboard(order.orderId, e.currentTarget));
    $('startNewOrderBtn').addEventListener('click', () => {
      localStorage.removeItem(ORDER_KEY);
      currentOrder = null;
      finalShown = false;
      document.body.classList.remove('in-payment');
      sec.classList.add('hidden');
      $('checkoutStudio').classList.remove('hidden');
      $('mobileCheckoutBar').classList.remove('hidden');
      syncFormUI();
    });

    if (opts.scroll !== false) sec.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ================= ORDER TRACKER MODAL ================= */
  async function lookupOrderCode(code) {
    const clean = String(code || '').trim().toUpperCase();
    const out = $('trackResultBox');
    if (!clean || !out) return;

    out.classList.remove('hidden');
    out.innerHTML = `<div style="font-size:0.85rem;color:var(--text-muted);"><span class="spin">⏳</span> Checking ${escHtml(clean)}...</div>`;

    try {
      const r = await fetch(`/api/order-status?code=${encodeURIComponent(clean)}`);
      if (!r.ok) {
        out.innerHTML = `<div style="padding:12px;border-radius:10px;background:var(--danger-bg);color:var(--danger-600);font-size:0.84rem;">${escHtml(t('trk.notFound'))}</div>`;
        return;
      }
      const d = await r.json();
      const isPaid = d.status === 'PAID';
      const badgeStyle = isPaid
        ? 'background:var(--emerald-bg);color:var(--emerald-text);border:1px solid var(--emerald-border);'
        : 'background:var(--gold-bg);color:var(--gold-text);border:1px solid var(--gold-border);';
      const amtStr = d.currency === 'USD' && d.totalUsd ? fmtUsd(d.totalUsd) : fmtVnd(d.total || 0);

      out.innerHTML = `
        <div style="padding:14px;border-radius:12px;background:var(--bg-surface-muted);border:1px solid var(--border-strong);font-size:0.85rem;">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
            <b class="mono">${escHtml(d.orderId)}</b>
            <span style="padding:3px 9px;border-radius:99px;font-size:0.7rem;font-weight:800;${badgeStyle}">
              ${escHtml(isPaid ? t('trk.statusPaid') : t('trk.statusPending'))}
            </span>
          </div>
          <div style="margin-top:8px;color:var(--text-secondary);display:flex;justify-content:space-between;">
            <span>${escHtml((d.platform && d.platform.label) || d.type || '')} (×${escHtml(d.qty || 1)})</span>
            <b class="mono">${amtStr}</b>
          </div>
        </div>
      `;
    } catch (e) {
      out.innerHTML = `<div style="padding:12px;border-radius:10px;background:var(--danger-bg);color:var(--danger-600);font-size:0.84rem;">${escHtml(t('trk.notFound'))}</div>`;
    }
  }

  function renderRecentOrdersInModal() {
    const listEl = $('trackRecentList');
    if (!listEl) return;
    const list = getHistory();
    if (list.length === 0) {
      listEl.innerHTML = `<p style="font-size:0.82rem;color:var(--text-muted);margin:0;">${escHtml(t('trk.emptyRecent'))}</p>`;
      return;
    }

    listEl.innerHTML = list
      .slice(0, 6)
      .map((o) => {
        const isPaid = o.status === 'PAID';
        const amt = o.paymentMethod === 'paypal' ? fmtUsd(o.totalUsd) : fmtVnd(o.total);
        return `
          <div style="padding:11px 13px;border-radius:11px;border:1px solid var(--border-subtle);background:var(--bg-surface-muted);display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div>
              <div class="mono" style="font-weight:800;font-size:0.83rem;">${escHtml(o.orderId)}</div>
              <div style="font-size:0.75rem;color:var(--text-muted);">${escHtml((o.platform && o.platform.label) || '')} · ${amt}</div>
            </div>
            <button type="button" class="copy-mini-btn" data-check-code="${escHtml(o.orderId)}">
              ${isPaid ? '✓ PAID' : t('trk.btn')}
            </button>
          </div>
        `;
      })
      .join('');

    listEl.querySelectorAll('[data-check-code]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const code = btn.getAttribute('data-check-code');
        $('trackInput').value = code;
        lookupOrderCode(code);
      });
    });
  }

  function openTrackerModal() {
    $('trackerModal').classList.remove('hidden');
    $('trackResultBox').classList.add('hidden');
    renderRecentOrdersInModal();
    setTimeout(() => $('trackInput').focus(), 60);
  }

  function closeTrackerModal() {
    $('trackerModal').classList.add('hidden');
  }

  /* ================= APPLY I18N ================= */
  function applyI18n() {
    document.documentElement.lang = LANG;
    document.title = t('doc.title');

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      el.innerHTML = t(el.getAttribute('data-i18n-html'));
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    document.querySelectorAll('[data-lang-btn]').forEach((b) => {
      const on = b.getAttribute('data-lang-btn') === LANG;
      b.classList.toggle('lang-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });

    if (!state.userPickedPayMethod) {
      state.paymentMethod = LANG === 'en' ? 'paypal' : 'vietqr';
    }

    updateCalculator();
    renderCatalog();
    syncFormUI();

    if (currentOrder) {
      if (finalShown) renderFinal(currentOrder, lastConfirmed, { scroll: false });
      else renderPayment(currentOrder, { scroll: false });
    }
  }

  function setLang(lang) {
    LANG = lang === 'en' ? 'en' : 'vi';
    try { localStorage.setItem(LANG_KEY, LANG); } catch (e) { /* ignore */ }
    applyI18n();
  }

  /* ================= RESTORE PENDING ORDER ================= */
  function restorePending() {
    try {
      const raw = localStorage.getItem(ORDER_KEY);
      if (!raw) return;
      const order = JSON.parse(raw);
      if (!order || !order.orderId || Date.now() - (order.createdAt || 0) > 60 * 60 * 1000) {
        localStorage.removeItem(ORDER_KEY);
        return;
      }
      renderPayment(order, { scroll: false });
    } catch (e) { /* ignore */ }
  }

  /* ================= INITIALIZATION ================= */
  function init() {
    initTheme();
    updateHistoryBadge();

    // Language switcher
    document.querySelectorAll('[data-lang-btn]').forEach((b) => {
      b.addEventListener('click', () => setLang(b.getAttribute('data-lang-btn')));
    });

    // Theme toggle
    $('themeToggle').addEventListener('click', () => {
      const curr = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = curr === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(THEME_KEY, next); } catch (e) { /* ignore */ }
      applyTheme(next);
    });

    // Calculator bindings
    $('calcCurrentRating').addEventListener('input', updateCalculator);
    $('calcCurrentCount').addEventListener('input', updateCalculator);
    document.querySelectorAll('[data-calc-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.calcTarget = parseFloat(btn.getAttribute('data-calc-target')) || 4.7;
        updateCalculator();
      });
    });
    $('calcApplyBtn').addEventListener('click', () => {
      const pid = LANG === 'en' ? 'google_intl' : 'google_vn';
      $('quantity').value = String(state.calcNeeded || 10);
      selectServiceAndPlatform('5star', pid, true);
      setTimeout(() => $('link5').focus(), 450);
    });

    // Pricing Catalog tabs
    document.querySelectorAll('[data-cat-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.catalogTab = btn.getAttribute('data-cat-tab');
        renderCatalog();
      });
    });

    // SEO direct order buttons
    document.querySelectorAll('[data-order-seo]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-order-seo');
        selectServiceAndPlatform('seo', pid, true);
        setTimeout(() => $('linkSeo').focus(), 450);
      });
    });

    // Form Step 1: Service Type
    document.querySelectorAll('[data-service-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.type = btn.getAttribute('data-service-type');
        state.platform = (PLATFORMS[state.type] || [])[0] || null;
        clearError();
        syncFormUI();
      });
    });

    // Guide accordion toggle
    $('guideToggleBtn').addEventListener('click', () => {
      $('guideBody').classList.toggle('hidden');
    });

    // 5-star inputs
    $('link5').addEventListener('input', checkLiveLink5);
    $('quantity').addEventListener('input', syncFormUI);
    $('qtyMinus').addEventListener('click', () => {
      const cur = parseInt($('quantity').value, 10) || 5;
      $('quantity').value = String(Math.max(5, cur - 5));
      syncFormUI();
    });
    $('qtyPlus').addEventListener('click', () => {
      const cur = parseInt($('quantity').value, 10) || 5;
      $('quantity').value = String(Math.min(1000, cur + 5));
      syncFormUI();
    });
    document.querySelectorAll('[data-qty-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        $('quantity').value = btn.getAttribute('data-qty-preset');
        syncFormUI();
      });
    });

    // Content mode
    document.querySelectorAll('[data-content-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.contentMode = btn.getAttribute('data-content-mode');
        syncFormUI();
      });
    });

    // Bad review inputs
    $('linksBad').addEventListener('input', syncFormUI);
    document.querySelectorAll('[data-prio]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.priority = btn.getAttribute('data-prio');
        syncFormUI();
      });
    });

    // SEO month presets
    document.querySelectorAll('[data-seo-months]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.seoMonths = parseInt(btn.getAttribute('data-seo-months'), 10) || 1;
        syncFormUI();
      });
    });

    // Payment method pick
    document.querySelectorAll('[data-pay-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.paymentMethod = btn.getAttribute('data-pay-method');
        state.userPickedPayMethod = true;
        syncFormUI();
      });
    });

    // Submit form
    $('orderForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      clearError();
      const order = buildOrder();
      if (!order) return;

      const btn = $('submitBtn');
      const sumBtn = $('sumSubmitBtn');
      btn.disabled = true;
      if (sumBtn) sumBtn.disabled = true;
      btn.innerHTML = `<span class="spin">⏳</span> ${escHtml(t('form.creating'))}`;

      let saved = false;
      try {
        const r = await fetch('/api/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(order),
        });
        if (r.ok) {
          saved = true;
          const respData = await r.json();
          if (typeof respData.total === 'number') order.total = respData.total;
          if (typeof respData.totalUsd === 'number') order.totalUsd = respData.totalUsd;
        }
      } catch (err) {
        saved = false;
      }

      order.saved = saved;
      persistOrder(order);
      renderPayment(order);

      btn.disabled = false;
      if (sumBtn) sumBtn.disabled = false;
      btn.textContent = t('form.submit');
    });

    // Summary panel submit shortcut & mobile bar shortcut
    $('sumSubmitBtn').addEventListener('click', () => $('orderForm').requestSubmit());
    $('mobileBarBtn').addEventListener('click', () => {
      const formRect = $('dat-don').getBoundingClientRect();
      if (formRect.top > window.innerHeight * 0.5 || formRect.bottom < 120) {
        $('dat-don').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        $('orderForm').requestSubmit();
      }
    });

    // Order tracker modal
    $('openTrackerBtn').addEventListener('click', openTrackerModal);
    $('footerTrackerBtn').addEventListener('click', openTrackerModal);
    $('closeTrackerBtn').addEventListener('click', closeTrackerModal);
    $('trackerModal').addEventListener('click', (e) => {
      if (e.target === $('trackerModal')) closeTrackerModal();
    });
    $('trackForm').addEventListener('submit', (e) => {
      e.preventDefault();
      lookupOrderCode($('trackInput').value);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !$('trackerModal').classList.contains('hidden')) {
        closeTrackerModal();
      }
    });

    applyI18n();
    restorePending();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
