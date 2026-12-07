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

  const { ICONS, PLATFORMS, GUIDES, I18N } = window.VICORP_STATIC;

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

    const unitVnd = LANG === 'en' ? 250000 : 75000;
    const unitUsd = LANG === 'en' ? 10 : 3;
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
