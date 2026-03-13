from pydantic import BaseModel
from typing import Optional
from datetime import datetime

# Request model for creating a report
class HazardReportCreate(BaseModel):
    report_type: str
    description: str
    latitude: float
    longitude: float
    photo: Optional[str] = None
    user_id: Optional[int] = None # Assuming optional for MVP if no auth

# Response model for reading a report (includes DB generated fields)
class HazardReport(HazardReportCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True # Allow ORM to dict translation
