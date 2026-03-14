# Panduan Export PWA dan Testing di Android (Localhost)

Aplikasi **SafeZone AI** dirancang sebagai *Progressive Web App (PWA)*. Ini berarti aplikasi web ini dapat diinstal di *smartphone* (seperti aplikasi *native*) dan memiliki kemampuan peta luring (*offline*) serta pelacakan GPS dinamis langsung dari *chipset* HP.

Karena fitur PWA modern seperti *Service Workers* dan *HTML5 Geolocation API* **mewajibkan protokol keamanan (HTTPS)**, Anda tidak bisa sekadar membagikan IP lokal HTTP biasa ke HP jika ingin fitur-fitur tersebut bekerja dengan sempurna.

Berikut adalah panduan lengkap dari *build* hingga percobaan instalasi di HP Android Anda.

---

## Tahap 1: Konfigurasi Jaringan Lokal

Agar HP Anda dapat berkomunikasi dengan backend AI (FastAPI) dan frontend Vite di laptop Anda, pastikan **Laptop dan HP Android Anda terhubung ke jaringan Wi-Fi yang sama** (atau HP Anda menjadi *Hotspot* untuk Laptop).

**Cara Menemukan IP Lokal (LAN) Laptop Anda:**
*   **Linux/Mac**: Buka terminal dan ketik `ipconfig getifaddr en0` atau `ip a` (Biasanya berformat `192.168.x.x`).
*   **Windows**: Buka CMD dan ketik `ipconfig` (Cari *IPv4 Address*).

*(Contoh: Anggap saja IP Lokal Laptop Anda adalah `192.168.100.95`)*

### Menyiapkan Backend (FastAPI - Port 8000)
1.  Buka terminal baru di laptop Anda.
2.  Arahkan ke *folder* backend proyek:
    ```bash
    cd SafeZone-AI/backend
    source .venv/bin/activate
    ```
3.  Jalankan server backend Uvicorn dengan flag `--host 0.0.0.0` agar bisa diakses seluruh perangkat di jaringan Wi-Fi:
    ```bash
    uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
    ```

### Menyiapkan Frontend (Vite - Port 5173/5174)
1.  Buka file `SafeZone-AI/frontend/src/App.jsx`.
2.  Cari variabel konfigurasi API, ubah sasarannya dari `127.0.0.1` ke **IP Lokal Laptop Anda**.
    *   Sebelum: `const API_BASE = 'http://127.0.0.1:8000/api';`
    *   Sesudah: `const API_BASE = 'http://192.168.100.95:8000/api';`
3.  Simpan file tersebut.

---

## Tahap 2: Menyatukan (*Build*) PWA

Saat *development* HTML dimuat (*hot reload*), Service Worker (yang menyokong mode luring) belum diregistrasikan. Anda harus me-*compile* versi Produksinya.

1.  Buka terminal baru di laptop Anda.
2.  Arahkan ke *folder* frontend:
    ```bash
    cd SafeZone-AI/frontend
    ```
3.  Kompilasi menjadi aplikasi PWA nyata:
    ```bash
    npm run build
    ```
    (Ini akan menghasilkan berkas-berkas padat di dalam folder `dist/` termasuk `sw.js` atau Service Worker).

---

## Tahap 3: Menjalankan "Terowongan" HTTPS (*Tunneling*)
Sekarang kita perlu mengekspos direktori produksi dan menyelimutinya dengan enkripsi HTTPS agar sensor Geolokasi HP Android mau bekerja.

1.  Tetap di terminal `frontend`, jalankan server web statis sementera agar *folder layout* produksi aktif di port 5173:
    ```bash
    # Install web server ringan jika belum
    npm install -g serve
    
    # Jalankan server
    serve -s dist -l 5173
    ```
2.  Buka terminal baru lagi. Buat *tunnel* HTTPS gratis sementara mengekspos port 5173 tersebut ke publik. Salah satu alat termudahnya adalah **Localtunnel** (`npx localtunnel`) atau **Cloudflare** (`cloudflared`):
    ```bash
    npx localtunnel --port 5173
    ```
