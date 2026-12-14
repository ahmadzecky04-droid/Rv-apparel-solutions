/**
 * R&V DENIM CONNECT — PUBLIC BUYER FORM (Google Forms fallback)
 * Add this as a NEW script file in the existing Apps Script project.
 * Run createRvfBuyerForm() ONCE from the owner account.
 *
 * Keeps the existing RFQ Inbox sheet and all old rows intact.
 * Does not expose the private spreadsheet URL to respondents.
 */

const RVF_FORM_CONFIG = {
  TITLE: 'R&V DENIM CONNECT — Permintaan Penawaran Produksi (RFQ)',
  FORM_ID_PROPERTY: 'RFQ_PUBLIC_FORM_ID',
  FORM_URL_PROPERTY: 'RFQ_PUBLIC_FORM_URL',
  RESPONSE_HANDLER: 'handleRvfBuyerFormSubmit'
};

/**
 * Creates and publishes the buyer form, then installs one submit trigger.
 * Safe to run again: reuses the saved form and avoids duplicate triggers.
 */
function createRvfBuyerForm() {
  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty(CONFIG.SPREADSHEET_ID_PROPERTY);
  const ownerEmail = props.getProperty(CONFIG.OWNER_EMAIL_PROPERTY) || Session.getEffectiveUser().getEmail();

  if (!spreadsheetId || !ownerEmail) {
    throw new Error('Register RFQ belum siap. Jalankan setupRfqSystem() terlebih dahulu dari akun pemilik.');
  }

  let form;
  const existingId = props.getProperty(RVF_FORM_CONFIG.FORM_ID_PROPERTY);

  if (existingId) {
    try {
      form = FormApp.openById(existingId);
    } catch (error) {
      throw new Error('Form RFQ yang tersimpan tidak dapat dibuka. Jangan hapus data. Minta pemeriksaan sebelum membuat form pengganti.');
    }
  } else {
    form = FormApp.create(RVF_FORM_CONFIG.TITLE, true);
    form.setDescription(
      'R&V Apparel Solutions — DENIM CONNECT\n' +
      'Formulir ini digunakan untuk meninjau kebutuhan sourcing dan koordinasi produksi denim/apparel. ' +
      'Harga, MOQ, kapasitas, sampel, dan lead time dikonfirmasi per proyek setelah evaluasi.\n\n' +
      'Data yang Anda kirim disimpan pada register internal R&V dan digunakan untuk menindaklanjuti permintaan ini. ' +
      'Jangan mengirim kata sandi atau data pembayaran rahasia.'
    );

    form.addTextItem()
      .setTitle('Nama / perusahaan')
      .setHelpText('Nama perorangan atau perusahaan yang mengajukan permintaan.')
      .setRequired(true);

    form.addTextItem()
      .setTitle('Email atau WhatsApp aktif')
      .setHelpText('Tuliskan alamat email atau nomor WhatsApp agar R&V dapat menghubungi Anda.')
      .setRequired(true);

    form.addTextItem()
      .setTitle('Kota tujuan pengiriman')
      .setHelpText('Contoh: Bandung, Jakarta, atau kota lainnya.')
      .setRequired(false);

    form.addMultipleChoiceItem()
      .setTitle('Jenis produk')
      .setChoiceValues([
        'Celana jeans', 'Jaket jeans', 'Kemeja jeans', 'Celana cargo',
        'Chino', 'Rok jeans', 'Wearpack', 'Produk lain'
      ])
      .setRequired(true);

    form.addTextItem()
      .setTitle('Jumlah perkiraan')
      .setHelpText('Contoh: 300 pcs atau belum ditentukan.')
      .setRequired(false);

    form.addTextItem()
      .setTitle('Target selesai')
      .setHelpText('Contoh: akhir Mei atau fleksibel.')
      .setRequired(false);

    form.addTextItem()
      .setTitle('Preferensi bahan')
      .setHelpText('Contoh: denim 12 oz, twill, atau belum tahu.')
      .setRequired(false);

    form.addTextItem()
      .setTitle('Size range / size chart')
      .setHelpText('Contoh: S–XXL atau size chart tersedia.')
      .setRequired(false);

    form.addParagraphTextItem()
      .setTitle('Detail kebutuhan / referensi')
      .setHelpText('Model, warna, detail jahitan, finishing, tautan referensi, dan catatan lain.')
      .setRequired(false);

    form.addCheckboxItem()
      .setTitle('Persetujuan penggunaan informasi')
      .setChoiceValues([
        'Saya setuju informasi ini digunakan R&V Apparel Solutions untuk meninjau dan menindaklanjuti permintaan produksi ini.'
      ])
      .setRequired(true);

    form.setCollectEmail(false);
    form.setLimitOneResponsePerUser(false);
    form.setShuffleQuestions(false);
    form.setShowLinkToRespondAgain(false);
    form.setPublishingSummary(false);
    form.setConfirmationMessage(
      'Terima kasih. Brief Anda telah diterima oleh formulir R&V DENIM CONNECT. ' +
      'Permintaan akan ditinjau; pengiriman formulir bukan persetujuan harga atau komitmen produksi.'
    );
    form.setPublished(true);

    props.setProperty(RVF_FORM_CONFIG.FORM_ID_PROPERTY, form.getId());
    props.setProperty(RVF_FORM_CONFIG.FORM_URL_PROPERTY, form.getPublishedUrl());
  }

  // Ensure the form is published and accepting responses.
  if (!form.isPublished()) form.setPublished(true);
  form.setAcceptingResponses(true);

  const triggers = ScriptApp.getProjectTriggers();
  const triggerExists = triggers.some(function (trigger) {
    return trigger.getHandlerFunction() === RVF_FORM_CONFIG.RESPONSE_HANDLER;
  });

  if (!triggerExists) {
    ScriptApp.newTrigger(RVF_FORM_CONFIG.RESPONSE_HANDLER)
      .forForm(form)
      .onFormSubmit()
      .create();
  }

  const publicUrl = form.getPublishedUrl();
  props.setProperty(RVF_FORM_CONFIG.FORM_URL_PROPERTY, publicUrl);

  Logger.log('PUBLIC FORM URL (berikan kepada buyer): ' + publicUrl);
  Logger.log('EDITOR URL (rahasia, jangan dibagikan): ' + form.getEditUrl());
  Logger.log('Form siap. Form ini menyimpan setiap RFQ ke tab RFQ Inbox dan mengirim notifikasi Gmail.');
  return {
    publicUrl: publicUrl,
    message: 'Form publik berhasil dibuat/diperiksa. Salin hanya PUBLIC FORM URL dari Log eksekusi.'
  };
}

