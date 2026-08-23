# SPIP Monitor — Inspektorat Provinsi Sulawesi Tengah

Aplikasi web mobile (PWA — bisa "Add to Home Screen" di HP) untuk memantau
maturitas SPIP Perangkat Daerah, dengan sinkronisasi data langsung dari
Google Sheets.

Proyek ini sudah **teruji berhasil di-build** (lihat `dist/` setelah `npm run build`).

---

## 1. Jalankan di komputer (opsional, untuk uji coba)

Butuh Node.js versi 18 ke atas ([unduh di sini](https://nodejs.org)).

```bash
cd spip-monitor-app
npm install
npm run dev
```

Buka alamat yang muncul di terminal (biasanya `http://localhost:5173`) di
browser HP dan komputer yang satu jaringan Wi-Fi untuk mengetesnya di layar HP
sungguhan.

---

## 2. Deploy gratis ke internet (Vercel — paling mudah)

**Cara A — tanpa command line, drag & drop:**

1. Jalankan dulu di komputer: `npm install` lalu `npm run build`
   (ini akan membuat folder `dist/`).
2. Buka https://vercel.com → daftar/login gratis (bisa pakai akun Google).
3. Klik **Add New → Project → pilih "Deploy without Git" / drag folder**.
4. Seret folder `dist/` ke halaman tersebut.
5. Vercel akan memberi Anda alamat seperti
   `https://spip-monitor-xxxx.vercel.app` — inilah alamat aplikasi Anda.

**Cara B — lewat command line (kalau sudah instal Node.js):**

```bash
cd spip-monitor-app
npm install
npm install -g vercel
vercel login
vercel --prod
```

Ikuti instruksi di layar (tekan Enter untuk semua pertanyaan default).
Setelah selesai, Vercel menampilkan URL aplikasi Anda.

---

## 3. Pasang di layar utama HP (jadi seperti aplikasi asli)

- **Android (Chrome):** buka URL aplikasi → menu titik tiga → **"Tambahkan ke
  layar utama" / "Install app"**.
- **iPhone (Safari):** buka URL aplikasi → tombol Share (kotak dengan panah
  ke atas) → **"Add to Home Screen"**.

Ikon aplikasi akan muncul di HP dan terbuka tanpa address bar browser,
persis seperti aplikasi native.

---

## 4. Siapkan Google Sheet sebagai sumber data real-time

1. Buat Google Sheet baru. Baris pertama diisi header:

   ```
   Nama_OPD | LP | PR | KP | IK | PM | TL_Selesai | TL_Total
   ```

2. Isi satu baris per Perangkat Daerah, skor 0–5 untuk tiap unsur SPIP.
3. Klik **Share** → ubah menjadi **"Anyone with the link" — Viewer**.
4. Salin URL sheet-nya (contoh:
   `https://docs.google.com/spreadsheets/d/1AbCdEfG.../edit#gid=0`).
5. Buka aplikasi SPIP Monitor di HP → tab **Sinkron** → tempel URL tadi →
   **Sambungkan & Tarik Data**.
6. Aktifkan **"Auto tiap 60 dtk"** agar dashboard otomatis memperbarui diri
   setiap kali data di Sheet diubah — oleh Anda sendiri atau tim OPD lain
   yang diberi akses edit ke sheet tersebut.

Karena aplikasi ini sudah berjalan sebagai situs web sungguhan (bukan
pratinjau artifact), pengambilan data dari Google Sheets akan berfungsi
normal tanpa batasan sandbox.

---

## 5. Struktur proyek

```
spip-monitor-app/
├── index.html            # entry point + meta tag PWA
├── package.json          # dependensi: react, recharts, lucide-react, papaparse
├── vite.config.js
├── public/
│   └── manifest.webmanifest
└── src/
    ├── main.jsx          # mount React ke halaman
    └── App.jsx           # seluruh aplikasi SPIP Monitor
```

## 6. Langkah lanjutan (opsional)

- **Ikon aplikasi:** tambahkan file PNG 192x192 & 512x512 ke `public/`,
  lalu referensikan di `manifest.webmanifest`, agar ikon di layar utama HP
  tidak default browser.
- **Edit data dua arah (bukan hanya baca):** perlu Google Sheets API v4 +
  OAuth agar auditor bisa update skor langsung dari HP dan tersimpan balik
  ke Sheet — ini langkah arsitektur berikutnya jika dibutuhkan.
- **Domain sendiri:** di Vercel, tinggal tambahkan custom domain (mis.
  `spip.inspektorat-sulteng.go.id`) di menu Settings → Domains.
