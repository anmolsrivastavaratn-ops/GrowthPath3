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
import { AlertCircle, ExternalLink } from 'lucide-react';
import { ThreeDBackground } from './components/ThreeDBackground';

// Error Boundary to prevent white screen crashes
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }
  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('App Error Boundary caught:', error, info);
  }
  render() {
    if (this.state.hasError) {
      return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#fff', padding: '2rem' }}>
          <div style={{ maxWidth: '500px', textAlign: 'center', fontFamily: 'Inter, system-ui, sans-serif' }}>
            <div style={{ width: '64px', height: '64px', background: '#FEF2F2', borderRadius: '16px', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.5rem' }}>
              <AlertCircle size={32} color="#EF4444" />
            </div>
            <h1 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#0F172A', marginBottom: '0.75rem' }}>Something went wrong</h1>
            <p style={{ color: '#64748B', marginBottom: '1.5rem', lineHeight: 1.6 }}>
              {this.state.error?.message || 'An unexpected error occurred.'}
            </p>
            <button
              onClick={() => window.location.reload()}
              style={{ padding: '0.75rem 2rem', background: '#4F46E5', color: '#fff', border: 'none', borderRadius: '12px', fontWeight: 600, cursor: 'pointer', fontSize: '0.875rem' }}
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const ConfigMissing: React.FC = () => (
  <div className="min-h-screen flex items-center justify-center bg-white p-4">
    <div className="max-w-md w-full bg-white rounded-3xl shadow-xl p-8 border border-slate-100 text-center">
      <div className="w-16 h-16 bg-amber-500/10 text-amber-500 rounded-2xl flex items-center justify-center mx-auto mb-6">
        <AlertCircle size={32} />
      </div>
      <h1 className="text-2xl font-bold text-slate-900 mb-4">Supabase Setup Required</h1>
      <p className="text-slate-500 mb-8 leading-relaxed">
        To use this platform, you need to connect your Supabase project. Please add your credentials to the environment variables.
      </p>
      
      <div className="flex flex-col gap-3">
        <a 
          href="https://supabase.com/dashboard" 
          target="_blank" 
          className="flex items-center justify-center gap-2 w-full bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 transition-all"
        >
          <ExternalLink size={18} />
          Supabase Dashboard
        </a>
      </div>
    </div>
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  
  if (!isConfigured) {
    return (
      <div className="bg-white">
        <div className="fixed top-0 left-0 right-0 bg-amber-500 text-white text-[10px] font-bold uppercase tracking-widest py-1 px-4 z-[200] text-center">
          Demo Mode: Supabase not configured. Data will not be persisted.
        </div>
        <TopNavbar />
        <main className="flex-1 w-full pt-24 pb-28 transition-all duration-500 relative z-10">
          {children}
        </main>
      </div>
    );
  }

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-white">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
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
  React.useEffect(() => {
    console.log('GrowthPath App Mounted');
  }, []);

  return (
    <ErrorBoundary>
      <div className="flex flex-col min-h-screen bg-white relative">
        <ThreeDBackground />
        <div className="noise-overlay" />
        <Toaster position="top-right" />
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route path="/profile/:username" element={<PublicProfile />} />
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
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </div>
    </ErrorBoundary>
  );
}
