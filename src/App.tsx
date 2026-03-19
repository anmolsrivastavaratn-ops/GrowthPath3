import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { isConfigured } from './lib/supabase';
import { TopNavbar } from './components/TopNavbar';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Dashboard } from './pages/Dashboard';
import { ProfilePage } from './pages/ProfilePage';
import { ProjectsPage } from './pages/ProjectsPage';
import { SkillsPage } from './pages/SkillsPage';
import { CertificatesPage } from './pages/CertificatesPage';
import { PublicProfile } from './pages/PublicProfile';
import { SearchPage } from './pages/SearchPage';
import { RoadmapPage } from './pages/RoadmapPage';
import { InterviewPage } from './pages/InterviewPage';
import { MessagesPage } from './pages/MessagesPage';
import { FeedPage } from './pages/FeedPage';
import { LandingPage } from './pages/LandingPage';
import { ConnectionsPage } from './pages/ConnectionsPage';
import { Toaster } from 'react-hot-toast';
import { AlertCircle, ExternalLink, Key } from 'lucide-react';
import { ThreeDBackground } from './components/ThreeDBackground';

const ConfigMissing: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-bg p-4">
    <div className="max-w-md w-full bg-surface rounded-3xl shadow-xl p-8 border border-white/10 text-center">
      <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <AlertCircle size={32} />
      </div>
      <h1 className="text-2xl font-bold text-white mb-4">Supabase Setup Required</h1>
      <p className="text-white/40 mb-8 leading-relaxed">
        To use this platform, you need to connect your Supabase project. Please add your credentials to the environment variables.
      </p>
      
      <div className="space-y-4 text-left mb-8">
        <div className="p-4 bg-white/5 rounded-2xl border border-white/10">
          <p className="text-xs font-bold text-white/40 uppercase tracking-widest mb-2">Required Variables</p>
          <code className="text-xs text-accent block font-mono">VITE_SUPABASE_URL</code>
          <code className="text-xs text-accent block font-mono">VITE_SUPABASE_ANON_KEY</code>
        </div>
        <div className="p-4 bg-indigo-500/10 rounded-2xl border border-indigo-500/20">
          <p className="text-xs font-bold text-indigo-500 uppercase tracking-widest mb-2">Database Setup (SQL Editor)</p>
          <div className="max-h-40 overflow-y-auto bg-black/20 p-2 rounded text-[9px] font-mono whitespace-pre text-white/60">
{`-- 1. Create Tables
CREATE TABLE IF NOT EXISTS projects (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  description TEXT,
  tech_stack TEXT,
  code_url TEXT,
  live_link TEXT,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Enable RLS
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

-- 3. Create Policies
CREATE POLICY "Public Access" ON projects FOR SELECT USING (true);
CREATE POLICY "User Insert" ON projects FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "User Update" ON projects FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "User Delete" ON projects FOR DELETE USING (auth.uid() = user_id);

-- 4. Create Posts Table
CREATE TABLE IF NOT EXISTS posts (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now()
);
ALTER TABLE posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public Access" ON posts FOR SELECT USING (true);
CREATE POLICY "User Insert" ON posts FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Repeat similar for 'skills' and 'certificates' tables.`}
          </div>
        </div>
        <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100">
          <p className="text-xs font-bold text-amber-600 uppercase tracking-widest mb-2">Storage Setup</p>
          <p className="text-[10px] text-amber-700 leading-relaxed">
            Create a public bucket named <code className="font-bold">growthpath</code> in your Supabase Storage to enable file uploads.
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        <a 
          href="https://supabase.com/dashboard" 
          target="_blank" 
          className="flex items-center justify-center gap-2 w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all"
        >
          <ExternalLink size={18} />
          Supabase Dashboard
        </a>
        <p className="text-xs text-slate-400">
          After adding the keys, please refresh the page.
        </p>
      </div>
    </div>
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  // In Demo Mode (not configured), we allow access with a mock user experience
  if (!isConfigured) {
    return (
      <>
        <div className="fixed top-0 left-0 right-0 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-widest py-1 px-4 z-[200] text-center">
          Demo Mode: Supabase not configured. Data will not be persisted.
        </div>
        <TopNavbar />
        <main className="flex-1 w-full pt-24 pb-28 transition-all duration-500 relative z-10">
          {children}
        </main>
      </>
    );
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  return (
    <>
      <TopNavbar />
      <main className="flex-1 w-full pt-20 pb-28 transition-all duration-500 relative z-10">
        {children}
      </main>
    </>
  );
};

export default function App() {
  return (
    <div className="flex flex-col min-h-screen bg-bg relative">
      <ThreeDBackground />
      <div className="noise-overlay" />
      <Toaster position="top-right" />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile/:username" element={<PublicProfile />} />

        {/* Dashboard Routes */}
        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/dashboard/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />
        <Route path="/dashboard/projects" element={<ProtectedRoute><ProjectsPage /></ProtectedRoute>} />
        <Route path="/dashboard/skills" element={<ProtectedRoute><SkillsPage /></ProtectedRoute>} />
        <Route path="/dashboard/certificates" element={<ProtectedRoute><CertificatesPage /></ProtectedRoute>} />
        <Route path="/dashboard/search" element={<ProtectedRoute><SearchPage /></ProtectedRoute>} />
        <Route path="/dashboard/messages" element={<ProtectedRoute><MessagesPage /></ProtectedRoute>} />
        <Route path="/dashboard/feed" element={<ProtectedRoute><FeedPage /></ProtectedRoute>} />
        <Route path="/dashboard/roadmaps" element={<ProtectedRoute><RoadmapPage /></ProtectedRoute>} />
        <Route path="/dashboard/interview" element={<ProtectedRoute><InterviewPage /></ProtectedRoute>} />
        <Route path="/dashboard/network" element={<ProtectedRoute><ConnectionsPage /></ProtectedRoute>} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </div>
  );
}
