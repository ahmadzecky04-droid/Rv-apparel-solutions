# R&V DENIM CONNECT — Aktivasi RFQ (panduan paling sederhana)

Backend ini gratis dan memakai Google Sheet privat serta Gmail milik akun Google Anda. **Source sudah disatukan: cukup salin satu file Code.gs.** Anda tidak perlu membuat file HTML atau mengedit manifest.

## Yang sudah saya siapkan
- Form RFQ untuk nama/perusahaan, kontak, kota kirim, kategori produk, jumlah, target selesai, bahan, ukuran, dan detail proyek.
- Penyimpanan ke Google Sheet privat milik akun Anda.
- Email pemberitahuan RFQ baru ke akun pemilik.
- Validasi isian, persetujuan penggunaan data, honeypot, pengunci duplikasi, dan jeda pengiriman berulang.
- Halaman utama tetap memakai cara aman (salin brief ke Instagram) sampai tes RFQ publik benar-benar berhasil.

## Bantuan Anda hanya satu kali: 4 langkah

**1. Buka editor Google Apps Script**

Gunakan Chrome di HP. Bila tampilan editor tidak benar, tekan menu Chrome ⋮ lalu aktifkan **Situs desktop**. Pastikan Anda login ke akun Google yang akan menerima notifikasi RFQ dan memiliki register.

Buka: https://script.new

**2. Masukkan satu file**

Di tab lain, buka source lengkap ini:

https://raw.githubusercontent.com/ahmadzecky04-droid/Rv-apparel-solutions/main/rfq-apps-script/Code.gs

Pilih dan salin seluruh isi halaman tersebut. Kembali ke Apps Script, buka file bawaan Code.gs, hapus contoh kode, tempel isi yang baru, lalu Simpan. Tidak perlu membuat file HTML tambahan.

**3. Buat register privat otomatis**

Pada daftar fungsi di bagian atas editor, pilih setupRfqSystem, lalu tekan **Run/Jalankan**. Setujui permintaan akses Google untuk membuat Google Sheet dan mengirim pemberitahuan Gmail. Google Sheet akan dibuat otomatis dan tetap privat.

Setelah selesai, tidak perlu mengirim URL Google Sheet kepada saya.

**4. Terbitkan form untuk buyer**

Tekan **Deploy → New deployment → Web app**, lalu pilih:
- **Execute as:** Me (akun Anda).
- **Who has access:** Anyone, termasuk pengunjung yang tidak login, bila pilihan itu tersedia.

Tekan **Deploy** dan selesaikan konfirmasi Google. Salin URL produksi yang berakhir dengan /exec (bukan /dev).

## Tes akhir yang saya perlukan

Buka URL /exec di tab samaran/Incognito Chrome. Isi satu RFQ percobaan dengan kontak tes milik Anda sendiri. Pastikan halaman menampilkan kode RFQ, satu baris tes masuk ke Google Sheet privat, dan notifikasi masuk ke Gmail.

**Kirim hanya URL produksi yang berakhir /exec kepada saya melalui percakapan ini.** Jangan kirim kata sandi, kode verifikasi, token, atau URL Google Sheet.

Setelah menerima URL dan tes publik terkonfirmasi, saya yang akan menyambungkan website, memperbarui kebijakan privasi, menjalankan pemeriksaan ulang, dan memastikan alur buyer. Jangan aktifkan formulir publik dari website sebelum langkah itu selesai.

## Bila opsi akses anonim tidak tersedia

Berhenti di sana dan beri tahu saya. Jangan pilih "Anyone with Google account" sebagai pengganti, karena buyer umum harus bisa mengirim tanpa login Google. Website akan tetap memakai salin-brief ke Instagram sampai tersedia akses publik yang sesuai.

## Batasan yang transparan

Ini adalah pencatatan RFQ sederhana, bukan CRM penuh. Google Apps Script memiliki kuota dan kebijakan akun. Ada proteksi spam dasar, tetapi belum ada CAPTCHA atau pembatasan berbasis alamat IP. RFQ bukan penawaran harga, PO, kontrak, atau janji kapasitas dan tanggal produksi.

## Source tambahan untuk pemeliharaan

- Form HTML terpisah (tidak diperlukan untuk instalasi satu-file): https://github.com/ahmadzecky04-droid/Rv-apparel-solutions/blob/main/rfq-apps-script/Index.html
- Manifest (opsional; deployment disetel langsung dari menu Deploy): https://github.com/ahmadzecky04-droid/Rv-apparel-solutions/blob/main/rfq-apps-script/appsscript.json
