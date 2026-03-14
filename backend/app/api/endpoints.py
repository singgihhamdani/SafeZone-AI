from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List

from app.database import get_db
from app.models import schemas
from app.services import report_service, ai_service, routing_service, risk_service
from app.utils import gis_utils

router = APIRouter()

# --- Emergency Summary Models ---

class EmergencySummaryRequest(schemas.HazardReportCreate): # Inherit to reuse for later if needed, but not necessary right now
    # We redefine just to match TDD for this specific mock endpoint
    latitude: float
    longitude: float
    current_risk_level: str

# --- API Endpoints defined in TDD ---

@router.get("/risk-map")
def get_risk_map(latitude: float, longitude: float):
    """Returns real environmental risk analysis based on coordinates."""
    risk_data = risk_service.calculate_risk_at_point(lat=latitude, lon=longitude)
    return {"status": "success", "data": risk_data}

@router.get("/safe-zones")
def get_safe_zones(latitude: float, longitude: float):
    """Returns safe zone locations near the user. (Note: Marked as DEPRECATED in TDD)"""
    # Use the dynamic escape node finder instead of the missing function
    safe_zone = gis_utils.find_dynamic_escape_node(origin_lat=latitude, origin_lon=longitude)
    return {"status": "success", "data": [safe_zone] if safe_zone else []}

@router.get("/evacuation-route")
def get_evacuation_route(origin_lat: float, origin_lng: float, db: Session = Depends(get_db)):
    """Returns the safest dynamic evacuation route directly to the nearest safe point."""
    route_data = routing_service.calculate_evacuation_route(
        origin_lat=origin_lat, 
        origin_lng=origin_lng,
        db=db
    )
    return route_data

@router.get("/emergency-summary")
def get_emergency_summary(latitude: float, longitude: float, current_risk_level: str):
    """Returns a short Generative AI text summary based on the given user coordinates and local risk level."""
    generated_text = ai_service.generate_emergency_summary(
        latitude=latitude, 
        longitude=longitude, 
        current_risk_level=current_risk_level
    )
    return {"summary": generated_text}

@router.post("/report-hazard", response_model=schemas.HazardReport)
def create_hazard_report(report: schemas.HazardReportCreate, db: Session = Depends(get_db)):
    """Submit a new hazard report to the database."""
    return report_service.create_hazard_report(db=db, report=report)

@router.get("/reports", response_model=List[schemas.HazardReport])
def get_hazard_reports(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    """Returns a list of recent community hazard reports."""
    reports = report_service.get_hazard_reports(db=db, skip=skip, limit=limit)
    return reports
