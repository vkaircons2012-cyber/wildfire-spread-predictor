import { useState, useRef, useEffect } from 'react';
import { Bell, Search, User, Menu, ShieldAlert, Zap, Flame, MapPin, Search as SearchIcon, Mic, Loader2, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../services/api';
import SearchResponsePanel from './SearchResponsePanel';

// Simple debounce hook inline
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);
  return debouncedValue;
}

const Topbar = ({ onMenuClick }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [suggestions, setSuggestions] = useState(null);
  const [activeResult, setActiveResult] = useState(null);
  const [isListening, setIsListening] = useState(false);
  const searchRef = useRef(null);

  const debouncedQuery = useDebounce(searchQuery, 400);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch semantic search results
  useEffect(() => {
    const fetchSemanticSearch = async () => {
      if (!debouncedQuery.trim()) {
        setSuggestions(null);
        return;
      }
      setIsSearching(true);
      try {
        const res = await api.post('/search/semantic', { query: debouncedQuery });
        setSuggestions(res.data);
      } catch (err) {
        console.error("Semantic search error:", err);
        setSuggestions(null);
      } finally {
        setIsSearching(false);
      }
    };

    fetchSemanticSearch();
  }, [debouncedQuery]);

  const handleSelectSuggestion = () => {
    if (suggestions) {
       setActiveResult(suggestions);
       setIsSearchFocused(false);
    }
  };

  const handleVoiceSearch = () => {
    setIsListening(true);
    setTimeout(() => {
      setSearchQuery("recommend fire engines for california wildfire");
      setIsListening(false);
    }, 2000);
  };

  return (
    <>
      <header className="h-20 flex items-center justify-between px-4 md:px-8 border-b border-white/5 bg-background/80 backdrop-blur-md sticky top-0 z-30">
        <div className="flex items-center gap-4 flex-1">
          <button 
            onClick={onMenuClick}
            className="p-2.5 rounded-xl bg-cards border border-white/5 hover:bg-white/10 transition-colors text-textMain shadow-sm"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="hidden md:flex items-center gap-3 mr-4">
            <ShieldAlert className="w-6 h-6 text-accent" />
            <h1 className="font-bold text-lg tracking-wider text-textMain hidden lg:block">
              Wildfire<span className="text-accent">AI</span>
            </h1>
          </div>

          {/* AI Global Search */}
          <div className="relative w-full max-w-2xl" ref={searchRef}>
            <div className={`relative flex items-center w-full transition-all duration-300 ${isSearchFocused ? 'ring-2 ring-accent/50 rounded-2xl shadow-[0_0_20px_rgba(255,77,79,0.15)]' : ''}`}>
              <Search className={`absolute left-4 w-5 h-5 transition-colors ${isSearchFocused ? 'text-accent' : 'text-secondary'}`} />
              <input 
                type="text" 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => setIsSearchFocused(true)}
                onKeyDown={(e) => e.key === 'Enter' && handleSelectSuggestion()}
                placeholder="Ask anything... 'Show active wildfires in California'" 
                className="w-full bg-cards border border-white/5 rounded-2xl py-3 pl-12 pr-12 text-textMain placeholder-secondary focus:outline-none transition-all shadow-inner"
              />
              
              {/* Voice Search Button */}
              <button 
                 onClick={handleVoiceSearch}
                 className={`absolute right-4 p-1 rounded-full transition-all ${isListening ? 'bg-accent text-white animate-pulse' : 'text-secondary hover:text-accent hover:bg-accent/10'}`}
              >
                 <Mic className="w-5 h-5" />
              </button>
            </div>

            {/* Semantic Autocomplete Dropdown */}
            <AnimatePresence>
              {isSearchFocused && (searchQuery || true) && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-cards border border-white/10 rounded-2xl shadow-2xl overflow-hidden backdrop-blur-xl z-50"
                >
                  <div className="p-2">
                    {isSearching ? (
                       <div className="flex items-center justify-center py-6 gap-3 text-secondary">
                          <Loader2 className="w-5 h-5 animate-spin text-accent" />
                          <span className="text-sm font-medium animate-pulse">Running semantic analysis...</span>
                       </div>
                    ) : suggestions ? (
                      <button onClick={handleSelectSuggestion} className="w-full flex items-center justify-between p-3 rounded-xl hover:bg-white/5 transition-colors group text-left">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-background rounded-lg group-hover:bg-accent/10 transition-colors">
                            <Sparkles className="w-4 h-4 text-accent" />
                          </div>
                          <div>
                            <span className="text-textMain font-medium block">Analyze: "{searchQuery}"</span>
                            <span className="text-xs text-secondary">Intent: {suggestions.parsed_intent} • Confidence: {(suggestions.confidence * 100).toFixed(1)}%</span>
                          </div>
                        </div>
                        <span className="text-xs px-2 py-1 bg-white/5 text-secondary uppercase tracking-wider rounded">Press Enter</span>
                      </button>
                    ) : (
                      <div className="p-2">
                        <p className="text-xs text-secondary font-semibold uppercase tracking-wider mb-2 px-2">AI Suggestions</p>
                        <button onClick={() => setSearchQuery("Show active wildfires in California")} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left text-textMain">
                          <Flame className="w-4 h-4 text-accent" /> Show active wildfires in California
                        </button>
                        <button onClick={() => setSearchQuery("Recommend fire engines for Yosemite")} className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-white/5 transition-colors text-left text-textMain">
                          <Zap className="w-4 h-4 text-orange" /> Recommend fire engines for Yosemite
                        </button>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="flex items-center gap-3 md:gap-5 ml-4">
          <button className="relative p-2.5 rounded-xl bg-cards border border-white/5 hover:bg-white/10 transition-colors">
            <Bell className="w-5 h-5 text-textMain" />
            <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-accent rounded-full animate-pulse border-2 border-cards"></span>
          </button>
          
          <div className="flex items-center gap-3 pl-3 md:pl-5 border-l border-white/10">
            <div className="hidden md:block text-right">
              <p className="font-semibold text-textMain text-sm">Commander Ops</p>
              <p className="text-secondary text-xs">National EOC</p>
            </div>
            <button className="w-10 h-10 rounded-xl bg-gradient-to-tr from-accent to-orange flex items-center justify-center p-[2px] shadow-lg hover:shadow-accent/20 transition-all">
              <div className="w-full h-full bg-cards rounded-[10px] flex items-center justify-center">
                <User className="w-5 h-5 text-textMain" />
              </div>
            </button>
          </div>
        </div>
      </header>

      {/* Floating AI Response Panel */}
      <AnimatePresence>
         {activeResult && (
           <SearchResponsePanel result={activeResult} onClose={() => setActiveResult(null)} />
         )}
      </AnimatePresence>
    </>
  );
};

export default Topbar;
