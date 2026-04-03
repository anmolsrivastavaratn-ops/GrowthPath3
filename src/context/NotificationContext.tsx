import React, { createContext, useContext, useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { Bell } from 'lucide-react';

interface Notification {
  id: string;
  avatar: string;
  text: string;
  time: string;
  read: boolean;
  type?: 'connection' | 'message' | 'like' | 'comment' | 'system';
}

interface NotificationContextType {
  notifications: Notification[];
  unreadCount: number;
  addNotification: (notification: Omit<Notification, 'id' | 'time' | 'read'>) => void;
  markAsRead: (id: string) => void;
  markAllAsRead: () => void;
  clearNotifications: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

export const useNotifications = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: '1', avatar: 'https://picsum.photos/seed/alok/40/40', text: 'Alok Yadav connected with you', time: '2 minutes ago', read: false, type: 'connection' },
  { id: '2', avatar: 'https://picsum.photos/seed/priya/40/40', text: 'Priya Sharma liked your post', time: '15 minutes ago', read: false, type: 'like' },
  { id: '3', avatar: 'https://picsum.photos/seed/rahul/40/40', text: 'Rahul Verma commented on your post', time: '1 hour ago', read: true, type: 'comment' },
  { id: '4', avatar: 'https://picsum.photos/seed/cert/40/40', text: 'New certificate earned: AI Specialist', time: '3 hours ago', read: true, type: 'system' },
  { id: '5', avatar: 'https://picsum.photos/seed/amit/40/40', text: 'Amit Singh started following you', time: '5 hours ago', read: true, type: 'connection' },
];

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [notifications, setNotifications] = useState<Notification[]>(() => {
    const saved = localStorage.getItem('growthpath_notifications');
    return saved ? JSON.parse(saved) : MOCK_NOTIFICATIONS;
  });

  useEffect(() => {
    localStorage.setItem('growthpath_notifications', JSON.stringify(notifications));
  }, [notifications]);

  const unreadCount = notifications.filter(n => !n.read && (n.type === 'connection' || n.type === 'message')).length;

  const addNotification = (notif: Omit<Notification, 'id' | 'time' | 'read'>) => {
    const newNotif: Notification = {
      ...notif,
      id: Math.random().toString(36).substring(7),
      time: 'Just now',
      read: false,
    };

    setNotifications(prev => [newNotif, ...prev]);

    // Show toast alert
    toast.custom((t) => (
      <div
        className={`${
          t.visible ? 'animate-enter' : 'animate-leave'
        } max-w-md w-full bg-white shadow-lg rounded-2xl pointer-events-auto flex ring-1 ring-black ring-opacity-5 overflow-hidden border border-indigo-100`}
      >
        <div className="flex-1 w-0 p-4">
          <div className="flex items-start">
            <div className="flex-shrink-0 pt-0.5">
              <img
                className="h-10 w-10 rounded-full"
                src={newNotif.avatar}
                alt=""
              />
            </div>
            <div className="ml-3 flex-1">
              <p className="text-sm font-bold text-slate-900">
                New Notification
              </p>
              <p className="mt-1 text-sm text-slate-500">
                {newNotif.text}
              </p>
            </div>
          </div>
        </div>
        <div className="flex border-l border-indigo-50">
          <button
            onClick={() => toast.dismiss(t.id)}
            className="w-full border border-transparent rounded-none rounded-r-lg p-4 flex items-center justify-center text-sm font-bold text-indigo-600 hover:text-indigo-500 focus:outline-none"
          >
            Close
          </button>
        </div>
      </div>
    ), { duration: 4000 });
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  return (
    <NotificationContext.Provider value={{ 
      notifications, 
      unreadCount, 
      addNotification, 
      markAsRead, 
      markAllAsRead, 
      clearNotifications 
    }}>
      {children}
    </NotificationContext.Provider>
  );
};
