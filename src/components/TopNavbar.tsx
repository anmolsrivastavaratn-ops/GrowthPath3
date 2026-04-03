import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Zap, 
  Bell, 
  User, 
  LayoutDashboard, 
  Settings, 
  LogOut,
  Check,
  Search,
  X,
  ExternalLink,
  MessageSquare,
  Brain,
  Menu,
  Sparkles,
  Map as MapIcon,
  FileText,
  Code2,
  Award
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotifications } from '../context/NotificationContext';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../utils/cn';
import { supabase, isConfigured } from '../lib/supabase';

interface ProfileSuggestion {
  id: string;
  name: string;
  username?: string;
  role: string;
  skills: string[];
  avatar: string;
  networkCount?: number;
  year?: number;
}

export const TopNavbar: React.FC = () => {
  const { signOut, user } = useAuth();
  const { notifications, unreadCount, markAllAsRead } = useNotifications();
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [filteredProfiles, setFilteredProfiles] = useState<ProfileSuggestion[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const notificationRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
      if (mobileMenuRef.current && !mobileMenuRef.current.contains(event.target as Node)) {
        setShowMobileMenu(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const searchProfiles = async () => {
      if (searchQuery.trim().length > 0) {
        const query = searchQuery.toLowerCase();
        setIsSearching(true);
        
        if (!isConfigured) {
          // Demo Mode: Mock search results matching SearchPage
          const mockProfiles: ProfileSuggestion[] = [
            {
              id: 'user-anmol',
              name: 'Anmol Ratan Srivastava',
              username: 'ANMOL',
              role: 'Founder And Developer-@GrowthPath',
              skills: ['React', 'TypeScript', 'Node.js'],
              avatar: 'https://ui-avatars.com/api/?name=Anmol+Ratan+Srivastava',
              networkCount: 4,
              year: 1
            },
            {
              id: '1',
              name: 'Alex Rivera',
              username: 'alex_dev',
              role: 'Senior Frontend Engineer',
              skills: ['React', 'TypeScript', 'Tailwind'],
              avatar: 'https://ui-avatars.com/api/?name=Alex+Rivera',
              networkCount: 128,
              year: 2024
            },
            {
              id: '2',
              name: 'Sarah Chen',
              username: 'sarah_codes',
              role: 'Cloud Solutions Architect',
              skills: ['Node.js', 'AWS', 'Docker'],
              avatar: 'https://ui-avatars.com/api/?name=Sarah+Chen',
              networkCount: 256,
              year: 2023
            },
            {
              id: '3',
              name: 'Jordan Smith',
              username: 'jordan_ai',
              role: 'AI/ML Specialist',
              skills: ['Python', 'PyTorch', 'NLP'],
              avatar: 'https://ui-avatars.com/api/?name=Jordan+Smith',
              networkCount: 64,
              year: 2025
            },
            {
              id: '4',
              name: 'Vishesh Tiwari',
              username: 'VISHESH',
              role: 'Full Stack Developer',
              skills: ['Next.js', 'PostgreSQL', 'Redis'],
              avatar: 'https://ui-avatars.com/api/?name=Vishesh+Tiwari',
              networkCount: 412,
              year: 2024
            }
          ];

          const filtered = mockProfiles.filter(p => 
            p.name.toLowerCase().includes(query) || 
            p.username?.toLowerCase().includes(query) ||
            p.skills.some(s => s.toLowerCase().includes(query))
          );

          setFilteredProfiles(filtered);
          setShowSuggestions(true);
          setIsSearching(false);
          return;
        }

        try {
          // 1. Search by name or username in profiles
          const { data: profilesByName, error: nameError } = await supabase
            .from('profiles')
            .select('*')
            .or(`full_name.ilike.%${query}%,username.ilike.%${query}%`)
            .limit(8);

          if (nameError) throw nameError;

          // 2. Search by skill name
          const { data: skillsMatch, error: skillError } = await supabase
            .from('skills')
            .select('user_id, skill_name, profiles(*)')
            .ilike('skill_name', `%${query}%`)
            .limit(5);

          if (skillError) throw skillError;

          // Merge and format results
          const resultsMap = new Map<string, ProfileSuggestion>();

          const formatProfile = (p: any): ProfileSuggestion => ({
            id: p.id,
            name: p.full_name || p.username || 'Anonymous',
            username: p.username,
            role: p.role || 'Student',
            year: p.year,
            avatar: p.profile_photo_url || `https://ui-avatars.com/api/?name=${encodeURIComponent(p.full_name || p.username || 'User')}`,
            skills: [] // We'll fetch skills separately or just skip for suggestions
          });

          profilesByName?.forEach(p => {
            resultsMap.set(p.id, formatProfile(p));
          });

          skillsMatch?.forEach(s => {
            const p = s.profiles as any;
            if (p && !resultsMap.has(p.id)) {
              resultsMap.set(p.id, formatProfile(p));
            }
          });

          const finalProfiles = Array.from(resultsMap.values());

          // Fetch network counts and skills for real results
          if (finalProfiles.length > 0) {
            const profileIds = finalProfiles.map(p => p.id);
            
            // Fetch network counts
            const { data: networkData } = await supabase
              .from('network')
              .select('follower_id, following_id')
              .or(`follower_id.in.(${profileIds.join(',')}),following_id.in.(${profileIds.join(',')})`);

            const networkCounts = (networkData || []).reduce((acc: any, curr: any) => {
              if (profileIds.includes(curr.follower_id)) acc[curr.follower_id] = (acc[curr.follower_id] || 0) + 1;
              if (profileIds.includes(curr.following_id)) acc[curr.following_id] = (acc[curr.following_id] || 0) + 1;
              return acc;
            }, {});

            // Fetch skills
            const { data: allSkills } = await supabase
              .from('skills')
              .select('user_id, skill_name')
              .in('user_id', profileIds);

            const skillsMap = (allSkills || []).reduce((acc: any, curr: any) => {
              if (!acc[curr.user_id]) acc[curr.user_id] = [];
              acc[curr.user_id].push(curr.skill_name);
              return acc;
            }, {});

            finalProfiles.forEach(p => {
              p.networkCount = networkCounts[p.id] || 0;
              p.skills = skillsMap[p.id] || [];
            });
          }

          setFilteredProfiles(finalProfiles);
          setShowSuggestions(true);
        } catch (err) {
          console.error('Search error:', err);
          setFilteredProfiles([]);
        } finally {
          setIsSearching(false);
        }
      } else {
        setFilteredProfiles([]);
        setShowSuggestions(false);
        setIsSearching(false);
      }
    };

    const debounceTimer = setTimeout(searchProfiles, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery]);

  return (
    <nav className="fixed top-0 left-0 right-0 h-14 md:top-4 md:left-4 md:right-4 md:h-[72px] bg-white/80 backdrop-blur-2xl border-b border-slate-200/60 md:border md:rounded-2xl z-[150] flex items-center justify-between px-3 md:px-8 shadow-sm md:shadow-md md:shadow-slate-200/50">
      {/* Logo */}
      <Link to="/" className="flex items-center gap-2 md:gap-3 group shrink-0">
        <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 rounded-lg md:rounded-xl flex items-center justify-center text-white shadow-lg shadow-purple-600/20 group-hover:scale-105 group-hover:shadow-purple-600/40 transition-all duration-500">
          <Zap size={18} className="md:size-[22px] fill-current drop-shadow-[0_0_8px_rgba(255,255,255,0.5)]" />
        </div>
        <span className="font-sans font-bold text-base md:text-xl tracking-tight text-slate-900 hidden xs:block">GrowthPath</span>
      </Link>

      {/* Search Bar */}
      <div className="flex-1 max-w-2xl mx-2 md:mx-12 relative" ref={searchRef}>
        <div className="relative group">
          <div className="absolute inset-y-0 left-0 pl-3 md:pl-5 flex items-center pointer-events-none z-10">
            {isSearching ? (
              <div className="w-4 h-4 md:w-5 md:h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <svg width="0" height="0" className="absolute">
                  <linearGradient id="search-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop stopColor="#ec4899" offset="0%" />
                    <stop stopColor="#8b5cf6" offset="50%" />
                    <stop stopColor="#06b6d4" offset="100%" />
                  </linearGradient>
                </svg>
                <Search size={16} stroke="url(#search-gradient)" className="md:size-5 transition-all duration-300 drop-shadow-[0_0_8px_rgba(139,92,246,0.5)] group-focus-within:drop-shadow-[0_0_12px_rgba(139,92,246,0.8)] group-focus-within:scale-110" />
              </>
            )}
          </div>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onFocus={() => searchQuery.trim().length > 0 && setShowSuggestions(true)}
            className={cn(
              "w-full h-9 md:h-11 pl-9 md:pl-14 pr-9 md:pr-14 bg-slate-50/50 md:bg-transparent backdrop-blur-md border border-slate-200 rounded-lg md:rounded-xl text-[12px] md:text-sm font-medium text-slate-900",
              "placeholder:text-slate-400 focus:outline-none focus:bg-slate-50 focus:border-indigo-500/50 transition-all duration-300",
              "group-hover:bg-slate-50 shadow-sm"
            )}
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute inset-y-0 right-0 pr-3 md:pr-5 flex items-center text-slate-400 hover:text-slate-900 transition-colors z-10"
            >
              <X size={16} className="md:size-[18px]" />
            </button>
          ) : (
            <div className="absolute inset-y-0 right-0 pr-3 md:pr-5 flex items-center pointer-events-none group-focus-within:opacity-0 transition-opacity z-10 hidden md:flex">
              <div className="flex items-center gap-1 px-2 py-1 bg-slate-100 rounded-lg border border-slate-200 shadow-sm">
                <span className="text-[10px] font-bold text-slate-500">⌘</span>
                <span className="text-[10px] font-bold text-slate-500">K</span>
              </div>
            </div>
          )}
          
          {/* Gradient Border Glow on Focus */}
          <div className="absolute -inset-[1px] rounded-[13px] bg-gradient-to-r from-[#2563eb] to-[#7c3aed] opacity-0 group-focus-within:opacity-100 blur-[4px] transition-opacity -z-10" />
        </div>

        <AnimatePresence>
          {showSuggestions && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.98 }}
              className="absolute top-full left-[-12px] right-[-12px] md:left-0 md:right-0 mt-2 bg-white md:rounded-[24px] shadow-[0_20px_40px_rgba(0,0,0,0.12)] border-y md:border border-black/5 overflow-hidden z-[160]"
            >
              <div className="p-3 border-b border-black/5 bg-slate-50/80 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-1 h-3 bg-gradient-to-b from-purple-600 to-blue-600 rounded-full" />
                  <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Results</span>
                </div>
                <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{filteredProfiles.length}</span>
              </div>
              <div className="max-h-[60vh] md:max-h-[450px] overflow-y-auto custom-scrollbar p-2 space-y-1">
                {filteredProfiles.length > 0 ? (
                  filteredProfiles.map((profile) => (
                    <div
                      key={profile.id}
                      onClick={() => {
                        navigate(`/profile/${profile.username}`);
                        setShowSuggestions(false);
                      }}
                      className="flex items-center gap-3 p-2.5 rounded-xl hover:bg-slate-50 group transition-all cursor-pointer"
                    >
                      <div className="relative shrink-0">
                        <img 
                          src={profile.avatar} 
                          alt={profile.name} 
                          className="w-10 h-10 md:w-12 md:h-12 rounded-xl object-cover shadow-sm group-hover:scale-105 transition-transform relative z-10"
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 bg-green-500 border-2 border-white rounded-full z-20" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-col">
                            <h4 className="text-[13px] font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors truncate">{profile.name}</h4>
                            {profile.username && (
                              <span className="text-[10px] text-slate-400 font-medium">@{profile.username}</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2">
                            <div className="text-right">
                              <p className="text-[10px] font-bold text-slate-900 leading-none">{profile.networkCount ?? 0}</p>
                              <p className="text-[8px] text-slate-400 font-medium">Network</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="py-8 text-center">
                    <p className="text-[12px] text-slate-400">No profiles found</p>
                  </div>
                )}
              </div>
              {filteredProfiles.length > 0 && (
                <div className="p-3 bg-gradient-to-r from-purple-600 to-indigo-600">
                  <Link 
                    to={`/dashboard/search?q=${encodeURIComponent(searchQuery)}`}
                    onClick={() => setShowSuggestions(false)}
                    className="w-full text-[10px] font-bold text-white hover:underline flex items-center justify-center gap-2"
                  >
                    View all results
                    <ExternalLink size={12} />
                  </Link>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right Actions */}
      <div className="flex items-center gap-1 md:gap-4">
        {/* AI Teacher Link */}
        <Link 
          to="/dashboard/ai-teacher"
          className="hidden sm:flex items-center gap-2 px-4 py-2 bg-indigo-500/10 text-indigo-600 rounded-xl font-bold text-xs hover:bg-indigo-500 hover:text-white transition-all group"
        >
          <Brain size={16} className="group-hover:scale-110 transition-transform animate-pulse" />
          <span>AI Teacher</span>
        </Link>

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className={cn(
              "w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-lg md:rounded-xl transition-all relative",
              showNotifications ? "bg-indigo-500/10 text-indigo-600" : "text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
            )}
          >
            <Bell size={18} className={cn("md:size-5", showNotifications ? "text-indigo-600" : "text-slate-500 group-hover:text-indigo-600")} />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 md:top-2.5 md:right-2.5 w-2 h-2 md:w-2.5 md:h-2.5 bg-rose-500 rounded-full border-2 border-white shadow-[0_0_10px_rgba(244,63,94,0.6)] animate-pulse" />
            )}
          </button>

          <AnimatePresence>
            {showNotifications && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-[-60px] md:right-0 mt-2 w-[280px] md:w-[320px] bg-white md:rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border-y md:border border-black/5 overflow-hidden z-[160]"
              >
                <div className="p-3 border-b border-black/5 flex items-center justify-between bg-slate-50/50">
                  <h3 className="font-bold text-[12px] text-slate-900">Notifications</h3>
                  <button 
                    onClick={markAllAsRead}
                    className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 transition-colors flex items-center gap-1"
                  >
                    <Check size={10} />
                    Mark all
                  </button>
                </div>
                <div className="max-h-[60vh] md:max-h-[400px] overflow-y-auto custom-scrollbar">
                  {notifications.length > 0 ? (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id}
                        className={cn(
                          "p-3 flex gap-3 hover:bg-slate-50 transition-colors cursor-pointer border-b border-black/[0.02] last:border-0",
                          !notif.read && "bg-indigo-50/30"
                        )}
                      >
                        <div className="w-8 h-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600 shrink-0">
                          <Zap size={14} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] text-slate-700 leading-tight">
                            {notif.text}
                          </p>
                          <span className="text-[9px] text-slate-400 mt-1 block">{notif.time}</span>
                        </div>
                        {!notif.read && (
                          <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full mt-2 shrink-0" />
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="p-8 text-center">
                      <p className="text-[11px] text-slate-400">No notifications yet</p>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Mobile Menu Toggle */}
        <div className="relative lg:hidden" ref={mobileMenuRef}>
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className={cn(
              "w-9 h-9 flex items-center justify-center rounded-lg transition-all relative",
              showMobileMenu ? "bg-indigo-500/10 text-indigo-600" : "text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
            )}
          >
            <Menu size={18} />
          </button>

          <AnimatePresence>
            {showMobileMenu && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.95 }}
                className="absolute right-0 mt-2 w-[240px] bg-white rounded-2xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] border border-black/5 overflow-hidden z-[160]"
              >
                <div className="max-h-[70vh] overflow-y-auto custom-scrollbar p-2 flex flex-col gap-1">
                  <div className="px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    Learning Tools
                  </div>
                  {[
                    { name: 'AI Teacher', icon: Brain, path: '/dashboard/ai-teacher', color: 'text-indigo-600' },
                    { name: 'AI Interview', icon: Sparkles, path: '/dashboard/interview', color: 'text-purple-400' },
                    { name: 'Aptitude Trainer', icon: Brain, path: '/dashboard/aptitude', color: 'text-blue-400' },
                    { name: 'Roadmaps', icon: MapIcon, path: '/dashboard/roadmaps', color: 'text-cyan-400' },
                    { name: 'Resume Builder', icon: FileText, path: '/resume-builder', color: 'text-pink-400' },
                    { name: 'Projects', icon: Code2, path: '/dashboard/projects', color: 'text-indigo-400' },
                    { name: 'Skills', icon: Zap, path: '/dashboard/skills', color: 'text-yellow-400' },
                    { name: 'Certificates', icon: Award, path: '/dashboard/certificates', color: 'text-emerald-400' },
                  ].map((item) => (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setShowMobileMenu(false)}
                      className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 text-slate-700 hover:text-slate-900 transition-colors group"
                    >
                      <div className={cn("shrink-0 transition-transform group-hover:scale-110", item.color, item.name === 'AI Teacher' && "animate-pulse")}>
                        <item.icon size={18} strokeWidth={2.5} />
                      </div>
                      <span className="text-sm font-semibold">{item.name}</span>
                    </Link>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Logout Button */}
        <button 
          onClick={() => signOut()}
          className="w-9 h-9 md:w-10 md:h-10 flex items-center justify-center rounded-lg md:rounded-xl text-rose-500/60 hover:text-rose-500 hover:bg-rose-50 transition-all"
          title="Logout"
        >
          <LogOut size={18} className="md:size-5" />
        </button>
      </div>
    </nav>
  );
};
