import { useState, useEffect, Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import api from './services/api';
import { ShieldAlert, Loader2 } from 'lucide-react';

// Lazy load pages for performance
const Dashboard = lazy(() => import('./pages/Dashboard'));
const LiveMap = lazy(() => import('./pages/LiveMap'));
const ResourceRecommendation = lazy(() => import('./pages/ResourceRecommendation'));
const Analytics = lazy(() => import('./pages/Analytics'));
const Predictor = lazy(() => import('./pages/Predictor'));

function App() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isBackendHealthy, setIsBackendHealthy] = useState(null);

  useEffect(() => {
    const checkHealth = async () => {
      try {
        const res = await api.get('/health');
        if (res.data.status === 'healthy') {
          setIsBackendHealthy(true);
        } else {
          setIsBackendHealthy(false);
        }
      } catch (err) {
        setIsBackendHealthy(false);
      }
    };
    checkHealth();
  }, []);

  if (isBackendHealthy === null) {
    return (
      <div className="flex flex-col items-center justify-center w-screen h-screen bg-background">
        <Loader2 className="w-12 h-12 text-accent animate-spin mb-4" />
        <p className="text-secondary">Connecting to Wildfire API...</p>
      </div>
    );
  }

  if (isBackendHealthy === false) {
    return (
      <div className="flex flex-col items-center justify-center w-screen h-screen bg-background text-center px-4">
        <ShieldAlert className="w-20 h-20 text-red-500 mb-6" />
        <h1 className="text-4xl font-bold text-textMain mb-4">Backend Offline</h1>
        <p className="text-secondary max-w-md">The FastAPI backend is not responding. Please ensure the server is running on the configured PORT.</p>
      </div>
    );
  }

  return (
    <Router>
      <div className="flex h-screen w-screen overflow-hidden bg-background">
        
        <Sidebar isOpen={isSidebarOpen} setIsOpen={setIsSidebarOpen} />
        
        <div className="flex flex-col flex-1 h-full w-full relative z-0">
          <Topbar onMenuClick={() => setIsSidebarOpen(true)} />
          
          <main className="flex-1 overflow-y-auto overflow-x-hidden relative flex flex-col h-full w-full">
            <Suspense fallback={
              <div className="flex items-center justify-center w-full h-full">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-accent"></div>
              </div>
            }>
              <Routes>
                <Route path="/" element={<Dashboard />} />
                <Route path="/map" element={<LiveMap />} />
                <Route path="/resources" element={<ResourceRecommendation />} />
                <Route path="/analytics" element={<Analytics />} />
                <Route path="/predict" element={<Predictor />} />
              </Routes>
            </Suspense>
          </main>
        </div>
        
      </div>
    </Router>
  );
}

export default App;
