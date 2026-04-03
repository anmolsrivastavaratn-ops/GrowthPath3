import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase, isConfigured } from '../lib/supabase';
import { Profile, Project, Skill, Certificate, Post } from '../types';
import { calculateProgress } from '../utils/progress';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { useProfile } from '../hooks/useProfile';
import { useProjects } from '../hooks/useProjects';
import { useSkills } from '../hooks/useSkills';
import { useCertificates } from '../hooks/useCertificates';
import { useNetwork } from '../hooks/useNetwork';
import { 
  FileCode, 
  ExternalLink, 
  Mail, 
  Download, 
  Briefcase, 
  Award, 
  Code2, 
  User as UserIcon,
  ChevronRight,
  Play,
  UserPlus,
  UserCheck,
  MessageCircle,
  Zap,
  Sparkles,
  Globe,
  ArrowLeft,
  Github,
  Twitter,
  Linkedin
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ProjectRunner } from '../components/ProjectRunner';
import { SkillRadar } from '../components/SkillRadar';
import { ProfileService } from '../services/profileService';
import { PostService } from '../services/postService';

export const PublicProfile: React.FC = () => {
  const { username } = useParams<{ username: string }>();
  const { user: currentUser } = useAuth();
  const navigate = useNavigate();
  
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [runningProject, setRunningProject] = useState<Project | null>(null);
  const [analyzingProject, setAnalyzingProject] = useState<Project | null>(null);
  const [analysisResult, setAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const { projects, loading: projectsLoading } = useProjects(profile?.id);
  const { skills, loading: skillsLoading } = useSkills(profile?.id);
  const { certificates, loading: certsLoading } = useCertificates(profile?.id);
  const { isFollowing, stats: networkStats, toggleFollow } = useNetwork(profile?.id);

  // Calculate radar data
  const radarData = skills.reduce((acc: any[], skill) => {
    const category = skill.category || 'Other';
    const existing = acc.find(d => d.subject === category);
    if (existing) {
      existing.A += 20;
    } else {
      acc.push({ subject: category, A: 40, fullMark: 100 });
    }
    return acc;
  }, []);

  useEffect(() => {
    if (username) fetchPublicData();
  }, [username]);

  const fetchPublicData = async () => {
    try {
      setLoading(true);
      setError(false);

      if (!isConfigured) {
        // Mock data for demo mode
        const mockProfile: Profile = {
          id: 'demo-1',
          username: username || 'demouser',
          full_name: 'Demo User',
          headline: 'Full Stack Developer | AI Enthusiast',
          email: 'demo@growthpath.com',
          about: 'Passionate about building scalable web applications and exploring the potential of AI.',
          year: 2024,
          profile_photo_url: null,
          resume_url: null,
          created_at: new Date().toISOString()
        };
        setProfile(mockProfile);
        setLoading(false);
        return;
      }

      // 1. Fetch profile by username
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .maybeSingle();

      if (profileError || !profileData) {
        setError(true);
        setLoading(false);
        return;
      }

      setProfile(profileData);

      // 2. Fetch posts
      const postsData = await PostService.getPosts(10, currentUser?.id, profileData.id);
      setPosts(postsData);

    } catch (err) {
      console.error('Error fetching public data:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleAIAnalysis = async (project: Project) => {
    setAnalyzingProject(project);
    setIsAnalyzing(true);
    setAnalysisResult(null);

    try {
      // Simulate AI Analysis with a delay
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
        <div className="w-10 h-10 md:w-12 md:h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
      </div>
    </div>
  );

  if (error || !profile) return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-4 md:p-6 relative overflow-hidden">
      <div className="noise-overlay" />
      <div className="max-w-md w-full glass rounded-3xl md:rounded-[32px] p-8 md:p-12 text-center relative z-10">
        <div className="w-16 h-16 md:w-20 md:h-20 bg-slate-100 text-slate-300 rounded-2xl md:rounded-[2rem] flex items-center justify-center mx-auto mb-6 md:mb-8">
          <Globe size={32} className="md:w-10 md:h-10" />
        </div>
        <h1 className="text-2xl md:text-3xl font-display font-bold text-slate-900 mb-3 md:mb-4">Protocol_Not_Found</h1>
        <p className="text-sm md:text-base text-slate-500 mb-8 md:mb-10 leading-relaxed font-medium md:font-light">
          The requested student profile could not be located in the network.
        </p>
        <Link to="/" className="flex items-center justify-center gap-2 px-6 py-3 md:px-8 md:py-4 bg-accent text-white rounded-xl md:rounded-2xl font-bold hover:bg-accent/90 transition-all text-sm md:text-base">
          <ArrowLeft size={16} className="md:w-[18px] md:h-[18px]" />
          Return to Hub
        </Link>
      </div>
    </div>
  );

  const stats = calculateProgress(projects, skills, certificates);
  const skillCategories = ['Programming', 'Tools', 'Soft Skills'] as const;

  return (
    <div className="min-h-screen text-slate-900 pb-20 relative overflow-x-hidden font-sans">
      {/* Decorative Background Text */}
      <div className="fixed top-20 left-0 w-full overflow-hidden pointer-events-none select-none z-0 opacity-[0.05]">
        <h1 className="text-[25vw] font-display font-black leading-none uppercase whitespace-nowrap -ml-20 text-slate-900">
          {profile.username}
        </h1>
      </div>

      {/* Header Section */}
      <div className="w-full px-4 pt-4 md:px-6 md:pt-12 relative z-10">
        <div className="max-w-[1800px] mx-auto">
          <button 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 px-4 py-2 md:px-6 md:py-3 mb-6 md:mb-8 bg-white border border-slate-200 text-slate-500 hover:text-slate-900 hover:bg-slate-50 rounded-xl md:rounded-2xl text-xs md:text-sm font-bold shadow-sm transition-all group backdrop-blur-xl w-fit"
          >
            <ArrowLeft size={16} className="md:w-[18px] md:h-[18px] group-hover:-translate-x-1 transition-transform" />
            Back
          </button>

          {/* Hero Section - Editorial Style */}
          <div className="flex flex-col-reverse lg:grid lg:grid-cols-12 gap-6 md:gap-12 mb-8 md:mb-20 items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-4 md:space-y-8 w-full text-center lg:text-left"
            >
              <div className="space-y-2 md:space-y-4">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-1 md:gap-2 px-2.5 py-1 md:px-4 md:py-1.5 rounded-full bg-accent/10 border border-accent/20"
                >
                  <Sparkles size={10} className="md:w-3.5 md:h-3.5 text-accent" />
                  <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-accent">Student Protocol Active</span>
                </motion.div>
                <h1 className="text-2xl sm:text-3xl md:text-7xl font-display font-bold leading-[1.1] md:leading-[0.9] tracking-tighter text-slate-900">
                  {profile.full_name}
                </h1>
                <p className="text-xs sm:text-sm md:text-2xl text-slate-500 font-medium md:font-light max-w-2xl leading-relaxed mx-auto lg:mx-0">
                  {profile.headline}
                </p>
              </div>

              <div className="flex flex-wrap gap-2 md:gap-4 justify-center lg:justify-start">
                {currentUser?.id !== profile.id && (
                  <>
                    <button 
                      onClick={toggleFollow}
                      className={`px-4 py-2 md:px-10 md:py-5 rounded-lg md:rounded-2xl font-bold text-xs md:text-lg transition-all flex items-center gap-1.5 md:gap-3 ${
                        isFollowing 
                          ? 'bg-slate-100 border border-slate-200 text-slate-500 hover:bg-slate-200' 
                          : 'bg-accent text-white hover:bg-accent/90 shadow-lg md:shadow-2xl shadow-accent/40 scale-105 hover:scale-110'
                      }`}
                    >
                      {isFollowing ? <UserCheck size={14} className="md:w-6 md:h-6" /> : <UserPlus size={14} className="md:w-6 md:h-6" />}
                      {isFollowing ? 'Connected' : 'Connect Now'}
                    </button>
                    <button 
                      onClick={() => navigate(`/dashboard/messages?to=${profile.id}`)}
                      className="px-4 py-2 md:px-10 md:py-5 border-2 border-accent/30 text-accent rounded-lg md:rounded-2xl font-bold text-xs md:text-lg hover:bg-accent/10 transition-all flex items-center gap-1.5 md:gap-3 backdrop-blur-xl"
                    >
                      <Mail size={14} className="md:w-6 md:h-6" />
                      Message
                    </button>
                  </>
                )}
                {profile.resume_url && (
                  <a 
                    href={profile.resume_url} 
                    target="_blank" 
                    className="px-4 py-2 md:px-10 md:py-5 bg-white backdrop-blur-xl text-slate-900 rounded-lg md:rounded-2xl font-bold text-xs md:text-lg hover:bg-slate-50 transition-all flex items-center gap-1.5 md:gap-3 shadow-sm border border-slate-200"
                  >
                    <Download size={14} className="md:w-6 md:h-6" />
                    Resume
                  </a>
                )}
              </div>
            </motion.div>

            <motion.div 
              initial={{ opacity: 0, scale: 0.8, rotate: 5 }}
              animate={{ opacity: 1, scale: 1, rotate: 0 }}
              transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-4 relative w-full max-w-[160px] md:max-w-[400px] mx-auto mt-2 md:mt-0"
            >
              <div className="absolute inset-0 bg-accent/20 blur-[40px] md:blur-[120px] rounded-full animate-pulse" />
              <div className="relative aspect-square rounded-2xl md:rounded-[3rem] overflow-hidden border-2 md:border-8 border-slate-100 shadow-lg md:shadow-2xl group w-full mx-auto lg:ml-auto">
                {profile.profile_photo_url ? (
                  <img 
                    src={profile.profile_photo_url} 
                    alt={profile.full_name || ''} 
                    className="w-full h-full object-cover transition-all duration-700 scale-110 group-hover:scale-100" 
                    referrerPolicy="no-referrer" 
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-slate-50 text-slate-200">
                    <UserIcon size={40} className="md:w-[100px] md:h-[100px]" strokeWidth={1} />
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-slate-900/10 via-transparent to-transparent opacity-60" />
              </div>
              
              {/* Floating Stats */}
              <motion.div 
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -bottom-2 -left-2 md:-bottom-6 md:-left-6 glass p-2 md:p-6 rounded-xl md:rounded-3xl border border-slate-200 shadow-md md:shadow-xl"
              >
                <p className="text-sm md:text-4xl font-display font-bold text-accent leading-none">{networkStats.followers + networkStats.following}</p>
                <p className="text-[6px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 md:mt-1">Network</p>
              </motion.div>

              <motion.div 
                animate={{ y: [0, 5, 0] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute -top-2 -right-2 md:-top-6 md:-right-6 glass p-2 md:p-6 rounded-xl md:rounded-3xl border border-slate-200 shadow-md md:shadow-xl"
              >
                <p className="text-xs md:text-4xl font-display font-bold text-slate-900 leading-none">Cycle {profile.year}</p>
                <p className="text-[6px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-0.5 md:mt-1">Academic Rank</p>
              </motion.div>
            </motion.div>
          </div>

          {/* Content Grid - Bento Style */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 md:gap-8">
            {/* About & Activity */}
            <div className="lg:col-span-8 space-y-4 md:space-y-8">
              <motion.section 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="glass rounded-2xl md:rounded-[3rem] border border-slate-200 p-4 md:p-12 shadow-sm relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 md:w-64 md:h-64 bg-accent/5 blur-[30px] md:blur-[80px] -mr-12 -mt-12 md:-mr-32 md:-mt-32" />
                <h2 className="text-lg md:text-3xl font-display font-bold text-slate-900 mb-3 md:mb-8 flex items-center gap-2 md:gap-4">
                  <span className="w-6 md:w-12 h-1 bg-accent rounded-full" />
                  About Me
                </h2>
                <p className="text-xs md:text-xl text-slate-600 leading-relaxed whitespace-pre-wrap font-medium md:font-light">
                  {profile.about || "This student is currently architecting their professional narrative. Stay tuned for updates on their journey through the GrowthPath ecosystem."}
                </p>
              </motion.section>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
              >
                <SkillRadar data={radarData} />
              </motion.div>

              <section className="space-y-4 md:space-y-8">
                <div className="flex items-center justify-between px-1 md:px-4">
                  <h2 className="text-xl md:text-4xl font-display font-bold text-slate-900">Project Showcase</h2>
                  <div className="h-px flex-1 mx-3 md:mx-8 bg-slate-200" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                  {projects.map((project, idx) => (
                    <motion.div 
                      key={project.id}
                      initial={{ opacity: 0, y: 30 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      className="group bg-white rounded-2xl md:rounded-[3rem] border border-slate-200 overflow-hidden shadow-sm hover:border-accent/30 transition-all flex flex-col"
                    >
                      <div className="aspect-[16/10] bg-slate-100 overflow-hidden relative">
                        {project.image_url ? (
                          <img 
                            src={project.image_url} 
                            alt={project.title} 
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100" 
                            referrerPolicy="no-referrer" 
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-slate-200">
                            <Briefcase size={32} className="md:w-[80px] md:h-[80px]" strokeWidth={0.5} />
                          </div>
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3 md:bottom-6 md:left-6">
                          <h3 className="text-base md:text-2xl font-display font-bold text-white">{project.title}</h3>
                        </div>
                      </div>
                      <div className="p-4 md:p-8 flex-1 flex flex-col">
                        <p className="text-slate-500 text-[10px] md:text-sm leading-relaxed mb-3 md:mb-6 line-clamp-3 font-medium md:font-light">{project.description}</p>
                        
                        <div className="flex flex-wrap gap-1 md:gap-2 mb-4 md:mb-8">
                          {project.tech_stack?.split(',').map(tag => (
                            <span key={tag} className="text-[8px] md:text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 md:px-3 md:py-1.5 rounded-full border border-slate-200 uppercase tracking-wider">
                              {tag.trim()}
                            </span>
                          ))}
                        </div>

                        <div className="flex flex-wrap gap-1.5 md:gap-3 mt-auto">
                          {project.live_link && (
                            <a 
                              href={project.live_link} 
                              target="_blank" 
                              className="flex-1 min-w-[80px] md:min-w-[120px] py-2 md:py-4 bg-accent text-white text-center rounded-lg md:rounded-2xl text-[9px] md:text-xs font-bold hover:bg-accent/90 transition-all flex items-center justify-center gap-1 md:gap-2 shadow-sm"
                            >
                              <ExternalLink size={12} className="md:w-4 md:h-4" />
                              Deployment
                            </a>
                          )}
                          <button 
                            onClick={() => setRunningProject(project)}
                            className="flex-1 min-w-[80px] md:min-w-[120px] py-2 md:py-4 bg-slate-50 text-slate-600 text-center rounded-lg md:rounded-2xl text-[9px] md:text-xs font-bold hover:bg-slate-100 transition-all flex items-center justify-center gap-1 md:gap-2 border border-slate-200"
                          >
                            <Play size={12} className="md:w-4 md:h-4" fill="currentColor" />
                            Execute
                          </button>
                          <div className="flex gap-1.5 w-full sm:w-auto mt-1.5 sm:mt-0">
                            {project.code_url && (
                              <a 
                                href={project.code_url} 
                                target="_blank" 
                                className="flex-1 sm:flex-none p-2 md:p-4 bg-slate-50 text-slate-600 rounded-lg md:rounded-2xl hover:bg-slate-100 transition-all border border-slate-200 flex items-center justify-center"
                                title="Download Source"
                              >
                                <Download size={14} className="md:w-[18px] md:h-[18px]" />
                              </a>
                            )}
                            <button 
                              onClick={() => handleAIAnalysis(project)}
                              className="flex-1 sm:flex-none p-3 md:p-4 bg-accent/10 text-accent rounded-xl md:rounded-2xl hover:bg-accent/20 transition-all border border-accent/20 flex items-center justify-center"
                              title="AI Analysis"
                            >
                              <Sparkles size={16} className="md:w-[18px] md:h-[18px]" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>

              {/* Posts Section */}
              {posts.length > 0 && (
                <section className="space-y-4 md:space-y-8 mt-8 md:mt-16">
                  <div className="flex items-center justify-between px-1 md:px-4">
                    <h2 className="text-xl md:text-4xl font-display font-bold text-slate-900">Recent Activity</h2>
                    <div className="h-px flex-1 mx-3 md:mx-8 bg-slate-200" />
                  </div>
                  
                  <div className="space-y-3 md:space-y-6">
                    {posts.map((post, idx) => (
                      <motion.div 
                        key={post.id}
                        initial={{ opacity: 0, y: 30 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: idx * 0.1 }}
                        className="bg-white rounded-2xl md:rounded-[3rem] border border-slate-200 p-4 md:p-8 shadow-sm hover:border-accent/30 transition-all"
                      >
                        <div className="flex items-center gap-2 md:gap-4 mb-3 md:mb-6">
                          <div className="w-8 h-8 md:w-12 md:h-12 rounded-full overflow-hidden bg-slate-100 border border-slate-200">
                            {profile.profile_photo_url ? (
                              <img src={profile.profile_photo_url} alt={profile.full_name || 'User'} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-slate-400">
                                <UserIcon size={14} className="md:w-5 md:h-5" />
                              </div>
                            )}
                          </div>
                          <div>
                            <h4 className="font-bold text-xs md:text-base text-slate-900">{profile.full_name}</h4>
                            <p className="text-[9px] md:text-xs text-slate-500 font-medium">
                              {new Date(post.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                            </p>
                          </div>
                        </div>
                        
                        <p className="text-slate-700 text-xs md:text-base leading-relaxed mb-4 md:mb-6 whitespace-pre-wrap font-light">
                          {post.content}
                        </p>
                        
                        {post.image_url && (
                          <div className="rounded-xl md:rounded-2xl overflow-hidden border border-slate-200 mb-4 md:mb-6">
                            <img src={post.image_url} alt="Post attachment" className="w-full h-auto max-h-[300px] md:max-h-[400px] object-cover" referrerPolicy="no-referrer" />
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            {/* Sidebar - Stats & Skills */}
            <div className="lg:col-span-4 space-y-4 md:space-y-8">
              {/* Growth Status */}
              <motion.section 
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="glass rounded-2xl md:rounded-[3rem] border border-slate-200 p-4 md:p-10 shadow-sm relative overflow-hidden"
              >
                <div className="absolute -bottom-6 -left-6 md:-bottom-10 md:-left-10 w-16 h-16 md:w-32 md:h-32 bg-accent/10 rounded-full blur-xl md:blur-3xl" />
                <h3 className="text-[9px] md:text-xs font-bold text-slate-400 uppercase tracking-[0.2em] md:tracking-[0.3em] mb-4 md:mb-10">Neural Progression</h3>
                <div className="space-y-4 md:space-y-8">
                  <div className="flex justify-between items-end">
                    <div className="space-y-0.5 md:space-y-1">
                      <p className="text-3xl md:text-6xl font-display font-bold text-slate-900 leading-none">{stats.percentage}%</p>
                      <p className="text-[7px] md:text-[10px] font-bold text-accent uppercase tracking-widest">Evolution Index</p>
                    </div>
                    <div className="text-right">
                      <p className="text-lg md:text-2xl font-display font-bold text-slate-900">{stats.points}</p>
                      <p className="text-[7px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">XP Earned</p>
                    </div>
                  </div>
                  <div className="h-2 md:h-4 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200 p-0.5 md:p-1">
                    <motion.div 
                      initial={{ width: 0 }}
                      whileInView={{ width: `${stats.percentage}%` }}
                      viewport={{ once: true }}
                      transition={{ duration: 1.5, ease: "easeOut" }}
                      className="h-full bg-accent rounded-full shadow-sm"
                    />
                  </div>
                  <div className="p-2 md:p-4 bg-accent/5 rounded-lg md:rounded-2xl border border-accent/10">
                    <p className="text-slate-600 text-[10px] md:text-sm leading-relaxed font-light">
                      Currently operating at the <span className="font-bold text-accent uppercase tracking-wider">{stats.stage}</span> protocol level.
                    </p>
                  </div>
                </div>
              </motion.section>

              {/* Skills Matrix */}
              <motion.section 
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="glass rounded-2xl md:rounded-[3rem] border border-slate-200 p-4 md:p-10 shadow-sm"
              >
                <h3 className="text-[9px] md:text-xs font-bold text-slate-400 uppercase tracking-[0.2em] md:tracking-[0.3em] mb-4 md:mb-10">Skill Matrix</h3>
                <div className="space-y-4 md:space-y-10">
                  {skillCategories.map(cat => {
                    const catSkills = skills.filter(s => s.category === cat);
                    if (catSkills.length === 0) return null;
                    return (
                      <div key={cat} className="space-y-2 md:space-y-4">
                        <h4 className="text-[8px] md:text-[10px] font-bold text-slate-400 uppercase tracking-[0.15em] md:tracking-[0.2em] flex items-center gap-1.5 md:gap-3">
                          {cat}
                          <span className="h-px flex-1 bg-slate-100" />
                        </h4>
                        <div className="flex flex-wrap gap-1 md:gap-2">
                          {catSkills.map(skill => (
                            <span key={skill.id} className="px-2 py-1 md:px-4 md:py-2 bg-slate-50 border border-slate-200 text-slate-600 rounded-lg md:rounded-2xl text-[9px] md:text-xs font-medium hover:bg-accent/10 hover:text-accent hover:border-accent/30 transition-all cursor-default">
                              {skill.skill_name}
                            </span>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </motion.section>

              {/* Certifications */}
              <motion.section 
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
                className="glass rounded-2xl md:rounded-[3rem] border border-slate-200 p-4 md:p-10 shadow-sm"
              >
                <h3 className="text-[9px] md:text-xs font-bold text-slate-400 uppercase tracking-[0.2em] md:tracking-[0.3em] mb-4 md:mb-10">Verified Credentials</h3>
                <div className="space-y-3 md:space-y-6">
                  {certificates.map(cert => (
                    <div key={cert.id} className="flex flex-col gap-2 md:gap-4 group">
                      <div className="flex gap-2 md:gap-4 items-start">
                        <div className="w-8 h-8 md:w-14 md:h-14 rounded-lg md:rounded-2xl bg-slate-50 border border-slate-200 flex-shrink-0 flex items-center justify-center text-slate-300 group-hover:text-accent group-hover:bg-accent/10 group-hover:border-accent/30 transition-all duration-500 overflow-hidden">
                          {cert.certificate_url ? (
                            <img src={cert.certificate_url} alt={cert.title} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                          ) : (
                            <Award size={16} className="md:w-7 md:h-7" strokeWidth={1.5} />
                          )}
                        </div>
                        <div className="space-y-0.5 md:space-y-1">
                          <h4 className="font-bold text-slate-900 text-xs md:text-base leading-tight group-hover:text-accent transition-colors">{cert.title}</h4>
                          <p className="text-[9px] md:text-xs text-slate-500 font-medium">{cert.issuer}</p>
                          <p className="text-[7px] md:text-[10px] text-slate-300 font-mono uppercase">{new Date(cert.issue_date).getFullYear()}</p>
                        </div>
                      </div>
                      {cert.certificate_url && (
                        <div className="w-full rounded-lg md:rounded-2xl overflow-hidden border border-slate-200 mt-1 md:mt-2">
                          <img src={cert.certificate_url} alt={cert.title} className="w-full h-auto object-cover hover:scale-105 transition-transform duration-500" referrerPolicy="no-referrer" />
                        </div>
                      )}
                    </div>
                  ))}
                  {certificates.length === 0 && (
                    <div className="text-center py-4 md:py-10 border-2 border-dashed border-slate-100 rounded-xl md:rounded-[2rem]">
                      <p className="text-[7px] md:text-[10px] text-slate-300 font-mono uppercase tracking-widest">No_Credentials_Logged</p>
                    </div>
                  )}
                </div>
              </motion.section>
            </div>
          </div>
        </div>
      </div>

      {runningProject && (
        <ProjectRunner 
          codeUrl={runningProject.code_url} 
          liveLink={runningProject.live_link}
          title={runningProject.title} 
          projectType={runningProject.project_type}
          onClose={() => setRunningProject(null)} 
        />
      )}

      {/* AI Analysis Modal */}
      <AnimatePresence>
        {analyzingProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-3 md:p-6 bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="max-w-2xl w-full glass rounded-2xl md:rounded-[3rem] border border-slate-200 p-4 md:p-10 relative overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <div className="absolute top-0 left-0 w-full h-1 md:h-2 bg-accent" />
              <div className="flex items-center justify-between mb-4 md:mb-8">
                <div className="flex items-center gap-2 md:gap-4">
                  <div className="w-8 h-8 md:w-12 md:h-12 bg-accent/10 rounded-lg md:rounded-2xl flex items-center justify-center text-accent">
                    <Sparkles size={16} className="md:w-6 md:h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg md:text-2xl font-display font-bold text-slate-900">Neural Analysis</h3>
                    <p className="text-[7px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">{analyzingProject.title}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setAnalyzingProject(null)}
                  className="p-1.5 md:p-2 hover:bg-slate-50 rounded-lg md:rounded-xl transition-all text-slate-400"
                >
                  <ArrowLeft size={16} className="md:w-6 md:h-6 rotate-90" />
                </button>
              </div>

              <div className="space-y-3 md:space-y-6">
                {isAnalyzing ? (
                  <div className="py-8 md:py-20 flex flex-col items-center gap-3 md:gap-6">
                    <div className="w-8 h-8 md:w-16 md:h-16 border-4 border-accent border-t-transparent rounded-full animate-spin" />
                    <p className="text-accent font-mono text-[10px] md:text-sm animate-pulse uppercase tracking-[0.2em] md:tracking-[0.3em]">Analyzing_Project_DNA...</p>
                  </div>
                ) : (
                  <div className="prose prose-slate max-w-none prose-sm md:prose-base">
                    <div className="bg-slate-50 rounded-xl md:rounded-3xl p-4 md:p-8 border border-slate-200 font-medium md:font-light leading-relaxed text-slate-700 whitespace-pre-wrap text-xs md:text-base">
                      {analysisResult}
                    </div>
                  </div>
                )}
              </div>

              {!isAnalyzing && (
                <button
                  onClick={() => setAnalyzingProject(null)}
                  className="w-full mt-4 md:mt-8 py-3 md:py-5 bg-accent text-white rounded-lg md:rounded-2xl font-bold uppercase tracking-widest hover:bg-accent/90 transition-all text-[10px] md:text-sm"
                >
                  Close Analysis
                </button>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer Branding */}
      <div className="mt-12 md:mt-40 py-8 md:py-20 border-t border-slate-200 text-center relative z-10">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <div className="flex flex-col items-center gap-3 md:gap-6">
            <div className="flex items-center justify-center gap-1.5 md:gap-3">
              <div className="w-6 h-6 md:w-10 md:h-10 bg-accent rounded-lg md:rounded-2xl flex items-center justify-center text-white shadow-sm">
                <Zap size={12} className="md:w-5 md:h-5" fill="currentColor" />
              </div>
              <span className="font-display font-bold text-lg md:text-3xl text-slate-900 tracking-tighter">GrowthPath</span>
            </div>
            <p className="text-slate-400 text-[8px] md:text-sm font-mono uppercase tracking-[0.15em] md:tracking-[0.4em]">Architecting_The_Next_Generation</p>
            <div className="flex gap-4 md:gap-8 mt-1 md:mt-4">
              <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors"><Github size={14} className="md:w-5 md:h-5" /></a>
              <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors"><Twitter size={14} className="md:w-5 md:h-5" /></a>
              <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors"><Linkedin size={14} className="md:w-5 md:h-5" /></a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
