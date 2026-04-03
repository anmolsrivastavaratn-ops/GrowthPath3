import React, { Suspense, lazy } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { isConfigured } from './lib/supabase';
import { Sidebar } from './components/Sidebar';
import { TopNavbar } from './components/TopNavbar';
import { BottomNavbar } from './components/BottomNavbar';
import { AIChatbot } from './components/AIChatbot';
import { Toaster } from 'react-hot-toast';
import { AlertCircle, ExternalLink } from 'lucide-react';
import { ThreeDBackground } from './components/ThreeDBackground';
import { ScrollToTop } from './components/ScrollToTop';

// Lazy load pages for better performance
const Login = lazy(() => import('./pages/Login').then(m => ({ default: m.Login })));
const Signup = lazy(() => import('./pages/Signup').then(m => ({ default: m.Signup })));
const Dashboard = lazy(() => import('./pages/Dashboard').then(m => ({ default: m.Dashboard })));
const ProfilePage = lazy(() => import('./pages/ProfilePage').then(m => ({ default: m.ProfilePage })));
const ProjectsPage = lazy(() => import('./pages/ProjectsPage').then(m => ({ default: m.ProjectsPage })));
const SkillsPage = lazy(() => import('./pages/SkillsPage').then(m => ({ default: m.SkillsPage })));
const CertificatesPage = lazy(() => import('./pages/CertificatesPage').then(m => ({ default: m.CertificatesPage })));
const PublicProfile = lazy(() => import('./pages/PublicProfile').then(m => ({ default: m.PublicProfile })));
const SearchPage = lazy(() => import('./pages/SearchPage').then(m => ({ default: m.SearchPage })));
const RoadmapPage = lazy(() => import('./pages/RoadmapPage').then(m => ({ default: m.RoadmapPage })));
const InterviewPage = lazy(() => import('./pages/InterviewPage').then(m => ({ default: m.InterviewPage })));
const MessagesPage = lazy(() => import('./pages/MessagesPage').then(m => ({ default: m.MessagesPage })));
const FeedPage = lazy(() => import('./pages/FeedPage').then(m => ({ default: m.FeedPage })));
const LandingPage = lazy(() => import('./pages/LandingPage').then(m => ({ default: m.LandingPage })));
const ConnectionsPage = lazy(() => import('./pages/ConnectionsPage').then(m => ({ default: m.ConnectionsPage })));
const ResumeBuilder = lazy(() => import('./pages/ResumeBuilder'));
const AptitudeTrainer = lazy(() => import('./pages/AptitudeTrainer'));
const AITeacherPage = lazy(() => import('./pages/AITeacherPage').then(m => ({ default: m.AITeacherPage })));

