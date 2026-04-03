import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  LayoutDashboard, 
  Globe, 
  Users, 
  MessageSquare, 
  UserCircle 
} from 'lucide-react';
import { cn } from '../utils/cn';

const bottomNavItems = [
  { name: 'Feed', path: '/dashboard/feed', icon: Globe },
  { name: 'Network', path: '/dashboard/network', icon: Users },
  { name: 'Home', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Chat', path: '/dashboard/messages', icon: MessageSquare },
  { name: 'Me', path: '/dashboard/profile', icon: UserCircle },
];

export const BottomNavbar: React.FC = () => {
  const location = useLocation();

  return (
    <nav className="lg:hidden fixed top-14 bottom-0 left-0 w-[60px] bg-white/90 backdrop-blur-xl border-r border-slate-200/50 z-50 py-4">
      <div className="flex flex-col items-center justify-center h-full gap-6">
        {bottomNavItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <Link
              key={item.path}
              to={item.path}
              className={cn(
                "flex flex-col items-center justify-center w-full relative group transition-all duration-300",
                isActive ? "text-slate-900" : "text-slate-400"
              )}
            >
              <div className={cn(
                "p-1.5 rounded-xl transition-all duration-300",
                isActive ? "bg-indigo-50" : "group-hover:bg-slate-50"
              )}>
                <item.icon 
                  size={20} 
                  className={cn(
                    "transition-transform duration-300",
                    isActive ? "scale-110 stroke-[2.5px] text-indigo-600" : "stroke-[2px] group-hover:scale-110"
                  )} 
                />
              </div>
              <span className={cn("text-[9px] font-medium mt-1 tracking-tight text-center", isActive ? "font-semibold text-indigo-600" : "")}>{item.name}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};
