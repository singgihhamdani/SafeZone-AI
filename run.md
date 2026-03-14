Terminal 1 (Untuk Backend):

cd backend
source .venv/bin/activate
python3 -m uvicorn app.main:app --host 0.0.0.0 --port 8000


Terminal 2 (Untuk Frontend): Buka tab terminal baru di folder root proyek, lalu jalankan:
cd frontend
npm run dev
