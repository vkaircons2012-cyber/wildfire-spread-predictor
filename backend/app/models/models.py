from sqlalchemy import Column, Integer, Float, String, DateTime, Boolean
from datetime import datetime, timezone
from app.database.database import Base

class EnvironmentalData(Base):
    __tablename__ = "environmental_data"

    id = Column(Integer, primary_key=True, index=True)
    timestamp = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    temperature = Column(Float)
    humidity = Column(Float)
    wind_speed = Column(Float)
    wind_direction = Column(Float)
    vegetation_density = Column(Float)
    terrain_slope = Column(Float)
    latitude = Column(Float)
    longitude = Column(Float)
    created_at = Column(DateTime, default=lambda: datetime.now(timezone.utc))

class FirePrediction(Base):
    __tablename__ = "fire_predictions"

    id = Column(Integer, primary_key=True, index=True)
    prediction_time = Column(DateTime, default=lambda: datetime.now(timezone.utc))
    spread_direction = Column(Float)
    spread_speed = Column(Float)
    fire_intensity = Column(String) # Low, Medium, High, Critical
    confidence_score = Column(Float)
    affected_area = Column(Float) # Estimated area in sq km

class RiskZone(Base):
    __tablename__ = "risk_zones"

    id = Column(Integer, primary_key=True, index=True)
    latitude = Column(Float)
    longitude = Column(Float)
    risk_level = Column(String) # Low, Medium, High, Critical
    evacuation_required = Column(Boolean, default=False)
