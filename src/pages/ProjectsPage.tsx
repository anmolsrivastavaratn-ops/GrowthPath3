/// <reference types="vite/client" />
import React, { useState, useEffect } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Project } from '../types';
import { toast } from 'react-hot-toast';
import { uploadFile } from '../services/storage';
import { Plus, Trash2, ExternalLink, Code, Pencil, Briefcase, Camera, Image as ImageIcon, FileCode, Download, CheckCircle2, Play, Sparkles, X, Loader2, Zap, ArrowRight } from 'lucide-react';
import { ProjectRunner } from '../components/ProjectRunner';
import { GoogleGenAI } from '@google/genai';
import { motion, AnimatePresence } from 'motion/react';

import { ThreeDCard } from '../components/ThreeDCard';
import { cn } from '../utils/cn';

// Lazy-initialize AI client to prevent crash when API key is missing
let _ai: InstanceType<typeof GoogleGenAI> | null = null;
function getAI() {
  const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
  if (!apiKey) return null;
  if (!_ai) _ai = new GoogleGenAI({ apiKey });
  return _ai;
}

export const ProjectsPage: React.FC = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadingCode, setUploadingCode] = useState(false);
  const [runningProject, setRunningProject] = useState<Project | null>(null);
  const [explainingProject, setExplainingProject] = useState<Project | null>(null);
  const [explanation, setExplanation] = useState('');
  const [isExplaining, setIsExplaining] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    tech_stack: '',
    code_url: '',
    live_link: '',
    image_url: '',
    project_type: 'web_static' as Project['project_type']
  });

  useEffect(() => {
    if (user) fetchProjects();
  }, [user]);

  const fetchProjects = async () => {
    if (!isConfigured) {
      // Demo Mode: Load mock projects
      setProjects([
        {
          id: '1',
          user_id: user?.id || 'demo',
          title: 'AI Portfolio Builder',
          description: 'A platform that uses AI to help students build professional portfolios.',
          tech_stack: 'React, Tailwind, Supabase, Gemini AI',
          image_url: 'https://picsum.photos/seed/portfolio/800/600',
          created_at: new Date().toISOString(),
          project_type: 'web_dynamic',
          live_link: 'https://example.com',
          code_url: 'https://example.com/code.zip'
        },
        {
          id: '2',
          user_id: user?.id || 'demo',
          title: 'Neural Network Visualizer',
          description: 'Interactive visualization of neural network layers and activations.',
          tech_stack: 'TypeScript, D3.js, Canvas',
          image_url: 'https://picsum.photos/seed/neural/800/600',
          created_at: new Date().toISOString(),
          project_type: 'data_science',
          live_link: 'https://example.com',
          code_url: 'https://example.com/code.zip'
        }
      ] as Project[]);
      setLoading(false);
      return;
    }

    const { data } = await supabase.from('projects').select('*').eq('user_id', user?.id).order('created_at', { ascending: false });
    setProjects(data || []);
    setLoading(false);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) return toast.error('Max size 2MB');

    if (!isConfigured) {
      setFormData(prev => ({ ...prev, image_url: URL.createObjectURL(file) }));
      toast.success('Image uploaded! (Demo Mode)');
      return;
    }

    setUploading(true);
    const path = `${user?.id}/projects/${Date.now()}-${file.name}`;
    const url = await uploadFile('growthpath', path, file);
    if (url) {
      setFormData(prev => ({ ...prev, image_url: url }));
      toast.success('Image uploaded!');
    }
    setUploading(false);
  };

  const handleCodeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) return toast.error('Max size 10MB');

    if (!isConfigured) {
      setFormData(prev => ({ ...prev, code_url: '#' }));
      toast.success('Code uploaded successfully! (Demo Mode)');
      return;
    }

    setUploadingCode(true);
    const path = `${user?.id}/code/${Date.now()}-${file.name}`;
    const url = await uploadFile('growthpath', path, file);
    if (url) {
      setFormData(prev => ({ ...prev, code_url: url }));
      toast.success('Code uploaded successfully!');
    }
    setUploadingCode(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured) {
      if (editingProject) {
        setProjects(prev => prev.map(p => p.id === editingProject.id ? { ...p, ...formData } : p));
        toast.success('Project updated! (Demo Mode)');
      } else {
        const newProject: Project = {
          id: Math.random().toString(),
          user_id: user?.id || 'demo',
          ...formData,
          created_at: new Date().toISOString()
        };
        setProjects(prev => [newProject, ...prev]);
        toast.success('Project added! (Demo Mode)');
      }
      handleClose();
      return;
    }

    if (editingProject) {
      const { error } = await supabase.from('projects').update(formData).eq('id', editingProject.id);
      if (error) toast.error(error.message);
      else {
        toast.success('Project updated!');
        fetchProjects();
        handleClose();
      }
    } else {
      const { error } = await supabase.from('projects').insert({ ...formData, user_id: user?.id });
      if (error) toast.error(error.message);
      else {
        toast.success('Project added!');
        fetchProjects();
        handleClose();
      }
    }
  };

  const handleDelete = async () => {
    if (!projectToDelete) return;
    
    if (!isConfigured) {
      setProjects(prev => prev.filter(p => p.id !== projectToDelete));
      toast.success('Project deleted (Demo Mode)');
      setProjectToDelete(null);
      return;
    }

    const loadingToast = toast.loading('Deleting project...');
    try {
      const { error } = await supabase
        .from('projects')
        .delete()
        .eq('id', projectToDelete)
        .eq('user_id', user?.id);
        
      if (error) throw error;
      
      toast.success('Project deleted', { id: loadingToast });
      setProjectToDelete(null);
      fetchProjects();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error.message || 'Failed to delete project.', { id: loadingToast });
    }
  };

  const handleEdit = (project: Project) => {
    setEditingProject(project);
    setFormData({
      title: project.title,
      description: project.description,
      tech_stack: project.tech_stack || '',
      code_url: project.code_url || '',
      live_link: project.live_link || '',
      image_url: project.image_url || '',
      project_type: project.project_type || 'web_static'
    });
    setShowModal(true);
  };

  const handleClose = () => {
    setShowModal(false);
    setEditingProject(null);
    setFormData({ title: '', description: '', tech_stack: '', code_url: '', live_link: '', image_url: '', project_type: 'web_static' });
  };

  const handleExplainProject = async (project: Project) => {
    setExplainingProject(project);
    setIsExplaining(true);
    setExplanation('');

    try {
      const aiClient = getAI();
      if (!aiClient) {
        setExplanation('**AI Analysis (Demo Mode)**\n\n> API key not configured. In production, this would provide a detailed AI-powered breakdown of your project architecture.\n\n**Project:** ' + project.title + '\n**Stack:** ' + project.tech_stack + '\n\nTo enable real AI analysis, add `VITE_GEMINI_API_KEY` to your `.env` file.');
        return;
      }
      const response = await aiClient.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `You are an expert software engineering teacher. Explain the following project in detail, focusing on the architecture, tech stack, and how it was built. 
        Act like a mentor explaining to a student. Break it down into:
        1. Core Concept
        2. Tech Stack breakdown (why these tools?)
        3. Step-by-step build process (Logic flow)
        4. Key challenges and how to solve them.
        
        Project Title: ${project.title}
        Description: ${project.description}
        Tech Stack: ${project.tech_stack}
        
        Format the response in clean Markdown.`,
      });

      setExplanation(response.text || 'Could not generate explanation.');
    } catch (error) {
      console.error('AI Error:', error);
      toast.error('Failed to generate AI explanation');
      setExplanation('Sorry, I encountered an error while trying to explain this project.');
    } finally {
      setIsExplaining(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-bg font-sans">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Projects</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg pt-12 pb-24 px-4 relative overflow-x-hidden font-sans text-slate-600">
      <div className="max-w-6xl mx-auto space-y-10 relative z-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight gradient-text">Projects</h1>
            <p className="text-slate-500 text-base mt-2 opacity-80">Document and showcase your technical evolution.</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-8 py-3.5 bg-indigo-500 text-white rounded-full font-semibold hover:bg-indigo-600 transition-all duration-300 shadow-lg shadow-indigo-500/20 group micro-interaction"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-500" />
            Add Project
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <ThreeDCard key={project.id}>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white/80 backdrop-blur-xl border border-white/20 rounded-[32px] flex flex-col h-full overflow-hidden group premium-shadow relative"
              >
                <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                
                <div className="relative aspect-[16/10] bg-slate-50 overflow-hidden border-b border-slate-100/50">
                  {project.image_url ? (
                    <img 
                      src={project.image_url} 
                      alt={project.title} 
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 opacity-90 group-hover:opacity-100"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300">
                      <ImageIcon size={48} strokeWidth={1} />
                    </div>
                  )}
                  <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 z-20">
                    <button 
                      onClick={(e) => { e.preventDefault(); setProjectToDelete(project.id); }}
                      className="w-10 h-10 bg-white/90 backdrop-blur-md text-red-500 rounded-2xl flex items-center justify-center hover:bg-red-50 transition-all border border-slate-200 shadow-lg micro-interaction"
                    >
                      <Trash2 size={18} />
                    </button>
                    <button 
                      onClick={(e) => { e.preventDefault(); handleEdit(project); }}
                      className="w-10 h-10 bg-white/90 backdrop-blur-md text-slate-600 rounded-2xl flex items-center justify-center hover:bg-slate-50 transition-all border border-slate-200 shadow-lg micro-interaction"
                    >
                      <Pencil size={18} />
                    </button>
                  </div>
                </div>
                
                <div className="p-8 flex-1 flex flex-col relative z-10">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-900 mb-3 group-hover:text-indigo-600 transition-colors duration-300">{project.title}</h3>
                    <p className="text-slate-500 text-sm line-clamp-2 leading-relaxed mb-6 opacity-80">
                      {project.description || 'No description provided.'}
                    </p>
                    
                    <div className="flex flex-wrap gap-2 mb-8">
                      {project.tech_stack?.split(',').map(tag => (
                        <span key={tag} className="px-3 py-1 bg-slate-50/50 text-slate-500 rounded-full border border-slate-100/50 text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm">
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-3 pt-6 border-t border-slate-100/50">
                    {project.live_link && (
                      <a 
                        href={project.live_link} 
                        target="_blank" 
                        className="w-full py-3.5 bg-indigo-50 text-indigo-600 text-center rounded-2xl text-sm font-bold hover:bg-indigo-100 transition-all duration-300 flex items-center justify-center gap-2 border border-indigo-100 shadow-sm micro-interaction"
                      >
                        <ExternalLink size={18} />
                        Live Demo
                      </a>
                    )}
                    
                    {project.code_url && (
                      <div className="flex gap-3">
                        <button 
                          onClick={() => setRunningProject(project)}
                          className="flex-1 py-3.5 bg-slate-900 text-white text-center rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all duration-300 flex items-center justify-center gap-2 shadow-lg shadow-slate-900/20 micro-interaction"
                        >
                          <Play size={18} fill="currentColor" />
                          Run Live
                        </button>
                        <a 
                          href={project.code_url} 
                          target="_blank" 
                          className="w-12 h-12 bg-slate-50/50 border border-slate-100/50 rounded-2xl flex items-center justify-center text-slate-400 hover:text-slate-900 hover:border-slate-200 transition-all duration-300 micro-interaction"
                          title="Download Source"
                        >
                          <Download size={20} />
                        </a>
                      </div>
                    )}

                    {!project.live_link && !project.code_url && (
                      <div className="py-3 bg-slate-50/50 text-slate-400 text-center rounded-2xl text-[10px] font-bold uppercase tracking-wider border border-slate-100/50 opacity-60">
                        No Links Available
                      </div>
                    )}

                    <button 
                      onClick={() => handleExplainProject(project)}
                      className="w-full py-3.5 bg-slate-50/50 text-slate-500 text-center rounded-2xl text-sm font-bold hover:bg-slate-100 hover:text-slate-900 transition-all duration-300 flex items-center justify-center gap-2 border border-slate-100/50 micro-interaction"
                    >
                      <Sparkles size={18} className="text-indigo-500" />
                      AI Analysis
                    </button>
                  </div>
                </div>
              </motion.div>
            </ThreeDCard>
          ))}
        </div>

        {projects.length === 0 && (
          <div className="text-center py-32 bg-white/80 backdrop-blur-xl rounded-[32px] border border-dashed border-slate-200 premium-shadow">
            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-slate-100">
              <Briefcase size={32} className="text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No projects added yet</h3>
            <p className="text-slate-500 text-base max-w-xs mx-auto opacity-80">Add your first project to showcase your technical skills and growth.</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {runningProject && (
          <ProjectRunner 
            codeUrl={runningProject.code_url!} 
            title={runningProject.title} 
            projectType={runningProject.project_type}
            onClose={() => setRunningProject(null)} 
          />
        )}

        {/* AI Explanation Modal */}
        {explainingProject && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[160]">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/20 rounded-[32px] w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col shadow-2xl"
            >
              <div className="p-8 border-b border-slate-100/50 flex justify-between items-center bg-white/50">
                <div className="flex items-center gap-5">
                  <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                    <Sparkles size={24} />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-slate-900">Project Analysis</h2>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1 opacity-60">Analyzing: {explainingProject.title}</p>
                  </div>
                </div>
                <button 
                  onClick={() => setExplainingProject(null)}
                  className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-900 micro-interaction"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-10 relative bg-slate-50/20">
                {isExplaining ? (
                  <div className="flex flex-col items-center justify-center py-24 space-y-6">
                    <div className="relative">
                      <div className="w-16 h-16 border-4 border-slate-100 border-t-indigo-500 rounded-full animate-spin" />
                    </div>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest animate-pulse">Analyzing Architecture...</p>
                  </div>
                ) : (
                  <div className="space-y-8">
                    <div className="prose prose-slate max-w-none text-slate-600 text-base leading-relaxed whitespace-pre-wrap">
                      {explanation}
                    </div>
                    
                    <div className="flex items-center gap-4 p-5 bg-indigo-50/50 text-indigo-700 rounded-2xl text-sm font-medium border border-indigo-100/50 backdrop-blur-sm">
                      <div className="w-8 h-8 bg-indigo-500 text-white rounded-full flex items-center justify-center shrink-0 shadow-lg shadow-indigo-500/20">
                        <CheckCircle2 size={18} />
                      </div>
                      Analysis complete. System architecture verified.
                    </div>
                  </div>
                )}
              </div>

              <div className="p-6 border-t border-slate-100/50 bg-white/50 flex justify-end">
                <button 
                  onClick={() => setExplainingProject(null)}
                  className="px-8 py-3.5 bg-slate-900 text-white rounded-2xl text-sm font-bold hover:bg-slate-800 transition-all duration-300 shadow-lg shadow-slate-900/20 micro-interaction"
                >
                  Close Analysis
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {projectToDelete && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[170]">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/20 rounded-[32px] w-full max-w-sm p-10 shadow-2xl text-center"
            >
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-[24px] flex items-center justify-center mx-auto mb-8 border border-red-100 shadow-sm">
                <Trash2 size={32} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Delete Project?</h2>
              <p className="text-slate-500 text-sm mb-10 leading-relaxed opacity-80">
                This action will permanently remove the project from your profile. This cannot be undone.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setProjectToDelete(null)}
                  className="flex-1 px-6 py-3.5 bg-slate-50/50 text-slate-600 rounded-2xl text-sm font-bold hover:bg-slate-100 transition-all border border-slate-200 micro-interaction"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDelete}
                  className="flex-1 px-6 py-3.5 bg-red-500 text-white rounded-2xl text-sm font-bold hover:bg-red-600 transition-all duration-300 shadow-lg shadow-red-500/20 micro-interaction"
                >
                  Delete
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Form Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[150]">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/20 rounded-[32px] w-full max-w-xl p-10 shadow-2xl max-h-[90vh] overflow-y-auto relative"
            >
              <div className="flex justify-between items-center mb-10">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 gradient-text">{editingProject ? 'Edit Project' : 'New Project'}</h2>
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-2 opacity-60">Project Details</p>
                </div>
                <button 
                  onClick={handleClose} 
                  className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-900 micro-interaction"
                >
                  <X size={24} />
                </button>
              </div>
              
              <form onSubmit={handleSubmit} className="space-y-8">
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Project Cover</label>
                  <div className="relative aspect-video rounded-[24px] bg-slate-50/50 border-2 border-dashed border-slate-200 overflow-hidden group transition-all hover:border-indigo-500/50">
                    {formData.image_url ? (
                      <>
                        <img src={formData.image_url} alt="Preview" className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" />
                        <div className="absolute inset-0 bg-white/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                          <label className="w-14 h-14 bg-white rounded-2xl cursor-pointer hover:scale-110 transition-transform shadow-xl flex items-center justify-center border border-slate-200 micro-interaction">
                            <Camera size={24} className="text-indigo-500" />
                            <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                          </label>
                        </div>
                      </>
                    ) : (
                      <label className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer hover:bg-slate-100 transition-colors">
                        <div className="w-14 h-14 bg-white rounded-2xl shadow-sm mb-4 flex items-center justify-center border border-slate-200 micro-interaction">
                          <ImageIcon size={28} className="text-indigo-500" />
                        </div>
                        <span className="text-sm font-bold text-slate-500">{uploading ? 'Uploading...' : 'Upload Cover Image'}</span>
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} disabled={uploading} />
                      </label>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Project Title</label>
                    <input
                      required
                      type="text"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/50 focus:bg-white transition-all text-sm text-slate-900 placeholder:text-slate-300"
                      placeholder="e.g. AI Portfolio Builder"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Project Type</label>
                    <div className="relative">
                      <select
                        value={formData.project_type}
                        onChange={(e) => setFormData({ ...formData, project_type: e.target.value as any })}
                        className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/50 focus:bg-white transition-all text-sm text-slate-900 appearance-none cursor-pointer"
                      >
                        <option value="web_static">Static Web (HTML/JS/CSS)</option>
                        <option value="web_dynamic">Dynamic Web (React/Next/Node)</option>
                        <option value="mobile_app">Mobile App (Flutter/React Native)</option>
                        <option value="data_science">Data Science (Python/Jupyter)</option>
                        <option value="ml_model">Machine Learning (TF/PyTorch)</option>
                        <option value="backend_api">Backend API (Go/Python/Node)</option>
                      </select>
                      <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                        <Zap size={16} />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Tech Stack</label>
                  <input
                    type="text"
                    value={formData.tech_stack}
                    onChange={(e) => setFormData({ ...formData, tech_stack: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/50 focus:bg-white transition-all text-sm text-slate-900 placeholder:text-slate-300"
                    placeholder="React, Tailwind, Supabase"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Description</label>
                  <textarea
                    required
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/50 focus:bg-white transition-all text-sm text-slate-900 resize-none placeholder:text-slate-300"
                    placeholder="Describe your project, architecture, and goals..."
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Live Link</label>
                    <input
                      type="url"
                      value={formData.live_link}
                      onChange={(e) => setFormData({ ...formData, live_link: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/50 focus:bg-white transition-all text-sm text-slate-900 placeholder:text-slate-300"
                      placeholder="https://my-app.com"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Source Code (ZIP)</label>
                    <div className="relative">
                      <input
                        type="file"
                        accept=".zip,.rar,.7z"
                        onChange={handleCodeUpload}
                        disabled={uploadingCode}
                        className="hidden"
                        id="code-upload"
                      />
                      <label 
                        htmlFor="code-upload"
                        className={`flex items-center justify-center gap-3 w-full px-5 py-3.5 rounded-2xl border-2 border-dashed transition-all cursor-pointer text-sm font-bold micro-interaction ${
                          formData.code_url 
                            ? 'bg-indigo-50 border-indigo-200 text-indigo-600' 
                            : 'bg-slate-50 border-slate-200 text-slate-400 hover:border-indigo-500/50 hover:text-slate-600'
                        }`}
                      >
                        {uploadingCode ? (
                          <Loader2 size={18} className="animate-spin" />
                        ) : formData.code_url ? (
                          <>
                            <CheckCircle2 size={18} />
                            Code Uploaded
                          </>
                        ) : (
                          <>
                            <FileCode size={18} />
                            Select ZIP
                          </>
                        )}
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex gap-4 pt-6">
                  <button 
                    type="button" 
                    onClick={handleClose} 
                    className="flex-1 px-8 py-4 bg-slate-50/50 text-slate-500 rounded-2xl text-sm font-bold hover:bg-slate-100 hover:text-slate-900 transition-all border border-slate-200 micro-interaction"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={uploading || uploadingCode} 
                    className="flex-1 px-8 py-4 bg-indigo-500 text-white rounded-2xl text-sm font-bold hover:bg-indigo-600 transition-all duration-300 disabled:opacity-50 shadow-lg shadow-indigo-500/20 flex items-center justify-center gap-2 micro-interaction"
                  >
                    {editingProject ? 'Update Project' : 'Create Project'}
                    <ArrowRight size={18} />
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
