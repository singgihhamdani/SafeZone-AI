# Dokumen Persyaratan Produk (PRD)

## Nama Produk

SafeZone AI

## Slogan Produk

Deteksi zona aman dan panduan evakuasi berbasis AI untuk kesiapsiagaan bencana.

---

# 1. Ringkasan Produk (Product Overview)

SafeZone AI adalah platform kesiapsiagaan bencana berbasis web yang dirancang untuk membantu masyarakat dengan cepat mengidentifikasi area aman dan rute evakuasi selama bencana alam tanah longsor.

**Sejalan dengan tema IDCamp 2025 yaitu "Peringatan Dini Bencana" dan "Deteksi & Analisis Dampak Bencana"**, sistem ini menggabungkan **Kecerdasan Buatan (AI) dan Analisis Geospasial (GIS)** untuk mengevaluasi risiko lingkungan dan secara dinamis merekomendasikan zona aman berdasarkan lokasi pengguna serta kondisi medan di sekitarnya.

Berbeda dengan dasbor bencana tradisional yang umumnya hanya menampilkan informasi bahaya, SafeZone AI berfokus pada **dukungan pembuat keputusan yang dapat langsung ditindaklanjuti (actionable decision support)**, membantu pengguna menjawab satu pertanyaan paling kritis saat keadaan darurat terjadi:

“Ke mana saya harus pergi agar selamat?”

Platform ini menyediakan peta interaktif, visualisasi bahaya, rekomendasi lokasi perlindungan (zona aman), dan panduan rute evakuasi yang dikemas berupa **antarmuka dasbor web** yang ringan dan dapat diakses menggunakan peramban (browser) di desktop maupun ponsel pintar.

---

# 2. Pernyataan Masalah (Problem Statement)

Indonesia sangat sering mengalami bencana alam hidrometeorologis berupa tanah longsor, mengingat banyaknya pemukiman di wilayah perbukitan yang rawan pergerakan tanah. Kelompok masyarakat di daerah rawan bencana atau berisiko tinggi seringkali tidak memiliki panduan instruktif dan responsif dengan kecepatan tinggi tentang arah evakuasi yang benar ketika suatu bencana melanda pada titik itu juga.

Platform dan dashboard kebencanaan yang eksis hari ini biasanya masih terpaku pada tayangan informasi sumber bahayanya, tetapi sangat jarang membimbing secara langsung instruksi untuk segera bisa lari berevakuasi atau menyelamatkan diri menuju titik aman mana yang rasional.

Dalam kondisi kepanikan dan darurat, masyarakat sangat membutuhkan jawaban cepat untuk menjawab tiga hal ini:

1. Apakah titik lokasi saya saat ini berbahaya/berada di area terdampak bencana?
2. Di manakah titik/zona aman paling dekat?
3. Rute manakah yang paling aman untuk dilalui menuju titik tersebut?

SafeZone AI adalah solusi nyata untuk menyelesaikan persoalan tersebut. Platform ini berupaya memecahkan kendala literasi ruang bencana ini dengan "menerjemahkan" secara *real-time* angka/data teknis parameter lingkungan, menjadi langkah instruksi langsung evakuasi mitigatif berbekal gabungan model AI dan instrumen pengolah Analisis Spasial / Geospasial.

---

# 3. Tujuan Produk (Product Objectives)

Aplikasi/platform web SafeZone AI mempunyai target utama untuk:

1. Memberikan analisis risiko kerentanan lingkungan di suatu wilayah berbekal AI terintegrasi.
2. Secara interaktif, generatif, dan otomatis menentukan "zona aman/safe zones" terbaik di sekitar wilayah terdampak bencana.
3. Menciptakan & merekomendasikan kalkulasi "rute pelarian/evakuasi" menuju titik zona aman terdekat.
4. Menyediakan wadah fitur partisipasi warga untuk melaporkan insiden ancaman (community reporting of hazards) – seperti melaporkan jembatan putus, jalan terkena reruntuhan, dll.
5. Tersedianya antarmuka antarmuka peringatan bencana interaktif serta sangat intuitif berbasis visualisasi Peta Web untuk mendorong kesadaran bencana secara inklusif.

---

# 4. Pengguna Target (Target Users)

Pengguna Utama:
* Penduduk / warga sipil yang tinggal di area geografis rentan/rawan longsor.
* Komunitas penduduk yang bermukim di lereng bukit/tebing dan lembah yang rawan pergerakan tanah serta longsor.

