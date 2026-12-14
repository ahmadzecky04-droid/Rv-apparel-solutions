# R&V DENIM CONNECT — RFQ publik melalui Google Forms

## Mengapa jalur publik diganti?
Google Apps Script sedang mengalami laporan gangguan akses pada Web App publik: sebagian pengunjung mendapat halaman Google Drive “Sorry, unable to open the file” sebelum fungsi aplikasi berjalan, meskipun deployment disetel Execute as owner dan Anyone. Laporan publik masih berstatus ditangani di Issue Tracker Google. Untuk menghindari ketergantungan pada halaman Web App tersebut, jalur buyer dipindahkan ke Google Forms.

Google Forms akan menerima brief, sedangkan Apps Script tetap bekerja di belakang layar untuk menambahkan baris ke tab privat **RFQ Inbox** dan mengirim notifikasi Gmail.

## Yang sudah ada dan jangan dihapus
- Spreadsheet **R&V DENIM CONNECT — RFQ Register**
- Tab **RFQ Inbox** dan seluruh baris RFQ lama
- File utama **Code.gs** yang berisi `CONFIG`, `setupRfqSystem()`, `clean_()`, dan `safeCell_()`
- Deployment Apps Script lama (boleh dibiarkan; jangan dihapus dulu)

## Aktivasi Google Forms — sudah dijalankan oleh pemilik akun\n\nPUBLIC FORM URL yang diterbitkan dan dikirim pemilik:\n\nhttps://docs.google.com/forms/d/e/1FAIpQLSdsyHodgWAiEUAOvjLkg7LbJ9suEEnVo3Vw2l2MuENN2wisWA/viewform\n\nStatus kode: builder dan trigger sudah dibuat. Uji publik tanpa login dan uji satu respons baru ke RFQ Inbox masih harus dipastikan sebelum mengumumkan formulir kepada buyer.\n\n## Aktivasi Google Forms — cukup satu kali

1. Buka project Apps Script lama yang sudah memiliki register RFQ. Jangan buat project baru.
2. Pada panel **File**, tekan tanda **+**, pilih **Script**, lalu beri nama `RvfBuyerForm`.
3. Di tab browser lain, buka source ini:
   https://raw.githubusercontent.com/ahmadzecky04-droid/Rv-apparel-solutions/main/rfq-apps-script/RvfBuyerForm.gs
4. Salin seluruh isi source tersebut. Kembali ke file `RvfBuyerForm.gs`, hapus contoh isi file, tempel source, lalu Simpan.
5. Pada daftar fungsi di toolbar, pilih `createRvfBuyerForm`, lalu tekan **Jalankan**.
6. Setujui otorisasi Google Forms, pembuatan trigger, akses spreadsheet, dan pengiriman Gmail dari akun pemilik.
7. Setelah selesai, buka **Log eksekusi**. Salin baris **PUBLIC FORM URL** saja. Jangan salin atau membagikan **EDITOR URL**.

Fungsi ini dirancang idempotent: bila dijalankan ulang dalam project yang sama, fungsi menggunakan form yang tersimpan dan tidak membuat form baru. Trigger submit juga dibuat hanya jika belum ada.

## Pengaturan akses responden

Buka URL publik yang tercetak di Log eksekusi. Pastikan form:
- Dipublikasikan dan menerima respons.
- Tidak mewajibkan login Google.
- Tidak membatasi responden ke organisasi/domain tertentu.
- Tidak mengumpulkan email Google secara otomatis.
- Tidak membatasi satu respons per akun.

Jika Google Forms menampilkan pengaturan akses responden, pilih akses siapa pun yang memiliki tautan. Jangan aktifkan file upload atau batas satu respons karena dapat memaksa responden login.

## Tes akhir

1. Buka **PUBLIC FORM URL** di tab Samaran/Incognito.
2. Isi satu percobaan dengan kontak milik sendiri.
3. Kirim formulir.
4. Pastikan muncul konfirmasi Google Forms.
5. Buka spreadsheet internal dan pastikan satu baris baru muncul pada tab **RFQ Inbox** dengan sumber `Google Forms RFQ`.
6. Pastikan notifikasi Gmail baru masuk ke akun pemilik.

Setelah tes berhasil, kirim hanya **PUBLIC FORM URL** kepada asisten agar tombol website utama dapat diperbarui. Jangan mengirim Editor URL, tautan spreadsheet privat, password, kode verifikasi, atau token.

## Pemrosesan data

Form meminta nama/perusahaan, email atau WhatsApp, kota tujuan, kategori produk, perkiraan jumlah, target selesai, preferensi bahan, size range, detail/referensi, dan persetujuan tindak lanjut. Respons akan diproses oleh Google Forms dan Apps Script, disimpan pada tab RFQ Inbox privat, dan pemberitahuan dikirim melalui Gmail.

## Catatan keamanan dan operasional

- Jangan membagikan spreadsheet atau editor form kepada buyer.
- Google Forms tetap dikelola melalui akun pemilik; responden hanya menerima tautan publik.
- Ada validasi wajib dan persetujuan penggunaan informasi, tetapi belum ada CAPTCHA atau pembatasan alamat IP.
- RFQ bukan quotation, PO, kontrak, janji harga, MOQ, kapasitas, atau tanggal produksi.
- Pertahankan register RFQ dan file Code.gs. Jangan hapus deployment lama sampai form baru lulus uji publik dan website sudah diperbarui.
