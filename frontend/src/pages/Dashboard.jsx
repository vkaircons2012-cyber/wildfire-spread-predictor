import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Target, Droplets, AlertTriangle, ShieldAlert, Loader2, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';

const Dashboard = () => {
  const [kpiData, setKpiData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [apiError, setApiError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await api.get('/api/live/dashboard');
        setKpiData(res.data);
        setApiError(null);
      } catch (err) {
        console.error(err);
        setApiError("Failed to connect to backend server.");
      } finally {
        setIsLoading(false);
      }
    };
    
    fetchDashboard();
    const interval = setInterval(fetchDashboard, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleForestClick = (forest) => {
    navigate('/map', { state: { selectedTarget: forest } });
  };

  if (apiError) {
    return (
      <div className="h-full w-full flex flex-col items-center justify-center rounded-2xl border border-accent/20 bg-background/50 shadow-2xl relative overflow-hidden p-8 text-center min-h-[600px] mt-10">
         <div className="absolute inset-0 bg-red-900/10 animate-pulse"></div>
         <ShieldAlert className="w-16 h-16 text-accent mb-4 z-10" />
         <h2 className="text-2xl font-bold text-textMain z-10 mb-2">Error</h2>
         <p className="text-secondary z-10 max-w-md">{apiError}</p>
      </div>
    );
  }

  if (isLoading && !kpiData) {
     return (
        <div className="flex flex-col items-center justify-center min-h-[600px] mt-10">
           <Loader2 className="w-10 h-10 text-accent animate-spin mb-4" />
           <p className="text-secondary">Syncing Live Data & Evaluating AI Risk...</p>
        </div>
     );
  }

  const accuracy = kpiData?.ai_accuracy || 0;
  const humidity = kpiData?.average_humidity || 0;
  const forests = kpiData?.high_risk_forests || [];

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      <div className="flex justify-between items-end mb-8">
        <div>
          <h2 className="text-3xl font-bold text-textMain tracking-tight">AI Situational Awareness</h2>
          <p className="text-secondary mt-1">Real-time metrics for Emergency Responders</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* 1. AI Prediction Accuracy */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="glass-panel p-6 rounded-2xl relative overflow-hidden group"
          title="Calculated via evaluation of the RandomForestRegressor on the test dataset"
        >
          <div className="absolute -right-6 -top-6 text-accent/5 transition-transform group-hover:scale-110 group-hover:rotate-12 duration-500">
            <Target className="w-32 h-32" />
          </div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-accent/20 rounded-lg text-accent"><Target className="w-5 h-5" /></div>
            <h3 className="text-secondary font-medium">AI Prediction Accuracy</h3>
          </div>
          <div className="relative z-10">
            <h2 className="text-5xl font-bold text-textMain mb-2">{accuracy.toFixed(1)}%</h2>
            <p className="text-xs text-secondary mt-2 border-t border-white/10 pt-2 cursor-help">Hover to view evaluation metric</p>
          </div>
        </motion.div>

        {/* 2. Average Humidity */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="glass-panel p-6 rounded-2xl relative overflow-hidden group"
        >
          <div className="absolute -right-6 -top-6 text-blue/5 transition-transform group-hover:scale-110 duration-500">
            <Droplets className="w-32 h-32" />
          </div>
          <div className="flex items-center gap-3 mb-4 relative z-10">
            <div className="p-2 bg-blue/20 rounded-lg text-blue"><Droplets className="w-5 h-5" /></div>
            <h3 className="text-secondary font-medium">Average Humidity</h3>
          </div>
          <div className="relative z-10 flex flex-col justify-between h-full">
            <h2 className="text-5xl font-bold text-textMain mb-2">{humidity}%</h2>
            <p className="text-xs text-secondary mt-2 border-t border-white/10 pt-2">Last Updated: {new Date().toLocaleTimeString()}</p>
          </div>
        </motion.div>
      </div>

      {/* 3. High Risk Forests */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
        className="glass-panel p-6 rounded-2xl relative overflow-hidden"
      >
        <div className="flex items-center gap-3 mb-6 border-b border-white/10 pb-4">
            <div className="p-2 bg-orange/20 rounded-lg text-orange"><AlertTriangle className="w-5 h-5" /></div>
            <div>
              <h3 className="text-lg font-bold text-textMain">High-Risk Forests</h3>
              <p className="text-xs text-secondary">Top 5 regional forests sorted by AI Risk Score</p>
            </div>
        </div>

        <div className="space-y-3">
          {forests.length === 0 ? (
            <p className="text-secondary text-sm text-center py-4">No forests found in the region.</p>
          ) : (
            forests.map((forest, idx) => (
              <div 
                key={idx}
                onClick={() => handleForestClick(forest)}
                className="flex items-center justify-between p-4 bg-cards border border-white/5 hover:bg-white/5 rounded-xl cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className="bg-white/5 p-2 rounded-full text-secondary">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-textMain">{forest.name}</h4>
                    <span className="text-xs text-secondary">{forest.state}</span>
                  </div>
                </div>
                
                <div className="flex flex-col items-end">
                  <div className="flex items-baseline gap-2">
                    <span className="text-xl font-bold text-textMain">{forest.risk_score}%</span>
                  </div>
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded mt-1 ${
                    forest.risk_level === 'Critical' ? 'bg-red-500/20 text-red-500' :
                    forest.risk_level === 'High' ? 'bg-orange/20 text-orange' :
                    forest.risk_level === 'Medium' ? 'bg-yellow-500/20 text-yellow-500' :
                    'bg-green/20 text-green'
                  }`}>
                    {forest.risk_level} Risk
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </motion.div>

    </div>
  );
};

export default Dashboard;
