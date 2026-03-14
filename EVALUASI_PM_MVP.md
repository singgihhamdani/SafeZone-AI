# Evaluasi Kritis *Product Management* (Manajemen Bencana) 
**Terhadap Minimum Viable Product (MVP) SafeZone AI Saat Ini**

*Oleh: Asisten AI (Simulasi Peran Product Manager Bidang Katastropik)*
*Status Dokumen: Audit Sprint MVP (Tahap 1)*

---

## Ringkasan Eksekutif
Implementasi MVP saat ini (terdiri atas PWA React dan FastAPI Backend) telah berhasil membuktikan kesiapan teknologi *(Technology Readiness)* fitur-fitur inti seperti algoritma *routing* geospasial, integrasi AI *Vision*, dan peta luring. 

Namun, ketika diuji coba terhadap skenario simulasi bencana alam di dunia nyata, arsitektur yang Anda bangun di atas kode ini menyimpan **4 (*empat*) kerentanan fatal (Blind Spots)** yang dapat membahayakan keselamatan pengungsi jika diimplementasikan secara mentah. 

Berikut adalah ulasan masalah dan usulan rute perombakannya (*Roadmap Action Items*):

---

### 1. Titik Kumpul Dinamis vs. Titik Kumpul Resmi (Palu Kekeliruan Rute)
**Kondisi Saat Ini:**
Fungsi `find_dynamic_escape_node` mengerahkan algoritma *Nearest Node* untuk mencari "titik jalan/aspal terdekat yang datar dan tinggi elevation-nya" dari lokasi pelapor, sebagai titik akhir panah navigasi evakuasi.

**Kritik Kedaruratan:**
Sangat berbahaya dalam implementasi nyata. Ratusan massa yang panik bisa saja diarahkan ke area jalan raya yang datar tetapi terisolasi tanpa ketersediaan listrik, tenda darurat, persediaan obat (P3K), atau bantuan tim medis.

**Solusi & Perintah Kerja (Action Item):**
*   **Rombak Prioritas Algoritma Routing:** Rute *primary* harus secara ketat menarik garis menuju **Koordinat Posko Kedaruratan Bencana Resmi Kabupaten/Desa** (mis. RSUD, Alun-Alun, Balai Desa) yang telah diinput ke dalam `HARDCODED_SAFE_ZONES` / tabel Database Zona Aman Resmi.
*   **Turunkan Kasta Algoritma Lama:** Fungsi `find_dynamic_escape_node` (mencari aspal aman) harus dilabeli sebagai algoritma cadangan murni (*Plan B Fallback*), dan hanya boleh "terpanggil" oleh *backend* JIKA graf rute aspal dari lokasi *user* menuju seluruh Posko Resmi terbukti teputus oleh *Polygon* bencana.

---

### 2. Pisau Bermata Dua pada Verifikasi AI "Botleneck" (Penundaan Waktu Emas)
**Kondisi Saat Ini:**
Fitur "Lapor Bahaya" mewajibkan aplikasi menunggu pemrosesan dan jawaban persetujuan dari *API Google Gemini Vision* sebelum laporan tersebut resmi dipampang ke publik untuk memotong rute bahaya.

**Kritik Kedaruratan:**
Panggilan API LLM/AI Vision berbayar memakan waktu 3 - 10 detik (atau bahkan *Time Out Error*). Mengunci layar HP *user* (*Loading Screen Block*) saat mereka sedang berkejaran dengan guguran tanah longsor akan membuang detak hitungan Waktu Emas (*Golden Time*) secara sia-sia.