Pengguna Sekunder:
* Tim Relawan/Satgas Penanggulangan Bencana di lapangan (BPBD / SAR).
* Satuan Unit Pemerintah Daerah setempat.
* Regu tanggap cepat darurat bencana alam / Tim Kesehatan.

---

# 5. Fitur Utama (Core Features)

## Fitur 1 — Analisis Risiko AI (AI Risk Analysis)

Sistem menghitung probabilitas maupun tingkatan risiko kerusakan pada suatu titik koordinat lahan berdasarkan indikator geospasia historis dikawinkan dengan algoritma pemodelan *machine learning*.

Variabel / parameter input mencakup:
* Derajat kemiringan lereng topografi hasil ekstraksi DEM (Digital Elevation Model).
* Tingkat intensitas presipitasi (curah hujan).
* Ketinggian elevasi permukaan.
* Profil tutupan lahan (land cover) di area yang bersangkutan.
* Analisis *buffer distance* atau jarak terdekat ke jaringan jalur sungai.
* Wilayah Zona Rentan Bahaya yang telah ditetapkan instansi (historis hazard).

Secara arsitektur, pemodelan pengenal *machine learning* seperti *Random Forest* (RF) atau *Gradient Boosting* ditugaskan merumuskan dan memperkirakan probabilitas peluang tinggi adanya tanah longsor maupun potensi kerusakan bencana lingkungan sejenis.

Output Tampilan Fitur:
* Nilai/Skor Risiko.
* Status Label Tingkat Risiko (Rendah, Sedang, Tinggi).

Data tingkat risiko ini lantas terproyeksi melalui Peta Induk, dan ditampilkan dalam format zona bergradasi (*color-coded maps overlay*).

---

## Fitur 2 — Titik Pelarian Dinamis (Dynamic Escape Route Generator)

Sistem bertugas melacak & mencari titik jalan/aspal aman terdekat secara dinamis dari posisi pengguna saat kepanikan terjadi. Berbeda dengan aplikasi lain yang menampilkan puluhan "shelter" statis yang mungkin jauh, fitur ini berfokus pada **Arah Pelarian Instan (Immediate Escape Route)** dalam hitungan detik.

Lokasi di peta baru dianggap sebagai "Titik Evakuasi Sementara" apabila sistem berhasil mengkonfirmasi kriteria berikut terpenuhi secara teknis spasial melalui pemindaian radius k-d tree:
* Lahan mempunyai *slope gradient* rendah (< 15 derajat).
* Lahan tersebut dipastikan **aman dari ancaman tebing curam di atasnya** (Menggunakan *Neighborhood/Buffer Check* BNPB, memindai kemiringan lereng di sekitar titik kandidat).
* Bukan bantaran sungai lembah terbawah.
* Titik lahan berada tepat di atas jaringan jalan (OSM) yang berfungsi.

Sistem bekerja secara *on-the-fly*. Saat pengguna menekan "Cari Rute Evakuasi", radius pencarian akan melebar dari lokasi pengguna (mulai dari 100m hingga 2km) untuk mencari satu titik potong jalan raya pertama yang paling memenuhi kriteria keselematan di atas.

Output Tampilan Fitur:
* Satu buah *marker* penanda hijau di peta layar sebagai "Titik Pelarian Aman Terdekat".
* Alasan keselamatan (*Safety Reason*) khusus mengenai mengapa titik tersebut aman.

---

## Fitur 3 — Rute Evakuasi Navigasi Darurat (Emergency Navigation Route)

Secepatnya seusai satu titik pelarian dinamis ditentukan oleh algoritma di Fitur 2, Modul *Router Algorithm* akan langsung menggambar jalur *pathing* terbaik untuk menyelamatkan pengguna menuju titik sasaran jalan aman tersebut.

Kalkulasi penyusunan Rute memprioritaskan:
* Hubungan/Jaringan keterhubungan jalan (*Road network topology*).
* **Keamanan Geometris Rute (Routing Slope Penalty):** Algoritma rute tidak sekadar melacak jarak terdekat, tapi memberikan "bobot hukuman" (*Penalty Weight*) ekstrem pada segmen jalan yang melintasi area miring/curam (> 15 derajat). Rute akan cerdas memutar mencari jalan landai demi menghindari resiko tersapu longsoran saat berlari.
* **Rute Berbasis Kerumunan (Dynamic Hazard Routing):** Sistem bersifat lincah. Jika ada warga yang baru saja melaporkan jalan putus/longsor di titik X (melalui Fitur 4), *backend* algoritma akan langsung memotong/memberi bobot masif pada ruas jalan dalam radius tersebut. Rute pelarian warga berikutnya akan otomatis disetir memutar menjauhi lokasi maut (bekerja seperti Waze/Google Maps *Live Traffic*, namun untuk Bencana).
* Jarak tempuh aman tercepat (*Safest Shortest Path*) agar kecepatan evakuasi maksimal.

