# 🛡️ SafeZone AI

**Platform Kesiapsiagaan Bencana Longsor Kabupaten Banjarnegara**

Aplikasi Progressive Web App (PWA) berbasis AI & GIS yang membantu masyarakat menemukan rute evakuasi teraman secara real-time saat bencana longsor.

---

## ✨ Fitur Utama

| # | Fitur | Deskripsi |
|---|-------|-----------|
| 1 | **Auto-GPS Tracking** | Deteksi lokasi otomatis tanpa klik manual |
| 2 | **Analisis Risiko AI** | Menghitung tingkat bahaya lingkungan (Tinggi/Sedang/Rendah) |
| 3 | **Rute Evakuasi Cerdas** | Algoritma Dijkstra + Slope Penalty + Dynamic Hazard Routing |
| 4 | **Navigasi Suara (TTS)** | Panduan arah turn-by-turn berbasis Web Speech API |
| 5 | **Pelaporan Komunitas** | Warga bisa laporkan jalan putus/longsor secara real-time |
| 6 | **AI Vision Anti-Hoax** | Gemini 1.5 Flash memvalidasi foto laporan (tolak spam/hoax) |
| 7 | **Kompas Luring** | Navigasi darurat saat internet mati total (offline) |
| 8 | **Peta Luring Total** | Unduh peta Banjarnegara ke memori HP untuk pakai offline |
| 9 | **PWA Installable** | Bisa diinstal ke Home Screen HP layaknya aplikasi native |
| 10 | **Mode Kontras Tinggi** | Aksesibilitas untuk pengguna dengan gangguan penglihatan |

---

## 🏗️ Arsitektur Teknologi

```
Frontend (React + Vite + PWA)
    ↓ axios HTTP
Backend (Python FastAPI)
    ↓
├── NetworkX (Routing Dijkstra)
├── Rasterio + NumPy (GIS Slope Analysis)
├── Google Gemini AI (Ringkasan + Vision)
└── PostgreSQL + PostGIS (Database Spasial)
```

---

## 🚀 Cara Menjalankan (Setup Lokal)

### Prasyarat
- **Python** 3.10+
- **Node.js** 18+
- **PostgreSQL** 14+ dengan ekstensi **PostGIS**
- **Google Gemini API Key** (gratis di [ai.google.dev](https://ai.google.dev))

### Langkah 1 — Clone Repository
```bash
git clone <URL_REPO_ANDA>
cd "SafeZone AI"
```

### Langkah 2 — Setup Database PostgreSQL (Opsional untuk Testing Lokal)
Jika ingin menggunakan SQLite untuk testing cepat tanpa install PostgreSQL, Anda cukup mengisi `.env` dengan `DATABASE_URL=sqlite:///./safezone.db`. Jika ingin menggunakan PostgreSQL sesungguhnya:
```bash
# Buat database
sudo -u postgres psql -c "CREATE DATABASE safezone_db;"
sudo -u postgres psql -d safezone_db -c "CREATE EXTENSION postgis;"
```

### Langkah 3 — Setup Server Backend (Terminal 1)
Buka terminal dan jalankan perintah berikut dari root folder proyek:
```bash
cd backend

# Buat virtual environment (hanya pertama kali)
python3 -m venv .venv
source .venv/bin/activate

# Install dependencies (hanya pertama kali)
pip install -r requirements.txt

# Salin dan isi file environment
cp .env.example .env

# Inisialisasi Database (SQLite/PostgreSQL)
python3 init_db.py

# Jalankan server backend (biarkan terminal terbuka)
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000
```
*Backend API akan berjalan di `http://localhost:8000`*

### Langkah 4 — Setup Server Frontend (Terminal 2)
**Buka tab terminal baru**, pastikan Anda berada di root folder proyek, lalu jalankan:
```bash
# Masuk ke folder frontend
cd frontend

# Install dependencies (hanya pertama kali)
npm install

# Jalankan server development Vite (biarkan terminal terbuka)
npm run dev
```

### Langkah 5 — Buka Aplikasi 🎉
Buka browser dan akses alamat yang diberikan oleh Vite: **http://localhost:5173**

---

## 📁 Struktur Direktori

```
SafeZone AI/
├── backend/
│   ├── app/
│   │   ├── api/endpoints.py          # REST API routes
│   │   ├── services/
│   │   │   ├── ai_service.py         # Gemini AI + Vision
│   │   │   ├── routing_service.py    # Dijkstra + Slope Penalty
│   │   │   ├── risk_analysis.py      # Risk level calculation
│   │   │   └── report_service.py     # Hazard report + AI gate
│   │   ├── utils/gis_data_loader.py  # GIS data processing
│   │   └── models/                   # SQLAlchemy + Pydantic
│   ├── .env.example                  # Template environment
│   └── requirements.txt
├── frontend/
│   ├── src/
│   │   ├── App.jsx                   # Main app + offline compass
│   │   ├── components/
│   │   │   ├── MapComponent.jsx      # Leaflet map + manual pin
│   │   │   ├── Sidebar.jsx           # UI panel + offline download
│   │   │   └── ReportForm.jsx        # Report form + camera upload
│   │   └── utils/tileDownloader.js   # Offline map tile cacher
│   └── vite.config.js                # PWA + Workbox config
├── data/                             # GIS datasets (slope raster, roads)
├── PRD.md                            # Product Requirements Document
├── TDD.md                            # Technical Design Document
└── README.md                         # ← File ini
```

---

## 🔐 Environment Variables

Salin `backend/.env.example` → `backend/.env` dan isi:

| Variable | Deskripsi |
|----------|-----------|
| `DATABASE_URL` | Connection string PostgreSQL + PostGIS |
| `GEMINI_API_KEY` | API Key Google Gemini (gratis di ai.google.dev) |

> ⚠️ **JANGAN** commit file `.env` ke Git! File ini sudah ada di `.gitignore`.

---

## 📱 Install PWA di Android

1. Build frontend: `cd frontend && npm run build`
2. Sajikan via HTTPS (gunakan [ngrok](https://ngrok.com)): `ngrok http 5173`
3. Buka URL ngrok di Chrome Android → Menu ⋮ → **"Install App"**

---

## 📄 Dokumentasi

- [PRD.md](./PRD.md) — Product Requirements Document (Bahasa Indonesia)
- [TDD.md](./TDD.md) — Technical Design Document (English)

---

## 🏆 IDCamp 2025 Submission

Proyek ini dikembangkan sebagai submission untuk program **IDCamp 2025** oleh Indosat Ooredoo Hutchison, mendemonstrasikan integrasi AI Generatif (Google Gemini) dengan analisis GIS untuk mitigasi bencana alam di Indonesia.

---

*SafeZone AI — Karena setiap detik menentukan keselamatan. 🇮🇩*
