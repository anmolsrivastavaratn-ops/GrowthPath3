import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Briefcase, 
  Award, 
  Code2, 
  UserCircle, 
  LogOut,
  Search,
  Map,
  MessageSquare,
  Menu,
  X,
  Sparkles,
  Zap,
  Globe,
  Users,
  Wifi,
  WifiOff
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { cn } from '../utils/cn';
import { supabase, isConfigured } from '../lib/supabase';
import { ThreeDCard } from './ThreeDCard';

export const TopNavbar: React.FC = () => {
  const location = useLocation();
  const { signOut } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [isOnline, setIsOnline] = useState(true);

  React.useEffect(() => {
    if (!isConfigured) {
      setIsOnline(true);
      return;
    }
    const checkConnection = async () => {
      try {
        const { error } = await supabase.from('profiles').select('id').limit(1);
        if (error && error.message === 'Failed to fetch') {
          setIsOnline(false);
        } else {
          setIsOnline(true);
        }
      } catch (err) {
        setIsOnline(false);
      }
    };

    checkConnection();
    const interval = setInterval(checkConnection, 30000); // Check every 30s
    return () => clearInterval(interval);
  }, []);

  const bottomNavItems = [
    { name: 'Feed', path: '/dashboard/feed', icon: Globe },
    { name: 'Network', path: '/dashboard/network', icon: Users },
    { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
    { name: 'Messages', path: '/dashboard/messages', icon: MessageSquare },
    { name: 'Profile', path: '/dashboard/profile', icon: UserCircle },
  ];

  const topNavItems = [
    { name: 'Search', path: '/dashboard/search', icon: Search },
    { name: 'AI Interview', path: '/dashboard/interview', icon: Sparkles },
    { name: 'Roadmaps', path: '/dashboard/roadmaps', icon: Map },
    { name: 'Projects', path: '/dashboard/projects', icon: Briefcase },
    { name: 'Skills', path: '/dashboard/skills', icon: Code2 },
    { name: 'Certificates', path: '/dashboard/certificates', icon: Award },
  ];

  return (
    <>
      <nav className="fixed top-0 left-0 right-0 h-16 bg-white/70 backdrop-blur-xl border-b border-white/20 z-[60] flex items-center px-4 md:px-8 justify-between shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
        <div className="flex items-center gap-10 overflow-hidden">
          <Link to="/" className="flex items-center gap-2.5 group shrink-0 micro-interaction">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              whileTap={{ scale: 0.9 }}
              className="w-8 h-8 bg-indigo-500 rounded-lg flex items-center justify-center text-white shadow-lg shadow-indigo-500/20 group-hover:bg-indigo-600 transition-all duration-300"
            >
              <Zap size={16} className="fill-current" />
            </motion.div>
            <span className="font-sans font-semibold text-xl tracking-tight text-slate-900 hidden md:block">GrowthPath</span>
          </Link>

          {!isConfigured && (
            <div className="hidden sm:flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 rounded-full">
              <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse" />
              <span className="text-[10px] font-bold text-amber-600 uppercase tracking-widest">Demo Mode</span>
            </div>
          )}

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar">
            {topNavItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-xl text-base font-semibold transition-all duration-300 group whitespace-nowrap relative",
                  location.pathname === item.path
                    ? "text-slate-900"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-50/50"
                )}
              >
                {location.pathname === item.path && (
                  <motion.div 
                    layoutId="nav-pill"
                    className="absolute inset-0 bg-slate-100 rounded-xl -z-10"
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}
                <item.icon size={14} className={cn(
                  "transition-colors duration-300",
                  location.pathname === item.path ? "text-indigo-600" : "text-slate-400 group-hover:text-slate-600"
                )} />
                <span>{item.name}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div className={cn(
            "flex items-center gap-2 px-3 py-1.5 rounded-full text-[10px] font-mono uppercase tracking-wider transition-all duration-500",
            isOnline ? "bg-indigo-50 text-indigo-700 border border-indigo-100/50" : "bg-red-50 text-red-700 border border-red-100/50 animate-pulse"
          )}>
            <div className={cn("w-1.5 h-1.5 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]", isOnline ? "bg-indigo-500" : "bg-red-500")} />
            <span className="hidden sm:inline">{isOnline ? 'Online' : 'Offline'}</span>
          </div>

          <button
            onClick={() => signOut()}
            className="hidden lg:flex items-center gap-2 px-4 py-2 rounded-xl text-base font-semibold text-slate-500 hover:text-red-600 hover:bg-red-50/50 transition-all duration-300 micro-interaction"
          >
            <LogOut size={14} />
            Logout
          </button>

          {/* Mobile Toggle */}
          <button 
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden p-2.5 bg-slate-50/50 border border-slate-200/50 rounded-xl text-slate-600 micro-interaction"
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile Menu */}
        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="absolute top-16 left-0 right-0 bg-white/95 backdrop-blur-xl border-b border-slate-200 p-4 flex flex-col gap-2 lg:hidden shadow-2xl h-[calc(100vh-64px)] overflow-y-auto z-[70]"
            >
              {topNavItems.map((item) => (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-4 py-3.5 rounded-2xl text-base font-semibold transition-all duration-300",
                    location.pathname === item.path
                      ? "bg-indigo-50 text-indigo-700 border border-indigo-100/50"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <item.icon size={18} className={cn(
                    location.pathname === item.path ? "text-indigo-600" : "text-slate-400"
                  )} />
                  {item.name}
                </Link>
              ))}
              <button
                onClick={() => {
                  setIsOpen(false);
                  signOut();
                }}
                className="flex items-center gap-3 px-4 py-3.5 rounded-2xl text-base font-semibold text-red-600 hover:bg-red-50 transition-all duration-300 mt-2 border border-red-100/50"
              >
                <LogOut size={18} />
                Logout
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* Floating Bottom Dock */}
      <div className="fixed bottom-8 left-1/2 -translate-x-1/2 z-[60] px-4 w-full max-w-md pointer-events-none">
        <ThreeDCard>
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="bg-white/80 backdrop-blur-2xl border border-white/20 rounded-[2rem] p-2 flex items-center justify-between shadow-[0_20px_50px_rgba(0,0,0,0.1)] pointer-events-auto premium-shadow"
          >
            {bottomNavItems.map((item) => (
              <BottomNavItem key={item.path} item={item} location={location} />
            ))}
          </motion.div>
        </ThreeDCard>
      </div>
    </>
  );
};

const BottomNavItem = ({ item, location }: { item: any, location: any }) => {
  const [isHovered, setIsHovered] = useState(false);
  
  return (
    <Link
      to={item.path}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        "flex flex-col items-center justify-center w-12 h-12 rounded-2xl transition-all duration-300 relative group micro-interaction",
        location.pathname === item.path
          ? "bg-slate-900 text-white shadow-xl shadow-slate-900/20"
          : "text-slate-500 hover:text-slate-900 hover:bg-slate-100/50"
      )}
    >
      <item.icon size={18} className={cn(
        "transition-transform duration-300",
        location.pathname === item.path ? "scale-110" : "group-hover:scale-110"
      )} />
      
      {/* Tooltip */}
      <AnimatePresence>
        {isHovered && (
          <motion.div 
            initial={{ opacity: 0, y: 10, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.95 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute -top-12 bg-slate-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl pointer-events-none whitespace-nowrap shadow-2xl z-[70]"
          >
            {item.name}
            {/* Tooltip Arrow */}
            <div className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-2 h-2 bg-slate-900 rotate-45" />
          </motion.div>
        )}
      </AnimatePresence>
    </Link>
  );
};
