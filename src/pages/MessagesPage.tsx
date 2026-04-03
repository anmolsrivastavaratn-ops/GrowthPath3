import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { io, Socket } from 'socket.io-client';
import { Send, User as UserIcon, MessageSquare, Search, Loader2, ChevronLeft, Sparkles, Zap, Activity } from 'lucide-react';
import { toast } from 'react-hot-toast';
import { cn } from '../utils/cn';
import { motion, AnimatePresence } from 'motion/react';

type Message = {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
};

type Friend = {
  id: string;
  username: string;
  full_name: string;
  profile_photo_url: string;
};

import { useSocket } from '../context/SocketContext';

export const MessagesPage: React.FC = () => {
  const { user } = useAuth();
  const { socket, onlineUsers } = useSocket();
  const [searchParams] = useSearchParams();
  const preSelectedUserId = searchParams.get('to');
  
  const [friends, setFriends] = useState<Friend[]>([]);
  const [selectedFriend, setSelectedFriend] = useState<Friend | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) return;
    fetchFriends();
  }, [user]);

  useEffect(() => {
    if (!user || !socket) return;

    const handleReceiveMessage = (data: any) => {
      if (selectedFriend && (data.senderId === selectedFriend.id || data.senderId === user.id)) {
        setMessages(prev => [...prev, {
          id: Math.random().toString(),
          sender_id: data.senderId,
          receiver_id: data.receiverId,
          content: data.content,
          created_at: new Date().toISOString()
        }]);
      }
    };

    socket.on('receive_message', handleReceiveMessage);

    return () => {
      socket.off('receive_message', handleReceiveMessage);
    };
  }, [user, selectedFriend, socket]);

  const isFriendOnline = (friendId: string) => {
    return onlineUsers.some(u => u.userId === friendId);
  };

  useEffect(() => {
    if (selectedFriend) {
      fetchMessages();
    }
  }, [selectedFriend]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle pre-selected user from query param
  useEffect(() => {
    if (preSelectedUserId && !loading) {
      const friend = friends.find(f => f.id === preSelectedUserId);
      if (friend) {
        if (selectedFriend?.id !== friend.id) {
          setSelectedFriend(friend);
        }
      } else {
        // If not in friends list, fetch the profile and add it
        fetchSpecificProfile(preSelectedUserId);
      }
    }
  }, [preSelectedUserId, friends, loading, selectedFriend?.id]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchSpecificProfile = async (userId: string) => {
    try {
      if (!isConfigured) {
        // Demo Mode: Mock profiles matching TopNavbar/SearchPage
        const mockProfiles: Friend[] = [
          { id: 'user-anmol', username: 'ANMOL', full_name: 'Anmol Ratan Srivastava', profile_photo_url: 'https://ui-avatars.com/api/?name=Anmol+Ratan+Srivastava' },
          { id: '1', username: 'alex_dev', full_name: 'Alex Rivera', profile_photo_url: 'https://i.pravatar.cc/150?u=1' },
          { id: '2', username: 'sarah_codes', full_name: 'Sarah Chen', profile_photo_url: 'https://i.pravatar.cc/150?u=2' },
          { id: '3', username: 'jordan_ai', full_name: 'Jordan Smith', profile_photo_url: 'https://i.pravatar.cc/150?u=3' },
          { id: '4', username: 'VISHESH', full_name: 'Vishesh Tiwari', profile_photo_url: 'https://ui-avatars.com/api/?name=Vishesh+Tiwari' }
        ];
        const profile = mockProfiles.find(p => p.id === userId);
        if (profile) {
          setFriends(prev => {
            if (prev.some(f => f.id === profile.id)) return prev;
            return [profile, ...prev];
          });
          setSelectedFriend(profile);
        }
        return;
      }

      const { data, error } = await supabase
        .from('profiles')
        .select('id, username, full_name, profile_photo_url')
        .eq('id', userId)
        .single();
      
      if (data && !error) {
        const newFriend = data as Friend;
        setFriends(prev => {
          if (prev.some(f => f.id === newFriend.id)) return prev;
          return [newFriend, ...prev];
        });
        setSelectedFriend(newFriend);
      }
    } catch (err) {
      console.error('Error fetching specific profile:', err);
    }
  };

  const fetchFriends = async () => {
    try {
      setLoading(true);
      
      if (!isConfigured) {
        // Demo Mode: Load mock friends
        const mockFriends: Friend[] = [
          { id: '1', username: 'alex_dev', full_name: 'Alex Rivera', profile_photo_url: 'https://i.pravatar.cc/150?u=1' },
          { id: '2', username: 'sarah_codes', full_name: 'Sarah Chen', profile_photo_url: 'https://i.pravatar.cc/150?u=2' },
          { id: '3', username: 'jordan_ai', full_name: 'Jordan Smith', profile_photo_url: 'https://i.pravatar.cc/150?u=3' }
        ];
        setFriends(mockFriends);
        setLoading(false);
        return;
      }

      // Fetch connections from 'network' table
      // For messaging, we'll show people you are connected with in the network
      const { data: networkData, error } = await supabase
        .from('network')
        .select('follower_id, following_id')
        .or(`follower_id.eq.${user?.id},following_id.eq.${user?.id}`);

      if (error) throw error;

      const connectionIds = new Set<string>();
      networkData.forEach(n => {
        if (n.follower_id === user?.id) connectionIds.add(n.following_id);
        else connectionIds.add(n.follower_id);
      });
      
      const friendIds = Array.from(connectionIds);
      
      if (friendIds.length > 0) {
        const { data: profiles, error: profileError } = await supabase
          .from('profiles')
          .select('id, username, full_name, profile_photo_url')
          .in('id', friendIds);

        if (profileError) throw profileError;
        setFriends(profiles || []);
      }
    } catch (error: any) {
      console.error('Error fetching friends:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchMessages = async () => {
    if (!user || !selectedFriend) return;

    if (!isConfigured) {
      // Demo Mode: Load mock messages
      const mockMessages: Message[] = [
        { id: '1', sender_id: selectedFriend.id, receiver_id: user.id, content: `Hey! How's your latest project going?`, created_at: new Date(Date.now() - 3600000).toISOString() },
        { id: '2', sender_id: user.id, receiver_id: selectedFriend.id, content: `It's going great! Just finished the UI.`, created_at: new Date(Date.now() - 1800000).toISOString() },
        { id: '3', sender_id: selectedFriend.id, receiver_id: user.id, content: `Awesome! Can't wait to see it.`, created_at: new Date(Date.now() - 600000).toISOString() }
      ];
      setMessages(mockMessages);
      return;
    }

    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(`and(sender_id.eq.${user.id},receiver_id.eq.${selectedFriend.id}),and(sender_id.eq.${selectedFriend.id},receiver_id.eq.${user.id})`)
      .order('created_at', { ascending: true });

    if (error) console.error('Error fetching messages:', error);
    else setMessages(data || []);
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !user || !selectedFriend || !socket) return;

    const messageData = {
      sender_id: user.id,
      receiver_id: selectedFriend.id,
      content: newMessage.trim()
    };

    try {
      const { error } = await supabase.from('messages').insert(messageData);
      if (error) throw error;

      socket.emit('send_message', {
        senderId: user.id,
        receiverId: selectedFriend.id,
        content: newMessage.trim()
      });

      setMessages(prev => [...prev, {
        id: Math.random().toString(),
        ...messageData,
        created_at: new Date().toISOString()
      }]);
      setNewMessage('');
    } catch (error: any) {
      toast.error('Failed to send message');
    }
  };

  if (loading) return (
    <div className="min-h-screen bg-bg flex items-center justify-center font-sans">
      <div className="text-center space-y-4">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-slate-400 font-bold text-xs uppercase tracking-widest">Initializing Neural Link...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg p-4 md:p-8 pt-8 md:pt-12 pb-32 font-sans">
      <div className="h-[calc(100vh-200px)] min-h-[600px] max-w-7xl mx-auto w-full bg-white rounded-[48px] border border-slate-200 shadow-sm flex text-slate-900 relative overflow-hidden">
      
      {/* Friends Sidebar */}
      <div className={cn(
        "w-full lg:w-[400px] bg-slate-50/50 border-r border-slate-200 flex flex-col transition-all duration-500 relative z-20",
        selectedFriend ? "hidden lg:flex" : "flex"
      )}>
        <div className="p-4 md:p-8 space-y-6 md:space-y-8">
          <div className="flex items-center justify-between">
            <h1 className="text-xl md:text-3xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 tracking-tight">Messages</h1>
            <div className="flex gap-1">
              <div className="w-1.5 h-1.5 md:w-2 md:h-2 rounded-full bg-indigo-600 animate-pulse" />
            </div>
          </div>
          <div className="relative group">
            <svg width="0" height="0" className="absolute">
              <linearGradient id="search-messages-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop stopColor="#ec4899" offset="0%" />
                <stop stopColor="#8b5cf6" offset="50%" />
                <stop stopColor="#06b6d4" offset="100%" />
              </linearGradient>
            </svg>
            <Search 
              stroke="url(#search-messages-gradient)" 
              className="absolute left-4 md:left-5 top-1/2 -translate-y-1/2 transition-all duration-300 drop-shadow-[0_0_8px_rgba(139,92,246,0.3)] group-focus-within:drop-shadow-[0_0_12px_rgba(139,92,246,0.6)] group-focus-within:scale-110 w-4 h-4 md:w-5 md:h-5" 
            />
            <input 
              type="text" 
              placeholder="Search messages..." 
              className="w-full pl-10 md:pl-14 pr-4 md:pr-6 py-2.5 md:py-4 bg-transparent border border-slate-200 rounded-xl md:rounded-2xl text-sm focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-900 text-slate-900"
            />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar px-2 md:px-4 pb-8">
          {friends.length === 0 ? (
            <div className="p-8 md:p-12 text-center space-y-4 opacity-40">
              <MessageSquare className="mx-auto text-slate-300 w-8 h-8 md:w-12 md:h-12" />
              <p className="text-xs md:text-sm font-bold text-slate-500">No active connections found.</p>
            </div>
          ) : (
            <div className="space-y-1 md:space-y-2">
              {friends.map(friend => (
                <button
                  key={friend.id}
                  onClick={() => setSelectedFriend(friend)}
                  className={cn(
                    "w-full flex items-center gap-3 md:gap-5 p-3 md:p-5 transition-all relative group rounded-xl md:rounded-[32px] border",
                    selectedFriend?.id === friend.id 
                      ? "bg-indigo-50 border-indigo-100" 
                      : "hover:bg-white border-transparent"
                  )}
                >
                  <div className="w-12 h-12 md:w-16 md:h-16 rounded-full md:rounded-[24px] bg-slate-100 overflow-hidden flex-shrink-0 border border-slate-200 group-hover:scale-105 transition-transform duration-500">
                    {friend.profile_photo_url ? (
                      <img src={friend.profile_photo_url} alt="" className="w-full h-full object-cover group-hover:opacity-100" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-300">
                        <UserIcon className="w-6 h-6 md:w-8 md:h-8" />
                      </div>
                    )}
                  </div>
                  <div className="text-left min-w-0 flex-1">
                    <p className={cn(
                      "font-semibold md:font-bold text-sm md:text-lg truncate transition-colors",
                      selectedFriend?.id === friend.id ? "text-indigo-600" : "text-slate-900 group-hover:text-indigo-600"
                    )}>
                      {friend.full_name || friend.username}
                    </p>
                    <p className="text-[10px] md:text-xs text-slate-400 font-medium md:font-bold md:uppercase md:tracking-widest mt-0.5 md:mt-1">@{friend.username}</p>
                  </div>
                  {isFriendOnline(friend.id) && (
                    <div className="w-2 h-2 md:w-2.5 md:h-2.5 rounded-full bg-indigo-600 shadow-sm" />
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Chat Area */}
      <div className={cn(
        "flex-1 flex flex-col transition-all duration-500 relative z-10 bg-slate-50/30",
        !selectedFriend ? "hidden lg:flex" : "flex"
      )}>
        {selectedFriend ? (
          <div className="flex-1 flex flex-col">
            {/* Chat Header */}
            <div className="p-3 md:p-6 border-b border-slate-200 flex items-center justify-between bg-white/80 backdrop-blur-xl relative z-20">
              <div className="flex items-center gap-3 md:gap-5">
                <button 
                  onClick={() => setSelectedFriend(null)}
                  className="lg:hidden p-1.5 hover:bg-slate-100 rounded-full text-slate-500"
                >
                  <ChevronLeft size={20} />
                </button>
                <div className="w-8 h-8 md:w-12 md:h-12 rounded-full md:rounded-2xl bg-slate-100 overflow-hidden border border-slate-200">
                  {selectedFriend.profile_photo_url ? (
                    <img src={selectedFriend.profile_photo_url} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <UserIcon className="w-4 h-4 md:w-6 md:h-6" />
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-sm md:text-lg font-semibold md:font-bold text-slate-900 leading-none">{selectedFriend.full_name || selectedFriend.username}</p>
                  <div className="flex items-center gap-1.5 md:gap-2 mt-1 md:mt-1.5">
                    <div className={cn(
                      "w-1.5 h-1.5 md:w-2 md:h-2 rounded-full",
                      isFriendOnline(selectedFriend.id) ? "bg-indigo-600 shadow-sm" : "bg-slate-300"
                    )} />
                    <p className="text-[10px] text-slate-500 font-medium md:font-bold md:uppercase md:tracking-widest">
                      {isFriendOnline(selectedFriend.id) ? "Active now" : "Offline"}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-4 md:space-y-8 custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {messages.map((msg, i) => {
                  const isMe = msg.sender_id === user?.id;
                  return (
                    <motion.div 
                      key={msg.id || i}
                      initial={{ opacity: 0, y: 10, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      className={cn("flex", isMe ? "justify-end" : "justify-start")}
                    >
                      <div className={cn(
                        "max-w-[75%] md:max-w-[70%] px-4 py-2 md:p-5 text-[13px] md:text-sm shadow-sm",
                        isMe 
                          ? "bg-indigo-600 text-white rounded-2xl rounded-br-sm md:rounded-[32px] md:rounded-tr-none md:font-medium" 
                          : "bg-slate-100 md:bg-white text-slate-900 md:text-slate-700 rounded-2xl rounded-bl-sm md:rounded-[32px] md:rounded-tl-none md:border md:border-slate-200"
                      )}>
                        <div className="leading-snug md:leading-relaxed text-[13px] md:text-base">
                          {msg.content}
                        </div>
                        <p className={cn(
                          "text-[9px] md:text-[10px] mt-1 md:mt-3 opacity-60 md:font-bold md:uppercase md:tracking-widest",
                          isMe ? "text-right text-white/80" : "text-left text-slate-500 md:text-slate-400"
                        )}>
                          {new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <form onSubmit={handleSendMessage} className="p-3 md:p-8 border-t border-slate-200 bg-white/80 backdrop-blur-xl relative z-20">
              <div className="flex gap-2 md:gap-4 max-w-5xl mx-auto">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder="Message..."
                  className="flex-1 px-4 md:px-8 py-2.5 md:py-5 bg-slate-100 md:bg-slate-50 border border-transparent md:border-slate-200 rounded-full md:rounded-[24px] focus:ring-2 md:focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500/50 outline-none transition-all placeholder:text-slate-500 md:placeholder:text-slate-900 text-[13px] md:text-base text-slate-900"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="w-10 h-10 md:w-16 md:h-16 flex items-center justify-center bg-indigo-600 text-white rounded-full md:rounded-[24px] hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-sm group shrink-0"
                >
                  <Send className="w-4 h-4 md:w-6 md:h-6 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </button>
              </div>
            </form>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-12 space-y-8">
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-32 h-32 bg-white rounded-[48px] shadow-sm flex items-center justify-center text-indigo-600 border border-slate-200"
            >
              <MessageSquare size={48} />
            </motion.div>
            <div className="space-y-3">
              <h2 className="text-3xl font-bold text-slate-900 tracking-tight">Your Messages</h2>
              <p className="text-slate-500 max-w-xs mx-auto text-lg font-medium">Send a message to start a conversation with your connections.</p>
            </div>
          </div>
        )}
      </div>

      <style dangerouslySetInnerHTML={{ __html: `
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.1);
        }
      `}} />
      </div>
    </div>
  );
};