/**
 * Trigger Google Forms: saves each submitted response to the existing RFQ Inbox
 * and sends an owner notification. This runs as the form owner.
 */
function handleRvfBuyerFormSubmit(event) {
  if (!event || !event.response) {
    throw new Error('Handler ini hanya berjalan melalui trigger pengiriman Google Forms.');
  }

  const answers = {};
  event.response.getItemResponses().forEach(function (itemResponse) {
    const title = itemResponse.getItem().getTitle();
    const value = itemResponse.getResponse();
    answers[title] = Array.isArray(value) ? value.join(', ') : String(value == null ? '' : value);
  });

  const payload = {
    name: clean_(answers['Nama / perusahaan'], 120),
    contact: clean_(answers['Email atau WhatsApp aktif'], 160),
    location: clean_(answers['Kota tujuan pengiriman'], 120),
    product: clean_(answers['Jenis produk'], 80),
    quantity: clean_(answers['Jumlah perkiraan'], 80),
    deadline: clean_(answers['Target selesai'], 80),
    material: clean_(answers['Preferensi bahan'], 160),
    sizeRange: clean_(answers['Size range / size chart'], 160),
    details: clean_(answers['Detail kebutuhan / referensi'], 1500),
    consent: clean_(answers['Persetujuan penggunaan informasi'], 300)
  };

  if (payload.name.length < 2 || payload.contact.length < 6 || !payload.product ||
      payload.consent.indexOf('Saya setuju') === -1) {
    throw new Error('Jawaban RFQ tidak lengkap atau persetujuan penggunaan informasi tidak ditemukan.');
  }

  const props = PropertiesService.getScriptProperties();
  const spreadsheetId = props.getProperty(CONFIG.SPREADSHEET_ID_PROPERTY);
  const ownerEmail = props.getProperty(CONFIG.OWNER_EMAIL_PROPERTY) || Session.getEffectiveUser().getEmail();
  if (!spreadsheetId || !ownerEmail) {
    throw new Error('Konfigurasi register RFQ tidak ditemukan. Tidak ada data yang ditulis.');
  }

  const responseId = event.response.getId();
  const processedKey = 'RFQ_FORM_RESPONSE_' + responseId;
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error('Register sedang menerima permintaan lain. Coba kirim ulang nanti.');

  let rfqId;
  const submittedAt = event.response.getTimestamp() || new Date();

  try {
    const previous = props.getProperty(processedKey);
    if (previous) return;

    const spreadsheet = SpreadsheetApp.openById(spreadsheetId);
    const sheet = spreadsheet.getSheetByName(CONFIG.SHEET_NAME);
    if (!sheet) throw new Error('Tab RFQ Inbox tidak ditemukan. Data tidak ditulis.');

    rfqId = 'RFQ-' + Utilities.formatDate(submittedAt, Session.getScriptTimeZone(), 'yyyyMMdd') +
      '-' + Utilities.getUuid().slice(0, 6).toUpperCase();

    sheet.appendRow([
      submittedAt, rfqId, safeCell_(payload.name), safeCell_(payload.contact),
      safeCell_(payload.product), safeCell_(payload.quantity), safeCell_(payload.deadline),
      safeCell_(payload.material), safeCell_(payload.sizeRange), safeCell_(payload.details),
      'Yes', 'Google Forms RFQ', 'NEW', safeCell_(payload.location)
    ]);
    SpreadsheetApp.flush();
    props.setProperty(processedKey, rfqId);
  } finally {
    lock.releaseLock();
  }

  const registerSpreadsheet = SpreadsheetApp.openById(spreadsheetId);
  const registerSheet = registerSpreadsheet.getSheetByName(CONFIG.SHEET_NAME);
  if (!registerSheet) throw new Error('Tab RFQ Inbox tidak ditemukan saat membuat tautan notifikasi.');
  const registerUrl = registerSpreadsheet.getUrl() + '#gid=' + registerSheet.getSheetId();

  const subject = '[' + rfqId + '] RFQ baru — ' + payload.name + ' | R&V DENIM CONNECT';
  const body = [
    'Permintaan quotation baru masuk melalui Google Forms R&V.', '',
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
    'Buka Google Sheets RFQ Inbox (khusus pengelola): ' + registerUrl
  ].join('\n');

  try {
    GmailApp.sendEmail(ownerEmail, subject, body, { name: 'R&V DENIM CONNECT RFQ' });
  } catch (mailError) {
    console.error('RFQ tersimpan tetapi notifikasi Gmail gagal: ' + mailError);
  }
}
