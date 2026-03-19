import React, { useState, useEffect } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { Profile } from '../types';
import { Search, User, ChevronRight, UserCircle, Briefcase, Code2, Sparkles, Zap, Globe } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';

type SearchResult = {
  profile: Profile;
  matchReason?: {
    type: 'project' | 'skill';
    value: string
  };
  networkCount: number;
};

import { GrowthGraph } from '../components/GrowthGraph';

export const SearchPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);

  // Global network data
  const globalNetworkData = [
    { date: 'W1', value: 120 },
    { date: 'W2', value: 240 },
    { date: 'W3', value: 380 },
    { date: 'W4', value: 520 },
    { date: 'W5', value: 780 },
    { date: 'W6', value: 1200 },
  ];

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchTerm.trim()) {
        handleSearch();
      } else {
        setResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm]);

  const handleSearch = async () => {
    setLoading(true);
    
    if (!isConfigured) {
      // Demo Mode: Load mock results
      const mockResults: SearchResult[] = [
        {
          profile: { 
            id: '1', 
            username: 'alex_dev', 
            full_name: 'Alex Rivera', 
            about: 'Frontend Wizard', 
            year: 2024,
            headline: 'Senior Frontend Engineer',
            email: 'alex@example.com',
            profile_photo_url: 'https://ui-avatars.com/api/?name=Alex+Rivera',
            resume_url: null,
            created_at: new Date().toISOString()
          } as Profile,
          networkCount: 128
        },
        {
          profile: { 
            id: '2', 
            username: 'sarah_codes', 
            full_name: 'Sarah Chen', 
            about: 'Backend Architect', 
            year: 2023,
            headline: 'Cloud Solutions Architect',
            email: 'sarah@example.com',
            profile_photo_url: 'https://ui-avatars.com/api/?name=Sarah+Chen',
            resume_url: null,
            created_at: new Date().toISOString()
          } as Profile,
          networkCount: 256,
          matchReason: { type: 'skill', value: 'Node.js' }
        },
        {
          profile: { 
            id: '3', 
            username: 'jordan_ai', 
            full_name: 'Jordan Smith', 
            about: 'ML Researcher', 
            year: 2025,
            headline: 'AI/ML Specialist',
            email: 'jordan@example.com',
            profile_photo_url: 'https://ui-avatars.com/api/?name=Jordan+Smith',
            resume_url: null,
            created_at: new Date().toISOString()
          } as Profile,
          networkCount: 64,
          matchReason: { type: 'project', value: 'Neural Visualizer' }
        }
      ];
      
      // Filter mock results based on search term
      const filtered = mockResults.filter(r => 
        r.profile.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.profile.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        r.matchReason?.value.toLowerCase().includes(searchTerm.toLowerCase())
      );
      
      setResults(filtered);
      setLoading(false);
      return;
    }

    try {
      const { data: profileMatches } = await supabase
        .from('profiles')
        .select('*')
        .or(`username.ilike.%${searchTerm}%,full_name.ilike.%${searchTerm}%`)
        .limit(10);

      const { data: projectMatches } = await supabase
        .from('projects')
        .select('user_id, title, profiles(*)')
        .or(`title.ilike.%${searchTerm}%,description.ilike.%${searchTerm}%`)
        .limit(5);

      const { data: skillMatches } = await supabase
        .from('skills')
        .select('user_id, skill_name, profiles(*)')
        .ilike('skill_name', `%${searchTerm}%`)
        .limit(5);

      const combinedResults: Map<string, SearchResult> = new Map();

      // Fetch network counts for these profiles
      const profileIds = Array.from(new Set([
        ...(profileMatches?.map(p => p.id) || []),
        ...(projectMatches?.map(p => p.user_id) || []),
        ...(skillMatches?.map(p => p.user_id) || [])
      ]));
      
      if (profileIds.length > 0) {
        const { data: networkData, error: networkError } = await supabase
          .from('network')
          .select('follower_id, following_id')
          .or(`follower_id.in.(${profileIds.join(',')}),following_id.in.(${profileIds.join(',')})`);

        if (networkError) {
          console.error('Search network error:', networkError);
          profileMatches?.forEach(profile => {
            combinedResults.set(profile.id, { profile, networkCount: 0 });
          });
        } else {
          const networkCounts = (networkData || []).reduce((acc: any, curr: any) => {
            if (profileIds.includes(curr.follower_id)) {
              acc[curr.follower_id] = (acc[curr.follower_id] || 0) + 1;
            }
            if (profileIds.includes(curr.following_id)) {
              acc[curr.following_id] = (acc[curr.following_id] || 0) + 1;
            }
            return acc;
          }, {});

          profileMatches?.forEach(profile => {
            combinedResults.set(profile.id, { 
              profile,
              networkCount: networkCounts[profile.id] || 0
            });
          });

          projectMatches?.forEach((match: any) => {
            if (!combinedResults.has(match.user_id) && match.profiles) {
              combinedResults.set(match.user_id, { 
                profile: match.profiles,
                matchReason: { type: 'project', value: match.title },
                networkCount: networkCounts[match.user_id] || 0
              });
            }
          });

          skillMatches?.forEach((match: any) => {
            if (!combinedResults.has(match.user_id) && match.profiles) {
              combinedResults.set(match.user_id, { 
                profile: match.profiles,
                matchReason: { type: 'skill', value: match.skill_name },
                networkCount: networkCounts[match.user_id] || 0
              });
            }
          });
        }
      } else {
        profileMatches?.forEach(profile => {
          combinedResults.set(profile.id, { profile, networkCount: 0 });
        });
      }

      setResults(Array.from(combinedResults.values()));
    } catch (error) {
      console.error('Search error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg pt-12 pb-24 px-4 relative overflow-x-hidden font-sans">
      <div className="max-w-[1400px] mx-auto space-y-16 relative z-10">
        <div className="space-y-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-indigo-50 border border-indigo-100">
              <Sparkles size={14} className="text-indigo-600" />
              <span className="text-[10px] font-bold uppercase tracking-widest text-indigo-600">Network Discovery Active</span>
            </div>
            <h1 className="text-5xl md:text-7xl font-bold text-slate-900 tracking-tight leading-none">
              Discovery
            </h1>
            <p className="text-lg text-slate-500 max-w-2xl font-medium leading-relaxed">
              Find and connect with other developers and their growth journeys across the professional network.
            </p>
          </motion.div>

          <div className="relative group max-w-3xl">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-indigo-600 transition-colors w-6 h-6" />
            <input
              type="text"
              placeholder="Search by name, skills, or projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-16 pr-8 py-6 bg-white rounded-[32px] border border-slate-200 text-slate-900 placeholder:text-slate-400 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all shadow-sm text-xl font-medium"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          <AnimatePresence mode="popLayout">
            {loading ? (
              [1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                <motion.div 
                  key={`skeleton-${i}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="h-[400px] bg-white rounded-[32px] border border-slate-200 animate-pulse shadow-sm" 
                />
              ))
            ) : results.length > 0 ? (
              results.map(({ profile, matchReason, networkCount }, idx) => (
                <motion.div
                  key={profile.id}
                  layout
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ delay: idx * 0.05 }}
                  className="h-full"
                >
                  <div className="bg-white rounded-[32px] flex flex-col items-center text-center p-8 group h-full relative overflow-hidden border border-slate-200 shadow-sm hover:border-indigo-200 transition-all duration-500">
                    <div className="absolute top-0 left-0 w-full h-32 bg-gradient-to-b from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                    
                    <div className="relative w-28 h-28 rounded-[32px] bg-slate-50 overflow-hidden border border-slate-100 shadow-sm mb-8 group-hover:scale-105 transition-transform duration-500 z-10">
                      {profile.profile_photo_url ? (
                        <img 
                          src={profile.profile_photo_url} 
                          alt="" 
                          className="w-full h-full object-cover group-hover:opacity-100 transition-all duration-700"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <UserCircle size={56} strokeWidth={1} />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 relative z-10 space-y-3 w-full">
                      <h3 className="text-2xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors tracking-tight">{profile.full_name || 'Anonymous Student'}</h3>
                      <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">@{profile.username}</p>
                      
                      <div className="flex items-center justify-center gap-8 mt-6">
                        <div className="text-center">
                          <p className="text-2xl font-bold text-slate-900">{networkCount}</p>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Network</p>
                        </div>
                        <div className="w-px h-8 bg-slate-100" />
                        <div className="text-center">
                          <p className="text-2xl font-bold text-indigo-600">Cycle {profile.year}</p>
                          <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Rank</p>
                        </div>
                      </div>

                      {matchReason && (
                        <div className="inline-flex items-center gap-3 px-6 py-2.5 bg-indigo-50 text-indigo-600 rounded-2xl text-[10px] font-bold uppercase tracking-widest mt-8 border border-indigo-100">
                          {matchReason.type === 'project' ? <Briefcase size={14} /> : <Code2 size={14} />}
                          <span className="truncate max-w-[150px]">{matchReason.value}</span>
                        </div>
                      )}

                      {profile.about && !matchReason && (
                        <p className="text-sm text-slate-500 line-clamp-2 italic mt-8 px-4 font-medium leading-relaxed">
                          "{profile.about}"
                        </p>
                      )}
                    </div>

                    <div className="flex flex-col gap-3 w-full mt-10 relative z-10">
                      <Link 
                        to={`/profile/${profile.username}`}
                        className="w-full py-5 bg-indigo-600 text-white font-bold text-xs uppercase tracking-widest hover:bg-indigo-700 transition-all rounded-2xl shadow-sm flex items-center justify-center gap-2"
                      >
                        Access Profile
                        <ChevronRight size={16} />
                      </Link>
                      <Link 
                        to={`/dashboard/messages?to=${profile.id}`}
                        className="w-full py-5 bg-slate-50 text-slate-600 font-bold text-xs uppercase tracking-widest hover:bg-slate-100 transition-all rounded-2xl border border-slate-200"
                      >
                        Send Message
                      </Link>
                    </div>
                  </div>
                </motion.div>
              ))
            ) : searchTerm.trim() ? (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full text-center py-40 bg-white rounded-[64px] border border-slate-200 shadow-sm space-y-10"
              >
                <div className="w-24 h-24 bg-slate-50 rounded-[32px] flex items-center justify-center mx-auto text-slate-300 border border-slate-100">
                  <User size={48} />
                </div>
                <div className="space-y-3">
                  <p className="text-slate-500 font-medium text-2xl">No entities found matching</p>
                  <p className="text-indigo-600 font-bold text-5xl tracking-tight">"{searchTerm}"</p>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="col-span-full text-center py-40 bg-white rounded-[64px] border border-indigo-100 border-dashed space-y-12 shadow-sm"
              >
                <div className="w-32 h-32 bg-indigo-50 rounded-[48px] flex items-center justify-center mx-auto text-indigo-200 animate-pulse border border-indigo-100">
                  <Globe size={64} />
                </div>
                <div className="space-y-3">
                  <p className="text-indigo-600 font-bold text-2xl uppercase tracking-widest">Initialize Discovery Protocol</p>
                  <p className="text-slate-500 font-medium text-lg">Search to discover neural nodes across the network</p>
                </div>

                <div className="max-w-xl mx-auto pt-10 px-4">
                  <div className="bg-slate-50 rounded-[32px] p-8 border border-slate-100">
                    <GrowthGraph 
                      data={globalNetworkData} 
                      title="Global Network Expansion" 
                      subtitle="Cumulative Student Protocol Onboarding" 
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
