# Panduan Setup Database GIS (PostgreSQL/PostGIS) untuk Linux

Karena SafeZone AI adalah proyek berbasis GIS, kita menggunakan **PostgreSQL** dengan ekstensi spasial **PostGIS** untuk memproses fungsi-fungsi geografis (kalkulasi rute, *intersect* area, dsb).

Berikut adalah tutorial lengkap untuk menginstal dan menyiapkan Database Spasial di komputasi berbasis Linux (fokus pada distro keluarga Ubuntu/Debian).

---

## 1. Unduh dan Instal PostgreSQL & PostGIS

Berbeda dengan Windows, di Linux (Ubuntu/Debian) proses instalasi PostgreSQL dan PostGIS dapat dilakukan sekaligus langsung melalui terminal (Command Line).

1. Buka Terminal Anda.
2. Perbarui daftar paket:
   ```bash
   sudo apt update
   ```
3. Instal versi PostgreSQL terbaru beserta komponen esensial PostGIS:
   ```bash
   sudo apt install postgresql postgresql-contrib postgis postgresql-16-postgis-3
   ```
   *(Catatan: Versi `postgresql-16-postgis-3` mungkin berbeda tergantung versi rilis Ubuntu Anda. Jika gagal, cukup gunakan perintah `sudo apt install postgis postgresql-postgis`)*
4. Pastikan layanan (*service*) PostgreSQL berjalan secara otomatis:
   ```bash
   sudo systemctl start postgresql
   sudo systemctl enable postgresql
   ```

---

## 2. Setup User dan Password Default

Secara default, instalasi di Linux membuat user sistem khusus bernama `postgres`. Kita perlu mengatur *password* untuk user database ini.

1. Masuk (*switch*) ke akun user `postgres` milik Linux:
   ```bash
   sudo -i -u postgres
   ```
2. Buka *command-line interface* (CLI) PostgreSQL:
   ```bash
   psql
   ```
3. Ubah *password* untuk user `postgres` di dalam sistem database. **(Ganti 'PASSWORD_ANDA' dengan password rahasia Anda sendiri!)**:
   ```sql
   \password postgres
   ```
   Ketikan password baru Anda dua kali.
4. Keluar dari *psql* dengan mengetik `\q`, lalu tekan `exit` untuk kembali ke *user* Linux normal Anda.

---

## 3. Membuat Database `safezone_db` dan Mengaktifkan Fitur Spasial

Sekarang kita akan membuat database baru dan memasang "otak GIS" (PostGIS) ke dalamnya.

1. Sebagai user biasa (bukan root), akses CLI PostgreSQL menggunakan akun `postgres` yang barusan Anda set:
   ```bash
   psql -U postgres -h localhost
   ```
   *(Masukkan password yang Anda buat di Langkah 2)*
2. Setelah masuk ke *prompt* PostgreSQL (`postgres=#`), jalankan perintah untuk membuat database:
   ```sql
   CREATE DATABASE safezone_db;
   ```
3. Pindah (koneksikan diri Anda) dari database default ke database `safezone_db` yang baru saja dibuat:
   ```sql
   \c safezone_db
   ```
   *(Teks prompt akan berubah menjadi `safezone_db=#`)*
4. **Tahap Paling Penting!** Panggil dan aktifkan modul spasial PostGIS ke dalam database ini:
   ```sql
   CREATE EXTENSION postgis;
   ```
5. Untuk memverifikasi apakah PostGIS berhasil diaktifkan, jalankan kueri pengecekan versi:
   ```sql
   SELECT PostGIS_version();
   ```
   *Jika memunculkan nomor versi (seperti "3.4 USE_GEOS=..."), maka database Server Linux Anda sudah resmi menjadi Database Spasial Geografis.*

6. Keluar dari *prompt* database dengan perintah: `\q`

---

## Langkah Lanjutan (Koneksi Backend FastAPI - Python)

Saat mengembangkan Backend (misalnya di file `.env` atau `database.py`), gunakan format *Connection String* berikut:

```env
# postgresql://<username>:<password>@<host>:<port>/<nama_database>
DATABASE_URL="postgresql://postgres:PASSWORD_ANDA@localhost:5432/safezone_db"
```
