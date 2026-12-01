/**
 * ============================================================
 *  Vicorp Order → Google Sheet
 *  Dán TOÀN BỘ file này vào: Sheet → Extensions → Apps Script
 *
 *  Deploy (quan trọng):
 *    Deploy → New deployment → chọn "Web app"
 *      - Description: Vicorp Order Sheet
 *      - Execute as: Me
 *      - Who has access: Anyone
 *    → Deploy → copy "Web app URL"
 *    → dán vào Vercel: Settings → Environment Variables
 *      GOOGLE_SHEET_WEBHOOK_URL = <Web app URL>
 *    → Redeploy project
 *
 *  Hướng dẫn chi tiết: SETUP-GOOGLESHEET.md
 * ============================================================
 */

// Để trống nếu script nằm ngay trong Sheet (Extensions → Apps Script).
// Nếu tạo script độc lập (script.google.com) thì dán ID của Sheet vào đây.
var SPREADSHEET_ID = '';

var SHEET_NAME = 'Orders';
var TZ = 'Asia/Ho_Chi_Minh';

var HEADERS = [
  'Ngày tạo',
  'Mã đơn',
  'Trạng thái',
  'Thanh toán',
  'Loại',
  'Nền tảng',
  'Số lượng',
  'Links',
  'Liên hệ',
  'Ghi chú',
  'VND',
  'USD',
  'Mã tham chiếu',
  'Ngôn ngữ',
  'Trả tiền lúc',
];

// Vị trí cột (1-based)
var COL_ORDER_ID = 2;
var COL_STATUS = 3;
var COL_LINKS = 8;
var COL_PAID_AT = 15;

/* ----------------------------- Web entry ----------------------------- */

// Health check: mở URL trên trình duyệt phải thấy {"ok":true}
function doGet() {
  return json_({ ok: true, service: 'vicorp-order-sheet' });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(30000);

    var raw = (e && e.postData && e.postData.contents) || '';
    if (!raw) return json_({ ok: false, error: 'empty_body' });

    var payload = JSON.parse(raw);
    var event = payload.event;
    var order = payload.order || {};

    var sheet = getSheet_();

    if (event === 'created') {
      var row = appendCreated_(sheet, order);
      return json_({ ok: true, action: 'created', row: row });
    }

    if (event === 'paid') {
      var updated = markPaid_(sheet, order);
      if (!updated) return json_({ ok: false, error: 'order_not_found', orderId: order.orderId || '' });
      return json_({ ok: true, action: 'paid', row: updated });
    }

    return json_({ ok: false, error: 'unknown_event', event: String(event) });
  } catch (err) {
    return json_({ ok: false, error: String((err && err.message) || err) });
  } finally {
    try {
      lock.releaseLock();
    } catch (ignore) {}
  }
}

/* ------------------------------ Sheet ------------------------------- */

function getSheet_() {
  var ss = SPREADSHEET_ID
    ? SpreadsheetApp.openById(SPREADSHEET_ID)
    : SpreadsheetApp.getActiveSpreadsheet();

  if (!ss) {
    throw new Error(
      'Không tìm thấy Spreadsheet — hãy dán script trong Sheet (Extensions → Apps Script) hoặc điền SPREADSHEET_ID'
    );
  }

  var sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }

  return sheet;
}

function appendCreated_(sheet, order) {
  var links = Array.isArray(order.links) ? order.links : [];
  var row = [
    fmtDate_(order.createdAt || Date.now()),
    String(order.orderId || ''),
    'PENDING',
    String(order.paymentMethod || ''),
    typeOf_(order),
    platformOf_(order),
    numOrBlank_(order.qty),
    links.join('\n'),
    String(order.contact || ''),
    String(order.note || ''),
    numOrBlank_(order.total),
    numOrBlank_(order.totalUsd),
    String(order.transferNote || ''),
    String(order.lang || ''),
    '',
  ];

  sheet.appendRow(row);
  var rowIndex = sheet.getLastRow();
  sheet.getRange(rowIndex, COL_LINKS).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP);
  return rowIndex;
}

function markPaid_(sheet, order) {
  var wanted = String(order.orderId || '').trim().toUpperCase();
  var lastRow = sheet.getLastRow();
  if (!wanted || lastRow < 2) return 0;

  var ids = sheet.getRange(2, COL_ORDER_ID, lastRow - 1, 1).getValues();
  for (var i = 0; i < ids.length; i++) {
    if (String(ids[i][0]).trim().toUpperCase() === wanted) {
      var rowIndex = i + 2;
      sheet.getRange(rowIndex, COL_STATUS).setValue('PAID');
      sheet.getRange(rowIndex, COL_PAID_AT).setValue(fmtDate_(order.paidAt || Date.now()));
      return rowIndex;
    }
  }
  return 0;
}

/* ----------------------------- Helpers ------------------------------ */

function typeOf_(order) {
  var raw = String((order && order.type) || '').toLowerCase();
  if (raw === 'seo' || raw === 'seo-monthly') return 'seo-monthly';
  if (raw === '5star' || raw === '5-star') return '5-star';
  if (raw === 'badreview' || raw === 'bad-removal') return 'bad-removal';
  return order.is5 ? '5-star' : 'bad-removal';
}

function platformOf_(order) {
  var p = order.platform || {};
  var label = String(p.label || '');
  var emoji = String(p.emoji || '');
  return (emoji + ' ' + label).trim();
}

function numOrBlank_(v) {
  if (v === 0) return 0;
  if (v === null || v === undefined || v === '') return '';
  var n = Number(v);
  return isNaN(n) ? String(v) : n;
}

function fmtDate_(v) {
  if (v === null || v === undefined || v === '') return '';
  var d;
  if (typeof v === 'number') {
    d = new Date(v);
  } else if (/^\d+$/.test(String(v).trim())) {
    d = new Date(Number(String(v).trim()));
  } else {
    d = new Date(v);
  }
  if (isNaN(d.getTime())) return String(v);
  return Utilities.formatDate(d, TZ, 'yyyy-MM-dd HH:mm:ss');
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
