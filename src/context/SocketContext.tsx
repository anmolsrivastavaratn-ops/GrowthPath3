import React, { createContext, useContext, useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './AuthContext';
import { supabase } from '../lib/supabase';

type OnlineUser = {
  userId: string;
  username?: string;
  profilePhoto?: string;
};

type SocketContextType = {
  socket: Socket | null;
  onlineUsers: OnlineUser[];
};

const SocketContext = createContext<SocketContextType | undefined>(undefined);

export const SocketProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState<Socket | null>(null);
  const [onlineUsers, setOnlineUsers] = useState<OnlineUser[]>([]);

  useEffect(() => {
    const newSocket = io(window.location.origin);
    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  useEffect(() => {
    if (socket && user) {
      // Fetch profile info to register with more details
      const registerUser = async () => {
        const { data: profile } = await supabase
          .from('profiles')
          .select('username, profile_photo_url')
          .eq('id', user.id)
          .maybeSingle();

        socket.emit('register', {
          userId: user.id,
          username: profile?.username || user.email?.split('@')[0],
          profilePhoto: profile?.profile_photo_url
        });
      };

      registerUser();

      socket.on('presence_update', (users: OnlineUser[]) => {
        setOnlineUsers(users);
      });

      return () => {
        socket.off('presence_update');
      };
    }
  }, [socket, user]);

  return (
    <SocketContext.Provider value={{ socket, onlineUsers }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
};
