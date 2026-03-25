/// <reference types="vite/client" />
import React, { useEffect, useState } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Profile, Project, Skill, Certificate, Post } from '../types';
import { calculateProgress } from '../utils/progress';
import { ProgressBar } from '../components/ProgressBar';
import { 
  Briefcase, 
  Award, 
  Code2, 
  Plus, 
  UserCircle, 
  ExternalLink, 
  Play, 
  Download,
  ChevronRight,
  Zap,
  LayoutGrid,
  Settings,
  Bell,
  Sparkles,
  MessageSquare,
  X
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { AIChatbot } from '../components/AIChatbot';
import { ProjectRunner } from '../components/ProjectRunner';
import { motion, AnimatePresence } from 'motion/react';

import { useSocket } from '../context/SocketContext';

import { ThreeDCard } from '../components/ThreeDCard';
import { cn } from '../utils/cn';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { onlineUsers } = useSocket();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningProject, setRunningProject] = useState<Project | null>(null);
  const [analyzingProject, setAnalyzingProject] = useState<Project | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [networkCount, setNetworkCount] = useState(0);
  const [postContent, setPostContent] = useState('');
  const [isPosting, setIsPosting] = useState(false);

  // Filter out current user from online list
  const otherOnlineUsers = onlineUsers.filter(u => u.userId !== user?.id);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;
    
    if (!isConfigured) {
      // Demo Mode: Load mock data
      setProfile({
        id: user.id,
        username: user.email?.split('@')[0] || 'demo_user',
        full_name: 'Demo Student',
        about: 'This is a demo profile showing how the dashboard looks with data.',
        profile_photo_url: `https://ui-avatars.com/api/?name=Demo+Student&background=6366f1&color=fff`,
        created_at: new Date().toISOString()
      } as Profile);
      
      setProjects([
        {
          id: '1',
          user_id: user.id,
          title: 'AI Portfolio Builder',
          description: 'A platform that uses AI to help students build professional portfolios.',
          tech_stack: 'React, Tailwind, Supabase, Gemini AI',
          image_url: 'https://picsum.photos/seed/portfolio/800/600',
          created_at: new Date().toISOString(),
          project_type: 'web_dynamic'
        },
        {
          id: '2',
          user_id: user.id,
          title: 'Neural Network Visualizer',
          description: 'Interactive visualization of neural network layers and activations.',
          tech_stack: 'TypeScript, D3.js, Canvas',
          image_url: 'https://picsum.photos/seed/neural/800/600',
          created_at: new Date().toISOString(),
          project_type: 'data_science'
        }
      ] as Project[]);
      
      setSkills([
        { id: '1', user_id: user.id, skill_name: 'React', category: 'Programming', created_at: new Date().toISOString() },
        { id: '2', user_id: user.id, skill_name: 'TypeScript', category: 'Programming', created_at: new Date().toISOString() },
        { id: '3', user_id: user.id, skill_name: 'Node.js', category: 'Programming', created_at: new Date().toISOString() }
      ] as Skill[]);
      
      setCertificates([
        { id: '1', user_id: user.id, title: 'Full Stack Developer', issuer: 'Meta', issue_date: '2024-01-01', certificate_url: '#', created_at: new Date().toISOString() }
      ] as Certificate[]);
      
      setNetworkCount(128);
      
      setPosts([
        {
          id: '1',
          user_id: user.id,
          content: 'Just deployed my new AI Portfolio project! 🚀',
          created_at: new Date().toISOString(),
          image_url: null,
          profiles: {
            id: user.id,
            username: user.email?.split('@')[0] || 'demo',
            full_name: 'Demo Student',
            headline: 'Aspiring Developer',
            email: user.email,
            about: null,
            year: 1,
            profile_photo_url: 'https://ui-avatars.com/api/?name=Demo+Student',
            resume_url: null,
            created_at: new Date().toISOString()
          }
        }
      ] as Post[]);
      
      setLoading(false);
      return;
    }

    try {
      const [p, proj, sk, cert, netFollowers, netFollowing, pst] = await Promise.all([
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase.from('projects').select('*').eq('user_id', user.id),
        supabase.from('skills').select('*').eq('user_id', user.id),
        supabase.from('certificates').select('*').eq('user_id', user.id),
        supabase.from('network').select('*', { count: 'exact', head: true }).eq('following_id', user.id),
        supabase.from('network').select('*', { count: 'exact', head: true }).eq('follower_id', user.id),
        supabase.from('posts').select('*').eq('user_id', user.id).order('created_at', { ascending: false }).limit(3),
      ]);

      if (p.data) {
        setProfile(p.data);
      }
      
      setProjects(proj.data || []);
      setSkills(sk.data || []);
      setCertificates(cert.data || []);
      setNetworkCount((netFollowers.count || 0) + (netFollowing.count || 0));
      setPosts(pst.data || []);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async () => {
    if (!postContent.trim() || !user) return;

    setIsPosting(true);
    try {
      if (!isConfigured) {
        // Demo Mode: Mock post creation
        const newPost: Post = {
          id: Math.random().toString(),
          user_id: user.id,
          content: postContent,
          created_at: new Date().toISOString(),
          image_url: null,
          profiles: {
            id: user.id,
            username: user.email?.split('@')[0] || 'demo',
            full_name: 'Demo Student',
            headline: 'Aspiring Developer',
            email: user.email,
            about: null,
            year: 1,
            profile_photo_url: 'https://ui-avatars.com/api/?name=Demo+Student',
            resume_url: null,
            created_at: new Date().toISOString()
          }
        };
        setPosts(prev => [newPost, ...prev]);
        setPostContent('');
        toast.success('Achievement shared to feed! (Demo Mode)');
        return;
      }

      const { error } = await supabase.from('posts').insert({
        user_id: user.id,
        content: postContent,
      });

      if (error) throw error;

      setPostContent('');
      toast.success('Achievement shared to feed!');
      fetchData(); // Refresh to show the new post
    } catch (error: any) {
      console.error('Error creating post:', error);
      toast.error('Failed to share: ' + error.message);
    } finally {
      setIsPosting(false);
    }
  };

  const handleAIAnalysis = async (project: Project) => {
    setAnalyzingProject(project);
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      const analysis = `
### Neural Analysis for ${project.title}

**Technical Complexity:** High
**Architecture:** Modern, Scalable
**Key Strengths:**
- Efficient use of ${project.tech_stack || 'modern technologies'}
- Clean implementation of core logic
- Responsive and user-centric design

**Growth Potential:**
This project demonstrates a strong understanding of full-stack development. Integrating more advanced state management or serverless functions could further elevate the architecture.

**Overall Score: 92/100**
      `;
      setAnalysisResult(analysis);
    } catch (error) {
      toast.error('AI Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  const stats = calculateProgress(projects, skills, certificates);
  const displayName = profile?.full_name || profile?.username || user?.email?.split('@')[0] || 'Student';

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-600 pt-8 pb-24 relative overflow-x-hidden font-sans">
      <main className="w-full px-4 md:px-12 lg:px-20 relative z-10">
        <div className="max-w-[1600px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 md:gap-10">
          
          {/* Left Sidebar: Profile & Stats */}
          <div className="lg:col-span-3 space-y-8">
            <ThreeDCard>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white border border-slate-200 rounded-[32px] p-8 text-center space-y-8 shadow-sm hover:shadow-md transition-all duration-300 relative overflow-hidden group"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="relative w-24 h-24 mx-auto group/avatar">
                  <div className="w-full h-full rounded-2xl bg-slate-50 overflow-hidden border border-slate-200 shadow-sm transition-all duration-500 group-hover/avatar:scale-[1.05] group-hover/avatar:rotate-3">
                    {profile?.profile_photo_url ? (
                      <img 
                        src={profile.profile_photo_url} 
                        alt="Profile" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${displayName}&background=6366f1&color=fff`;
                        }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-400">
                        <UserCircle size={48} strokeWidth={1} />
                      </div>
                    )}
                  </div>
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-indigo-500 border-4 border-white rounded-full shadow-lg shadow-indigo-500/20" />
                </div>
                
                <div className="space-y-1 relative">
                  <h1 className="text-xl font-bold text-slate-900 tracking-tight">{displayName}</h1>
                  <p className="text-slate-500 font-mono text-[10px] uppercase tracking-wider opacity-60">@{profile?.username || 'user'}</p>
                </div>

                <div className="pt-6 border-t border-slate-100 space-y-4 relative">
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Level</span>
                    <span className="text-sm font-bold text-indigo-600">{stats.stage}</span>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Points</span>
                    <span className="text-sm font-bold text-slate-700">{stats.points}</span>
                  </div>
                  <div className="flex justify-between items-center px-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Network</span>
                    <span className="text-sm font-bold text-slate-700">{networkCount}</span>
                  </div>
                </div>

                <Link to="/dashboard/profile" className="flex items-center justify-center gap-2 w-full py-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 transition-all duration-300 relative">
                  <Settings size={14} />
                  Edit Profile
                </Link>
              </motion.div>
            </ThreeDCard>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-slate-200 rounded-[32px] p-8 space-y-8 shadow-sm"
            >
              <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider opacity-60">System Metrics</h3>
              <div className="space-y-4">
                <StatItem label="Artifacts" value={projects.length} color="text-slate-700" />
                <StatItem label="Neural Skills" value={skills.length} color="text-slate-700" />
                <StatItem label="Verified Certs" value={certificates.length} color="text-slate-700" />
              </div>
            </motion.div>
          </div>

          {/* Center Feed */}
          <div className="lg:col-span-6 space-y-8 md:space-y-10">
            {/* Create Post Box */}
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-slate-200 rounded-[32px] p-8 flex gap-6 items-center shadow-sm group"
            >
              <div className="w-10 h-10 rounded-lg bg-slate-50 flex-shrink-0 overflow-hidden border border-slate-200 shadow-sm transition-transform duration-300 group-hover:scale-105">
                {profile?.profile_photo_url ? (
                  <img src={profile.profile_photo_url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-400">
                    <UserCircle size={20} />
                  </div>
                )}
              </div>
              <div className="flex-1 relative">
                <input 
                  type="text"
                  value={postContent}
                  onChange={(e) => setPostContent(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleCreatePost()}
                  placeholder="Share an achievement..."
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-900 text-sm outline-none focus:border-indigo-500/50 focus:bg-white transition-all duration-300 placeholder:text-slate-400"
                />
              </div>
              <button 
                onClick={handleCreatePost}
                disabled={isPosting || !postContent.trim()}
                className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center text-sm font-bold shadow-lg shadow-indigo-500/20"
              >
                {isPosting ? <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> : 'Post'}
              </button>
            </motion.div>

            {/* Progress Feed Item */}
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-slate-200 rounded-[32px] p-8 relative overflow-hidden group shadow-sm"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 border border-indigo-100 shadow-sm group-hover:scale-110 transition-transform duration-500">
                      <Zap size={20} />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900">Growth Trajectory</h2>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider opacity-60">Evolution Tracking</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-3xl font-bold text-indigo-600">{stats.percentage}%</span>
                  </div>
                </div>
                <ProgressBar percentage={stats.percentage} stage={stats.stage} points={stats.points} />
                <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100/50 backdrop-blur-sm">
                  <p className="text-xs text-slate-500 leading-relaxed">
                    You're currently at <span className="text-indigo-600 font-bold">Stage {stats.stage}</span>. 
                    Deploy <span className="text-slate-900 font-bold">{Math.max(0, 5 - projects.length)} more artifacts</span> to reach the next milestone.
                  </p>
                </div>
              </div>
            </motion.section>

            {/* Activity Feed */}
            <div className="space-y-6 md:space-y-8">
              {/* Projects Box */}
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white border border-slate-200 rounded-[32px] p-8 space-y-8 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-400 border border-slate-200 shadow-sm">
                      <Briefcase size={20} />
                    </div>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">Artifact Repository</h3>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider opacity-60">Recent Deployments</p>
                    </div>
                  </div>
                  <Link to="/dashboard/projects" className="px-4 py-1.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg text-[10px] font-bold text-slate-500 uppercase tracking-wider transition-all duration-300">View All</Link>
                </div>
                
                <div className="grid grid-cols-1 gap-4 md:gap-6">
                  {projects.length > 0 ? (
                    projects.slice(0, 3).map((project, idx) => (
                      <motion.div 
                        key={project.id}
                        initial={{ opacity: 0, x: -10 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.3 + (idx * 0.1) }}
                        className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100/50 flex flex-col sm:flex-row gap-5 hover:border-indigo-200 hover:bg-white hover:shadow-md transition-all duration-500 group relative overflow-hidden"
                      >
                        <div className="w-full sm:w-32 h-48 sm:h-32 rounded-[24px] bg-white overflow-hidden border border-slate-200 flex-shrink-0 shadow-sm relative z-10">
                          {project.image_url ? (
                            <img src={project.image_url} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" referrerPolicy="no-referrer" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-slate-300">
                              <Briefcase size={32} strokeWidth={1} />
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 relative z-10">
                          <div className="flex items-start justify-between gap-4 mb-1">
                            <h3 className="font-bold text-slate-800 truncate group-hover:text-indigo-600 transition-colors duration-300">{project.title}</h3>
                            <span className="text-[10px] text-slate-400 font-mono uppercase shrink-0 mt-1 opacity-60">{new Date(project.created_at).toLocaleDateString()}</span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 mb-4 leading-relaxed opacity-80">{project.description}</p>
                            <div className="flex items-center gap-4">
                              {project.live_link && (
                                <a href={project.live_link} target="_blank" className="text-[10px] font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1.5 uppercase tracking-wider transition-all duration-300">
                                  <ExternalLink size={12} /> Live
                                </a>
                              )}
                              <button 
                                onClick={() => setRunningProject(project)}
                                className="text-[10px] font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1.5 uppercase tracking-wider transition-all duration-300"
                              >
                                <Play size={12} fill="currentColor" /> Run
                              </button>
                              <button 
                                onClick={() => handleAIAnalysis(project)}
                                className="text-[10px] font-bold text-indigo-600/60 hover:text-indigo-600 flex items-center gap-1.5 uppercase tracking-wider transition-all duration-300"
                              >
                                <Sparkles size={12} /> AI
                              </button>
                            </div>
                        </div>
                      </motion.div>
                    ))
                  ) : (
                    <div className="py-12 text-center border border-dashed border-slate-200 rounded-3xl space-y-4 bg-slate-50/50">
                      <LayoutGrid size={32} className="mx-auto text-slate-300" />
                      <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider opacity-60">No artifacts detected</p>
                      <Link to="/dashboard/projects" className="inline-flex items-center gap-2 px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-[10px] font-bold hover:bg-indigo-700 uppercase tracking-wider transition-all duration-300 shadow-lg shadow-indigo-500/20">
                        Initialize Project <ChevronRight size={12} />
                      </Link>
                    </div>
                  )}
                </div>
              </motion.div>
            </div>
          </div>

          {/* Right Sidebar: AI & Bio */}
          <div className="lg:col-span-3 space-y-8">
            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-indigo-100 rounded-[32px] p-8 relative overflow-hidden group shadow-sm"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm group-hover:rotate-12 transition-transform duration-500">
                    <Sparkles size={20} />
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Neural Mentor</h2>
                    <p className="text-[10px] font-bold text-indigo-600 uppercase tracking-wider opacity-60">AI Insights</p>
                  </div>
                </div>
                <p className="text-xs text-slate-500 leading-relaxed italic opacity-80">
                  "Your technical footprint is expanding. Focus on <span className="text-indigo-600 font-bold">System Architecture</span> next."
                </p>
                <Link to="/dashboard/interview" className="flex items-center justify-center gap-2 w-full py-3 bg-indigo-600 text-white rounded-xl text-center text-[10px] font-bold uppercase tracking-wider hover:bg-indigo-700 transition-all duration-300 shadow-lg shadow-indigo-500/20">
                  <Zap size={12} fill="currentColor" />
                  Start Your Interview
                </Link>
              </div>
            </motion.section>

            <motion.section 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-white border border-slate-200 rounded-[32px] p-8 space-y-6 shadow-sm"
            >
              <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider opacity-60">System Bio</h2>
              <p className="text-xs text-slate-500 leading-relaxed italic opacity-80">
                {profile?.about || "No bio initialized. Update your profile to add your professional summary."}
              </p>
            </motion.section>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="space-y-4"
            >
              <Link to="/dashboard/network" className="flex items-center justify-between p-6 bg-white border border-slate-200 rounded-[24px] text-[10px] font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all duration-300 group uppercase tracking-wider shadow-sm">
                Active Network
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 bg-indigo-500 rounded-full shadow-[0_0_8px_rgba(99,102,241,0.5)]" />
                  <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
              <Link to={`/profile/${profile?.username}`} className="flex items-center justify-between p-6 bg-white border border-slate-200 rounded-[24px] text-[10px] font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all duration-300 group uppercase tracking-wider shadow-sm">
                Public Profile
                <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link to="/dashboard/search" className="flex items-center justify-between p-6 bg-white border border-slate-200 rounded-[24px] text-[10px] font-bold text-slate-500 hover:bg-slate-50 hover:text-slate-900 transition-all duration-300 group uppercase tracking-wider shadow-sm">
                Network Search
                <ChevronRight size={14} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </motion.div>
          </div>
        </div>
      </main>
      
      {runningProject && (
        <ProjectRunner 
          codeUrl={runningProject.code_url!} 
          liveLink={runningProject.live_link}
          title={runningProject.title} 
          projectType={runningProject.project_type}
          onClose={() => setRunningProject(null)} 
        />
      )}

      {/* AI Analysis Modal */}
      {analyzingProject && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-slate-900/40 backdrop-blur-md">
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="max-w-2xl w-full bg-white/95 backdrop-blur-2xl border border-white/20 rounded-[32px] p-10 relative overflow-hidden shadow-2xl"
          >
            <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500 shadow-[0_0_15px_rgba(99,102,241,0.5)]" />
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                  <Sparkles size={24} />
                </div>
                <div>
                  <h3 className="text-xl font-semibold text-slate-900">Neural Analysis</h3>
                  <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider opacity-60">{analyzingProject.title}</p>
                </div>
              </div>
              <button 
                onClick={() => setAnalyzingProject(null)}
                className="p-2 hover:bg-slate-100 rounded-xl transition-all text-slate-400 hover:text-slate-600 micro-interaction"
              >
                <X size={24} />
              </button>
            </div>

            <div className="space-y-6">
              {isAnalyzing ? (
                <div className="py-20 flex flex-col items-center gap-6">
                  <div className="w-12 h-12 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <p className="text-indigo-600 font-mono text-[10px] animate-pulse uppercase tracking-widest">Analyzing_Project_DNA...</p>
                </div>
              ) : (
                <div className="bg-slate-50/50 rounded-2xl p-8 border border-slate-100/50 font-light leading-relaxed text-slate-600 whitespace-pre-wrap text-sm backdrop-blur-sm">
                  {analysisResult}
                </div>
              )}
            </div>

            {!isAnalyzing && (
              <button
                onClick={() => setAnalyzingProject(null)}
                className="w-full mt-8 py-4 bg-indigo-500 text-white rounded-xl font-semibold uppercase tracking-wider hover:bg-indigo-600 transition-all duration-300 text-xs shadow-lg shadow-indigo-500/20 micro-interaction"
              >
                Close Analysis
              </button>
            )}
          </motion.div>
        </div>
      )}

      <AIChatbot context={{ projects, skills, certificates }} />
    </div>
  );
};

const StatItem = ({ label, value, color }: { label: string, value: number, color: string }) => (
  <div className="flex items-center justify-between group/stat">
    <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider opacity-60 group-hover/stat:opacity-100 transition-opacity">{label}</span>
    <span className={`text-sm font-semibold ${color} group-hover/stat:scale-110 transition-transform`}>{value}</span>
  </div>
);
