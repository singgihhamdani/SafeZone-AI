Bagus sekali! Karena semua dokumen perancangan dasar (PRD, TDD, dan Rencana Implementasi) telah Anda setujui, kita resmi selesai dengan Fase 1 (Perencanaan).

Sekarang kita bisa melangkah ke Fase 2: Persiapan Data & Akuisisi (Khusus Kabupaten Banjarnegara).

Karena aplikasi ini sangat bergantung pada peta dan kecerdasan spasial (GIS), ini adalah tahapan paling krusial sebelum kita menulis code frontend atau backend.

Berikut adalah Langkah Bekerja Spesifik kita untuk mengumpulkan data wilayah Kabupaten Banjarnegara:

1. Batas Administratif (Batas Geofence Banjarnegara)
Kita butuh Polygon/Shapefile batas terluar wilayah Banjarnegara untuk memotong (clip) semua data lainnya nanti.

Aksi: Anda bisa mengunduh batas administrasi Kabupaten/Kota seluruh Indonesia dari portal seperti GADM (gadm.org) atau Inageo (Badan Informasi Geospasial). Buka file tersebut di software QGIS, lalu potong khusus area poligon "Kabupaten Banjarnegara" dan Export menjadi format GeoJSON agar mudah dibaca nanti oleh Python/PostGIS.
2. Data Jaringan Jalan (Road Networks)
Ini penting agar algoritma "Smart Evacuation Route" di MVP kita tahu ke mana pengguna harus diarahkan berlari.

Aksi: Buka situs Overpass Turbo (overpass-turbo.eu), arahkan peta ke Banjarnegara. Gunakan query untuk menyedot semua jaringan aspal/jalan tanah (contoh query: way["highway"](area); ), lalu simpan juga sebagai format GeoJSON.
3. Data Kemiringan Lahan (DEM / Elevasi)
Ini nyawa utama dari deteksi pemicu tanah longsor dan penentuan Zona Aman.

Aksi: Daftar dan Login ke portal resmi DEMNAS Badan Informasi Geospasial (tanahair.indonesia.go.id/demnas/). Cari grid/kotak area yang mencakup wilayah Kabupaten Banjarnegara, lalu unduh citra TIF (GeoTIFF)-nya. File ini akan kita olah pakai pustaka Python (Rasterio / GeoPandas) nanti di Backend.
4. Setup Database GIS (PostgreSQL/PostGIS)
Aksi: Jika Anda menginstall lokal (Windows Anda), pastikan PostgreSQL sudah terinstall dan tambahkan Extension PostGIS melalui Stackbuilder. Nantinya data GeoJSON dan Raster di atas akan kita suntikkan ke keranjang database ini.
Apakah Anda ingin mulai mengumpulkan raw data (DEM/GeoJSON) di komputer Anda terlebih dahulu (u:\Project\SafeZone AI\data\ misalnya)?, Atau Anda ingin saya membuatkan script Python otomatis (download_osm_banjarnegara.py) untuk langsung menyedot data jaringan dan poligon jalan via Overpass API ke direktori Anda?