import React, { useEffect, useState } from 'react';
import { useSocket } from '../context/SocketContext';
import { useAuth } from '../context/AuthContext';
import { UserCircle, MessageSquare, ExternalLink, Zap, Users, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { supabase, isConfigured } from '../lib/supabase';
import { Profile } from '../types';

export const ConnectionsPage: React.FC = () => {
  const { onlineUsers } = useSocket();
  const { user: currentUser } = useAuth();
  const [network, setNetwork] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (currentUser) {
      fetchNetwork();
    }
  }, [currentUser]);

  const fetchNetwork = async () => {
    try {
      setLoading(true);
      
      if (!isConfigured) {
        // Demo Mode: Load mock network
        const mockNetwork: Profile[] = [
          { 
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
          { 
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
          { 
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
          } as Profile
        ];
        setNetwork(mockNetwork);
        setLoading(false);
        return;
      }

      if (!currentUser?.id) return;
      // Fetch people following the user AND people the user is following
      const { data: networkData, error } = await supabase
        .from('network')
        .select('follower_id, following_id')
        .or(`follower_id.eq.${currentUser.id},following_id.eq.${currentUser.id}`);

      if (error) {
        console.error('Network fetch error:', error);
        setNetwork([]);
        return;
      }

      if (networkData && networkData.length > 0) {
        // Get unique IDs of all connections (excluding the current user)
        const connectionIds = new Set<string>();
        networkData.forEach(n => {
          if (n.follower_id !== currentUser?.id) connectionIds.add(n.follower_id);
          if (n.following_id !== currentUser?.id) connectionIds.add(n.following_id);
        });

        const friendIds = Array.from(connectionIds);
        
        if (friendIds.length > 0) {
          const { data: profilesData, error: profilesError } = await supabase
            .from('profiles')
            .select('*')
            .in('id', friendIds);
            
          if (profilesError) throw profilesError;
          setNetwork(profilesData || []);
        } else {
          setNetwork([]);
        }
      } else {
        setNetwork([]);
      }
    } catch (error) {
      console.error('Error fetching network:', error);
    } finally {
      setLoading(false);
    }
  };

  const isOnline = (userId: string) => {
    return onlineUsers.some(u => u.userId === userId);
  };

  return (
    <div className="min-h-screen bg-bg pt-12 pb-24 px-4 relative overflow-x-hidden font-sans">
      <div className="max-w-4xl mx-auto space-y-10 relative z-10">
        <header className="flex flex-col gap-3">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100">
              <Users size={24} />
            </div>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Network</h1>
          </div>
          <p className="text-slate-500 text-sm font-bold uppercase tracking-widest ml-1">
            {network.length} Total Connections
          </p>
        </header>

        {loading ? (
          <div className="flex justify-center py-32">
            <Loader2 size={40} className="animate-spin text-indigo-500" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {network.length > 0 ? (
              network.map((user, index) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white border border-slate-200 rounded-[32px] p-8 flex items-center gap-6 group hover:border-indigo-200 transition-all shadow-sm"
                >
                  <div className="relative w-20 h-20 shrink-0">
                    <div className="w-full h-full rounded-3xl bg-slate-50 overflow-hidden border border-slate-100 group-hover:scale-105 transition-transform duration-500">
                      {user.profile_photo_url ? (
                        <img 
                          src={user.profile_photo_url} 
                          alt={user.username} 
                          className="w-full h-full object-cover opacity-90 group-hover:opacity-100"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300">
                          <UserCircle size={40} />
                        </div>
                      )}
                    </div>
                    {isOnline(user.id) && (
                      <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-indigo-500 border-4 border-white rounded-full shadow-sm" />
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-bold text-xl truncate text-slate-900 group-hover:text-indigo-600 transition-colors">
                      {user.full_name || user.username || 'Anonymous User'}
                    </h3>
                    <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">
                      {isOnline(user.id) ? 'Online Now' : 'Offline'}
                    </p>
                  </div>

                  <div className="flex flex-col gap-3">
                    <Link 
                      to={`/dashboard/messages?to=${user.id}`}
                      className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-indigo-500 text-slate-400 hover:text-white rounded-2xl transition-all group/btn border border-slate-100 hover:border-indigo-400"
                    >
                      <MessageSquare size={20} className="group-hover/btn:scale-110 transition-transform" />
                    </Link>
                    <Link 
                      to={`/profile/${user.username}`}
                      className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-2xl transition-all border border-slate-100 hover:border-slate-200"
                    >
                      <ExternalLink size={20} />
                    </Link>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="col-span-full py-32 text-center bg-white rounded-[32px] border-2 border-dashed border-slate-200 space-y-6">
                <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto text-slate-300 border border-slate-100">
                  <UserCircle size={48} />
                </div>
                <div className="space-y-2">
                  <p className="text-xl font-bold text-slate-900">Your network is empty</p>
                  <p className="text-slate-500 text-sm max-w-xs mx-auto">Start connecting with other developers to build your professional network.</p>
                </div>
                <Link to="/dashboard/search" className="inline-block px-8 py-3 bg-indigo-500 text-white rounded-full text-sm font-bold hover:bg-indigo-600 transition-all shadow-sm">
                  Find People
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Info Card */}
        <div className="bg-indigo-50 rounded-[32px] p-8 border border-indigo-100">
          <div className="flex items-center gap-6">
            <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
              <Zap size={28} />
            </div>
            <div>
              <h4 className="text-lg font-bold text-indigo-700">Persistent Network</h4>
              <p className="text-sm text-indigo-600/60 mt-1">
                These are the people you've connected with. They stay in your network until removed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
