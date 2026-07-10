import React, { useState, useCallback, useRef, useEffect, useMemo } from 'react';
import { 
  GoogleMap, 
  useJsApiLoader, 
  Marker, 
  InfoWindow,
  Polygon,
  Circle,
  DirectionsRenderer,
  Autocomplete,
  MarkerClusterer
} from '@react-google-maps/api';
import MapErrorBoundary from './MapErrorBoundary';
import DeckGLHeatmapOverlay from './DeckGLHeatmapOverlay';

const libraries = ['places'];

const mapContainerStyle = {
  width: '100%',
  height: '100%'
};

const options = {
  disableDefaultUI: false,
  zoomControl: true,
  streetViewControl: true,
  mapTypeControl: true,
  fullscreenControl: true,
};

export default function GoogleMapComponent({ 
  fires, 
  forests,
  prediction, 
  routingMode, 
  targetDestination,
  onMapClick,
  selectedTarget,
  setSelectedTarget,
  showInfrastructure,
  mapCenter,
  mapZoom
}) {
  const { isLoaded, loadError } = useJsApiLoader({
    googleMapsApiKey: import.meta.env.VITE_GOOGLE_MAPS_API_KEY,
    libraries,
  });

  const [map, setMap] = useState(null);
  const [userLocation, setUserLocation] = useState(null);
  const [directionsResponse, setDirectionsResponse] = useState(null);
  const [placesData, setPlacesData] = useState({ fireStations: [], hospitals: [] });
  const [selectedPlace, setSelectedPlace] = useState(null);
  
  const autocompleteRef = useRef(null);

  const onLoad = useCallback(function callback(mapInstance) {
    setMap(mapInstance);
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        () => console.warn("Geolocation denied.")
      );
    }
  }, []);

  const onUnmount = useCallback(function callback() {
    setMap(null);
  }, []);

  // Fetch nearby infrastructure using Places API when a target is selected
  useEffect(() => {
    if (!map || !selectedTarget || !showInfrastructure || !window.google) {
       setPlacesData({ fireStations: [], hospitals: [] });
       return;
    }

    const lat = parseFloat(selectedTarget.latitude);
    const lon = parseFloat(selectedTarget.longitude);
    if (isNaN(lat) || isNaN(lon)) return;

    const loc = new window.google.maps.LatLng(lat, lon);
    const service = new window.google.maps.places.PlacesService(map);

    const fetchPlaces = (type, keyword) => {
      return new Promise((resolve) => {
        service.nearbySearch({
          location: loc,
          radius: 15000, // 15km radius
          type: type,
          keyword: keyword
        }, (results, status) => {
          if (status === window.google.maps.places.PlacesServiceStatus.OK && results) {
            // Also calculate distance
            const distanceService = new window.google.maps.DistanceMatrixService();
            const destinations = results.slice(0, 5).map(r => r.geometry.location); // Top 5
            
            distanceService.getDistanceMatrix({
               origins: [loc],
               destinations: destinations,
               travelMode: 'DRIVING'
            }, (distRes, distStatus) => {
               if (distStatus === 'OK') {
                  const enhanced = results.slice(0, 5).map((r, i) => {
                     const element = distRes.rows[0].elements[i];
                     return {
                        ...r,
                        distance: element.status === 'OK' ? element.distance.text : 'Unknown',
                        duration: element.status === 'OK' ? element.duration.text : 'Unknown',
                        contact: r.formatted_phone_number || 'N/A',
                        status: r.business_status || 'OPERATIONAL'
                     };
                  });
                  resolve(enhanced);
               } else {
                  resolve(results.slice(0, 5));
               }
            });
          } else {
            resolve([]);
          }
        });
      });
    };

    Promise.all([
       fetchPlaces('fire_station', 'fire station'),
       fetchPlaces('hospital', 'hospital')
    ]).then(([fireStations, hospitals]) => {
       setPlacesData({ fireStations, hospitals });
    });

  }, [map, selectedTarget, showInfrastructure]);


  const getMarkerIcon = useCallback((frp) => {
    let color = 'green';
    if (frp > 100) color = 'red';
    else if (frp > 50) color = 'orange';
    else if (frp > 10) color = 'yellow';
    
    return {
      path: window.google && window.google.maps ? window.google.maps.SymbolPath.CIRCLE : 0,
      fillColor: color,
      fillOpacity: 0.8,
      scale: 8,
      strokeColor: 'white',
      strokeWeight: 2,
    };
  }, []);

  const getForestColor = (level) => {
    switch (level) {
      case 'Critical': return '#EF4444'; // Red
      case 'High': return '#F97316'; // Orange
      case 'Medium': return '#EAB308'; // Yellow
      default: return '#22C55E'; // Green
    }
  };

  const validFiresForMarkers = useMemo(() => {
    if (!fires) return [];
    return fires.filter(f => !isNaN(parseFloat(f.latitude)) && !isNaN(parseFloat(f.longitude)));
  }, [fires]);

  const onPlaceChanged = () => {
    if (autocompleteRef.current !== null && map) {
      const place = autocompleteRef.current.getPlace();
      if (place.geometry && place.geometry.location) {
        map.panTo(place.geometry.location);
        map.setZoom(12);
      }
    }
  };

  if (loadError) return <div className="p-4 text-red-500 bg-red-100 rounded">Error loading maps. Check API key.</div>;
  if (!isLoaded) return <div className="p-4 text-white">Loading Google Maps...</div>;

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden shadow-lg border border-gray-700">
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 w-80">
        <Autocomplete onLoad={(autocomplete) => { autocompleteRef.current = autocomplete; }} onPlaceChanged={onPlaceChanged}>
          <input
            type="text"
            placeholder="Search location..."
            className="w-full px-4 py-2 rounded-full shadow-md text-gray-800 border-none focus:ring-2 focus:ring-blue-500"
          />
        </Autocomplete>
      </div>

      <MapErrorBoundary>
        <GoogleMap
          mapContainerStyle={mapContainerStyle}
          center={mapCenter}
          zoom={mapZoom}
          options={options}
          onLoad={onLoad}
          onUnmount={onUnmount}
          onClick={onMapClick}
        >
          {/* DeckGL Overlays (Heatmap & Wind Arrows) */}
          <DeckGLHeatmapOverlay map={map} fires={fires} prediction={prediction} />

          {/* Marker Clustering for Hotspots */}
          <MarkerClusterer>
            {(clusterer) => (
              <>
                {validFiresForMarkers.map((fire, idx) => (
                  <Marker
                    key={idx}
                    position={{ lat: parseFloat(fire.latitude), lng: parseFloat(fire.longitude) }}
                    icon={getMarkerIcon(parseFloat(fire.frp))}
                    onClick={() => setSelectedTarget(fire)}
                    clusterer={clusterer}
                  />
                ))}
              </>
            )}
          </MarkerClusterer>

          {/* High Risk Forests Polygons (Circles) */}
          {forests && forests.map((forest, idx) => (
            <Circle
              key={`forest-${idx}`}
              center={{ lat: parseFloat(forest.latitude), lng: parseFloat(forest.longitude) }}
              radius={3000} // 3km radius
              options={{
                fillColor: getForestColor(forest.risk_level),
                fillOpacity: 0.3,
                strokeColor: getForestColor(forest.risk_level),
                strokeOpacity: 0.8,
                strokeWeight: 2,
              }}
              onClick={() => setSelectedTarget(forest)}
            />
          ))}

          {/* Places Infrastructure: Fire Stations */}
          {showInfrastructure && placesData.fireStations.map((station, idx) => (
             <Marker
                key={`fs-${idx}`}
                position={station.geometry.location}
                icon={{
                  url: 'https://maps.google.com/mapfiles/ms/icons/firedept.png',
                  scaledSize: window.google ? new window.google.maps.Size(32, 32) : null
                }}
                onClick={() => setSelectedPlace({ type: 'Fire Station', ...station })}
             />
          ))}

          {/* Places Infrastructure: Hospitals */}
          {showInfrastructure && placesData.hospitals.map((hospital, idx) => (
             <Marker
                key={`hp-${idx}`}
                position={hospital.geometry.location}
                icon={{
                  url: 'https://maps.google.com/mapfiles/ms/icons/hospitals.png',
                  scaledSize: window.google ? new window.google.maps.Size(32, 32) : null
                }}
                onClick={() => setSelectedPlace({ type: 'Hospital', ...hospital })}
             />
          ))}

          {/* Infrastructure InfoWindow */}
          {selectedPlace && (
             <InfoWindow
                position={selectedPlace.geometry.location}
                onCloseClick={() => setSelectedPlace(null)}
             >
                <div className="text-gray-800 p-2 max-w-xs">
                   <h3 className="font-bold border-b pb-1 mb-1">{selectedPlace.type}</h3>
                   <p className="font-semibold">{selectedPlace.name}</p>
                   <p className="text-xs">{selectedPlace.vicinity}</p>
                   <div className="mt-2 text-sm bg-gray-100 p-2 rounded">
                      <p><strong>Distance:</strong> {selectedPlace.distance || 'N/A'}</p>
                      <p><strong>Travel Time:</strong> {selectedPlace.duration || 'N/A'}</p>
                      <p><strong>Status:</strong> {selectedPlace.status}</p>
                   </div>
                </div>
             </InfoWindow>
          )}

          {userLocation && (
            <Marker
              position={userLocation}
              icon={{
                path: window.google && window.google.maps ? window.google.maps.SymbolPath.CIRCLE : 0,
                scale: 8,
                fillColor: '#4285F4',
                fillOpacity: 1,
                strokeColor: 'white',
                strokeWeight: 2,
              }}
            />
          )}

        </GoogleMap>
      </MapErrorBoundary>
    </div>
  );
}