Output Tampilan Fitur:
* Ilustrasi panduan rute di peta menuju jalur pelarian aman (garis tebal *polyline* biru/kuning).
* Teks pop-up dan panduan suara darurat (Text-to-Speech) yang menyatakan Jarak Evakuasi (dalam Kilometer/Meter) serta Estimasi Waktu Lari Penyelamatan Diri.

---

## Fitur 4 — Pelaporan Bahaya Komunitas (Community Hazard Reporting)

Masyarakat atau Korban Evakuasi ditunjang hak akses memberikan pin / lapor titik-titik kejadian bencana insidental di dalam rute mereka secara *Real-Time* menggunakan tombol navigasi/pelapor ringkas ke peta dasbor.

Laporan jenis ini bertujuan memberitahukan tentang:
* Area tutupan tanah labil bergeser memotong ruas jalan evakuasi utama.
* Pohon tumbang menghalangi jalan akibat longsor.
* Runtuhnya/Kerusakan infrastruktur jembatan / tiang dll.
* Blokade jalur fisik pada *evacuation route* eksisting.

Input dari pelaporan komunitas:
* *Location Pintagging*
* *Photo Capture*
* Baris deskripsi / *Caption Singkat*

Setiap laporan tervalidasi kemudian diteruskan secara masif ke Sistem Pengaturan Rute di Server Pusat, merubah nilai beban bobot ruas jalan di *Router*. Dampaknya, jalan yang terlapor putus/berada di area berbahaya tersebut akan ditinggalkan sistem agar tidak menuntun atau menyesatkan korban / evakuasi susulan (menghasilkan *Reroute* Evakuasi otomatis).

---

## Fitur 5 — Dasbor Bencana Interaktif (Interactive Disaster Dashboard)

Layar layar dasbor PWA menampung secara konvergen/tersentralisasi lapisan-lapisan instrumen peta yang merangkum *disaster awareness/insight* secara komprehensif bagi publik / *civitas* terdampak darurat.

Layer/Elemen Peta (*Map Layers Display*) yang disajikan meliputi:
* Layer Area Bahaya (Risk Zones Layer)
* Layer Zona Evakuasi Penyelamatan Akhir (Safe Zones Layer)
* Layer Penunjuk Trek Arah Berlindung (Evacuation Routes Tracking Polyline)
* Layer Ikon/Pin Rekaman Insiden (*Community Hazard Reports Markers Layer*)

Semiotika Indikator Visual / Gradasi pewarnaan:
* Warna Merah = Pertanda Tingkat Ancaman Risiko Tinggi (Kawasan Berbahaya / Panik Evakuasi Area Terancam Hancur).
* Warna Kuning = Pertanda Bahaya Kondisi Risiko Menengah.
* Warna Hijau = Zona Kawasan Berkeselamatan Tinggi (Tujuan Puncak Evakuasi Penampungan / Daratan Aman Jangka Pendek & Panjang).

---

## Fitur 6 — Ringkasan Darurat AI Generatif (Generative AI Integration)

Untuk menyajikan informasi darurat yang ringkas dan sangat mudah dipahami, aplikasi menambahkan lapisan teks AI generatif (Generative AI). 
Sistem menggunakan LLM (Large Language Model) untuk merangkum data bahaya saat ini dan menghasilkan instruksi peringatan singkat yang mudah diikuti.
*(Contoh Output: "Risiko tanah longsor berstatus TINGGI. Harap segera evakuasi ke Zona Aman yang berjarak 500 meter di arah Utara menggunakan akses Jalan Melati.").*

---

## Fitur 7 — Mode Aksesibilitas (Accessibility Integration)

Agar SafeZone AI bisa digunakan oleh siapa saja, khususnya di saat yang mendesak atau panik, platform ini menyertakan fitur aksesibilitas yang kritis dan esensial:

