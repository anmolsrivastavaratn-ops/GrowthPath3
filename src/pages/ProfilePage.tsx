import React, { useState, useEffect } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Profile } from '../types';
import { toast } from 'react-hot-toast';
import { uploadFile } from '../services/storage';
import { Camera, FileText, Save, User as UserIcon, ExternalLink, Sparkles, ShieldCheck, Zap, Users, Activity } from 'lucide-react';
import { motion } from 'motion/react';
import { ThreeDCard } from '../components/ThreeDCard';
import { cn } from '../utils/cn';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [networkStats, setNetworkStats] = useState({ followers: 0, following: 0 });

  const [formData, setFormData] = useState({
    full_name: '',
    about: '',
    year: 1,
    username: ''
  });

  useEffect(() => {
    if (user) fetchProfile();
  }, [user]);

  const fetchProfile = async () => {
    if (!isConfigured) {
      const mockProfile: Profile = {
        id: user?.id || 'demo',
        username: user?.email?.split('@')[0] || 'demo_user',
        full_name: 'Demo Student',
        about: 'This is a demo profile showing how the dashboard looks with data.',
        profile_photo_url: `https://ui-avatars.com/api/?name=Demo+Student&background=6366f1&color=fff`,
        created_at: new Date().toISOString()
      } as Profile;
      setProfile(mockProfile);
      setFormData({
        full_name: mockProfile.full_name || '',
        about: mockProfile.about || '',
        year: 1,
        username: mockProfile.username || ''
      });
      setNetworkStats({ followers: 128, following: 256 });
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user?.id)
      .single();
    
    if (data) {
      setProfile(data);
      setFormData({
        full_name: data.full_name || '',
        about: data.about || '',
        year: data.year || 1,
        username: data.username || ''
      });
      fetchNetworkStats(data.id);
    }
    setLoading(false);
  };

  const fetchNetworkStats = async (profileId: string) => {
    if (!isConfigured) return;
    const [followers, following] = await Promise.all([
      supabase.from('network').select('id', { count: 'exact', head: true }).eq('following_id', profileId),
      supabase.from('network').select('id', { count: 'exact', head: true }).eq('follower_id', profileId)
    ]);

    setNetworkStats({
      followers: followers.count || 0,
      following: following.count || 0
    });
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    if (!isConfigured) {
      setProfile(prev => prev ? {
        ...prev,
        full_name: formData.full_name,
        about: formData.about,
        year: formData.year
      } : null);
      toast.success('Profile updated! (Demo Mode)');
      setSaving(false);
      return;
    }
    const { error } = await supabase
      .from('profiles')
      .update({
        full_name: formData.full_name,
        about: formData.about,
        year: formData.year
      })
      .eq('id', user?.id);

    if (error) toast.error(error.message);
    else {
      toast.success('Profile updated!');
      setProfile(prev => prev ? {
        ...prev,
        full_name: formData.full_name,
        about: formData.about,
        year: formData.year
      } : null);
    }
    setSaving(false);
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) return toast.error('Max size 1MB');

    setSaving(true);
    if (!isConfigured) {
      const url = URL.createObjectURL(file);
      setProfile(prev => prev ? { ...prev, profile_photo_url: url } : null);
      toast.success('Photo updated! (Demo Mode)');
      setSaving(false);
      return;
    }
    const url = await uploadFile('growthpath', `${user?.id}/avatar`, file);
    if (url) {
      const { error } = await supabase
        .from('profiles')
        .update({ profile_photo_url: url })
        .eq('id', user?.id);
      
      if (!error) {
        setProfile(prev => prev ? { ...prev, profile_photo_url: url } : null);
        toast.success('Photo updated!');
      }
    }
    setSaving(false);
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') return toast.error('Only PDF allowed');
    if (file.size > 1024 * 1024) return toast.error('Max size 1MB');

    setSaving(true);
    if (!isConfigured) {
      const url = URL.createObjectURL(file);
      setProfile(prev => prev ? { ...prev, resume_url: url } : null);
      toast.success('Resume uploaded! (Demo Mode)');
      setSaving(false);
      return;
    }
    const url = await uploadFile('growthpath', `${user?.id}/resume.pdf`, file);
    if (url) {
      const { error } = await supabase
        .from('profiles')
        .update({ resume_url: url })
        .eq('id', user?.id);
      
      if (!error) {
        setProfile(prev => prev ? { ...prev, resume_url: url } : null);
        toast.success('Resume uploaded!');
      }
    }
    setSaving(false);
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-bg">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-mono text-slate-400 uppercase tracking-widest">Loading_Profile</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg pt-12 pb-24 px-4 relative overflow-x-hidden font-sans">
      {/* Background Glows */}
      <div className="fixed top-0 left-1/4 w-[800px] h-[800px] bg-indigo-500/[0.03] rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-500/[0.02] rounded-full blur-[100px] translate-y-1/2 pointer-events-none" />

      <div className="max-w-6xl mx-auto space-y-12 relative z-10">
        
        {/* Profile Header Card */}
        <ThreeDCard>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 backdrop-blur-xl rounded-[48px] border border-slate-200/60 overflow-hidden shadow-2xl premium-shadow relative"
          >
            <div className="h-72 bg-gradient-to-br from-indigo-500/10 via-slate-50 to-slate-100 relative overflow-hidden">
              <div className="absolute inset-0 bg-white/10" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(99,102,241,0.1),transparent_70%)]" />
              <motion.label 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="absolute top-8 right-8 px-6 py-3 bg-white/90 backdrop-blur-md rounded-2xl text-slate-900 font-bold text-sm cursor-pointer hover:bg-white transition-all border border-slate-200/60 flex items-center gap-2 shadow-xl"
              >
                <Camera size={18} />
                Change Cover
                <input type="file" className="hidden" accept="image/*" />
              </motion.label>
            </div>
            
            <div className="px-12 pb-12">
              <div className="relative flex justify-between items-end -mt-24 mb-10">
                <div className="relative group">
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="w-56 h-56 rounded-[48px] border-8 border-white bg-white overflow-hidden shadow-2xl transition-all duration-500 group-hover:shadow-indigo-500/10"
                  >
                    {profile?.profile_photo_url ? (
                      <img 
                        src={profile.profile_photo_url} 
                        alt="Avatar" 
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-slate-200">
                        <UserIcon size={96} strokeWidth={1} />
                      </div>
                    )}
                  </motion.div>
                  <motion.label 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    className="absolute -bottom-2 -right-2 p-5 bg-indigo-500 text-white rounded-3xl cursor-pointer hover:bg-indigo-600 shadow-2xl transition-all border-4 border-white"
                  >
                    <Camera size={28} />
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </motion.label>
                </div>
                
                <div className="flex gap-4 mb-6">
                  <motion.a 
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    href={`/profile/${profile?.username}`} 
                    target="_blank" 
                    className="px-8 py-4 bg-slate-50/80 backdrop-blur-sm border border-slate-200/60 text-slate-500 rounded-2xl font-bold text-sm hover:bg-white hover:text-slate-900 transition-all flex items-center gap-2 shadow-lg"
                  >
                    Preview Public Profile
                    <ExternalLink size={18} />
                  </motion.a>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
                <div className="lg:col-span-2 space-y-4">
                  <motion.h1 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="text-6xl font-bold text-slate-900 tracking-tight"
                  >
                    {profile?.full_name || 'Your Name'}
                  </motion.h1>
                  <motion.p 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-2xl text-slate-500 font-light"
                  >
                    {profile?.headline || 'Architecting the future at GrowthPath'}
                  </motion.p>
                  <div className="flex items-center gap-6 pt-6">
                    <motion.div 
                      whileHover={{ scale: 1.05 }}
                      className="flex items-center gap-2.5 px-6 py-3 bg-indigo-50/80 backdrop-blur-sm rounded-2xl border border-indigo-100/60 shadow-sm"
                    >
                      <Users size={20} className="text-indigo-600" />
                      <span className="text-sm font-bold text-indigo-600">{networkStats.followers + networkStats.following} Connections</span>
                    </motion.div>
                    <motion.div 
                      whileHover={{ scale: 1.05 }}
                      className="flex items-center gap-2.5 px-6 py-3 bg-slate-50/80 backdrop-blur-sm rounded-2xl border border-slate-200/60 shadow-sm"
                    >
                      <Activity size={20} className="text-slate-400" />
                      <span className="text-sm font-bold text-slate-500">Cycle {formData.year} Student</span>
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </ThreeDCard>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-10">
            {/* About Section */}
            <ThreeDCard>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white/80 backdrop-blur-xl rounded-[48px] border border-slate-200/60 p-12 shadow-2xl premium-shadow relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/[0.03] blur-[100px] -mr-32 -mt-32" />
                <div className="flex items-center justify-between mb-12">
                  <h2 className="text-3xl font-bold text-slate-900 flex items-center gap-4">
                    <span className="w-12 h-1.5 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.3)]" />
                    Profile Configuration
                  </h2>
                </div>
                
                <form onSubmit={handleUpdateProfile} className="space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                    <div className="space-y-4">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">Full Identity</label>
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200/60 rounded-2xl px-8 py-5 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 transition-all text-lg text-slate-900 placeholder:text-slate-300 shadow-sm"
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div className="space-y-4">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">Academic Cycle</label>
                      <div className="relative">
                        <select
                          value={formData.year}
                          onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                          className="w-full bg-slate-50/50 border border-slate-200/60 rounded-2xl px-8 py-5 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 transition-all text-lg text-slate-900 appearance-none cursor-pointer shadow-sm"
                        >
                          <option value={1}>Cycle 01 (Freshman)</option>
                          <option value={2}>Cycle 02 (Sophomore)</option>
                          <option value={3}>Cycle 03 (Junior)</option>
                          <option value={4}>Cycle 04 (Senior)</option>
                        </select>
                        <div className="absolute right-6 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <Activity size={20} />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-2">Professional Narrative</label>
                    <textarea
                      rows={6}
                      value={formData.about}
                      onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200/60 rounded-[32px] px-8 py-6 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 transition-all text-lg text-slate-900 resize-none font-light leading-relaxed placeholder:text-slate-300 shadow-sm"
                      placeholder="Describe your journey, skills, and what you're building..."
                    />
                  </div>

                  <div className="flex justify-end pt-4">
                    <motion.button
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      disabled={saving}
                      className="px-12 py-5 bg-indigo-500 text-white rounded-2xl font-bold text-lg hover:bg-indigo-600 transition-all disabled:opacity-50 shadow-xl shadow-indigo-500/20 flex items-center gap-3"
                    >
                      {saving ? (
                        <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Save size={24} />
                      )}
                      {saving ? 'Synchronizing...' : 'Commit Changes'}
                    </motion.button>
                  </div>
                </form>
              </motion.div>
            </ThreeDCard>
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-4 space-y-10">
            {/* Resume Card */}
            <ThreeDCard>
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white/80 backdrop-blur-xl rounded-[48px] border border-slate-200/60 p-10 shadow-2xl premium-shadow relative overflow-hidden"
              >
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/[0.03] rounded-full blur-3xl" />
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-10">Credential Vault</h3>
                
                {profile?.resume_url ? (
                  <div className="space-y-6 mb-10">
                    <div className="p-6 bg-indigo-50/50 backdrop-blur-sm rounded-3xl border border-indigo-100/60 flex items-center gap-5 shadow-sm">
                      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                        <ShieldCheck size={28} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-base font-bold text-slate-900 truncate">resume_verified.pdf</p>
                        <p className="text-[10px] text-indigo-600/60 uppercase tracking-widest mt-0.5 font-bold">Securely Stored</p>
                      </div>
                    </div>
                    <motion.a 
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      href={profile.resume_url} 
                      target="_blank" 
                      className="flex items-center justify-center gap-3 w-full py-5 bg-white text-slate-500 rounded-2xl text-sm font-bold hover:text-slate-900 transition-all border border-slate-200 shadow-lg"
                    >
                      <ExternalLink size={18} />
                      View Document
                    </motion.a>
                  </div>
                ) : (
                  <div className="text-center py-16 border-2 border-dashed border-slate-200/60 rounded-[32px] mb-10 bg-slate-50/50">
                    <FileText size={48} className="mx-auto text-slate-200 mb-4" />
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">No Resume Found</p>
                  </div>
                )}

                <motion.label 
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="block w-full text-center py-5 bg-indigo-500 text-white rounded-2xl text-sm font-bold cursor-pointer hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-500/20"
                >
                  {profile?.resume_url ? 'Replace Document' : 'Upload Resume.pdf'}
                  <input type="file" className="hidden" accept=".pdf" onChange={handleResumeUpload} />
                </motion.label>
              </motion.div>
            </ThreeDCard>

            {/* Profile Analytics */}
            <ThreeDCard>
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white/80 backdrop-blur-xl rounded-[48px] border border-slate-200/60 p-10 shadow-2xl premium-shadow"
              >
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-10">Neural Analytics</h3>
                <div className="space-y-10">
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center gap-6 p-6 rounded-3xl bg-slate-50/50 border border-slate-200/60 shadow-sm"
                  >
                    <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                      <Users size={32} />
                    </div>
                    <div>
                      <p className="text-4xl font-bold text-slate-900">{networkStats.followers + networkStats.following}</p>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Connections</p>
                    </div>
                  </motion.div>
                  
                  <div className="p-6 rounded-3xl bg-slate-50/50 border border-slate-200/60 space-y-4 shadow-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Profile Visibility</span>
                      <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">High</span>
                    </div>
                    <div className="h-2 w-full bg-slate-200 rounded-full overflow-hidden">
                      <motion.div 
                        initial={{ width: 0 }}
                        whileInView={{ width: '85%' }}
                        transition={{ duration: 1.5, ease: "easeOut" }}
                        className="h-full bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.3)]" 
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </ThreeDCard>
          </div>
        </div>
      </div>
    </div>
  );
};
