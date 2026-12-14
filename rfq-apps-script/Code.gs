/**
 * R&V Apparel Solutions | DENIM CONNECT
 * No-subscription RFQ intake: Google Sheets storage + Gmail alert.
 * Run setupRfqSystem() once, then deploy as a Web app.
 */
const CONFIG = {
  SPREADSHEET_NAME: 'R&V DENIM CONNECT — RFQ Register',
  SHEET_NAME: 'RFQ Inbox',
  OWNER_EMAIL_PROPERTY: 'RFQ_OWNER_EMAIL',
  SPREADSHEET_ID_PROPERTY: 'RFQ_SPREADSHEET_ID',
  RATE_LIMIT_SECONDS: 90
};

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('RFQ | R&V Apparel Solutions — DENIM CONNECT')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function setupRfqSystem() {
  const props = PropertiesService.getScriptProperties();
  const ownerEmail = Session.getEffectiveUser().getEmail();
  if (!ownerEmail) throw new Error('Email pemilik Google tidak terdeteksi. Jalankan setup dari akun Gmail pemilik.');

  let spreadsheetId = props.getProperty(CONFIG.SPREADSHEET_ID_PROPERTY);
  let spreadsheet;
  if (spreadsheetId) {
    spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  } else {
    spreadsheet = SpreadsheetApp.create(CONFIG.SPREADSHEET_NAME);
    spreadsheetId = spreadsheet.getId();
    props.setProperty(CONFIG.SPREADSHEET_ID_PROPERTY, spreadsheetId);
  }

  let sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(CONFIG.SHEET_NAME);
  const headers = [
    'Submitted At', 'RFQ ID', 'Name / Company', 'Email / WhatsApp',
    'Product Category', 'Estimated Quantity', 'Target Completion',
    'Material Preference', 'Size Range / Size Chart', 'Project Details',
    'Consent', 'Source', 'Status', 'Delivery Location'
  ];

  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    sheet.getRange(1, 1, 1, headers.length)
      .setFontWeight('bold').setBackground('#101c2b').setFontColor('#ffffff');
    sheet.setFrozenRows(1);
    sheet.autoResizeColumns(1, headers.length);
  } else {
    const lastColumn = sheet.getLastColumn();
    const existing = sheet.getRange(1, 1, 1, lastColumn).getValues()[0];
    const legacyHeaders = headers.slice(0, -1);
    if (lastColumn === legacyHeaders.length && existing.join('|') === legacyHeaders.join('|')) {
      // Safe additive migration: preserve all existing RFQ rows and add one new column.
      sheet.getRange(1, headers.length).setValue(headers[headers.length - 1]);
      sheet.getRange(1, headers.length)
        .setFontWeight('bold').setBackground('#101c2b').setFontColor('#ffffff');
      sheet.autoResizeColumn(headers.length);
    } else if (lastColumn !== headers.length || existing.join('|') !== headers.join('|')) {
      throw new Error('Header RFQ Sheet tidak sesuai. Register tidak diubah; periksa struktur sheet sebelum setup ulang.');
    }
  }

  props.setProperty(CONFIG.OWNER_EMAIL_PROPERTY, ownerEmail);
  return {
    message: 'Setup selesai. Simpan URL Spreadsheet ini untuk arsip internal.',
    spreadsheetUrl: spreadsheet.getUrl(),
    ownerEmail: ownerEmail
  };
}

