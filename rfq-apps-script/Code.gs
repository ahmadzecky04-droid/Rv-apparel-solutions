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

/* Self-contained buyer form: this is the only required source file to paste into Apps Script. */
const RFQ_HTML = String.raw`<!doctype html>
<html lang="id">
<head>
  <base target="_top"><meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <meta name="theme-color" content="#101c2b">
  <style>
    :root{--navy:#101c2b;--ink:#192c40;--orange:#c28a5b;--paper:#faf9f6;--muted:#657483;--line:#dddcd5}
    *{box-sizing:border-box}body{margin:0;background:var(--paper);font-family:Arial,sans-serif;color:var(--ink)}
    .wrap{max-width:760px;margin:0 auto;padding:24px 16px 44px}
    .brand{background:var(--navy);color:white;padding:22px;border-left:5px solid var(--orange)}
    .brand small{display:block;color:#d9b18c;letter-spacing:.18em;font-size:11px;margin-top:6px}
    h1{font-size:27px;margin:24px 0 8px;color:var(--navy)}.intro{color:var(--muted);font-size:14px;line-height:1.65;margin-bottom:20px}
    form{background:#fff;border:1px solid var(--line);padding:22px;display:grid;gap:15px}
    label{display:grid;gap:7px;font-size:12px;font-weight:700}
    input,select,textarea{width:100%;padding:13px;border:1px solid #cfd4d8;border-radius:4px;background:white;color:var(--ink);font:14px Arial}
    textarea{resize:vertical;min-height:100px}.two{display:grid;grid-template-columns:1fr 1fr;gap:12px}
    .consent{display:flex;gap:9px;align-items:flex-start;font-weight:400;line-height:1.5}
    .consent input{width:18px;height:18px;margin-top:1px;flex:0 0 auto}
    button{border:0;background:var(--navy);color:white;padding:15px;font-weight:700;font-size:14px;cursor:pointer}
    button:disabled{opacity:.55;cursor:wait}
    #status{display:none;padding:14px;background:#edf3ee;border-left:4px solid #3f8052;line-height:1.55;font-size:13px}
    #status.error{background:#f7eded;border-color:#a64040}
    .privacy,.foot{font-size:11px;line-height:1.6;color:var(--muted)}
    .honeypot{position:absolute;left:-10000px;top:auto;width:1px;height:1px;overflow:hidden}
    @media(max-width:560px){.two{grid-template-columns:1fr}form{padding:16px}h1{font-size:23px}}
  </style>
</head>
<body>
  <main class="wrap">
    <header class="brand"><strong style="font-size:25px;letter-spacing:.04em">R&amp;V APPAREL SOLUTIONS</strong>
      <small>DENIM CONNECT · GARMENT SOURCING &amp; PRODUCTION COORDINATION</small>
    </header>
    <h1>Permintaan Penawaran Produksi (RFQ)</h1>
    <p class="intro">Ceritakan kebutuhan denim atau apparel Anda. Informasi ini membantu R&amp;V meninjau brief dan menentukan langkah berikutnya. Harga, MOQ, kapasitas, sample, dan lead time akan dikonfirmasi per proyek setelah evaluasi.</p>
    <div id="status" role="status" aria-live="polite"></div>
    <form id="rfqForm">
      <label>Nama / perusahaan *
        <input name="name" required maxlength="120" autocomplete="organization" placeholder="Nama Anda atau perusahaan">
      </label>
      <label>Email atau WhatsApp *
        <input name="contact" required maxlength="160" autocomplete="email" placeholder="Email / nomor WhatsApp aktif">
      </label>
      <label>Kota tujuan pengiriman
        <input name="location" maxlength="120" placeholder="Contoh: Bandung / Jakarta / kota lainnya">
      </label>
      <label>Jenis produk *
        <select name="product" required><option value="">Pilih kategori</option>
          <option>Celana jeans</option><option>Jaket jeans</option><option>Kemeja jeans</option>
          <option>Celana cargo</option><option>Chino</option><option>Rok jeans</option>
          <option>Wearpack</option><option>Produk lain</option>
        </select>
      </label>
      <div class="two">
        <label>Jumlah perkiraan<input name="quantity" maxlength="80" placeholder="Contoh: 300 pcs / belum ditentukan"></label>
        <label>Target selesai<input name="deadline" maxlength="80" placeholder="Contoh: akhir Mei / fleksibel"></label>
      </div>
      <div class="two">
        <label>Preferensi bahan<input name="material" maxlength="160" placeholder="Contoh: denim 12 oz, twill, belum tahu"></label>
        <label>Size range / size chart<input name="sizeRange" maxlength="160" placeholder="Contoh: S–XXL / size chart tersedia"></label>
      </div>
      <label>Detail kebutuhan / referensi
        <textarea name="details" maxlength="1500" placeholder="Model, warna, detail jahitan, finishing, contoh referensi, lokasi kirim, atau informasi lainnya."></textarea>
      </label>
      <div class="honeypot" aria-hidden="true"><label>Website <input name="website" tabindex="-1" autocomplete="off"></label></div>
      <label class="consent"><input type="checkbox" name="consent" required>
        <span>Saya setuju informasi ini digunakan R&amp;V Apparel Solutions untuk meninjau dan menindaklanjuti permintaan produksi ini.</span>
      </label>
      <button id="submitBtn" type="submit">Kirim brief kepada R&amp;V ↗</button>
      <p class="privacy">Informasi RFQ disimpan pada Google Sheet internal R&amp;V dan digunakan untuk menindaklanjuti permintaan ini. Pengiriman formulir bukan persetujuan harga, kapasitas, jadwal, atau komitmen produksi. Baca <a href="https://ahmadzecky04-droid.github.io/Rv-apparel-solutions/privacy.html" target="_blank" rel="noopener">Kebijakan Privasi website</a>.</p>
    </form>
    <p class="foot">R&amp;V Apparel Solutions · DENIM CONNECT · Bandung Raya, Indonesia</p>
  </main>
  <script>
    const form=document.getElementById('rfqForm'),button=document.getElementById('submitBtn'),statusBox=document.getElementById('status');
    function showStatus(message,isError){statusBox.textContent=message;statusBox.style.display='block';statusBox.className=isError?'error':'';}
    form.addEventListener('submit',function(event){
      event.preventDefault();if(!form.reportValidity())return;
      const data=Object.fromEntries(new FormData(form).entries());data.consent=form.elements.consent.checked;
      button.disabled=true;button.textContent='Mengirim brief…';statusBox.style.display='none';
      google.script.run.withSuccessHandler(function(result){
        button.disabled=false;button.textContent='Kirim brief kepada R&V ↗';
        if(result&&result.ok){showStatus(result.message+(result.rfqId?' Kode referensi: '+result.rfqId+'.':''),false);form.reset();}
        else{showStatus('Brief belum dapat dipastikan tersimpan. Silakan hubungi R&V melalui Instagram.',true);}
      }).withFailureHandler(function(error){
        button.disabled=false;button.textContent='Kirim brief kepada R&V ↗';
        showStatus((error&&error.message)?error.message:'Terjadi gangguan. Silakan coba lagi atau hubungi R&V melalui Instagram.',true);
      }).submitRfq(data);
    });
  </script>
</body>
</html>
`;

function doGet() {
  return HtmlService.createHtmlOutput(RFQ_HTML)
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
