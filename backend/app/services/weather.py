import httpx
import os
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()

OPENWEATHER_API_KEY = os.getenv("OPENWEATHER_API_KEY")

async def get_live_weather(lat: float, lon: float):
    """
    Fetches real-time weather data for a specific coordinate using OpenWeather API.
    """
    if not OPENWEATHER_API_KEY or OPENWEATHER_API_KEY == "":
        import logging
        logging.getLogger("weather").warning("OpenWeather API key missing. Returning mock weather.")
        return {
            "temperature": 25.0,
            "humidity": 45.0,
            "wind_speed": 15.0,
            "wind_direction": 180,
            "description": "mocked weather",
            "pressure": 1012
        }

    url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={OPENWEATHER_API_KEY}&units=metric"

    try:
        async with httpx.AsyncClient(timeout=5.0) as client:
            response = await client.get(url)
            
            if response.status_code == 401:
                raise HTTPException(status_code=401, detail="Invalid OpenWeather API key.")
            elif response.status_code != 200:
                raise HTTPException(status_code=response.status_code, detail="OpenWeather API error.")
            
            data = response.json()
            
            return {
                "temperature": data.get("main", {}).get("temp", 0),
                "humidity": data.get("main", {}).get("humidity", 0),
                "wind_speed": data.get("wind", {}).get("speed", 0) * 3.6, # Convert m/s to km/h
                "wind_direction": data.get("wind", {}).get("deg", 0),
                "description": data.get("weather", [{}])[0].get("description", "unknown"),
                "pressure": data.get("main", {}).get("pressure", 0)
            }
            
    except httpx.RequestError as e:
        raise HTTPException(status_code=503, detail=f"Failed to connect to OpenWeather API: {str(e)}")
