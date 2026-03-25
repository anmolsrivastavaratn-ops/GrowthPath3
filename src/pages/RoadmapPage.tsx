/// <reference types="vite/client" />
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ROADMAPS, RoadmapPath } from '../constants/roadmaps';
import { 
  ChevronRight, 
  CheckCircle2, 
  Circle, 
  ArrowLeft, 
  Trophy, 
  Lightbulb,
  Rocket,
  ExternalLink,
  Video,
  Sparkles,
  Zap,
  Target,
  Award,
  ShieldCheck
} from 'lucide-react';
import { AIChatbot } from '../components/AIChatbot';
import { useNavigate } from 'react-router-dom';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Project, Skill, Certificate } from '../types';
import { ThreeDCard } from '../components/ThreeDCard';
import { cn } from '../utils/cn';

export const RoadmapPage: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [selectedPath, setSelectedPath] = useState<RoadmapPath | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [skills, setSkills] = useState<Skill[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!isConfigured) {
      // Demo Mode: Load mock data
      setProjects([
        { id: '1', title: 'E-commerce Platform', description: 'A full-stack e-commerce solution', tech_stack: 'React, Node.js, MongoDB', user_id: 'demo', code_url: null, live_link: null, image_url: null, project_type: 'web_dynamic', created_at: new Date().toISOString() },
        { id: '2', title: 'Weather App', description: 'Real-time weather tracking', tech_stack: 'React, OpenWeather API', user_id: 'demo', code_url: null, live_link: null, image_url: null, project_type: 'web_static', created_at: new Date().toISOString() }
      ] as Project[]);
      setSkills([
        { id: '1', skill_name: 'React', category: 'Programming', user_id: 'demo', created_at: new Date().toISOString() },
        { id: '2', skill_name: 'TypeScript', category: 'Programming', user_id: 'demo', created_at: new Date().toISOString() }
      ] as Skill[]);
      setCertificates([
        { id: '1', title: 'AWS Certified Developer', issuer: 'Amazon Web Services', issue_date: '2023-05-15', user_id: 'demo', certificate_url: null, created_at: new Date().toISOString() }
      ] as Certificate[]);
      return;
    }

    if (!user) return;
    const [proj, sk, cert] = await Promise.all([
      supabase.from('projects').select('*').eq('user_id', user.id),
      supabase.from('skills').select('*').eq('user_id', user.id),
      supabase.from('certificates').select('*').eq('user_id', user.id),
    ]);
    setProjects(proj.data || []);
    setSkills(sk.data || []);
    setCertificates(cert.data || []);
  };

  return (
    <div className="min-h-screen text-slate-900 p-4 md:p-8 lg:p-12 relative overflow-x-hidden bg-bg font-sans">
      {/* Subtle Background Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <AnimatePresence mode="wait">
        {!selectedPath ? (
          <motion.div
            key="selection"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="max-w-6xl mx-auto space-y-16 relative z-10"
          >
            <div className="text-center space-y-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 rounded-full text-indigo-600 text-xs font-bold uppercase tracking-widest mb-4"
              >
                <Sparkles size={14} />
                Career Trajectories
              </motion.div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight text-slate-900">Growth_Protocols</h1>
              <p className="text-slate-500 max-w-2xl mx-auto text-lg font-light leading-relaxed">
                Select your career trajectory and initialize a structured roadmap of skills to master and projects to build.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
              {ROADMAPS.map((path) => (
                <ThreeDCard key={path.id}>
                  <motion.button
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={() => setSelectedPath(path)}
                    className="bg-white/80 backdrop-blur-xl border border-slate-200/60 p-10 text-left group flex flex-col h-full relative overflow-hidden rounded-[40px] premium-shadow hover:border-indigo-500/30 transition-all w-full"
                  >
                    {/* Card Background Glow */}
                    <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 group-hover:bg-indigo-500/10 transition-colors" />
                    
                    <div className={`w-20 h-20 ${path.color} rounded-[2rem] flex items-center justify-center text-white mb-8 shadow-lg group-hover:rotate-6 transition-transform duration-500 relative z-10`}>
                      <path.icon size={36} />
                    </div>
                    <h3 className="text-3xl font-bold text-slate-900 mb-4 relative z-10 group-hover:text-indigo-600 transition-colors">{path.title}</h3>
                    <p className="text-slate-500 text-sm leading-relaxed mb-10 flex-1 font-light relative z-10">
                      {path.description}
                    </p>
                    <div className="flex items-center gap-3 text-indigo-600 font-bold text-xs uppercase tracking-widest relative z-10 group-hover:translate-x-2 transition-transform">
                      Initialize_Journey
                      <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform duration-300" />
                    </div>
                  </motion.button>
                </ThreeDCard>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="details"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="max-w-7xl mx-auto space-y-16 relative z-10"
          >
            <motion.button
              whileHover={{ x: -5 }}
              onClick={() => setSelectedPath(null)}
              className="flex items-center gap-3 text-slate-400 hover:text-slate-900 transition-colors text-xs font-bold uppercase tracking-widest"
            >
              <ArrowLeft size={18} />
              Return_to_Selection
            </motion.button>

            <div className="flex flex-col lg:flex-row gap-12 items-start justify-between">
              <div className="flex flex-col md:flex-row gap-10 items-start">
                <div className={`w-32 h-32 ${selectedPath.color} rounded-[2.5rem] flex items-center justify-center text-white shadow-xl flex-shrink-0 relative overflow-hidden group`}>
                  <selectedPath.icon size={56} className="relative z-10 group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div className="space-y-4">
                  <div className="flex items-center gap-2">
                    <ShieldCheck size={16} className="text-indigo-500" />
                    <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Verified Protocol</span>
                  </div>
                  <h1 className="text-6xl font-bold text-slate-900 tracking-tight">{selectedPath.title}</h1>
                  <p className="text-slate-500 text-xl max-w-3xl font-light leading-relaxed">{selectedPath.description}</p>
                </div>
              </div>

              <motion.button
                whileHover={{ scale: 1.05, translateY: -4 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => navigate(`/dashboard/interview?roadmapId=${selectedPath.id}`)}
                className="flex items-center gap-4 px-10 py-6 bg-indigo-500 text-white rounded-[2rem] font-bold hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-500/20 group whitespace-nowrap"
              >
                <Video size={24} className="group-hover:rotate-12 transition-transform" />
                <span className="uppercase tracking-widest text-sm">Start_AI_Interview</span>
              </motion.button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-16">
              {/* Skill Roadmap */}
              <div className="lg:col-span-2 space-y-12">
                <div className="flex items-center gap-4 mb-12">
                  <div className="w-12 h-12 bg-white/80 backdrop-blur-xl border border-slate-200/60 text-indigo-600 rounded-2xl flex items-center justify-center premium-shadow">
                    <Target size={24} />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900">Skill_Roadmap</h2>
                </div>

                <div className="space-y-16 relative before:absolute before:left-[23px] before:top-12 before:bottom-12 before:w-[2px] before:bg-slate-200 before:rounded-full">
                  {selectedPath.skills.map((step, idx) => (
                    <div key={idx} className="relative pl-16 group">
                      <div className="absolute left-0 top-0 w-12 h-12 bg-white border border-slate-200 rounded-2xl flex items-center justify-center z-10 shadow-lg group-hover:scale-110 group-hover:border-indigo-500/50 transition-all duration-500">
                        <span className="text-indigo-600 font-bold text-sm">{String(idx + 1).padStart(2, '0')}</span>
                      </div>
                      <motion.div 
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="bg-white/80 backdrop-blur-xl border border-slate-200/60 p-12 space-y-8 relative overflow-hidden rounded-[40px] premium-shadow group-hover:border-indigo-500/20 transition-all"
                      >
                        <div className="relative z-10">
                          <h3 className="text-3xl font-bold text-slate-900 mb-4 group-hover:text-indigo-600 transition-colors">{step.title}</h3>
                          <p className="text-slate-500 text-lg leading-relaxed font-light">{step.description}</p>
                          <div className="flex flex-wrap gap-3 pt-8">
                            {step.skills.map((skill, sIdx) => (
                              <motion.span 
                                key={sIdx}
                                whileHover={{ scale: 1.05, y: -2 }}
                                className="px-5 py-2.5 bg-slate-50 text-slate-600 rounded-xl text-xs font-bold uppercase tracking-widest border border-slate-200 hover:border-indigo-500/30 hover:text-indigo-600 transition-all cursor-default"
                              >
                                {skill}
                              </motion.span>
                            ))}
                          </div>

                          {step.resources && step.resources.length > 0 && (
                            <div className="pt-10 mt-10 border-t border-slate-100">
                              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.3em] mb-6">Curated_Resources</p>
                              <div className="flex flex-wrap gap-5">
                                {step.resources.map((res, rIdx) => (
                                  <motion.a 
                                    key={rIdx}
                                    whileHover={{ scale: 1.05, y: -2 }}
                                    whileTap={{ scale: 0.95 }}
                                    href={res.url}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="flex items-center gap-3 px-5 py-3 bg-white text-indigo-600 rounded-xl text-xs font-bold hover:bg-indigo-500 hover:text-white transition-all group/link border border-indigo-200 shadow-sm"
                                  >
                                    <ExternalLink size={14} className="group-hover/link:scale-110 transition-transform" />
                                    <span className="uppercase tracking-widest">{res.name}</span>
                                  </motion.a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      </motion.div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Project Roadmap */}
              <div className="space-y-12">
                <div className="flex items-center gap-4 mb-12">
                  <div className="w-12 h-12 bg-white/80 backdrop-blur-xl border border-slate-200/60 text-blue-600 rounded-2xl flex items-center justify-center premium-shadow">
                    <Trophy size={24} />
                  </div>
                  <h2 className="text-3xl font-bold text-slate-900">Milestones</h2>
                </div>

                <div className="space-y-8">
                  {selectedPath.projects.map((project, idx) => (
                    <motion.div 
                      key={idx} 
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: idx * 0.1 }}
                      whileHover={{ x: 10, scale: 1.02 }}
                      className="bg-white/80 backdrop-blur-xl border border-slate-200/60 p-8 space-y-4 group hover:border-indigo-200 transition-all rounded-[32px] premium-shadow cursor-default"
                    >
                      <div className="flex justify-between items-start">
                        <span className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-widest ${
                          project.difficulty === 'Beginner' ? 'bg-blue-50 text-blue-600' :
                          project.difficulty === 'Intermediate' ? 'bg-indigo-50 text-indigo-600' :
                          'bg-rose-50 text-rose-600'
                        }`}>
                          {project.difficulty}
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">{project.title}</h3>
                      <p className="text-slate-500 text-xs leading-relaxed font-light">{project.description}</p>
                    </motion.div>
                  ))}
                </div>

                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="bg-white/80 backdrop-blur-xl p-10 rounded-[2.5rem] border border-indigo-100 space-y-6 relative overflow-hidden premium-shadow"
                >
                  <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 blur-2xl rounded-full -translate-y-1/2 translate-x-1/2" />
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                    <Sparkles className="text-indigo-600" size={24} />
                  </div>
                  <h3 className="text-2xl font-bold text-slate-900">Pro_Protocol</h3>
                  <p className="text-slate-500 text-sm leading-relaxed font-light">
                    Don't just follow the roadmap. Try to build something unique at each step to truly understand the concepts and initialize your professional legacy.
                  </p>
                </motion.div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      
      <AIChatbot context={{ projects, skills, certificates }} />
    </div>
  );
};
