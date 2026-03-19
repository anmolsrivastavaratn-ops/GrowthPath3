import React, { useState, useEffect } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Skill } from '../types';
import { toast } from 'react-hot-toast';
import { Plus, Trash2, Code2, Terminal, Wrench, Heart, X, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SkillRadar } from '../components/SkillRadar';

import { ThreeDCard } from '../components/ThreeDCard';
import { cn } from '../utils/cn';

export const SkillsPage: React.FC = () => {
  const { user } = useAuth();
  const [skills, setSkills] = useState<Skill[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [skillToDelete, setSkillToDelete] = useState<string | null>(null);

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

  const [formData, setFormData] = useState({
    skill_name: '',
    category: 'Programming' as Skill['category']
  });

  useEffect(() => {
    if (user) fetchSkills();
  }, [user]);

  const fetchSkills = async () => {
    if (!isConfigured) {
      setSkills([
        { id: '1', user_id: user?.id || 'demo', skill_name: 'React', category: 'Programming', created_at: new Date().toISOString() },
        { id: '2', user_id: user?.id || 'demo', skill_name: 'TypeScript', category: 'Programming', created_at: new Date().toISOString() },
        { id: '3', user_id: user?.id || 'demo', skill_name: 'Node.js', category: 'Programming', created_at: new Date().toISOString() },
        { id: '4', user_id: user?.id || 'demo', skill_name: 'Docker', category: 'Tools', created_at: new Date().toISOString() },
        { id: '5', user_id: user?.id || 'demo', skill_name: 'Communication', category: 'Soft Skills', created_at: new Date().toISOString() }
      ] as Skill[]);
      setLoading(false);
      return;
    }
    const { data } = await supabase.from('skills').select('*').eq('user_id', user?.id).order('created_at', { ascending: false });
    setSkills(data || []);
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured) {
      const newSkill: Skill = {
        id: Math.random().toString(),
        user_id: user?.id || 'demo',
        skill_name: formData.skill_name,
        category: formData.category,
        created_at: new Date().toISOString()
      };
      setSkills(prev => [newSkill, ...prev]);
      toast.success('Skill added! (Demo Mode)');
      setShowModal(false);
      setFormData({ skill_name: '', category: 'Programming' });
      return;
    }
    const { error } = await supabase.from('skills').insert({ ...formData, user_id: user?.id });
    if (error) toast.error(error.message);
    else {
      toast.success('Skill added!');
      fetchSkills();
      setShowModal(false);
      setFormData({ skill_name: '', category: 'Programming' });
    }
  };

  const handleDelete = async () => {
    if (!skillToDelete) return;
    
    if (!isConfigured) {
      setSkills(prev => prev.filter(s => s.id !== skillToDelete));
      toast.success('Skill removed (Demo Mode)');
      setSkillToDelete(null);
      return;
    }

    const loadingToast = toast.loading('Removing skill...');
    try {
      const { error } = await supabase
        .from('skills')
        .delete()
        .eq('id', skillToDelete)
        .eq('user_id', user?.id);
        
      if (error) throw error;
      
      toast.success('Skill removed', { id: loadingToast });
      setSkillToDelete(null);
      fetchSkills();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error.message || 'Failed to remove skill.', { id: loadingToast });
    }
  };

  const categories = {
    'Programming': { icon: <Terminal size={18} />, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
    'Tools': { icon: <Wrench size={18} />, color: 'text-blue-400', bg: 'bg-blue-500/10' },
    'Soft Skills': { icon: <Heart size={18} />, color: 'text-rose-400', bg: 'bg-rose-500/10' }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Skills</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen text-slate-900 p-4 md:p-8 lg:p-12 relative overflow-x-hidden font-sans">
      <div className="max-w-5xl mx-auto space-y-12 relative z-10">
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-6 bg-white/80 backdrop-blur-xl border border-white/20 p-10 rounded-[32px] premium-shadow">
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2 tracking-tight gradient-text">Technical Toolkit</h1>
            <p className="text-slate-500 font-medium opacity-80">Manage your professional capabilities and skills.</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-8 py-3.5 bg-indigo-500 text-white rounded-full font-bold hover:bg-indigo-600 transition-all duration-300 shadow-lg shadow-indigo-500/20 group micro-interaction"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-500" />
            Add Skill
          </button>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white/50 backdrop-blur-sm rounded-[32px] p-8 border border-white/20 premium-shadow"
        >
          <SkillRadar data={radarData} />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {(Object.keys(categories) as Array<keyof typeof categories>).map(cat => (
            <div key={cat} className="space-y-6">
              <div className="flex items-center gap-4 px-2">
                <div className={`w-12 h-12 ${categories[cat].bg} ${categories[cat].color} rounded-2xl flex items-center justify-center shadow-sm border border-white/20`}>
                  {categories[cat].icon}
                </div>
                <h2 className="font-bold text-slate-400 uppercase tracking-widest text-xs">{cat}</h2>
              </div>
              <div className="space-y-4">
                <AnimatePresence mode="popLayout">
                  {skills.filter(s => s.category === cat).map(skill => (
                    <ThreeDCard key={skill.id}>
                      <motion.div 
                        layout
                        initial={{ opacity: 0, scale: 0.98 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.98 }}
                        className="bg-white/80 backdrop-blur-xl border border-white/20 flex items-center justify-between p-5 rounded-2xl group hover:border-indigo-500/50 transition-all duration-300 premium-shadow relative overflow-hidden"
                      >
                        <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <span className="font-bold text-slate-600 group-hover:text-indigo-600 transition-colors duration-300 text-sm relative z-10">{skill.skill_name}</span>
                        <button 
                          onClick={(e) => { e.preventDefault(); setSkillToDelete(skill.id); }}
                          className="w-9 h-9 bg-red-50 text-red-500 rounded-xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300 hover:bg-red-100 micro-interaction relative z-10"
                        >
                          <Trash2 size={16} />
                        </button>
                      </motion.div>
                    </ThreeDCard>
                  ))}
                </AnimatePresence>
                {skills.filter(s => s.category === cat).length === 0 && (
                  <div className="p-10 bg-white/40 backdrop-blur-sm border border-slate-200 border-dashed text-center text-slate-300 text-[10px] font-bold uppercase tracking-widest rounded-2xl">
                    No {cat.toLowerCase()} found
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      <AnimatePresence>
        {/* Delete Confirmation Modal */}
        {skillToDelete && (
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
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Remove Skill?</h2>
              <p className="text-slate-500 mb-10 text-sm font-medium opacity-80 leading-relaxed">
                This will remove the skill from your profile. This action cannot be undone.
              </p>
              <div className="flex gap-4">
                <button 
                  onClick={() => setSkillToDelete(null)}
                  className="flex-1 px-6 py-3.5 bg-slate-50/50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all border border-slate-200 micro-interaction"
                >
                  Cancel
                </button>
                <button 
                  onClick={handleDelete}
                  className="flex-1 px-6 py-3.5 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all duration-300 shadow-lg shadow-red-500/20 micro-interaction"
                >
                  Remove
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[150]">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 20 }}
              className="bg-white/95 backdrop-blur-2xl border border-white/20 rounded-[32px] w-full max-w-md p-10 shadow-2xl relative overflow-hidden"
            >
              <div className="flex justify-between items-center mb-10 relative z-10">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900 gradient-text">Add New Skill</h2>
                  <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest mt-2 opacity-60">Skill Details</p>
                </div>
                <button onClick={() => setShowModal(false)} className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 rounded-full transition-all text-slate-400 micro-interaction">
                  <X size={24} />
                </button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Skill Name</label>
                  <input
                    required
                    type="text"
                    value={formData.skill_name}
                    onChange={(e) => setFormData({ ...formData, skill_name: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all text-sm text-slate-900 placeholder:text-slate-300"
                    placeholder="e.g. React, Docker, Leadership"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1 opacity-60">Category</label>
                  <div className="relative">
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value as Skill['category'] })}
                      className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:border-indigo-500/50 focus:ring-4 focus:ring-indigo-500/5 focus:bg-white transition-all text-sm text-slate-900 cursor-pointer appearance-none"
                    >
                      <option value="Programming">Programming</option>
                      <option value="Tools">Tools</option>
                      <option value="Soft Skills">Soft Skills</option>
                    </select>
                    <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                      <Zap size={16} />
                    </div>
                  </div>
                </div>
                <div className="flex gap-4 pt-4">
                  <button type="button" onClick={() => setShowModal(false)} className="flex-1 px-6 py-3.5 bg-slate-50/50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all border border-slate-200 micro-interaction">Cancel</button>
                  <button type="submit" className="flex-1 px-6 py-3.5 bg-indigo-500 text-white rounded-2xl font-bold hover:bg-indigo-600 transition-all duration-300 shadow-lg shadow-indigo-500/20 micro-interaction">Add Skill</button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
