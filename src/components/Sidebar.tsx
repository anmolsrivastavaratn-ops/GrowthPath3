import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Sparkles, 
  Brain, 
  Map, 
  FileText, 
  Code2, 
  Zap, 
  Award, 
  Globe, 
  Users, 
  MessageSquare,
  LayoutDashboard, 
  User
} from 'lucide-react';
import { cn } from '../utils/cn';
import { useChat } from '../context/ChatContext';

const navItems = [
  { id: 'ai-teacher', name: 'AI Teacher', icon: Brain, path: '/dashboard/ai-teacher', description: 'Learn any topic with Prof Byte', color: 'text-indigo-600' },
  { id: 'interview', name: 'AI Interview', icon: Sparkles, path: '/dashboard/interview', description: 'Practice mock interviews with AI', color: 'text-purple-400' },
  { id: 'aptitude', name: 'Aptitude Trainer', icon: Brain, path: '/dashboard/aptitude', description: 'Quantitative, logical, and reasoning practice', color: 'text-blue-400' },
  { id: 'roadmaps', name: 'Roadmaps', icon: Map, path: '/dashboard/roadmaps', description: 'Step-by-step learning paths', color: 'text-cyan-400' },
  { id: 'resume', name: 'Resume Builder', icon: FileText, path: '/resume-builder', description: 'Create ATS-friendly resumes', color: 'text-pink-400' },
  { id: 'projects', name: 'Projects', icon: Code2, path: '/dashboard/projects', description: 'Build and showcase projects', color: 'text-indigo-400' },
  { id: 'skills', name: 'Skills', icon: Zap, path: '/dashboard/skills', description: 'Track and improve skills', color: 'text-yellow-400' },
  { id: 'certificates', name: 'Certificates', icon: Award, path: '/dashboard/certificates', description: 'Earn verified certificates', color: 'text-emerald-400' },
  { id: 'ai-chat', name: 'Ask GrowthPath AI', icon: Sparkles, path: '#', description: 'Chat with your AI mentor', color: 'text-indigo-500', isAction: true },
];

const communityItems = [
  { id: 'feed', name: 'Feed', icon: Globe, path: '/dashboard/feed', description: 'See updates from the network', color: 'text-sky-400' },
  { id: 'network', name: 'Network', icon: Users, path: '/dashboard/network', description: 'Connect with other learners', color: 'text-violet-400' },
  { id: 'messages', name: 'Messages', icon: MessageSquare, path: '/dashboard/messages', description: 'Chat with your connections', color: 'text-fuchsia-400' },
];

const productivityItems = [
  { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard, path: '/dashboard', description: 'Personal learning analytics', color: 'text-orange-400' },
  { id: 'profile', name: 'Profile', icon: User, path: '/dashboard/profile', description: 'Manage personal profile', color: 'text-teal-400' },
];

