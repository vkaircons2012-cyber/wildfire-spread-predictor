import logging
import time
from fastapi import APIRouter, Depends, HTTPException
from fastapi.responses import JSONResponse
from app.schemas import PredictionRequest, TrainRequest
from app.services.nasa import get_live_fires
from app.services.weather import get_live_weather
from app.services.osm import fetch_nearest_infrastructure, fetch_forests_in_bbox
from app.services.predictor import predictor

# Configure structured logging
logging.basicConfig(level=logging.INFO, format="%(asctime)s [%(levelname)s] %(message)s")
logger = logging.getLogger("api")

router = APIRouter()

@router.get("/live/fires")
async def fetch_live_fires(bbox: str = "-124,32,-114,42", days: int = 1):
    fires = await get_live_fires(bbox=bbox, days=days)
    return {"status": "success", "count": len(fires), "data": fires}

@router.get("/live/fire_details")
async def get_fire_details(lat: float, lon: float, frp: float):
    weather = await get_live_weather(lat, lon)
    
    # We construct a mock PredictionRequest for the LiveMap automatic analysis
    req = PredictionRequest(
        temperature=weather.get("temperature", 25.0),
        humidity=weather.get("humidity", 40.0),
        wind_speed=weather.get("wind_speed", 10.0),
        wind_direction=weather.get("wind_direction", 0.0),
        rainfall=0.0,
        ndvi=0.4,
        slope=10.0,
        fire_radiative_power=frp,
        latitude=lat,
        longitude=lon,
        fuel_moisture=15.0
    )
    
    try:
        prediction = predictor.predict(req)
    except ValueError:
        prediction = None # If model fails to load
        
    infrastructure = await fetch_nearest_infrastructure(lat, lon)
    
    return {
        "latitude": lat,
        "longitude": lon,
        "weather": weather,
        "prediction": prediction,
        "infrastructure": infrastructure
    }

@router.get("/live/dashboard")
async def live_dashboard_kpis(bbox: str = "-124,32,-114,42"):
    accuracy = predictor.get_accuracy()
    
    b = bbox.split(',')
    if len(b) == 4:
        center_lon = (float(b[0]) + float(b[2])) / 2
        center_lat = (float(b[1]) + float(b[3])) / 2
    else:
        center_lon, center_lat = -98.5795, 39.8283
        
    weather = await get_live_weather(center_lat, center_lon)
    avg_humidity = weather.get("humidity", 0)
    
    forests = await fetch_forests_in_bbox(bbox)
    scored_forests = []
    
    for f in forests[:15]:
        req = PredictionRequest(
            temperature=weather.get("temperature", 25.0),
            humidity=weather.get("humidity", 40.0),
            wind_speed=weather.get("wind_speed", 10.0),
            wind_direction=weather.get("wind_direction", 0.0),
            rainfall=0.0,
            ndvi=0.6,
            slope=15.0,
            fire_radiative_power=10.0,
            latitude=f["latitude"],
            longitude=f["longitude"],
            fuel_moisture=20.0
        )
        try:
            pred = predictor.predict(req)
            scored_forests.append({
                "name": f["name"],
                "state": "Regional", 
                "risk_score": round(pred["spread_probability"] * 100, 1),
                "risk_level": pred["risk_level"],
                "latitude": f["latitude"],
                "longitude": f["longitude"]
            })
        except Exception:
            pass
            
    scored_forests.sort(key=lambda x: x["risk_score"], reverse=True)
    
    return {
        "ai_accuracy": accuracy,
        "average_humidity": avg_humidity,
        "high_risk_forests": scored_forests[:5]
    }

@router.post("/predict")
def predict_wildfire(req: PredictionRequest):
    start_time = time.time()
    logger.info(f"Incoming Prediction Request: {req.dict()}")
    
    # Log validated data
    logger.info("Features Validated successfully via Pydantic schema")
    
    try:
        logger.info("Prediction Started")
        prediction = predictor.predict(req)
        logger.info("Prediction Completed")
        
        exec_time = (time.time() - start_time) * 1000
        logger.info(f"Prediction Result: {prediction}")
        logger.info(f"Response Returned. Execution time: {exec_time:.2f}ms.")
        return JSONResponse(status_code=200, content=prediction)
        
    except ValueError as ve:
        import traceback
        logger.error(f"Prediction validation error: {ve}\n{traceback.format_exc()}")
        # Returning a proper error dictionary that will be caught by global exception handler or handled directly here
        return JSONResponse(
            status_code=400,
            content={
                "success": False,
                "error": str(ve),
                "details": traceback.format_exc()
            }
        )
    except Exception as e:
        import traceback
        logger.error(f"Internal prediction error: {e}\n{traceback.format_exc()}")
        return JSONResponse(
            status_code=500,
            content={
                "success": False,
                "error": "An internal error occurred during prediction.",
                "details": traceback.format_exc()
            }
        )
