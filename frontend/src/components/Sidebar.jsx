import { NavLink } from 'react-router-dom';
import { LayoutDashboard, Map, Crosshair, BarChart2, Settings, ShieldAlert, X, User, Moon, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Sidebar = ({ isOpen, setIsOpen }) => {
  const navItems = [
    { name: 'Dashboard', icon: LayoutDashboard, path: '/' },
    { name: 'Live Map', icon: Map, path: '/map' },
    { name: 'AI Resource Recommendation', icon: Crosshair, path: '/resources' },
    { name: 'Analytics', icon: BarChart2, path: '/analytics' },
    { name: 'Spread Predictor', icon: Activity, path: '/predict' },
  ];

  const handleClose = () => setIsOpen(false);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40"
          />

          {/* Sidebar Drawer */}
          <motion.aside
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed top-0 left-0 h-full w-72 bg-cards border-r border-white/5 z-50 flex flex-col shadow-2xl"
          >
            <div className="p-6 flex items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-8 h-8 text-accent" />
                <h1 className="font-bold text-xl tracking-wider text-textMain">Wildfire<span className="text-accent">AI</span></h1>
              </div>
              <button onClick={handleClose} className="p-2 rounded-full hover:bg-white/10 text-secondary transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto hide-scrollbar">
              {navItems.map((item) => (
                <NavLink
                  key={item.name}
                  to={item.path}
                  onClick={handleClose}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3.5 rounded-xl transition-all duration-300 ${
                      isActive
                        ? 'bg-accent/10 text-accent border border-accent/20 font-semibold shadow-[0_0_15px_rgba(255,77,79,0.15)]'
                        : 'text-secondary hover:text-textMain hover:bg-white/5 font-medium'
                    }`
                  }
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-sm truncate">{item.name}</span>
                </NavLink>
              ))}
            </nav>

            <div className="p-4 border-t border-white/5 space-y-2">
              <button className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-secondary hover:text-textMain hover:bg-white/5 transition-colors">
                <Settings className="w-5 h-5" />
                <span className="text-sm font-medium">Settings</span>
              </button>
              <button className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-secondary hover:text-textMain hover:bg-white/5 transition-colors">
                <Moon className="w-5 h-5" />
                <span className="text-sm font-medium">Dark Mode Toggle</span>
              </button>
              <button className="flex items-center gap-3 px-4 py-3 w-full rounded-xl text-secondary hover:text-textMain hover:bg-white/5 transition-colors">
                <User className="w-5 h-5" />
                <span className="text-sm font-medium">Profile</span>
              </button>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};

export default Sidebar;
