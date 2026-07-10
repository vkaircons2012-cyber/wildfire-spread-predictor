from pydantic import BaseModel
from datetime import datetime
from typing import Optional, List

class EnvironmentalDataCreate(BaseModel):
    temperature: float
    humidity: float
    wind_speed: float
    wind_direction: float
    vegetation_density: float
    terrain_slope: float
    latitude: float
    longitude: float
    timestamp: Optional[datetime] = None

class EnvironmentalDataResponse(EnvironmentalDataCreate):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

class FirePredictionBase(BaseModel):
    spread_direction: float
    spread_speed: float
    fire_intensity: str
    confidence_score: float
    affected_area: float

class FirePredictionResponse(FirePredictionBase):
    id: int
    prediction_time: datetime

    class Config:
        from_attributes = True

class RiskZoneBase(BaseModel):
    latitude: float
    longitude: float
    risk_level: str
    evacuation_required: bool

class RiskZoneResponse(RiskZoneBase):
    id: int

    class Config:
        from_attributes = True

class SimulationRequest(BaseModel):
    latitude: float
    longitude: float
    duration_hours: int = 24
    time_step_minutes: int = 60

class SimulationResponse(BaseModel):
    status: str
    estimated_affected_area: float
    path: List[dict] # List of coords and stats over time