function submitRfq(form) {
  form = form || {};
  // Honeypot: bots receive a generic success response, but no row is stored.
  if (clean_(form.website, 200)) {
    return { ok: true, rfqId: 'RFQ-RECEIVED', message: 'Brief diterima.' };
  }

  const payload = {
    name: clean_(form.name, 120),
    contact: clean_(form.contact, 160),
    product: clean_(form.product, 80),
    quantity: clean_(form.quantity, 80),
    deadline: clean_(form.deadline, 80),
    material: clean_(form.material, 160),
    sizeRange: clean_(form.sizeRange, 160),
    details: clean_(form.details, 1500),
    location: clean_(form.location, 120),
    consent: form.consent === true || String(form.consent) === 'true'
  };

  if (payload.name.length < 2) throw new Error('Mohon isi nama atau perusahaan (minimal 2 karakter).');
  if (payload.contact.length < 6) throw new Error('Mohon isi email atau nomor WhatsApp yang valid.');
  if (!payload.product) throw new Error('Mohon pilih kategori produk.');
  if (!payload.consent) throw new Error('Persetujuan penggunaan data untuk tindak lanjut wajib dicentang.');

  const allowedProducts = [
    'Celana jeans', 'Jaket jeans', 'Kemeja jeans', 'Celana cargo',
    'Chino', 'Rok jeans', 'Wearpack', 'Produk lain'
  ];
  if (allowedProducts.indexOf(payload.product) === -1) throw new Error('Kategori produk tidak dikenali.');

  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty(CONFIG.SPREADSHEET_ID_PROPERTY);
  const ownerEmail = props.getProperty(CONFIG.OWNER_EMAIL_PROPERTY) || Session.getEffectiveUser().getEmail();
  if (!spreadsheetId || !ownerEmail) {
    throw new Error('Penerimaan RFQ belum diaktifkan pemilik. Silakan hubungi R&V melalui Instagram.');
  }

  const digest = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, payload.contact.toLowerCase().trim());
  const contactKey = 'rfq_' + digest.map(function (b) {
    return ('0' + (b & 0xff).toString(16)).slice(-2);
  }).join('').slice(0, 32);
  const cache = CacheService.getScriptCache();
  if (cache.get(contactKey)) {
    throw new Error('Brief dari kontak ini baru saja diterima. Tunggu sebentar sebelum mengirim ulang.');
  }

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error('Sistem sedang menerima brief lain. Silakan coba kembali.');

  let rfqId;
  let submittedAt;
  try {
    // Re-check after acquiring the lock to prevent near-simultaneous duplicate submissions.
    if (cache.get(contactKey)) {
      throw new Error('Brief dari kontak ini baru saja diterima. Tunggu sebentar sebelum mengirim ulang.');
    }
    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) throw new Error('Sheet RFQ tidak ditemukan. Pemilik perlu menjalankan setup ulang.');
    submittedAt = new Date();
    rfqId = 'RFQ-' + Utilities.formatDate(submittedAt, Session.getScriptTimeZone(), 'yyyyMMdd') +
      '-' + Utilities.getUuid().slice(0, 6).toUpperCase();

    sheet.appendRow([
      submittedAt, rfqId, safeCell_(payload.name), safeCell_(payload.contact),
      safeCell_(payload.product), safeCell_(payload.quantity), safeCell_(payload.deadline),
      safeCell_(payload.material), safeCell_(payload.sizeRange), safeCell_(payload.details),
      'Yes', 'Website RFQ', 'NEW', safeCell_(payload.location)
    ]);
    SpreadsheetApp.flush();
    cache.put(contactKey, '1', CONFIG.RATE_LIMIT_SECONDS);
  } finally {
    lock.releaseLock();
  }

  const emailSubject = '[' + rfqId + '] RFQ baru — ' + payload.name + ' | R&V DENIM CONNECT';
  const emailBody = [
    'Permintaan quotation baru masuk melalui website R&V.', '',
    'RFQ ID: ' + rfqId,
    'Nama/perusahaan: ' + payload.name,
    'Email/WhatsApp: ' + payload.contact,
    'Kategori: ' + payload.product,
    'Jumlah perkiraan: ' + (payload.quantity || 'Belum disebutkan'),
    'Target selesai: ' + (payload.deadline || 'Belum disebutkan'),
    'Preferensi bahan: ' + (payload.material || 'Belum disebutkan'),
    'Size range/chart: ' + (payload.sizeRange || 'Belum disebutkan'),
    'Kota pengiriman: ' + (payload.location || 'Belum disebutkan'),
    'Detail proyek: ' + (payload.details || 'Belum disebutkan'), '',
    'Status awal: NEW — belum ada harga, kapasitas, MOQ atau jadwal yang dijanjikan.',
    'Buka register internal: https://docs.google.com/spreadsheets/d/' + spreadsheetId + '/edit'
  ].join('\n');

  try {
    GmailApp.sendEmail(ownerEmail, emailSubject, emailBody, { name: 'R&V DENIM CONNECT RFQ' });
    return { ok: true, rfqId: rfqId, message: 'Brief berhasil diterima. Tim R&V akan meninjau kebutuhan Anda.' };
  } catch (mailError) {
    console.error('RFQ saved but email notification failed: ' + mailError);
    return {
      ok: true,
      rfqId: rfqId,
      message: 'Brief berhasil tersimpan. Notifikasi internal sedang mengalami gangguan; tim tetap dapat meninjau register.'
    };
  }
}

function clean_(value, maxLength) {
  return String(value == null ? '' : value)
    .replace(/[\u0000-\u001f\u007f]/g, ' ')
    .replace(/<[^>]*>/g, '')
    .trim().slice(0, maxLength);
}

function safeCell_(value) {
  const text = String(value || '');
  return /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
}

/**
 * Run manually in the Apps Script editor after setupRfqSystem().
 * Returns a configuration summary for the owner; it is not exposed by doGet().
 */
function getRfqSystemStatus() {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty(CONFIG.SPREADSHEET_ID_PROPERTY);
  const ownerEmail = props.getProperty(CONFIG.OWNER_EMAIL_PROPERTY);
  if (!spreadsheetId || !ownerEmail) {
    return { configured: false, message: 'Setup belum lengkap. Jalankan setupRfqSystem() dari akun pemilik.' };
  }
  const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
  if (!sheet) {
    return { configured: false, message: 'Register RFQ tidak ditemukan. Periksa spreadsheet milik akun pemilik.' };
  }
  return {
    configured: true,
    ownerEmail: ownerEmail,
    spreadsheetUrl: spreadsheet.getUrl(),
    sheetName: CONFIG.SHEET_NAME,
    savedRfqCount: Math.max(0, sheet.getLastRow() - 1),
    message: 'Konfigurasi dasar tersedia. Deployment web app dan pengujian RFQ publik masih harus diperiksa terpisah.'
  };
}
