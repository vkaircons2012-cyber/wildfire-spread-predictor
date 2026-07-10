import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Droplets, Wind, CloudRain, Leaf, Mountain, Activity, ArrowRight, Compass, MapPin } from 'lucide-react';
import api from '../services/api';
import GoogleMapComponent from '../components/Map/GoogleMapComponent';

const Predictor = () => {
  const [formData, setFormData] = useState({
    temperature: 30,
    humidity: 40,
    wind_speed: 15,
    wind_direction: 90,
    rainfall: 0,
    ndvi: 0.3,
    slope: 15,
    fire_radiative_power: 50,
    latitude: 37.77,
    longitude: -122.41,
    fuel_moisture: 10
  });

  const [prediction, setPrediction] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [validationError, setValidationError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: parseFloat(value)
    }));
    setValidationError(null);
  };

  const validateInputs = () => {
    if (formData.temperature < -20 || formData.temperature > 60) return "Temperature must be between -20 and 60 °C";
    if (formData.humidity < 0 || formData.humidity > 100) return "Humidity must be between 0 and 100 %";
    if (formData.wind_speed < 0 || formData.wind_speed > 200) return "Wind speed must be between 0 and 200 km/h";
    if (formData.wind_direction < 0 || formData.wind_direction > 360) return "Wind direction must be between 0 and 360 degrees";
    if (formData.rainfall < 0 || formData.rainfall > 500) return "Rainfall must be between 0 and 500 mm";
    if (formData.ndvi < -1 || formData.ndvi > 1) return "NDVI must be between -1 and 1";
    if (formData.slope < 0 || formData.slope > 90) return "Slope must be between 0 and 90 degrees";
    if (formData.fire_radiative_power < 0 || formData.fire_radiative_power > 1000) return "FRP must be between 0 and 1000 MW";
    if (formData.latitude < -90 || formData.latitude > 90) return "Latitude must be between -90 and 90";
    if (formData.longitude < -180 || formData.longitude > 180) return "Longitude must be between -180 and 180";
    if (formData.fuel_moisture < 0 || formData.fuel_moisture > 100) return "Fuel moisture must be between 0 and 100 %";
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const vErr = validateInputs();
    if (vErr) {
      setValidationError(vErr);
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      const response = await api.post('/api/predict', formData);
      console.log(`[Frontend] Success Response Body:`, response.data);
      setPrediction(response.data);
    } catch (err) {
      setError(err);
    } finally {
      setIsLoading(false);
    }
  };

  const getRiskColor = (level) => {
    switch (level) {
      case 'Critical': return 'text-red-500';
      case 'High': return 'text-orange-500';
      case 'Medium': return 'text-yellow-500';
      default: return 'text-green-500';
    }
  };

  const getRiskBgColor = (level) => {
    switch (level) {
      case 'Critical': return 'bg-red-500/20 border-red-500/50';
      case 'High': return 'bg-orange-500/20 border-orange-500/50';
      case 'Medium': return 'bg-yellow-500/20 border-yellow-500/50';
      default: return 'bg-green-500/20 border-green-500/50';
    }
  };

  return (
    <div className="p-6 md:p-10 min-h-full flex flex-col gap-8 pb-10">
      <header className="relative z-20 bg-background pb-2">
        <h1 className="text-3xl font-bold tracking-wider text-textMain flex items-center gap-3">
          <Activity className="w-8 h-8 text-accent" />
          AI Spread <span className="text-accent">Predictor</span>
        </h1>
        <p className="text-secondary mt-2">
          Input environmental telemetry to run our ML model and predict wildfire spread probability and burn area.
        </p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1">
        
        {/* Input Form */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="lg:col-span-2 bg-cards p-6 rounded-2xl border border-white/5 shadow-lg flex flex-col"
        >
          <h2 className="text-xl font-semibold text-textMain mb-6">Environmental Conditions</h2>
          
          {validationError && (
             <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
                <strong>Validation Error:</strong> {validationError}
             </div>
          )}

          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <Flame className="w-4 h-4 text-orange-400" /> Temp (°C) [-20 to 60]
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" name="temperature" min="-20" max="60" step="0.5" 
                  value={formData.temperature} onChange={handleChange}
                  className="w-full accent-accent"
                />
                <span className="text-textMain font-mono w-12">{formData.temperature}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <Droplets className="w-4 h-4 text-blue-400" /> Humidity (%) [0-100]
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" name="humidity" min="0" max="100" step="1" 
                  value={formData.humidity} onChange={handleChange}
                  className="w-full accent-blue-500"
                />
                <span className="text-textMain font-mono w-12">{formData.humidity}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <Wind className="w-4 h-4 text-gray-300" /> Wind Speed (km/h) [0-200]
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" name="wind_speed" min="0" max="200" step="1" 
                  value={formData.wind_speed} onChange={handleChange}
                  className="w-full accent-gray-400"
                />
                <span className="text-textMain font-mono w-12">{formData.wind_speed}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <Compass className="w-4 h-4 text-gray-400" /> Wind Direction (°) [0-360]
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" name="wind_direction" min="0" max="360" step="1" 
                  value={formData.wind_direction} onChange={handleChange}
                  className="w-full accent-gray-500"
                />
                <span className="text-textMain font-mono w-12">{formData.wind_direction}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <CloudRain className="w-4 h-4 text-blue-300" /> Rainfall (mm) [0-500]
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" name="rainfall" min="0" max="500" step="0.5" 
                  value={formData.rainfall} onChange={handleChange}
                  className="w-full accent-blue-400"
                />
                <span className="text-textMain font-mono w-12">{formData.rainfall}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <Leaf className="w-4 h-4 text-green-400" /> NDVI [-1 to 1]
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" name="ndvi" min="-1" max="1" step="0.05" 
                  value={formData.ndvi} onChange={handleChange}
                  className="w-full accent-green-500"
                />
                <span className="text-textMain font-mono w-12">{formData.ndvi}</span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <Mountain className="w-4 h-4 text-amber-600" /> Slope (°) [0-90]
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" name="slope" min="0" max="90" step="1" 
                  value={formData.slope} onChange={handleChange}
                  className="w-full accent-amber-600"
                />
                <span className="text-textMain font-mono w-12">{formData.slope}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <Activity className="w-4 h-4 text-orange-600" /> Fuel Moisture (%) [0-100]
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" name="fuel_moisture" min="0" max="100" step="1" 
                  value={formData.fuel_moisture} onChange={handleChange}
                  className="w-full accent-orange-600"
                />
                <span className="text-textMain font-mono w-12">{formData.fuel_moisture}</span>
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <MapPin className="w-4 h-4 text-gray-400" /> Latitude
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="number" name="latitude" min="-90" max="90" step="0.0001" 
                  value={formData.latitude} onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded px-3 py-1.5 text-textMain text-sm"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <MapPin className="w-4 h-4 text-gray-400" /> Longitude
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="number" name="longitude" min="-180" max="180" step="0.0001" 
                  value={formData.longitude} onChange={handleChange}
                  className="w-full bg-white/5 border border-white/10 rounded px-3 py-1.5 text-textMain text-sm"
                />
              </div>
            </div>

            <div className="space-y-2 md:col-span-2 mt-2">
              <label className="flex items-center gap-2 text-sm text-secondary font-medium">
                <Activity className="w-4 h-4 text-accent" /> Fire Radiative Power (MW) [0-1000]
              </label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" name="fire_radiative_power" min="0" max="1000" step="5" 
                  value={formData.fire_radiative_power} onChange={handleChange}
                  className="w-full accent-accent"
                />
                <span className="text-textMain font-mono w-12">{formData.fire_radiative_power}</span>
              </div>
            </div>

            <div className="md:col-span-2 flex justify-end mt-4 pt-4 border-t border-white/5">
              <button 
                type="submit" 
                disabled={isLoading}
                className="bg-accent hover:bg-accent/90 text-white px-6 py-3 rounded-xl font-semibold tracking-wide transition-all shadow-[0_0_15px_rgba(255,77,79,0.3)] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>Run ML Prediction <ArrowRight className="w-5 h-5" /></>
                )}
              </button>
            </div>
          </form>
        </motion.div>

        {/* Prediction Results */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-cards p-6 rounded-2xl border border-white/5 shadow-lg flex flex-col"
        >
          <h2 className="text-xl font-semibold text-textMain mb-6">Prediction Results</h2>
          
          {error ? (
            <div className="bg-red-500/10 border border-red-500/30 p-4 rounded-xl flex flex-col gap-3">
              <div className="flex items-center gap-2 text-red-400 font-bold border-b border-red-500/20 pb-2">
                <Activity className="w-5 h-5" /> 
                Backend Error: {error.statusCode}
              </div>
              <div className="text-sm text-red-300">
                <span className="font-semibold text-white/80">Type:</span> {error.errorType}
              </div>
              <div className="text-sm text-red-300">
                <span className="font-semibold text-white/80">Message:</span> {error.message}
              </div>
              {error.details && (
                 <div className="text-xs text-red-300/80 bg-black/40 p-2 rounded overflow-auto max-h-32 whitespace-pre-wrap">
                   {error.details}
                 </div>
              )}
              <div className="text-sm text-green-400 mt-2 bg-green-500/10 p-3 rounded-lg border border-green-500/20">
                <span className="font-semibold">Suggested Fix:</span> {error.suggestedFix}
              </div>
            </div>
          ) : prediction ? (
            <div className="space-y-5 flex-1 flex flex-col justify-center">
              
              <div className={`p-6 rounded-xl border flex flex-col items-center justify-center text-center transition-all shadow-lg ${getRiskBgColor(prediction.risk_level)}`}>
                <span className="text-xs font-medium text-white/80 uppercase tracking-widest mb-2">Overall Risk Level</span>
                <span className={`text-5xl font-bold tracking-wider ${getRiskColor(prediction.risk_level)}`}>
                  {prediction.risk_level}
                </span>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-secondary">Spread Probability</span>
                  <span className="text-textMain font-mono">{(prediction.spread_probability * 100).toFixed(1)}%</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${prediction.spread_probability * 100}%` }}
                    transition={{ duration: 1, ease: "easeOut" }}
                    className={`h-full ${prediction.spread_probability > 0.5 ? 'bg-red-500' : 'bg-orange-500'}`}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-secondary">Est. Burn Area (24h)</span>
                  <span className="text-textMain font-mono">{prediction.predicted_burn_area.toFixed(1)} Hectares</span>
                </div>
                <div className="w-full bg-white/5 rounded-full h-2 overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${Math.min(prediction.predicted_burn_area / 50 * 100, 100)}%` }} // normalized for visuals
                    transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
                    className="h-full bg-yellow-500"
                  />
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mt-2">
                 <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                    <span className="block text-[10px] text-secondary uppercase mb-1">Spread Direction</span>
                    <span className="font-bold text-textMain">{prediction.spread_direction}</span>
                 </div>
                 <div className="bg-white/5 p-3 rounded-lg border border-white/5">
                    <span className="block text-[10px] text-secondary uppercase mb-1">Est. Spread Time</span>
                    <span className="font-bold text-textMain">{prediction.estimated_spread_time}</span>
                 </div>
              </div>
              
              <div className="pt-4 border-t border-white/5 mt-auto">
                <div className="flex justify-between items-center text-xs mb-2">
                  <span className="text-secondary">Model Confidence</span>
                  <span className="text-green-400 font-mono">{prediction.confidence}%</span>
                </div>
                <div className="flex justify-between items-center text-[10px] text-secondary/50">
                  <span>Timestamp</span>
                  <span>{new Date(prediction.timestamp).toLocaleString()}</span>
                </div>
              </div>

              {/* Map Integration */}
              <div className="mt-4 h-[350px] rounded-xl overflow-hidden shadow-inner border border-white/10 relative">
                <GoogleMapComponent
                  fires={[]}
                  forests={[{ latitude: formData.latitude, longitude: formData.longitude, risk_level: prediction.risk_level }]}
                  prediction={{
                    latitude: formData.latitude,
                    longitude: formData.longitude,
                    weather: { wind_speed: formData.wind_speed, wind_direction: formData.wind_direction },
                    prediction: prediction
                  }}
                  selectedTarget={{ latitude: formData.latitude, longitude: formData.longitude }}
                  setSelectedTarget={() => {}}
                  showInfrastructure={true}
                  mapCenter={{ lat: formData.latitude, lng: formData.longitude }}
                  mapZoom={13}
                />
              </div>

            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-secondary gap-4 opacity-50 py-12 border-2 border-dashed border-white/10 rounded-xl">
              <Activity className="w-16 h-16 text-white/20" />
              <p className="text-center text-sm px-4">Adjust parameters and run prediction to see ML results.</p>
            </div>
          )}
        </motion.div>

      </div>
    </div>
  );
};

export default Predictor;
