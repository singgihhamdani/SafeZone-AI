from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.sql import func
from geoalchemy2 import Geometry
from app.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    email = Column(String, unique=True, index=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class HazardReport(Base):
    __tablename__ = "hazard_reports"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    report_type = Column(String, index=True)
    description = Column(Text)
    latitude = Column(Float)
    longitude = Column(Float)
    image_url = Column(String, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
class SafeZone(Base):
    __tablename__ = "safe_zones"

    id = Column(Integer, primary_key=True, index=True)
    # Using spatial reference system standard for GPS coords (SRID 4326 - WGS 84)
    geometry = Column(Geometry(geometry_type='POLYGON', srid=4326))
    risk_score = Column(Float)
    accessibility_score = Column(Float)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class EvacuationRoute(Base):
    __tablename__ = "evacuation_routes"

    id = Column(Integer, primary_key=True, index=True)
    # Using spatial reference system standard for GPS coords (SRID 4326 - WGS 84)
    origin_point = Column(Geometry(geometry_type='POINT', srid=4326))
    destination_point = Column(Geometry(geometry_type='POINT', srid=4326))
    route_geometry = Column(Geometry(geometry_type='LINESTRING', srid=4326))
    estimated_time = Column(Integer) # In minutes or seconds depending on routing standard
