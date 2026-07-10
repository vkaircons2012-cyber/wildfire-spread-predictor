import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Truck, Droplets, Users, Plane, Stethoscope, ShieldAlert, Navigation, DollarSign, Clock } from 'lucide-react';

const ResourceRecommendation = () => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [showResult, setShowResult] = useState(false);

  const handleGenerate = () => {
    setIsGenerating(true);
    setShowResult(false);
    setTimeout(() => {
      setIsGenerating(false);
      setShowResult(true);
    }, 2000);
  };

  const ResourceCard = ({ icon: Icon, label, value, color }) => (
    <div className="bg-cards border border-white/5 p-4 rounded-xl flex items-center gap-4">
      <div className={`p-3 rounded-lg bg-opacity-20 ${color.bg} ${color.text}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div>
        <p className="text-xs text-secondary uppercase tracking-wider">{label}</p>
        <p className="text-xl font-bold text-textMain">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-10">
      <div>
        <h2 className="text-3xl font-bold text-textMain tracking-tight">AI Resource Allocation</h2>
        <p className="text-secondary mt-1">Predictive logistics and deployment strategy engine</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Input Parameters */}
        <div className="glass-panel p-6 rounded-2xl h-fit">
          <div className="flex items-center gap-2 mb-6 border-b border-white/5 pb-4">
            <Cpu className="w-5 h-5 text-blue" />
            <h3 className="text-lg font-semibold text-textMain">Incident Parameters</h3>
          </div>
          
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-secondary mb-1 uppercase">Predicted Area (Acres)</label>
              <input type="number" defaultValue="14500" className="w-full bg-background border border-white/10 rounded-xl px-4 py-2 text-textMain focus:outline-none focus:border-blue/50 focus:ring-1 focus:ring-blue/50" />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-secondary mb-1 uppercase">Wind (km/h)</label>
                <input type="number" defaultValue="45" className="w-full bg-background border border-white/10 rounded-xl px-4 py-2 text-textMain focus:outline-none focus:border-blue/50" />
              </div>
              <div>
                <label className="block text-xs font-medium text-secondary mb-1 uppercase">Humidity (%)</label>
                <input type="number" defaultValue="12" className="w-full bg-background border border-white/10 rounded-xl px-4 py-2 text-textMain focus:outline-none focus:border-blue/50" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary mb-1 uppercase">Terrain Type</label>
              <select className="w-full bg-background border border-white/10 rounded-xl px-4 py-2 text-textMain focus:outline-none focus:border-blue/50">
                <option>Steep / Mountainous</option>
                <option>Flat / Plains</option>
                <option>Valley / Canyon</option>
              </select>
            </div>
            
            <div>
              <label className="block text-xs font-medium text-secondary mb-1 uppercase">Road Access Level</label>
              <select className="w-full bg-background border border-white/10 rounded-xl px-4 py-2 text-textMain focus:outline-none focus:border-blue/50">
                <option>Poor (Dirt/Gravel only)</option>
                <option>Moderate (Single Lane)</option>
                <option>Good (Highway nearby)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-secondary mb-1 uppercase">Population at Risk</label>
              <input type="number" defaultValue="24000" className="w-full bg-background border border-white/10 rounded-xl px-4 py-2 text-textMain focus:outline-none focus:border-blue/50" />
            </div>

            <button 
              onClick={handleGenerate}
              disabled={isGenerating}
              className="w-full mt-4 py-3 bg-gradient-to-r from-blue to-accent hover:opacity-90 text-white rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-[0_0_20px_rgba(59,130,246,0.3)] disabled:opacity-50"
            >
              {isGenerating ? (
                <><div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" /> Processing Neural Net...</>
              ) : (
                <><Cpu className="w-5 h-5" /> Generate Allocation Plan</>
              )}
            </button>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-2 relative">
           {!showResult && !isGenerating && (
             <div className="absolute inset-0 glass-panel rounded-2xl flex flex-col items-center justify-center text-center p-8 z-10">
               <div className="w-20 h-20 bg-cards border border-white/10 rounded-full flex items-center justify-center mb-4 shadow-xl">
                 <Cpu className="w-10 h-10 text-secondary opacity-50" />
               </div>
               <h3 className="text-xl font-bold text-textMain mb-2">Awaiting Parameters</h3>
               <p className="text-secondary max-w-md">Input the incident details on the left and trigger the AI to generate a comprehensive resource deployment strategy.</p>
             </div>
           )}

           {isGenerating && (
             <div className="absolute inset-0 glass-panel rounded-2xl flex flex-col items-center justify-center z-10 overflow-hidden">
               <div className="absolute inset-0 bg-blue/5 animate-pulse"></div>
               <div className="flex flex-col items-center gap-6 relative z-10">
                 <div className="w-32 h-32 relative">
                   <div className="absolute inset-0 border-4 border-blue/20 rounded-full"></div>
                   <div className="absolute inset-0 border-4 border-blue rounded-full border-t-transparent animate-spin"></div>
                   <Cpu className="absolute inset-0 m-auto w-10 h-10 text-blue animate-pulse" />
                 </div>
                 <div className="text-center">
                   <h3 className="text-xl font-bold text-textMain text-glow">Computing Optimal Deployment</h3>
                   <p className="text-blue font-mono text-sm mt-2">Analyzing terrain, wind vectors, and proximity...</p>
                 </div>
               </div>
             </div>
           )}

           {showResult && (
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }}
               animate={{ opacity: 1, scale: 1 }}
               className="glass-panel p-6 rounded-2xl h-full flex flex-col"
             >
               <div className="flex justify-between items-start mb-6 border-b border-white/5 pb-4">
                 <div>
                   <div className="flex items-center gap-2 mb-1">
                     <div className="w-2 h-2 rounded-full bg-green animate-pulse"></div>
                     <span className="text-green text-xs font-bold uppercase tracking-wider">Strategy Generated</span>
                   </div>
                   <h3 className="text-2xl font-bold text-textMain">Operation Alpha Response</h3>
                 </div>
                 <div className="text-right">
                   <p className="text-xs text-secondary uppercase mb-1">Confidence Score</p>
                   <p className="text-2xl font-bold text-blue">96.4%</p>
                 </div>
               </div>

               <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                 <ResourceCard icon={Truck} label="Fire Engines" value="16" color={{bg: 'bg-accent', text: 'text-accent'}} />
                 <ResourceCard icon={Users} label="Firefighters" value="240" color={{bg: 'bg-orange', text: 'text-orange'}} />
                 <ResourceCard icon={Plane} label="Helicopters" value="4" color={{bg: 'bg-blue', text: 'text-blue'}} />
                 <ResourceCard icon={Droplets} label="Water (Liters)" value="250k" color={{bg: 'bg-blue', text: 'text-blue'}} />
                 <ResourceCard icon={Stethoscope} label="Medical Teams" value="8" color={{bg: 'bg-green', text: 'text-green'}} />
                 <ResourceCard icon={Navigation} label="Drones" value="12" color={{bg: 'bg-secondary', text: 'text-textMain'}} />
                 <ResourceCard icon={Clock} label="Response Time" value="18m" color={{bg: 'bg-orange', text: 'text-orange'}} />
                 <ResourceCard icon={DollarSign} label="Est. Cost" value="$1.2M" color={{bg: 'bg-accent', text: 'text-accent'}} />
               </div>

               <div className="bg-cards border border-white/5 rounded-xl p-5 flex-1 relative overflow-hidden group">
                 <div className="absolute top-0 left-0 w-1 h-full bg-blue"></div>
                 <h4 className="text-sm font-bold text-textMain mb-3 flex items-center gap-2">
                   <Cpu className="w-4 h-4 text-blue" /> AI Reasoning
                 </h4>
                 <div className="space-y-3 text-sm text-secondary leading-relaxed">
                   <p>
                     <strong className="text-textMain">Terrain Constraints:</strong> The steep mountainous terrain severely limits heavy vehicle access to the eastern flank. Aerial support (4 Helicopters) is prioritized for initial attack.
                   </p>
                   <p>
                     <strong className="text-textMain">Weather Vectoring:</strong> 45 km/h winds and 12% humidity indicate a rapid crown fire spread. Drones (12 units) are required for continuous thermal mapping through heavy smoke.
                   </p>
                   <p>
                     <strong className="text-textMain">Evacuation Protocol:</strong> 24,000 population at risk triggers immediate multi-agency coordination. Police and Medical teams scale up exponentially to manage the primary exit artery (Highway 9).
                   </p>
                 </div>
               </div>
             </motion.div>
           )}
        </div>
      </div>
    </div>
  );
};

export default ResourceRecommendation;