**Solusi & Perintah Kerja (Action Item):**
*   **Penerapan *Optimistic UI* Frontend:** Saat warga memencet "Kirim Laporan", tutup seketika layar *Loading* dan asumsikan pelaporan sukses *Local-First*. Biarkan *user* kantongi HP-nya dan segera lari.
*   **Asynchronous AI Task (Backend):** *Backend* hanya menerima unggahan foto di *Endpoint* utama (merespons 'OK 200' instan) dan memindahkan beban analisis Gemini AI ke *Background Celery Task*.
*   **Konsensus Sosio-Geospasial Cadangan:** Buat toleransi AI-Erorr. Jika sensor LLM Gemini mendadak *down*, dan sistem mendeteksi lonjakan rasio (misal: 3 orang di grid/kotak 50-meter-persegi yang sama, memencet lapor bahaya dalam interval 5 menit), maka radius graf Rute di sekitarnya harus seketika diburamkan/dipinalti secara otonom biarpun fotonya balum divalidasi bot.

---

### 3. Kompas Luring Mode Buta (Ilusi Navigasi di Pegunungan)
**Kondisi Saat Ini:**
Saat memutus koneksi internet (*Airplane Mode*), navigasi vektor hilang. Instruksi PWA berubah menjadi kalimat arah angin lurus Kompas: *"Berlarilah lurus ke arah Barat Daya sejauh 5 km menuju RSUD"*.

**Kritik Kedaruratan:**
Berjalan mengikuti koordinat ditarik garis lurus udara (*As the Crow Flies*) di topografi perbukitan (seperti Banjarnegara) sangat konyol. Instruksi "Lari 500 meter tegak lurus ke Utara" bisa menyebabkan *user* tersesat melewati rimbunan hutan tak bertepi, atau terperosok ke sisi pinggir jurang sungai karena mengabaikan graf kelokan jalan aspal utama.

**Solusi & Perintah Kerja (Action Item):**
*   **Pengunduhan Vektor Luring Presisi:** Pengembangan PWA tidak boleh berhenti sekadar men-*cache* gambar ubin peta (*Tiles* OSM). Kita juga harus mengekspor/bundling data *NetworkX edges & nodes* (jaringan kerangka rute aspal) dengan format JSON ringan ke dalam *IndexedDB/Local Storage* Browser (Minimal radius 5-10 Km per pengguna).
*   Sehingga, di kondisi putus komunikasi (*Offline* Total), *Javascript* di *Smartphone User* dapat melakukan *Local Routing Math* (algoritma Dijkstra luring mandiri) untuk membuat garis jalan setapak aspal, bukan sekadar busur kompas udara.

---

### 4. Tingkat Risiko (Risk Level) yang "Amnesia Cuaca"
**Kondisi Saat Ini:**
Analisis AI Risiko Bencana Lingkungan (`risk_service.py`) dikalkulasi semata-mata dengan nilai Kelerengan Statis (*Slope Degrees*) yang diekstrak dari `DEM_banjarnegara.tif`.

**Kritik Kedaruratan:**
Sebuah tebing curam statis tidak akan berinkarnasi menjadi tanah longsor jika dilanda musim kemarau ekstrem 4 bulan beruntun. Bencana hidrometeorologi seperti longsor dan aliran bahan rombakan 90%-nya dipicu oleh faktor dinamis: **Saturasi Air Tanah Akibat Hujan Terus-menerus**. MVP saat ini belum mendeteksi "Hujan".

**Solusi & Perintah Kerja (Action Item):**
*   Penyepuhan paramater curah hujan hidup. Mengingatkan kembali rencana koneksi *Webhook API* BMKG, aplikasi MVP ini wajib disuntik dengan API Gratis (misal *Open-Meteo* atau API cuaca lokal) di baris fungsi Python-nya. 
*   Kondisi IF-ELSE AI harus dirangkai menjadi: Lereng curam (>30 derajat) **HANYA** akan memancarkan label Peta "*MERAH/RISIKO TINGGI*" jika *Endpoint* menemukan parameter `precipitation_mm_last_48h` > Ambang Batas Curah Leher Longsor. Jika tidak sedang hujan sama sekali, label maksimum dikunci pada batas "*KUNING/RISIKO SEDANG*".
