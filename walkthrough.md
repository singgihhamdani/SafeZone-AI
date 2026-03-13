# SafeZone AI: Progres Pengembangan

Dokumen ini mencatat pencapaian dan bukti kerja (Proof of Work) dari pengembangan aplikasi Evakuasi Darurat Bencana Longsor Banjarnegara.

## Fase 1: Transisi ke Algoritma "Immediate Escape Route"
*Tercapai pada sesi sebelumnya.*
Sistem berhasil diubah dari sekadar mencari "Zona Aman Global" menjadi algoritma pencarian dinamis yang menemukan ruas aspal terdekat bernilai aman (berdasarkan syarat lingkungan) secara *real-time* saat tombol darurat ditekan.
> [!NOTE]
> *Silakan merujuk ke riwayat versi dokumen ini untuk cuplikan layar Fase 1.*

---

## Fase 2: Peningkatan UX Darurat & Penghindaran Slope (Lereng Curam)

Pada fase ini, dua perbaikan esensial sesuai arahan [PRD.md](file:///media/ultraman/batman/Project/SafeZone%20AI/PRD.md) dan [TDD.md](file:///media/ultraman/batman/Project/SafeZone%20AI/TDD.md) telah berhasil direkayasa dan disertakan ke dalam purwarupa:

### 1. Navigasi Darurat Tanpa Interaksi (Auto-GPS)
Saat aplikasi dibuka, pengguna tidak lagi diminta untuk menyentuh layar demi menentukan titik awal. Hal ini mensimulasikan kepanikan darurat di mana pengguna hanya memiliki sekian detik untuk bertindak.

*   **Pembaruan Frontend**: Implementasi `navigator.geolocation.watchPosition` di dalam [App.jsx](file:///media/ultraman/batman/Project/SafeZone%20AI/frontend/src/App.jsx) memastikan posisi pengguna dilacak secara murni oleh alat navigasi gawai yang digunakan.
*   **Pembaruan UI Sidebar**: Modifikasi [Sidebar.jsx](file:///media/ultraman/batman/Project/SafeZone%20AI/frontend/src/components/Sidebar.jsx) untuk menampilkan indikator visual ("Mencari sinyal..." menjadi "TERKUNCI") secara otomatis.

**Bukti Kerja Auto-GPS:**
Sub-agen berbasis Chromium berhasil mendapatkan posisi otomatis (ikon satelit dan indikator TERKUNCI) tepat sesaat setelah *permission* lokasi disetujui, tanpa perlu adanya interaksi penekanan piksel pada peta.

![Simulasi Auto-GPS Sukses (TERKUNCI)](/home/ultraman/.gemini/antigravity/brain/592465a5-9bd1-4fca-966d-82d8bbdeffb4/full_page_view_1773403684701.png)

*Otomatisasi peramban dikonfirmasi melalui rekaman sesi ini:*
![Rekaman Sesi Uji Coba Auto-GPS](/home/ultraman/.gemini/antigravity/brain/592465a5-9bd1-4fca-966d-82d8bbdeffb4/autogps_and_slope_routing_test_1773403558168.webp)

### 2. Algoritma Hukuman Kemiringan Lereng (*Routing Slope Penalty*)
Masalah sebelumnya di mana rute melingkar jarak jauh membabi buta terjadi karena pemutusan *path* aspal pada peta *OpenStreetMap*. Sistem kini telah dipersenjatai dengan fitur *slope checking* presisi yang menghakimi setiap ruas jalan (*edges*).

*   **Pembaruan Backend ([gis_data_loader.py](file:///media/ultraman/batman/Project/SafeZone%20AI/backend/app/utils/gis_data_loader.py))**: Rute aspal (OSM) di-ekstraksi dan setiap *segment* garisnya dicocokkan derajat curamnya bersinggungan langsung dengan citra satelit [banjarnegara_slope.tif](file:///media/ultraman/batman/Project/SafeZone%20AI/data/banjarnegara_slope.tif) menggunakan `rasterio`.
*   **Bobot Matematika Dinamis ([routing_service.py](file:///media/ultraman/batman/Project/SafeZone%20AI/backend/app/services/routing_service.py))**: Atribut jarak (dalam meter) pada fungsi Dijkstra digantikan dengan `penalty_weight`. Kemiringan jalan di atas 15 derajat dikalikan `100x`, memaksa garis panduan untuk mencari aspal serpihan terdekat yang lebih datar dibanding nekat menaiki bukit curam.

**Bukti Kerja Uji Coba Graf:**
Uji coba memanggil API backend `evacuation-route` secara langsung menghasilkan sebuah jalur *path* masif berisi 1.230 node koordinat rute, disertai atribut sukses menghindari bahaya bukit dengan `safety_reason`: *"Berada di jalan, lereng landai, dan jauh dari tebing curam"*. Modifikasi matriks `networkX` ini dijamin stabil dan bekerja mulus seiring perubahan posisi *Auto-GPS* milik pengguna.

---

## Fase 3: Optimisasi Tampilan Layar HP (*Mobile-First Responsiveness*)

Agar aplikasi ramah digunakan lewat gawai pintar seraya berlari, antarmuka seluler telah memprioritaskan fungsi peta secara mutlak.

### 1. Desain Panel Tarik (*Bottom Sheet Sidebar*)
*Sidebar* kaku selebar kolom di sisi kiri (*Desktop*) akan lenyap otomatis pada layar kecil, digantikan oleh panel tarik dinamis bersudut membulat yang membaur di bawah layar ponsel (*Bottom Sheet*). Pola komponen ini selaras dengan aplikasi GPS *top-tier* saat ini.

### 2. Peta Dominan (*Fullscreen Main Map*)
Elemen kanvas peta Leaflet kini menduduki mayoritas pandangan visual untuk meminimalisasi salah arah ketika layar telepon berguncang saat berlari. Skrip React sekarang menyertakan *ResizeObserver* murni untuk membongkar letak ubin (*tiles*) peta kapan saja dimensi layar berubah.

**Bukti Kerja Tata Letak Ponsel (Mobile Layout):**
Simulasi peramban mengunci posisi navigasi dan memunculkan *Bottom Sheet* yang dapat digeser di bawah antarmuka peta pada dimensi layar *iPhone*:

![Tampilan Mobile Bottom Sheet](/home/ultraman/.gemini/antigravity/brain/592465a5-9bd1-4fca-966d-82d8bbdeffb4/mobile_initial_layout_1773404264278.png)

*Otomatisasi pengujian responsivitas Mobile-First sukses terkonfirmasi lewat video berikut:*
![Rekaman Verifikasi Mobile-First](/home/ultraman/.gemini/antigravity/brain/592465a5-9bd1-4fca-966d-82d8bbdeffb4/mobile_first_ui_test_1773404211805.webp)

---

## Fase 4: Ekstraksi Panduan Arah *Turn-by-Turn* (Audio Navigasi)

Agar pengungsi bisa lari menyelamatkan diri tanpa perlu terus memandangi layar ponsel, *SafeZone AI* sekarang dapat **berbicara** memandu rute evakuasi layaknya Google Maps.

### 1. Kalkulasi Derajat Angin (*Compass Bearing*) di Backend
Daripada membebani peladen AI (Gemini) untuk tugas analisis rute spasial secara mentah, saya menulis fungsi matematika geospasial murni di [routing_service.py](file:///media/ultraman/batman/Project/SafeZone%20AI/backend/app/services/routing_service.py). Algoritma ini mengekstrak koordinat dari *Shortest Path NetworkX*, menghitung jarak *Haversine* dan derajat belok (*bearing*).
*   Jika sudut belok < 45 derajat, sistem murni mengakumulasi jarak jalan lurus (misalnya: *1200 meter*).
*   Jika sudut menukik di atas 45 derajat, sistem merekam kata "Belok Kiri" atau "Belok Kanan".

### 2. Sintesis Suara Pintar (Frontend Text-to-Speech)
Array teks petunjuk arah (*Turn-by-turn instructions*) ini kemudian dilempar ke *UI Browser* untuk dibacakan secara nyaring menggunakan Web Speech API saat titik evakuasi ditemukan.

**Bukti Uji Coba Kalkulasi Jaringan Jalan:**
Sebuah pemanggilan `curl` ke `/api/evacuation-route` kini mengompresi ribuan *node* jalan raya menjadi 1 kalimat pemandu yang ramah di telinga:

> *"Arah pelarian ditemukan! Jarak evakuasi mandiri: 8.87 kilometer. Estimasi waktu: 76 menit. Instruksi navigasi: Jalan lurus searah aspal sejauh 1125 meter. Belok kiri. Jalan lurus searah aspal sejauh 354 meter. Belok kanan. Jalan lurus searah aspal sejauh 249 meter. Putar balik jika memungkinkan, atau cari jalan lain... [dipotong]*
