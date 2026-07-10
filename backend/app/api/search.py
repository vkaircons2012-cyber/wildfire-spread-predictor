from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any
from app.services.nasa import get_live_fires
import re

router = APIRouter()

class SearchQuery(BaseModel):
    query: str

class SearchResponse(BaseModel):
    query: str
    parsed_intent: str
    entities: Dict[str, str]
    locations: List[str]
    actionable_recommendations: List[str]
    gis_filters: Dict[str, Any]  # The new strict requirement
    
@router.post("/search/semantic", response_model=SearchResponse)
async def perform_semantic_search(request: SearchQuery):
    if not request.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty")
        
    query = request.query.lower()
    intent = "unknown"
    recommendations = []
    gis_filters = {}
    
    # Simple NLP heuristic parsing to replace heavy ML models that are failing to download
    
    if "high risk" in query or "critical" in query or "high confidence" in query:
        intent = "critical_fires"
        gis_filters = {"min_confidence": 80, "min_frp": 100}
        recommendations = ["Deploy Fire Engines to High Risk Zones", "Trigger Evacuation Alerts"]
        
    elif "last 24 hours" in query or "today" in query or "new" in query:
        intent = "recent_fires"
        gis_filters = {"timeframe_hours": 24}
        recommendations = ["Review New Detections", "Analyze Wind Patterns"]
        
    elif "wind" in query or "weather" in query:
        intent = "weather"
        gis_filters = {"layer": "wind"}
        recommendations = ["View Wind Vector Map", "Check Humidity Forecast"]
        
    elif "where" in query or "near" in query or "in" in query:
        intent = "location_search"
        # Extract word after near/in
        match = re.search(r'(?:near|in)\s+([a-z]+)', query)
        if match:
            loc = match.group(1)
            gis_filters = {"region": loc}
            recommendations = [f"Zoom Map to {loc.capitalize()}"]
        else:
            gis_filters = {"region": "custom"}
            recommendations = ["Zoom to Location"]
    else:
        intent = "general_search"
        gis_filters = {"show_all": True}
        recommendations = ["View All Active Fires"]
        
    return SearchResponse(
        query=request.query,
        parsed_intent=intent,
        entities={"query_length": str(len(query))},
        locations=[gis_filters.get("region", "Global").capitalize()],
        actionable_recommendations=recommendations,
        gis_filters=gis_filters
    )
