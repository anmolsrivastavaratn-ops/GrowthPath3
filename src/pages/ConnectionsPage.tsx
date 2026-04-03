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
    // Ensure page starts at top on mobile
    if (window.innerWidth <= 768) {
      window.scrollTo(0, 0);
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
    <div className="min-h-screen bg-bg px-4 relative overflow-x-hidden font-sans">
      <div className="max-w-2xl mx-auto space-y-4 md:space-y-8 relative z-10 pt-8 md:pt-12">
        <header className="px-1 mb-1 md:mb-0">
          <h1 className="text-[18px] md:text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 tracking-tight">Network</h1>
          <p className="text-slate-500 text-[12px] md:text-[13px] mt-0.5 md:mt-1">
            {network.length} Total Connections
          </p>
        </header>

        {loading ? (
          <div className="flex justify-center py-32">
            <Loader2 size={40} className="animate-spin text-indigo-500" />
          </div>
        ) : (
          <div className="flex flex-col">
            {network.length > 0 ? (
              network.map((user, index) => (
                <motion.div
                  key={user.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.03 }}
                  className={`flex items-center gap-3 py-3 px-1 group transition-colors ${
                    index !== network.length - 1 ? 'border-bottom border-slate-100' : ''
                  }`}
                  style={{ borderBottom: index !== network.length - 1 ? '1px solid #f1f5f9' : 'none' }}
                >
                  {/* Left: Profile Image (40px circle) */}
                  <div className="relative w-10 h-10 shrink-0">
                    <div className="w-full h-full rounded-full bg-slate-100 overflow-hidden border border-slate-200/50">
                      {user.profile_photo_url ? (
                        <img 
                          src={user.profile_photo_url} 
                          alt={user.username} 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-400">
                          <UserCircle size={24} />
                        </div>
                      )}
                    </div>
                    {isOnline(user.id) && (
                      <div className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-green-500 border-2 border-white rounded-full" />
                    )}
                  </div>

                  {/* Middle: Name + Status */}
                  <div className="flex-1 min-w-0 ml-1">
                    <h3 className="font-medium text-[14px] leading-tight text-slate-900 truncate">
                      {user.full_name || user.username || 'Anonymous User'}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                      {isOnline(user.id) ? 'Online' : 'Offline'}
                    </p>
                  </div>

                  {/* Right: Action Buttons (32px circular) */}
                  <div className="flex items-center gap-2">
                    <Link 
                      to={`/dashboard/messages?to=${user.id}`}
                      className="w-8 h-8 flex items-center justify-center bg-slate-50 hover:bg-indigo-50 text-slate-500 hover:text-indigo-600 rounded-full transition-all border border-slate-100"
                      title="Message"
                    >
                      <MessageSquare size={14} />
                    </Link>
                    <Link 
                      to={`/profile/${user.username}`}
                      className="w-8 h-8 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-900 rounded-full transition-all border border-slate-100"
                      title="View Profile"
                    >
                      <ExternalLink size={14} />
                    </Link>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="py-20 text-center space-y-4">
                <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300">
                  <UserCircle size={32} />
                </div>
                <div className="space-y-1">
                  <p className="text-lg font-bold text-slate-900">Your network is empty</p>
                  <p className="text-slate-500 text-sm max-w-xs mx-auto">Start connecting with other developers to build your professional network.</p>
                </div>
                <Link to="/dashboard/search" className="inline-block px-6 py-2 bg-indigo-500 text-white rounded-full text-sm font-bold hover:bg-indigo-600 transition-all">
                  Find People
                </Link>
              </div>
            )}
          </div>
        )}

        {/* Info Section */}
        <div className="pt-8 border-t border-slate-100 px-1">
          <div className="flex items-start gap-4">
            <div className="mt-1 text-indigo-500">
              <Zap size={20} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-900">Persistent Network</h4>
              <p className="text-[13px] text-slate-500 mt-1 leading-relaxed">
                These are the people you've connected with. They stay in your network until removed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
