import httpx
import os
import pandas as pd
import io
from fastapi import HTTPException
from dotenv import load_dotenv

load_dotenv()

async def get_live_fires(bbox: str = "-124,32,-114,42", days: int = 1):
    """
    Fetches real-time wildfire data from NASA FIRMS API.
    bbox format: West,South,East,North (Default is California roughly)
    """
    load_dotenv(override=True)
    NASA_API_KEY = os.getenv("NASA_API_KEY")
    
    if not NASA_API_KEY or NASA_API_KEY == "":
        import logging
        logging.getLogger("nasa").warning("NASA FIRMS API key missing. Returning mock FIRMS data.")
        return [
            {
                "id": "firms_37.7749_-122.4194",
                "latitude": 37.7749,
                "longitude": -122.4194,
                "brightness": 350.5,
                "frp": 120.0,
                "confidence": "high",
                "acq_date": "2026-07-10",
                "acq_time": "12:00",
                "satellite": "VIIRS SNPP"
            },
            {
                "id": "firms_38.5816_-121.4944",
                "latitude": 38.5816,
                "longitude": -121.4944,
                "brightness": 330.2,
                "frp": 85.5,
                "confidence": "nominal",
                "acq_date": "2026-07-10",
                "acq_time": "11:30",
                "satellite": "VIIRS SNPP"
            },
            {
                "id": "firms_39.0968_-120.0324",
                "latitude": 39.0968,
                "longitude": -120.0324,
                "brightness": 320.1,
                "frp": 45.0,
                "confidence": "low",
                "acq_date": "2026-07-10",
                "acq_time": "10:15",
                "satellite": "VIIRS SNPP"
            }
        ]

    # NASA FIRMS REST API - VIIRS SNPP source
    url = f"https://firms.modaps.eosdis.nasa.gov/api/area/csv/{NASA_API_KEY}/VIIRS_SNPP_NRT/{bbox}/{days}"

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(url)
            
            if response.status_code == 401 or "Invalid MAP_KEY" in response.text:
                print("Falling back to mock FIRMS data...")
                # Return mock data
                return [
                    {
                        "id": "firms_37.7749_-122.4194",
                        "latitude": 37.7749,
                        "longitude": -122.4194,
                        "brightness": 350.5,
                        "frp": 120.0,
                        "confidence": "high",
                        "acq_date": "2026-07-10",
                        "acq_time": "12:00",
                        "satellite": "VIIRS SNPP"
                    },
                    {
                        "id": "firms_38.5816_-121.4944",
                        "latitude": 38.5816,
                        "longitude": -121.4944,
                        "brightness": 330.2,
                        "frp": 85.5,
                        "confidence": "nominal",
                        "acq_date": "2026-07-10",
                        "acq_time": "11:30",
                        "satellite": "VIIRS SNPP"
                    },
                    {
                        "id": "firms_39.0968_-120.0324",
                        "latitude": 39.0968,
                        "longitude": -120.0324,
                        "brightness": 320.1,
                        "frp": 45.0,
                        "confidence": "low",
                        "acq_date": "2026-07-10",
                        "acq_time": "10:15",
                        "satellite": "VIIRS SNPP"
                    }
                ]
            elif response.status_code == 429:
                raise HTTPException(status_code=429, detail="NASA FIRMS rate limit exceeded.")
            elif response.status_code != 200:
                raise HTTPException(status_code=response.status_code, detail="NASA FIRMS API error.")
            
            # The API returns a CSV string. We parse it with pandas.
            df = pd.read_csv(io.StringIO(response.text))
            
            # Ensure it's not empty and has expected columns
            if df.empty or 'latitude' not in df.columns:
                return []
                
            # Convert to dictionary format suitable for frontend GeoJSON or map iteration
            # We take a sample of 50 to avoid overloading the frontend mapping engine if there are thousands
            fires = df.head(50).to_dict(orient='records')
            
            formatted_fires = []
            for f in fires:
                formatted_fires.append({
                    "id": f"firms_{f['latitude']}_{f['longitude']}",
                    "latitude": float(f['latitude']),
                    "longitude": float(f['longitude']),
                    "brightness": float(f.get('bright_ti4', 0)),
                    "frp": float(f.get('frp', 0)), # Fire Radiative Power
                    "confidence": str(f.get('confidence', 'n/a')),
                    "acq_date": str(f.get('acq_date', '')),
                    "acq_time": str(f.get('acq_time', '')),
                    "satellite": "VIIRS SNPP"
                })
                
            return formatted_fires
            
    except httpx.RequestError as e:
        raise HTTPException(status_code=503, detail=f"Failed to connect to NASA FIRMS API: {str(e)}")