export const Sidebar: React.FC = () => {
  const location = useLocation();
  const { toggleChat } = useChat();
  const [isExpanded, setIsExpanded] = useState(false);

  const NavLink = ({ item }: { item: any }) => {
    const isActive = location.pathname === item.path;
    
    const content = (
      <div
        className={cn(
          "group relative flex items-center gap-[18px] px-3 py-2.5 rounded-xl transition-all duration-300 ease-in-out cursor-pointer",
          isActive 
            ? "bg-indigo-50 text-indigo-600 shadow-sm ring-1 ring-indigo-100" 
            : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
        )}
        onClick={item.isAction ? toggleChat : undefined}
      >
        {isActive && (
          <motion.div 
            layoutId="active-indicator"
            className="absolute left-0 w-1.5 h-7 bg-indigo-600 rounded-r-full shadow-sm"
          />
        )}
        <div className={cn(
          "shrink-0 transition-all duration-300 group-hover:scale-110",
          isActive 
            ? "text-indigo-600 drop-shadow-sm" 
            : cn(item.color, "drop-shadow-sm group-hover:drop-shadow-md"),
          item.id === 'ai-teacher' && "animate-pulse"
        )}>
          <item.icon size={22} strokeWidth={2.5} />
        </div>
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              className="flex flex-col overflow-hidden whitespace-nowrap"
            >
              <span className="text-sm font-bold tracking-wide leading-none">{item.name}</span>
              <span className="text-[10px] font-medium text-slate-500 mt-1 group-hover:text-slate-700 transition-colors">{item.description}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );

    if (item.isAction) return content;

    return (
      <Link to={item.path}>
        {content}
      </Link>
    );
  };

  return (
    <>
      <motion.aside
        initial={false}
        animate={{ width: isExpanded ? 260 : 80 }}
        onMouseEnter={() => setIsExpanded(true)}
        onMouseLeave={() => setIsExpanded(false)}
        className={cn(
          "hidden lg:flex fixed left-4 top-[104px] bottom-4 z-[140] flex-col",
          "bg-white/90 backdrop-blur-xl border border-slate-200 rounded-[24px]",
          "shadow-[0_8px_30px_rgba(0,0,0,0.08)]",
          "transition-all duration-500 ease-in-out"
        )}
      >
        {/* Top Section */}
        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-center gap-4 px-1">
            <div className="w-10 h-10 bg-indigo-50 backdrop-blur-md rounded-xl flex items-center justify-center shadow-sm border border-indigo-100 group-hover:scale-105 transition-all duration-500">
              <Zap size={22} className="text-indigo-600 fill-current" />
            </div>
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex flex-col"
                >
                  <span className="font-bold text-xl tracking-tight text-slate-900 whitespace-nowrap">GrowthPath</span>
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em] leading-none mt-1">AI Platform</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="h-[1px] bg-gradient-to-r from-transparent via-slate-200 to-transparent mx-4 mb-2" />

        {/* Navigation Sections */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-4 space-y-7 custom-scrollbar">
          <div className="space-y-1">
            {navItems.map(item => <NavLink key={item.id} item={item} />)}
          </div>

          <div className="space-y-2">
            <AnimatePresence>
              {isExpanded && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400"
                >
                  Community
                </motion.span>
              )}
            </AnimatePresence>
            <div className="space-y-1">
              {communityItems.map(item => <NavLink key={item.id} item={item} />)}
            </div>
          </div>

          <div className="space-y-2">
            <AnimatePresence>
              {isExpanded && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400"
                >
                  Productivity
                </motion.span>
              )}
            </AnimatePresence>
            <div className="space-y-1">
              {productivityItems.map(item => <NavLink key={item.id} item={item} />)}
            </div>
          </div>
        </div>

      </motion.aside>

      {/* Floating AI Orb */}
      <motion.button
        whileHover={{ scale: 1.1, rotate: 5 }}
        whileTap={{ scale: 0.9 }}
        onClick={toggleChat}
        className={cn(
          "fixed z-[145] w-8 h-8 md:w-14 md:h-14 rounded-full",
          "bottom-6 right-4 md:bottom-10 md:right-auto md:left-[var(--desktop-left)]",
          "bg-gradient-to-tr from-[#2563eb] to-[#7c3aed]",
          "shadow-[0_0_20px_rgba(37,99,235,0.6)] md:shadow-[0_0_30px_rgba(37,99,235,0.6)]",
          "flex items-center justify-center group",
          "transition-all duration-500"
        )}
        style={{ '--desktop-left': isExpanded ? '260px' : '100px' } as React.CSSProperties}
      >
        <div className="absolute inset-0 rounded-full bg-white/20 animate-ping duration-[3000ms]" />
        <Sparkles className="w-3.5 h-3.5 md:w-6 md:h-6 text-white fill-current drop-shadow-[0_0_10px_rgba(255,255,255,0.8)] group-hover:animate-pulse" />
        
        {/* Tooltip */}
        <div className="absolute left-full ml-4 px-3 py-1.5 bg-black/80 backdrop-blur-md rounded-lg border border-white/10 opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none hidden md:block">
          <span className="text-xs font-bold text-white">Ask GrowthPath AI</span>
        </div>
      </motion.button>
    </>
  );
};