* **Mode Peta Kontras Tinggi / Ramah Buta Warna (High-Contrast/Colorblind-Friendly):** Memastikan zona risiko (Merah/Kuning/Hijau) sangat mudah dibedakan oleh pengguna dengan kekurangan penglihatan warna (buta warna), menggunakan pola arsiran (patterns) atau palet warna alternatif (color-safe palettes).
* **Navigasi Suara & Text-to-Speech:** Rute evakuasi darurat dan Ringkasan AI Darurat dapat dibacakan dengan lantang, memungkinkan pengguna (termasuk tunanetra atau mereka yang sedang berlari menuju tempat aman) tetap bisa mengikuti instruksi evakuasi tanpa harus terus-menerus menatap layar perangkat.

---

## Fitur 8 — Resiliensi Ekstrem (Extreme Resilience Modes)

Merespons titik buta bahaya kritis (Critical Bottlenecks) di peranti seluler saat darurat, aplikasi dibekali kemampuan tahan banting berikut:
* **Penentuan Lokasi Manual (Zero-Location Penalty):** Jika pengguna memblokir izin GPS browser atau perangkat kesulitan mencari sinyal satelit (*timeout*), aplikasi tidak akan membeku. Sistem langsung menyediakan opsi *Manual Drop-Pin* sehingga pengguna bisa menunjuk lokasinya sendiri di peta untuk mulai evakuasi.
* **Kompas Navigasi Luring (Offline Compass Fallback):** Dalam skenario terburuk kiamat internet (BTS hancur/API Server *Timeout*), peramban (PWA) akan beralih fungsi menjadi Sistem Kompas Darurat. Ia menarik katalog Zona Aman dari *cache* lokal, lalu menghitung asimut derajat (*bearing*) lurus (Haversine) dari letak pengguna ke Titik Aman terdekat. UI menampilkan Panah Penunjuk Arah (menuju Utara/Selatan/Timur/Barat) alih-alih jalan aspal, instruksi suara akan berbunyi *"Koneksi putus. Berlarilah ke Barat Daya sejauh 3 KM"*.

---

## Fitur 9 — Validasi Foto Laporan AI Visi (Gemini Vision Anti-Hoax)

Setiap foto yang dilampirkan pada pelaporan bahaya komunitas (Fitur 4) akan secara otomatis dianalisis oleh model **Gemini 1.5 Flash Vision**. AI bertindak sebagai Penjaga Gawang yang memvalidasi apakah gambar tersebut benar-benar menunjukkan bukti fisik bencana (longsor, banjir, jalan terputus) atau hanya gambar yang tidak relevan (selfie, foto kucing, jalanan bersih). Hanya laporan yang diverifikasi "YA" oleh AI yang diterima dan diproses oleh sistem rute dinamis. Laporan palsu akan ditolak dengan pesan peringatan HTTP 400.

---

## Fitur 10 — Peta Luring Total (Full Area Offline Map Caching)

Untuk menjamin visualisasi peta (kanvas jalanan OpenStreetMap) tetap tersedia meskipun internet terputus total (Blackout), pengguna dapat mengunduh seluruh gambar ubin peta Kabupaten Banjarnegara ke dalam memori peramban secara permanen melalui tombol darmawan "Unduh Peta Area Banjarnegara". Fitur ini menggunakan Web `CacheStorage API` (Workbox CacheFirst strategy) untuk menyimpan ribuan *tiles* OSM di beberapa tingkat zoom (11-14), sehingga peta jalan selalu bisa dilihat dan digeser secara offline.

---

# 6. Alur Perjalanan Pengguna (User Journey)

Contoh skenario simulasi:

1. Pengguna membuka platform dasbor web SafeZone AI di gawai mereka.
2. Secara otomatis, sistem mendeteksi secara *presisi* posisi GPS pengguna lintas *browser location API*.
3. Modul AI menghitung analisis tingkatan risiko bahaya lingkungan lokasi titik posisi berdirinya *user* waktu itu pula.
4. Pengguna tidak perlu mengeklik atau menggeser peta secara manual. Aplikasi **langsung** menyorot posisi akurat tanpa interaksi tambahan.
5. Pengguna sedang was-was, lalu cukup mengklik tombol satu kali: **“Cari Rute Evakuasi”**.
6. Sistem secara kilat dan sekejap menggambarkan *trek navigasi* panduan Rute teraman evakuasi yang merekomendasikan pengguna harus lari kemana dari arah yang jauh dari wilayah zona bahaya terpetakan.
7. Di sela penyelematan / atau sesudahnya, masyarakat turut berpartisipasi merespon dengan melaporkan titik rawan di jalur bahaya.

---

# 7. Arsitektur Sistem (System Architecture)

Frontend

