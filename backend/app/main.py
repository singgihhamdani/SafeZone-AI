from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api.endpoints import router as api_router
from app.utils import gis_data_loader

app = FastAPI(
    title="SafeZone AI API",
    description="Backend API for SafeZone AI geospatial decision-support platform",
    version="1.0.0"
)

# Enable CORS for frontend requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to frontend domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize GIS Data on startup
@app.on_event("startup")
def startup_event():
    gis_data_loader.load_all()

# Include the main API router
app.include_router(api_router, prefix="/api")

@app.get("/")
def read_root():
    return {"message": "Welcome to SafeZone AI API"}