3.  Anda akan menerima output berisi URL sementara, misalnya: `https://major-moose-fetch.loca.lt`
4.  *(Opsional Localtunnel)*: Dapatkan "Tunnel Password" Anda karena sistem ini membutuhkan verifikasi IP publik (Buka terminal baru, ketik: `curl https://loca.lt/mytunnelpassword`).

---

## Tahap 4: Pengujian di HP Android Anda
Sekarang tinggalkan laptop Anda (pastikan layarnya tidak tertidur). Pindah ke *Smartphone* Android Anda.

1.  Hubungkan HP ke Wi-Fi / Hotspot yang sama dengan laptop.
2.  Buka peramban (browser) **Google Chrome** di HP Anda.
3.  Ketikkan URL (Tautan) HTTPS yang Anda dapatkan di Langkah 3 (cth: `https://major-moose-fetch.loca.lt`).
    *   *Catatan: Jika ditanya "Endpoint IP / Tunnel Password", masukkan angka IP Publik yang Anda peroleh di langkah Tahap 3.4.*
4.  Ketika Peta termuat di HP:
    *   Muncul pop-up persetujuan lokasi: **Pilih "Allow" (Izinkan)**.
    *   Klik menu titik tiga vertikal (⋮) di Chrome pojok kanan atas.
    *   Cari dan ketuk **"Tambahkan ke Layar Utama" (Add to Home screen)** atau **"Instal Aplikasi"**.
5.  Tunggu sebentar, logo icon `SafeZone AI` akan muncul di laci aplikasi (*App Drawer* / layar depan) HP Android Anda, persis seperti aplikasi Play Store!

---

## Tahap 5: Misi Pengujian Utama (Testing Objectives)

Tutup browser Chrome Anda. Buka aplikasi **SafeZone AI** dari pintasan ikon langsung di *Home Screen* Android. Aplikasi akan terbuka nyaris tanpa bingkai peramban (*Fullscreen*). Lakukan uji coba beriku:

1.  **Pengujian Sensor Geolokasi (Native GPS)**: Ambil HP Anda dan **berjalan kaki menyusuri jalan di luar rumah**. Titik marker merah "Anda di Sini" seharusnya akan dinamis meluncur menggeser mengikuti langkah Anda di layar Peta Banjarnegara secara *real-time*.
2.  **Pemetaan Dinamis**: Saat Anda berjalan, Klik tombol merah **"CARI RUTE EVAKUASI"**. Tali garis navigasi biru seharusnya tergambar dari lokasi statis Anda saat bertumpu menuju "Titik Aman Hijau" terdekat dengan perhitungan lereng dan elevasi dari backend.
3.  **Pelaporan Fisik Kamera**: Klik menu "Lapor Bahaya", lalu pilih mode bukti kamera. Seharusnya aplikasi bisa merangsang kamera utama belakang HP terbuka, menjepret gambar dan terkirim mulus.
4.  **Uji Pemutus Sinyal Darurat (*Offline Mode Cache*)**:
    *   Turunkan panel Android Anda dari atas, **Matikan Data Seluler & matikan Wi-FI**. (Masuk ke *Offline/Airplane Mode*).
    *   Matikan / geser usap (*swipe kill*) paksa aplikasinya dari RAM latar belakang.
    *   Buka ulang Aplikasi dari Home Screen.
    *   **Hasil Dinanti**: Aplikasi tetap terbuka luring! Peta jalan masih ternavigasi karena telah merapat tercache di memori HP oleh berkas Workbox Vite.
    *   Dalam keadaan tak ada sinyal ini, Klik "Cari Rute Evakuasi", aplikasi seharusnya membacakan Instruksi Jatuh Bebas dengan Suara (TTS) Kompas menuju koordinat absolut Titik Aman.