* *Framework* React.js
* **Progressive Web App (PWA):** Mendukung ukuran unduhan minimal (konsep "Small App"), fitur kapabilitas spesifik offline untuk fungsionalitas utama (*caching* peta dasar/base map offline tile sets darurat, serta *caching tracking* rute prioritas penyelamatan yang didapatkan selagi terkoneksi jaringan minimal untuk dipakai darurat pasca sinyal BTS telco down/matot), & menyokong Add-to-Home-Screen untuk memudahkan kemudahan aksesibilitas pembukaan platform instan 1 kali sentuh.
* Visualisasi Web Peta spasial *frontend* bertumpu pada *MapBox* Data Web SDK atau *Leaflet.js*.
* Struktur Tampilan User Interface didesain secara adaptif antar perangkat (Multi Cross-device Responsive Web interface).

Backend

* Pengolahan Bahasa skrip Utama (*Python language*).
* Digawangi mesin/perangkat servis Restful Backend dengan menggunakan arsitek framework *FastAPI* agar menjamin throughput response transfer server paling sigap dengan latensi minimum tinggi.

Pemrosesan / *Engine* Data Geospasial (GIS) / Spatial Data Analysis Pipelines

* API *Google Earth Engine* (GEE) Python.
* Eksekutor *GeoPandas*.
* Sistem pembedah citra rasio/satelit berbasis library algoritmik visual raster spasial / data (*Rasterio* dll).

*Machine Learning Deployment Model* (*Analisa Kerentanan Wilayah & Titik Aman)*

* Perangkat modul komputasi analisis riset Data model `scikit-learn` libray.
* *Model Algorima Ensemble Learning Classification* mengedepankan algoritma berbasis *Random Forest*.
* Teknik klasifikasi prediktif optimasi turunan dari *Gradient Boosting* / *XGBoost*.

Data Storage & Database

* *Enterprise Object Relational Database Systems* yaitu Postgres (PostgreSQL) ditopang komponen tambahan pembaca format titik geometri Spasial spasial kompleks (*PostGIS* module plug-in).
* S3 Storage Bucket Cloud atau *server block file storage* tambahan sebagai penyangga unggahan gambar foto insiden / fitur reporting warga (community reports file store database images / Blob DB File Cloud Service).

---

# 8. Sumber Data (Data Sources)

Kompilasi variasi integrasi sumber data **akan difokuskan secara spesifik pada batas wilayah administratif Kabupaten Banjarnegara** sebagai area implementasi MVP. Sumber data berpotensi melibatkan dukungan dan sinkronisasi input-output (i/o) data agregasi berikut ini dari domain publik/instansi:

* Modul pemetaan topologi elevasi daratan atau sering dirujuk dengan isitilah dataset Digital Elevation Model / (DEM) Topographic Dataset Sources (misal bersumber dari DEMNAS / Terra / ASTER) untuk Kabupaten Banjarnegara.
* Angka pemantauan presipitasi hujan lokal stasiun BMKG setempat atau data cuaca historisal setara curah per musim.
* Data tutupan lahan hutan / kebun tebing lahan / permukiman / Data Klasifikasi Fungsi Land Cover.
* Data jejaring topologi keterhubungan antar jalan jalan aspal maupun setapak di lingkungan penduduk kawasan pedesaan terdata dalam repository komputasi database vektor OSM (*OpenStreetMap* nodes/edges) yang difilter khusus poligon Banjarnegara.
* Visualisasi vektor sungai dan daerah pengairan Daerah Aliran Sungai/DAS di Banjarnegara.
* Arsip historikal lokasi kejadian spesifik log peta rawan daerah retakan/longsor / dan lain-lain.
* Pengindraan rupa muka bumi menggunakan analisis citra penginderaan jauh pasif melalui layanan kompilasi dataset potret satelit bumi global optikal multispektral yang resolusinya stabil.

---

# 9. Syarat Non-Fungsional & Prinsip UX (Non-Functional Requirements & UX Principles)

**Kinerja & Arsitektur (Filosofi "Small Apps"):**
* **Progressive Web App (PWA):** Aplikasi wajib bersifat sangat ringan sehingga cepat siap diakses (rapid on-load startup state), dapat dengan cepat di instal layaknya *native app* tanpa paksaan wajib *meng-install* melalui ekosistem kurator toko App Store / Play Store yg berkapasitas *Storage Cost* mahal berkuota puluhan megabyte, dan mendukung kemampuan manajemen layanan berbasis *offline-first capabilities* yang mumpuni untuk ketahanan fungsionalitas inti aplikasi, dalam kasus kondisi jaring sinyal jaringan 4g/tower komunikasi internet sedang tidak optimal saat krisis badai / bencana longsor massal.
* Layanan platform yang tangguh dalam *performance loading speed* (waktu buka pertama memuat ukuran *bundle asset javascript framework*) ditekan semaksimal mungkin, serta platform ini di optimalkan pada batasan laju internet lemot / *low-bandwidth condition* / konektivitas yang memprihatinkan karena bencana.