const LoadingFallback = () => {
  const isMobile = window.innerWidth <= 768;
  
  if (isMobile) {
    return (
      <div className="min-h-screen bg-bg p-4 flex flex-col gap-6">
        <div className="h-14 bg-white border border-slate-200 rounded-2xl animate-pulse" />
        <div className="flex-1 space-y-6">
          <div className="h-48 bg-white border border-slate-200 rounded-3xl animate-pulse" />
          <div className="h-64 bg-white border border-slate-200 rounded-3xl animate-pulse" />
          <div className="h-32 bg-white border border-slate-200 rounded-3xl animate-pulse" />
        </div>
        <div className="h-16 bg-white border border-slate-200 rounded-2xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
    </div>
  );
};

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
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    username TEXT UNIQUE NOT NULL,
    full_name TEXT,
    email TEXT,
    about TEXT,
    year INTEGER CHECK (year >= 1 AND year <= 4),
    profile_photo_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.problems (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    difficulty TEXT NOT NULL CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
    points INTEGER DEFAULT 100,
    tags TEXT[],
    companies TEXT[],
    input_format TEXT,
    output_format TEXT,
    constraints TEXT,
    sample_test_cases JSONB,
    hidden_test_cases JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

CREATE TABLE IF NOT EXISTS public.submissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    problem_id TEXT NOT NULL REFERENCES public.problems(id) ON DELETE CASCADE,
    code TEXT NOT NULL,
    language TEXT NOT NULL,
    status TEXT NOT NULL,
    time_taken INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- 2. Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.submissions ENABLE ROW LEVEL SECURITY;

-- 3. Create Policies
CREATE POLICY "Public Read" ON public.profiles FOR SELECT USING (true);
CREATE POLICY "User Update" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Public Read" ON public.problems FOR SELECT USING (true);

CREATE POLICY "Public Read" ON public.submissions FOR SELECT USING (true);
CREATE POLICY "User Insert" ON public.submissions FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE TABLE IF NOT EXISTS public.aptitude_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
    mode TEXT NOT NULL,
    category TEXT,
    topic TEXT,
    company TEXT,
    score INTEGER NOT NULL,
    total_questions INTEGER NOT NULL,
    accuracy FLOAT NOT NULL,
    time_spent INTEGER NOT NULL,
    weak_topics TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

ALTER TABLE public.aptitude_results ENABLE ROW LEVEL SECURITY;
CREATE POLICY "User Read" ON public.aptitude_results FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "User Insert" ON public.aptitude_results FOR INSERT WITH CHECK (auth.uid() = user_id);`}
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

  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, []);
  
  // In Demo Mode (not configured), we allow access with a mock user experience
  if (!isConfigured) {
    return (
      <>
        <div className="fixed top-0 left-0 right-0 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-widest py-1 px-4 z-[200] flex items-center justify-center gap-4">
          <span>Demo Mode: Supabase not configured. Data will not be persisted.</span>
          <a 
            href={window.location.href} 
            target="_blank" 
            rel="noopener noreferrer"
            className="bg-white/20 hover:bg-white/30 px-2 py-0.5 rounded transition-colors flex items-center gap-1"
          >
            Open in New Tab <ExternalLink size={10} />
          </a>
        </div>
        <TopNavbar />
        <div className="flex flex-1 pt-14 md:pt-[104px]">
          <Sidebar />
          <main className="flex-1 w-full pl-[60px] lg:pl-[112px] transition-all duration-500 relative z-10 overflow-hidden h-[calc(100vh-56px)] md:h-[calc(100vh-104px)]">
            <div className="dashboard-content-wrapper flex flex-col bg-white rounded-t-3xl md:rounded-[32px] shadow-md shadow-slate-200/40 border border-slate-200/60 mx-0 md:mx-4 lg:ml-0 lg:mr-4 mb-0 md:mb-4 pb-0 md:pb-20 overflow-y-auto custom-scrollbar h-full relative">
              {children}
            </div>
          </main>
        </div>
        <BottomNavbar />
        <AIChatbot />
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
      <div className="flex flex-1 pt-14 md:pt-[104px]">
        <Sidebar />
        <main className="flex-1 w-full pl-[60px] lg:pl-[112px] transition-all duration-500 relative z-10 overflow-hidden h-[calc(100vh-56px)] md:h-[calc(100vh-104px)]">
          <div className="dashboard-content-wrapper flex flex-col bg-white rounded-t-3xl md:rounded-[32px] shadow-md shadow-slate-200/40 border border-slate-200/60 mx-0 md:mx-4 lg:ml-0 lg:mr-4 mb-0 md:mb-4 pb-0 md:pb-20 overflow-y-auto custom-scrollbar h-full relative">
            {children}
          </div>
        </main>
      </div>
      <BottomNavbar />
      <AIChatbot />
    </>
  );
};


export default function App() {
  return (
    <div className="flex flex-col min-h-screen bg-bg relative overflow-x-hidden md:overflow-x-visible">
      <ScrollToTop />
      <ThreeDBackground />
      <div className="noise-overlay" />
      <Toaster position="top-right" />
      <Suspense fallback={<LoadingFallback />}>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile/:username" element={<PublicProfile />} />
          <Route path="/resume-builder" element={<ProtectedRoute><ResumeBuilder /></ProtectedRoute>} />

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
          <Route path="/dashboard/aptitude" element={<ProtectedRoute><AptitudeTrainer /></ProtectedRoute>} />
          <Route path="/dashboard/ai-teacher" element={<ProtectedRoute><AITeacherPage /></ProtectedRoute>} />
          
          {/* Fallback */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Suspense>
    </div>
  );
}
