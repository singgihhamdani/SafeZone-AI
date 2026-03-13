# Panduan Setup Database GIS (PostgreSQL/PostGIS)

Karena SafeZone AI adalah proyek berbasis GIS, database konvensional (seperti MySQL) tidak akan cukup untuk menyimpan dan menghitung jarak peta, rute evakuasi, dan intersect area bahaya. Kita akan menggunakan **PostgreSQL** yang dilengkapi dengan *extension* spasial bernama **PostGIS**.

Berikut adalah turorial langkah demi langkah untuk menginstal dan menyiapkan Database Spasial di komputer lokal (Windows) Anda:

---

## 1. Unduh (Download) dan Instal PostgreSQL

1. Buka halaman resmi pengunduhan EDB PostgreSQL: [https://www.enterprisedb.com/downloads/postgres-postgresql-downloads](https://www.enterprisedb.com/downloads/postgres-postgresql-downloads)
2. Unduh versi terbaru untuk **Windows x86-64**.
3. Jalankan *installer* (`.exe`) yang sudah diunduh.
4. Pada proses instalasi:
   - Pilih direktori instalasi/biarkan default.
   - **PENTING:** Anda akan diminta memasukkan kata sandi (password) untuk *superuser* `postgres`. **Ingat baik-baik password ini**, karena merupakan kunci master database Anda!
   - Biarkan Port pada **5432** (ini adalah port standar PostgreSQL).
   - Selesaikan proses instalasi sampai muncul layar akhir.
   - Di layar akhir instalasi, **Centang opsi "Launch Stack Builder at exit"** lalu klik Finish. 

---

## 2. Instal Ekstensi Spasial PostGIS melalui Stack Builder

*(Jika Anda tidak sengaja melewati bagian Stack Builder di atas, Anda bisa membukanya dari Start Menu Windows dengan mencari "Stack Builder")*

1. Pada jendela Stack Builder, pilih *server* PostgreSQL Anda (misalnya PostgreSQL 16) dari menu *dropdown*. Klik **Next**.
2. Aplikasi akan mengunduh daftar *tools* tambahan. Di halaman selanjutnya, buka/*expand* kategori **Spatial Extensions**.
3. Centang (Ceklis) pada opsi **PostGIS 3.* Bundle** (pilih versi yang sesuai dengan versi PostgreSQL Anda). Klik **Next**.
4. Tunggu proses *download* PostGIS selesai, lalu klik **Next** lagi untuk memulai instalasi PostGIS.
5. Saat opsi komponen instalasi PostGIS muncul, biarkan "Create spatial database" **tidak tercentang** (kita akan membuatnya manual nanti agar strukturnya rapi).
6. Ikuti intruksi penyelesaian instalasinya (biasanya Yes, I Agree, Next).

---

## 3. Membuat Database Khusus `safezone_db`

Sekarang kita akan membuat rumah (database) untuk menyimpan data Banjarnegara kita.

1. Buka aplikasi **pgAdmin 4** dari Start Menu Windows Anda (Aplikasi ini merupakan pengelola bawaan PostgreSQL).
2. Anda akan diminta memasukkan *Master Password* yang Anda buat saat instalasi tadi (langkah 1.4).
3. Di panel sebelah kiri (Browser), klik panah di samping tulisan **Servers**, lalu klik (buka pohon direktori) **PostgreSQL [Versi Anda]**.
4. Klik kanan pada **Databases** > Pilih **Create** > **Database...**
5. Isi kolom **Database name** dengan: `safezone_db`. (Pastikan Owner-nya adalah `postgres`).
6. Klik tombol **Save**.

---

## 4. Mengaktifkan Kapabilitas Spasial (Sangat Penting!)

Database `safezone_db` Anda sekarang masih 'bodoh' terkait pemetaan. Kita harus mengaktifkan 'otak spasial'-nya.

1. Di pgAdmin, di panel sebelah kiri, pastikan Anda sedang **mengklik/menyorot database `safezone_db`** yang baru saja dibuat.
2. Di menu paling atas pgAdmin, klik **Tools** > lalu pilih **Query Tool**. (Sebuah halaman teks editor SQL akan terbuka).
3. Ketik perintah SQL berikut:
   ```sql
   CREATE EXTENSION postgis;
   ```
4. Jalankan perintah tersebut (Klik ikon *Play* berbentuk segitiga/panah "Execute/Refresh" atau tekan tombol **F5** pada keyboard Anda).
5. (Opsional) Untuk memverifikasi apakah PostGIS berhasil diaktifkan, ketik dan jalankan:
   ```sql
   SELECT PostGIS_version();
   ```
   *Jika muncul nomor versi (contoh: 3.4.x), selamat! Database Anda sekarang adalah database geospasial.*

---

## Langkah Lanjutan (Koneksi Backend)

Saat kita membangun API FastAPI nanti di Python (`backend/database.py`), informasi koneksi ke database inilah (URL Connection String) yang akan digunakan oleh Python untuk menyimpan/membaca data rute Banjarnegara:

```python
# Format standar koneksi dari Python ke PostGIS di Windows:
# postgresql://<username>:<password>@<host>:<port>/<nama_database>

DATABASE_URL = "postgresql://postgres:PASSWORD_ANDA@localhost:5432/safezone_db"
```