**Prinsip Desain UX untuk Kondisi Darurat ("Panic-State Usability"):**
* **Aksi Sekali Klik (One-Click Actions) & Auto-GPS:** Fitur utama pelacakan murni mengandalkan *Live Geolocation Tracking* otomatis (`navigator.geolocation.watchPosition`). Korban tidak disuruh mencari letak diri sendiri secara manual di peta. Fungsionalitas darurat tombol "Cari Rute Evakuasi" WAJIB berukuran MASIF dan langsung bisa ditekan tanpa membuang sedetik pun.
* **UI Minimalis (Minimalist UI Component Types):** Desain visual front-end mematuhi filosofi hierarki UI khusus untuk situasi psikis darurat, dengan memanfaatkan penggunaan ukuran pembesaran/skalasi kelas jenis/huruf Tipografi/Aksara yang jelas mencolok mata/sangat besar, mempertegas pengadopsian konsep pemilihan palet warna desain pewarnaan berlevel elemen/simbol tingkat *kontras tinggi* (High Visual UI Contrasting ratio elemen warna desain vs dominansi warna lapisan bawah *background warna* map panel warna belakang layar / antarmuka komponen), dan memperkecil penulisan deskripsi narasi paragaraf/kalimat tulisan tekstual penjelasan-penjelasan panjang di *Dashboard View* utama / di depan muka pengguna pada waktu membuka Aplikasi platform kebencanaan / Aplikasi SafeZone Ini - Hal Ini ditujukan untuk mereduksi, menghindari hambatan secara besar-besaran untuk meredam pemusatan terjadinya beban kapasitas batasan *memori kerja pikiran seketika panik*/ketiadaan batas sadar mental akibat kecelakaan bencana darurat kepanikan tingkat bahaya atau disering juga dipanggil / menghindari masalah kemacetan berpikir yang terjadi dalam merespons UI karena terlalu banyaknya tombol & teks untuk dicerna kornea dengan singkat/sekejap, *(reducing or prevent overload cognitive barriers / avoidance interaction failures cognitive breakdown while reading interface elements display simultaneously within acute panic conditions / crisis hazard states)*.
* Fungsional dasar antarmuka tak mensyaratkan geser/klik manual di peta (*Zero-click map setup*). Antarmukanya sanggup dioperasikan, lugas ditangkap logikanya dan dengan sangat gampang gampang sekali diejawantahkan secara fungsional pengoperasian alur sistem klik kontrol petanya oleh tipe kalangan masyarakat berwawasan minim atau pihak pengguna amatiran sekalipun yang tidak fasih *gaptek/non-technical users* terhadap peranti gadget kecanggihan perangkat lunak internet / seluler awam sekali / tua rentan / manula / tuna netra huruf dsb tanpa hambatan sama sekali.
* Bersifat multi-*platform accessibility cross support environment* untuk bisa digunakan kompatibel di browser *safari & modern web browsers series desktop* manapun serta lancar terkontrol / dapat digunakan kompatibel secara prima via layar ketukan vertikal di layar / penjelajah antarmuka perangkat layar telepon genggam jenis *handphone seluler* berbasis modern dengan nyaman.

---

# 10. Ruang Lingkup MVP (MVP Scope)

Produk Minimum yang Layak / Skala Fase Tahap Satu (*Minimum Viable Product*) pada dasarnya di awal perilisan akan mengerahkan pengembangan fitur-fitur sentralnya melingkupi pengerjaan elemen **dengan batasan geografis *(Geofence)* khusus di satu tingkat Daerah Tingkat II (Kabupaten), yaitu Kabupaten Banjarnegara, Jawa Tengah, mengingat daerah ini memiliki topografi rawan longsor yang tinggi.**

Fitur MVP:


