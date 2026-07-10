import httpx
from math import radians, cos, sin, asin, sqrt

def haversine(lon1, lat1, lon2, lat2):
    """
    Calculate the great circle distance in kilometers between two points 
    on the earth (specified in decimal degrees)
    """
    lon1, lat1, lon2, lat2 = map(radians, [lon1, lat1, lon2, lat2])
    dlon = lon2 - lon1 
    dlat = lat2 - lat1 
    a = sin(dlat/2)**2 + cos(lat1) * cos(lat2) * sin(dlon/2)**2
    c = 2 * asin(sqrt(a)) 
    r = 6371 # Radius of earth in kilometers
    return c * r

async def fetch_nearest_infrastructure(lat: float, lon: float, radius: int = 50000):
    """
    Queries OpenStreetMap Overpass API for nearest water, fire stations, hospitals, and roads.
    Radius is in meters (default 50km).
    """
    overpass_url = "https://overpass-api.de/api/interpreter"
    
    # We query for natural=water, amenity=fire_station, amenity=hospital, highway=primary
    query = f"""
    [out:json];
    (
      node["natural"="water"](around:{radius},{lat},{lon});
      way["natural"="water"](around:{radius},{lat},{lon});
      node["amenity"="fire_station"](around:{radius},{lat},{lon});
      node["amenity"="hospital"](around:{radius},{lat},{lon});
      way["highway"~"primary|secondary"](around:{radius},{lat},{lon});
    );
    out center 100;
    """
    
    results = {
        "nearest_water_km": None,
        "nearest_fire_station_km": None,
        "nearest_hospital_km": None,
        "nearest_road_km": None,
        "shelters": []
    }
    
    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.post(overpass_url, data={'data': query})
            if response.status_code == 200:
                data = response.json()
                elements = data.get('elements', [])
                
                water_dists = []
                fire_dists = []
                hospital_dists = []
                road_dists = []
                
                for el in elements:
                    # For ways, center lat/lon is provided if 'out center' is used
                    el_lat = el.get('lat') or (el.get('center', {}).get('lat'))
                    el_lon = el.get('lon') or (el.get('center', {}).get('lon'))
                    
                    if not el_lat or not el_lon:
                        continue
                        
                    dist = haversine(lon, lat, el_lon, el_lat)
                    tags = el.get('tags', {})
                    
                    if tags.get('natural') == 'water':
                        water_dists.append(dist)
                    elif tags.get('amenity') == 'fire_station':
                        fire_dists.append(dist)
                    elif tags.get('amenity') == 'hospital':
                        hospital_dists.append(dist)
                        results['shelters'].append(tags.get('name', 'Hospital/Shelter'))
                    elif tags.get('highway'):
                        road_dists.append(dist)
                
                if water_dists: results['nearest_water_km'] = round(min(water_dists), 2)
                if fire_dists: results['nearest_fire_station_km'] = round(min(fire_dists), 2)
                if hospital_dists: results['nearest_hospital_km'] = round(min(hospital_dists), 2)
                if road_dists: results['nearest_road_km'] = round(min(road_dists), 2)
                
    except Exception as e:
        print(f"Overpass API error: {e}")
        pass # Return None values if it fails
        
    return results

async def fetch_forests_in_bbox(bbox: str):
    """
    Fetches forests (national parks, nature reserves, forests) within a given bbox.
    bbox format: "min_lon,min_lat,max_lon,max_lat"
    """
    overpass_url = "https://overpass-api.de/api/interpreter"
    
    b = bbox.split(',')
    if len(b) != 4:
        return []
    min_lon, min_lat, max_lon, max_lat = b
    # Overpass bbox format is (S,W,N,E) -> (min_lat, min_lon, max_lat, max_lon)
    overpass_bbox = f"{min_lat},{min_lon},{max_lat},{max_lon}"
    
    query = f"""
    [out:json];
    (
      way["boundary"="national_park"]({overpass_bbox});
      relation["boundary"="national_park"]({overpass_bbox});
      way["landuse"="forest"]({overpass_bbox});
      relation["landuse"="forest"]({overpass_bbox});
      way["boundary"="protected_area"]({overpass_bbox});
      relation["boundary"="protected_area"]({overpass_bbox});
    );
    out center 15;
    """
    
    forests = []
    try:
        async with httpx.AsyncClient(timeout=15.0) as client:
            response = await client.post(overpass_url, data={'data': query})
            if response.status_code == 200:
                data = response.json()
                elements = data.get('elements', [])
                
                for el in elements:
                    name = el.get('tags', {}).get('name')
                    if not name:
                        continue
                    
                    lat = el.get('lat') or (el.get('center', {}).get('lat'))
                    lon = el.get('lon') or (el.get('center', {}).get('lon'))
                    
                    if not lat or not lon:
                        continue
                        
                    forests.append({
                        "id": el.get('id'),
                        "name": name,
                        "latitude": lat,
                        "longitude": lon,
                        "type": el.get('tags', {}).get('boundary') or el.get('tags', {}).get('landuse')
                    })
    except Exception as e:
        print(f"Overpass API error in fetch_forests_in_bbox: {e}")
        pass
        
    # Deduplicate by name just in case
    unique_forests = {f['name']: f for f in forests}
    return list(unique_forests.values())

