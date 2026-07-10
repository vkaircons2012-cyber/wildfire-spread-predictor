from pydantic import BaseModel, Field

class PredictionRequest(BaseModel):
    temperature: float = Field(..., ge=-20, le=60, description="Temperature in Celsius")
    humidity: float = Field(..., ge=0, le=100, description="Relative humidity %")
    wind_speed: float = Field(..., ge=0, le=200, description="Wind speed in km/h")
    wind_direction: float = Field(..., ge=0, le=360, description="Wind direction in degrees")
    rainfall: float = Field(..., ge=0, le=500, description="Rainfall in mm")
    ndvi: float = Field(..., ge=-1, le=1, description="Normalized Difference Vegetation Index")
    slope: float = Field(..., ge=0, le=90, description="Terrain slope in degrees")
    fire_radiative_power: float = Field(..., ge=0, le=1000, description="Fire Radiative Power in MW")
    latitude: float = Field(..., ge=-90, le=90, description="Latitude")
    longitude: float = Field(..., ge=-180, le=180, description="Longitude")
    fuel_moisture: float = Field(0.0, ge=0, le=100, description="Fuel moisture percentage")

class TrainRequest(BaseModel):
    data_path: str = None