* Modul sinkronisasi izin & aktivasi pendeteksian otomatis penentuan titik koordinat/identifikasi sensor *GPS geolocation* dari akses titik letak radius/lokasi posisi presisi perangkat gawai/laptop kepunyaan dari akses pengguna (*user location detection*).
* Modul subsistem kalkulasi data *real time mapping* representasi gambaran proyeksi luasan kawasan pemetaan / gambaran visualisasi gradasi area yang merupakan zona paling terdampak kritis di zona sekitar area posisi tempat (*Risk zone mapping calculation display visualization*).
* Algoritma generator analitik pembuatan dan *clustering* klaster blok titik wilayah pemukiman titik target pelindung sementara / yang ditandai rekomendatif & aman dituju  (*Safe Assembly zone points markers automated extraction AI generation/ generator*).
* Engine fungsionalitas penunjuk rute (A Star pathfinding atau model GIS sejenis lainnya) pencipta pembuatan alur navigasi penghindaran dari zona kritis mengkalkulasikan rute pengungsi dengan kecepatan terbaik menuju *evacuation point* (*Emergency route tracking line generation & direction evacuation routing guidance parameter network calculations features*).
* Form instrumen *basic reporting panel widget button* fitur komunikasi masyarakat untuk lapor darurat/lokasi tak bisa dilalui / tertimbun untuk integrasi deteksi cepat dan adaptasi real time pelabelan (*Basic features component framework functionality widget of real time community visual reports hazards incidents alert features*).
* Integrasi / gabungan interaktivitas layar muka panel *UI* dengan sistem GIS dalam wujud panel layar sentuh antarmuka Web Dashboard Utama yang memiliki sensitivitas navigatif responsif yang mulus saat *Zoom-in*, navigasinya dll (*Web UI responsive interface element & interactive geo disaster platform mapping central dashboard views mode / main web UI app views*).

---

# 11. Pengembangan Masa Depan (Future Development)

Perencanaan integrasi & Perbaikan arsitektural masa depan platform kelak menyasar prioritas pemindahan aspek fitur:

* Pelonggaran batasan dan menambah kapabilitas algoritma pemetaan tipe model longsor lainnya (*framework model scaling parameter landslide types detection supports*, meliputi pergerakan tanah rayapan, aliran bahan rombakan, dll).
  * **Kebutuhan Data Eksternal Tambahan (GIS Pipelines):**
    * **Jalur Sungai / Jaringan Hidrologi:** Diperlukan dalam format `.geojson` atau `.shp` (Vektor Garis) berisi nama/lebar sungai untuk menghitung *buffer zone* risiko aliran bahan rombakan (debris flow) di dasar lembah.
    * **Peta Tutupan Lahan (Land Cover):** Diperlukan dalam format `.tif` (Raster) atau `.geojson` (Poligon) untuk mendeteksi area tanah terbuka/tanpa vegetasi penahan lahan yang rentan rayapan.
    * **Peta Geologi / Jenis Tanah:** Diperlukan dalam format `.geojson` atau `.shp` (Vektor Poligon) untuk mengidentifikasi keberadaan tanah lempung (clay) yang memicu pergerakan rayapan (soil creep).
* Perintisan sambungan perangkaian korelasi gerbang koneksi / sistem peringatan dini Early Warning System / SMS blast massal sinkron dengan arsitektur jaringan peringatan & instrumen parameter server radar nasional milik otoritas institusi pertahanan darurat / tanggap nasional seperti BNPB, BPBD, dan sistem hidrometeorologi.
  * **Kebutuhan Teknis & Infrastruktur Tambahan (Tahap 2):**
    * **Jalur Integrasi API Pemerintah:** Membutuhkan MoU dan akses API resmi (Webhooks/JSON feeds) ke server BMKG/BNPB untuk menarik peringatan gempa bumi dan cuaca esktrem secara *real-time*.
    * **Layanan SMS Gateway / Vendor Pesan:** Berlangganan layanan pihak ketiga (seperti Twilio, Infobip) penyedia jalur SMS/WhatsApp Massal untuk proses *broadcasting* notifikasi pautan peta pelarian PWA.
    * **Penyimpanan Nomor Pengguna:** Modifikasi basis data (Database) untuk mengoleksi dengan izin (Consent) nomor telepon pengguna dan lokasi *Last Known Position* tanpa menyedot GPS sepanjang waktu.
* Sistem Web Push Notification proaktif berbasis PWA Service Worker untuk mengirim peringatan darurat ke HP warga yang berada di radius bahaya, terintegrasi dengan data laporan komunitas (*Social EWS / Crowdsourced Early Warning System*).
  * **Kebutuhan Teknis Lanjut (Tahap 2):**
    * Mengimplementasikan `Push API` pada Service Worker Vite (`sw.js`) untuk membangunkan HP *user* dan menampilkan notifikasi layar (*Lockscreen popup*) biarpun peramban sedang ditutup.
    * Menggenerasi *VAPID Keys* (Standar Protokol Autentikasi Web Push) untuk mengamankan jalur komando dari server FastAPI `pywebpush` menuju server *broadcaster* HP pengguna (Google FCM / Mozilla).
    * Penambahan tabel `UserSubscription` di *database* PostGIS untuk memetakan token/URL Push unik setiap HP dan melakukan *query* radius bahaya terhadap lokasi terakhir `Last Known Location` dari masing-masing token.
