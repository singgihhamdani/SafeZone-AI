from sqlalchemy.orm import Session
from fastapi import HTTPException
from app.models.database_models import HazardReport
from app.models.schemas import HazardReportCreate
from app.services import ai_service

def create_hazard_report(db: Session, report: HazardReportCreate):
    """
    Creates a new hazard report in the database after verifying the image via Gemini Vision.
    """
    # AI Verification Toll Gate
    if report.photo:
        is_valid_hazard = ai_service.verify_hazard_image(report.photo)
        if not is_valid_hazard:
            raise HTTPException(
                status_code=400, 
                detail="Laporan Ditolak: Foto yang Anda unggah tidak merepresentasikan jalan terputus atau bencana."
            )

    # Create an active SQLAlchemy model instance
    db_report = HazardReport(
        report_type=report.report_type,
        description=report.description,
        latitude=report.latitude,
        longitude=report.longitude,
        image_url=report.photo, # Storing Base64 temporarily for MVP
        user_id=report.user_id,
    )
    
    # Save the object to the session
    db.add(db_report)
    
    # Commit changes to the actual DB
    db.commit()
    
    # Refresh to grab generated ID and created_at timestamps
    db.refresh(db_report)
    
    return db_report

def get_hazard_reports(db: Session, skip: int = 0, limit: int = 100):
    """
    Retrieves latest hazard reports from the database.
    """
    return db.query(HazardReport).order_by(HazardReport.created_at.desc()).offset(skip).limit(limit).all()
