import { motion } from 'framer-motion';
import { Sparkles, Map, Wind, Droplets, ThermometerSun, CheckCircle2, ChevronRight, X } from 'lucide-react';

const SearchResponsePanel = ({ result, onClose }) => {
  if (!result) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="absolute top-24 right-4 md:right-8 w-[400px] z-[2000] glass-panel border border-accent/20 shadow-[0_10px_40px_rgba(255,77,79,0.15)] rounded-2xl overflow-hidden flex flex-col"
    >
      <div className="bg-cards/90 backdrop-blur-xl p-4 border-b border-white/5 flex justify-between items-center sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-accent animate-pulse" />
          <span className="text-sm font-bold text-textMain tracking-wide uppercase">AI Intelligence</span>
        </div>
        <button onClick={onClose} className="p-1.5 rounded-full hover:bg-white/10 text-secondary transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="p-5 overflow-y-auto max-h-[70vh] hide-scrollbar bg-background/50">
        <div className="mb-6">
          <p className="text-sm text-secondary mb-1">Interpreted Intent</p>
          <div className="flex items-center gap-2">
             <span className="text-lg font-bold text-textMain capitalize">{result.parsed_intent}</span>
             <span className="text-xs px-2 py-0.5 rounded-full bg-blue/10 text-blue border border-blue/20">{(result.confidence * 100).toFixed(1)}% Match</span>
          </div>
        </div>

        {/* Extracted Entities */}
        {(Object.keys(result.entities).length > 0 || result.locations.length > 0) && (
          <div className="mb-6 space-y-2">
            <h4 className="text-xs font-semibold text-secondary uppercase tracking-wider">Extracted Context</h4>
            <div className="flex flex-wrap gap-2">
              {Object.entries(result.entities).map(([key, val]) => (
                <div key={key} className="bg-cards border border-white/5 rounded-lg px-3 py-1.5 text-sm flex items-center gap-2">
                  <span className="text-secondary capitalize">{key}:</span>
                  <span className="text-textMain font-medium">{val}</span>
                </div>
              ))}
              {result.locations.map((loc, idx) => (
                <div key={idx} className="bg-orange/10 border border-orange/20 text-orange rounded-lg px-3 py-1.5 text-sm font-medium flex items-center gap-1">
                  <Map className="w-3 h-3" /> {loc}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Actionable Recommendations */}
        {result.actionable_recommendations.length > 0 && (
          <div className="mb-6">
             <h4 className="text-xs font-semibold text-secondary uppercase tracking-wider mb-3">Recommended Actions</h4>
             <div className="space-y-2">
                {result.actionable_recommendations.map((rec, idx) => (
                  <button key={idx} className="w-full text-left bg-cards border border-white/5 hover:border-accent/30 hover:bg-white/5 rounded-xl p-3 flex items-center justify-between group transition-all">
                     <span className="text-sm font-medium text-textMain group-hover:text-accent transition-colors">{rec}</span>
                     <ChevronRight className="w-4 h-4 text-secondary group-hover:text-accent transition-colors" />
                  </button>
                ))}
             </div>
          </div>
        )}
        
        {/* Mock Context Data */}
        <div className="bg-cards border border-white/5 rounded-xl p-4">
           <h4 className="text-xs font-semibold text-secondary uppercase tracking-wider mb-3">Contextual Data</h4>
           <div className="grid grid-cols-2 gap-3">
              <div className="flex items-center gap-2 text-sm"><ThermometerSun className="w-4 h-4 text-orange" /> <span className="text-textMain">34°C</span></div>
              <div className="flex items-center gap-2 text-sm"><Droplets className="w-4 h-4 text-blue" /> <span className="text-textMain">18% Hum</span></div>
              <div className="flex items-center gap-2 text-sm"><Wind className="w-4 h-4 text-secondary" /> <span className="text-textMain">25 km/h</span></div>
              <div className="flex items-center gap-2 text-sm"><CheckCircle2 className="w-4 h-4 text-green" /> <span className="text-textMain">Safe</span></div>
           </div>
        </div>
      </div>
    </motion.div>
  );
};

export default SearchResponsePanel;