* **Manajemen Pascabencana (Post-Disaster SOS & Triage):** Pengembangan fitur untuk memancarkan sinyal darurat (SOS) berisi lokasi presisi absolut dari korban di Zona Aman menuju dasbor komando Basarnas/Ambulans, dilengkapi dengan metrik daya tampung logistik/medis pada masing-masing Zona Aman.
* **Validasi Kepanikan Massal (Human-in-the-Loop EWS):** Mencegah *False Positives* dari laporan warga/AI dengan mensyaratkan persetujuan manual (Moderasi *Approve/Reject*) dari admin BPBD/Pusat sebelum sistem otonom diizinkan memicu alarm Web Push atau SMS Blast skala masif ke ribuan warga.
* **Jalur Darurat Spesifikasi Rendah (USSD/SMS Fallback):** Penciptaan protokol interaksi USSD (misal: `*123*911#`) atau SMS Gateway dua arah (SMS "POSISI" ke nomor darurat) bagi masyarakat di pelosok dengan *smartphone* spesifikasi rendah/tanpa kuota internet, guna memastikan mereka tetap dapat menerima instruksi arah evakuasi dasar berupa teks kompas.

---

# 12. Dampak yang Diharapkan (Expected Impact)

SafeZone AI mengubah / mentransformasikan visual spasial maupun kerumitan analisis data rentannya suatu peta topologi profil *geospatial geografis / spasial / titik letak rentan radius bahaya alam sebaran data mentah dari parameter mentah lingkungan eksisting* , menyederhanakannya melalui kalkulasi proses matematis AI, hingga berwujud antarmuka representatif visual peta simpel dengan rincian lapisan visual instan dan luaran format akhir panduan instruksional (*Actionable UI guidance directives & safe recommendation metrics results features*) tercepat & termudah yang paling masuk akal untuk dicerna visual pengguna dalam seperkian detik sehingga sukses membantu penduduk serta kalangan terdampak sipil bertindak siaga/aman / lekas merelokasikan dirinya / mengevakuasi sekeluarganya & aman menyelamatkan jiwa dirinya sesingkat detik-detik penting *Golden Time/ *disaster phase mode* secara secepat kilat.

Terintegrasinya kolaborasi dua fungsi teknis canggih model model komputasional yaitu paduan kapabilitas analitik kerangka dasar model Kecerdasan Buatan terkini *Artificial Intelligence (AI)* canggih dengan kalkulasi parameter rumit berlapis yang diekstraksi mesin komputasi spasial mumpuni milik Sistem Informasi Geografis (*Geographical Information System - GIS*) ke dalam cangkang dasar kerangka fondasi antarmuka/ aplikasi situs (Progressive Web Application)* Dashboard Web interaktif yang didedikasikan agar terjamin stabil (*Robust*) serta mutlak ringkas (*small apps web philosophy*) & serba guna di kala diakses serta di operasikan saat terpojok keadaan darurat mematikan (panic/crisis event condition) di tengah kondisi koneksi hancur/minim, keberadaan platform web mutakhir berskala utilitas yang komprehensif semacam *SafeZone AI* ini di dalam sakunya masyarakat yang bergelut / bertempat di zona batas ancaman rawan tinggi resiko geografis— merupakan representasi nyata ambisi & landasan niat filosofis pergeseran revolusioner dalam aspek krusial kemandirian publik di sektor kesiapan dan pengkondisian tanggap/pertahanan bencana (*Disaster emergency readiness, local disaster independence & responsiveness management*), sekaligus sebagai pisau tajam kontribusi inovatif di kancah nasional dalam menekan secara besar beban resiko kelumpuhan keselamatan jiwa, meluluhlantakkan eskalasi kurva kematian / angka ancaman probabilitas kematian massal maupun resiko kerentanan besar populasi dalam pusaran komunitas rentan masyarakat lapis paling terdampak krisis alam pada wilayah wilayah rawan bahaya geologis kepulauan rawan bahaya di Bumi Ibu Pertiwi Nusantara kita.
