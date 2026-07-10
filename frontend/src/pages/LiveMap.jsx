import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThermometerSun, Droplets, Wind, ShieldAlert, Activity, X, Layers, Target, Loader2, AlertTriangle, Home, MapPin } from 'lucide-react';
import api from '../services/api';
import { useLocation } from 'react-router-dom';
import GoogleMapComponent from '../components/Map/GoogleMapComponent';

const defaultCenter = { lat: 21.1458, lng: 79.0882 }; // Center of India

export default function LiveMap() {
  const location = useLocation();
  const [fires, setFires] = useState([]);
  const [forests, setForests] = useState([]);
  const [selectedTarget, setSelectedTarget] = useState(location.state?.selectedTarget || null);
  const [fireDetails, setFireDetails] = useState(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [apiError, setApiError] = useState(null);
  
  const [mapCenter, setMapCenter] = useState(defaultCenter);
  const [mapZoom, setMapZoom] = useState(5);

  const [layers, setLayers] = useState({ 
    fire: true, 
    predicted: true, 
    infrastructure: true,
    forests: true
  });

  const toggleLayer = (layer) => {
    setLayers(prev => ({...prev, [layer]: !prev[layer]}));
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        // We fetch fires and dashboard KPIs concurrently to get both hotspots and forests
        const [firesRes, dashRes] = await Promise.all([
          api.get('/api/live/fires?bbox=68,8,97,37'),
          api.get('/api/live/dashboard?bbox=68,8,97,37')
        ]);
        
        setFires(firesRes.data.data || []);
        setForests(dashRes.data.high_risk_forests || []);
        setApiError(null);
      } catch (err) {
        console.error(err);
        setApiError("Failed to fetch live data.");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchData();
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (selectedTarget) {
      handleTargetClick(selectedTarget);
    }
  }, [selectedTarget]);

  const handleTargetClick = async (target) => {
    setFireDetails(null);
    setDetailsLoading(true);
    
    const lat = parseFloat(target.latitude);
    const lon = parseFloat(target.longitude);
    const frp = target.frp ? parseFloat(target.frp) : 0;
    
    setMapCenter({ lat, lng: lon });
    setMapZoom(12);

    try {
      const res = await api.get(`/api/live/fire_details?lat=${lat}&lon=${lon}&frp=${frp}`);
      setFireDetails(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setDetailsLoading(false);
    }
  };

  const handleReset = () => {
    setSelectedTarget(null);
    setFireDetails(null);
    setMapCenter(defaultCenter);
    setMapZoom(5);
  };

  const getWindDirectionLabel = (deg) => {
    if (!deg) return "Unknown";
    const val = Math.floor((deg / 22.5) + 0.5);
    const arr = ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW"];
    return arr[(val % 16)];
  };

  const getEvacuationPriority = (risk, dist) => {
    if (risk === "Critical" && dist < 10) return "Critical";
    if (risk === "Critical" || (risk === "High" && dist < 20)) return "High";
    if (risk === "Medium") return "Medium";
    return "Low";
  };

  if (apiError) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center rounded-2xl border border-accent/20 bg-background/50 shadow-2xl relative overflow-hidden p-8 text-center">
         <ShieldAlert className="w-16 h-16 text-accent mb-4 z-10" />
         <h2 className="text-2xl font-bold text-textMain z-10 mb-2">Error</h2>
         <p className="text-secondary z-10 max-w-md">{apiError}</p>
      </div>
    );
  }

  return (
    <div className="h-full w-full relative flex overflow-hidden rounded-2xl border border-white/5 shadow-2xl bg-background">
      
      <div className="flex-1 relative h-full">
        {isLoading && fires.length === 0 && (
          <div className="absolute inset-0 z-[2000] flex items-center justify-center bg-background/80 backdrop-blur-sm pointer-events-none">
            <div className="flex flex-col items-center gap-4 bg-cards/50 p-6 rounded-2xl">
              <Loader2 className="w-8 h-8 text-accent animate-spin" />
              <span className="text-sm font-medium text-textMain">Syncing with Live Data...</span>
            </div>
          </div>
        )}

        <div className="w-full h-full absolute inset-0 z-0">
           <GoogleMapComponent
              fires={layers.fire ? fires : []}
              forests={layers.forests ? forests : []}
              prediction={layers.predicted ? fireDetails : null}
              selectedTarget={selectedTarget}
              setSelectedTarget={setSelectedTarget}
              showInfrastructure={layers.infrastructure}
              mapCenter={mapCenter}
              mapZoom={mapZoom}
           />
        </div>

        {/* Floating Controls (Right) */}
        <div className="absolute right-6 top-6 z-[1000] flex flex-col gap-2">
          <button onClick={handleReset} className="p-3 bg-cards/90 backdrop-blur-md border border-white/10 rounded-xl hover:bg-white/10 transition-colors shadow-lg group mt-2" title="Reset View">
            <Target className="w-5 h-5 text-textMain group-hover:text-accent" />
          </button>
        </div>

        {/* Layer Switcher & List */}
        <div className="absolute top-6 left-6 bottom-6 z-[1000] flex flex-col gap-4 w-72 pointer-events-none">
          <div className="glass-panel p-4 rounded-2xl flex flex-col gap-3 pointer-events-auto">
            <div className="flex items-center gap-2 mb-2 pb-2 border-b border-white/10">
              <Layers className="w-5 h-5 text-textMain" />
              <h4 className="text-textMain text-sm font-bold uppercase tracking-wider">Map Layers</h4>
            </div>
            
            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-2 text-sm text-secondary group-hover:text-textMain transition-colors">
                <div className="w-2 h-2 rounded-full bg-accent animate-pulse"></div> FIRMS Hotspots
              </div>
              <input type="checkbox" checked={layers.fire} onChange={() => toggleLayer('fire')} className="accent-accent" />
            </label>

            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-2 text-sm text-secondary group-hover:text-textMain transition-colors">
                <MapPin className="w-4 h-4 text-orange" /> High-Risk Forests
              </div>
              <input type="checkbox" checked={layers.forests} onChange={() => toggleLayer('forests')} className="accent-orange" />
            </label>

            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-2 text-sm text-secondary group-hover:text-textMain transition-colors">
                <Activity className="w-4 h-4 text-blue" /> Spread Prediction
              </div>
              <input type="checkbox" checked={layers.predicted} onChange={() => toggleLayer('predicted')} className="accent-blue" />
            </label>
            
            <label className="flex items-center justify-between cursor-pointer group">
              <div className="flex items-center gap-2 text-sm text-secondary group-hover:text-textMain transition-colors">
                <Home className="w-4 h-4 text-green" /> Fire Stations & Hospitals
              </div>
              <input type="checkbox" checked={layers.infrastructure} onChange={() => toggleLayer('infrastructure')} className="accent-green" />
            </label>
          </div>
        </div>

        {/* Right Information Panel */}
        <AnimatePresence>
          {selectedTarget && (
            <motion.div 
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="absolute top-0 right-0 h-full w-96 glass-panel z-[1500] border-l border-white/10 shadow-[-20px_0_50px_rgba(0,0,0,0.5)] overflow-y-auto hide-scrollbar flex flex-col pointer-events-auto"
            >
              <div className="p-6 border-b border-white/5 flex justify-between items-start sticky top-0 bg-cards/90 backdrop-blur-xl z-10">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <div className="w-2 h-2 rounded-full bg-accent animate-pulse"></div>
                    <span className="text-accent text-xs font-bold uppercase tracking-wider">{selectedTarget.name ? 'Forest Zone' : 'NASA FIRMS Detect'}</span>
                  </div>
                  <h2 className="text-xl font-bold text-textMain">{selectedTarget.name || selectedTarget.satellite || 'VIIRS'}</h2>
                  <p className="text-xs text-secondary font-mono mt-1">{parseFloat(selectedTarget.latitude).toFixed(4)}, {parseFloat(selectedTarget.longitude).toFixed(4)}</p>
                </div>
                <button onClick={() => setSelectedTarget(null)} className="p-2 rounded-full hover:bg-white/10 text-secondary transition-colors">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 space-y-6 flex-1 bg-background/50">
                {detailsLoading ? (
                   <div className="flex flex-col items-center justify-center py-10 bg-cards rounded-xl border border-white/5">
                      <Loader2 className="w-6 h-6 text-accent animate-spin mb-2" />
                      <p className="text-xs text-secondary text-center max-w-[200px]">Fetching Live Weather & AI Risk Analysis...</p>
                   </div>
                ) : fireDetails ? (
                  <>
                    <div>
                      <h4 className="text-xs font-semibold text-secondary uppercase tracking-wider mb-3">Live Environment</h4>
                      <div className="space-y-3">
                          <div className="flex justify-between items-center bg-cards p-2.5 rounded-lg border border-white/5">
                            <div className="flex items-center gap-2"><ThermometerSun className="w-4 h-4 text-orange"/> <span className="text-sm">Temperature</span></div>
                            <span className="font-semibold text-textMain">{fireDetails.weather.temperature}°C</span>
                          </div>
                          <div className="flex justify-between items-center bg-cards p-2.5 rounded-lg border border-white/5">
                            <div className="flex items-center gap-2"><Droplets className="w-4 h-4 text-blue"/> <span className="text-sm">Humidity</span></div>
                            <span className="font-semibold text-textMain">{fireDetails.weather.humidity}%</span>
                          </div>
                          <div className="flex justify-between items-center bg-cards p-2.5 rounded-lg border border-white/5">
                            <div className="flex items-center gap-2"><Wind className="w-4 h-4 text-secondary"/> <span className="text-sm">Wind</span></div>
                            <span className="font-semibold text-textMain">{fireDetails.weather.wind_speed.toFixed(1)} km/h {getWindDirectionLabel(fireDetails.weather.wind_direction)}</span>
                          </div>
                      </div>
                    </div>

                    {/* Next 6-Hour Prediction */}
                    <div className="bg-accent/10 border border-accent/30 rounded-xl p-4 shadow-[0_0_20px_rgba(255,77,79,0.1)]">
                      <h4 className="text-sm font-bold text-accent uppercase tracking-wider mb-3 flex items-center gap-2">
                        <Activity className="w-4 h-4" /> Next 6-Hour Prediction
                      </h4>
                      <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-textMain/80">Spread Direction</span>
                            <span className="font-bold text-accent">{getWindDirectionLabel(fireDetails.weather.wind_direction)}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-textMain/80">Est. Burn Area</span>
                            <span className="font-bold text-textMain">{fireDetails.prediction.estimated_burn_area.toFixed(1)} km²</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-textMain/80">Time to Settlements</span>
                            <span className="font-bold text-orange">{fireDetails.infrastructure.nearest_road_km ? (fireDetails.infrastructure.nearest_road_km / (fireDetails.weather.wind_speed || 10)).toFixed(1) + ' hrs' : 'Unknown'}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-xs text-textMain/80">Evacuation Priority</span>
                            <span className="font-bold text-red-500 uppercase">{getEvacuationPriority(fireDetails.prediction.risk_level, fireDetails.infrastructure.nearest_road_km)}</span>
                          </div>
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-10 bg-red-900/10 rounded-xl border border-red-500/20 text-center px-4">
                     <AlertTriangle className="w-6 h-6 text-red-500 mb-2" />
                     <p className="text-xs text-red-400">Failed to fetch details.</p>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
