import React, { useState, useEffect, useCallback } from 'react';
import { isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Profile } from '../types';
import { toast } from 'react-hot-toast';
import { uploadFile } from '../services/storage';
import { Camera, FileText, Save, User as UserIcon, ExternalLink, Sparkles, ShieldCheck, Zap, Users, Activity, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { ThreeDCard } from '../components/ThreeDCard';
import { cn } from '../utils/cn';
import { ProfileSkeleton } from '../components/Skeleton';
import { useProfile } from '../hooks/useProfile';
import { useNetwork } from '../hooks/useNetwork';

export const ProfilePage: React.FC = () => {
  const { user } = useAuth();
  const { profile, loading: profileLoading, updateProfile } = useProfile();
  const { stats: networkStats } = useNetwork(user?.id);
  const [saving, setSaving] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);

  const [formData, setFormData] = useState({
    full_name: '',
    about: '',
    year: 1,
    username: ''
  });

  useEffect(() => {
    const handleResize = () => setIsMobile(window.innerWidth <= 768);
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    if (profile) {
      setFormData({
        full_name: profile.full_name || '',
        about: profile.about || '',
        year: profile.year || 1,
        username: profile.username || ''
      });
    }
  }, [profile]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfile(formData);
      toast.success('Profile updated successfully');
    } catch (error: any) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) return toast.error('Max size 1MB');

    setSaving(true);
    try {
      const url = await uploadFile('growthpath', `${user?.id}/avatar`, file);
      if (url) {
        const urlWithCacheBust = `${url}?t=${Date.now()}`;
        await updateProfile({ profile_photo_url: urlWithCacheBust });
        toast.success('Photo updated!');
      }
    } catch (err) {
      toast.error('Failed to update photo');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') return toast.error('Only PDF allowed');
    if (file.size > 1024 * 1024) return toast.error('Max size 1MB');

    setSaving(true);
    try {
      const url = await uploadFile('growthpath', `${user?.id}/resume.pdf`, file);
      if (url) {
        await updateProfile({ resume_url: url });
        toast.success('Resume uploaded!');
      }
    } catch (err) {
      toast.error('Failed to upload resume');
    } finally {
      setSaving(false);
    }
  };

  if (profileLoading) {
    if (isMobile) return <ProfileSkeleton />;
    return (
      <div className="min-h-full flex items-center justify-center bg-bg py-20">
        <div className="flex flex-col items-center gap-4 my-auto">
          <div className="w-12 h-12 border-4 border-accent border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-mono text-slate-400 uppercase tracking-widest">Loading_Profile</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg px-4 relative overflow-x-hidden font-sans pb-24">
      {/* Background Glows */}
      <div className="fixed top-0 left-1/4 w-[800px] h-[800px] bg-indigo-500/[0.03] rounded-full blur-[120px] -translate-y-1/2 pointer-events-none" />
      <div className="fixed bottom-0 right-1/4 w-[600px] h-[600px] bg-blue-500/[0.02] rounded-full blur-[100px] translate-y-1/2 pointer-events-none" />

      <div className="w-full px-0 md:px-8 lg:px-12 space-y-6 md:space-y-12 relative z-10 pt-8 md:pt-12">
        
        {/* Profile Header Card */}
        <ThreeDCard>
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white/80 backdrop-blur-xl rounded-xl md:rounded-[48px] border border-slate-200/60 overflow-hidden shadow-2xl premium-shadow relative"
          >
            <div className="h-24 md:h-72 bg-gradient-to-br from-indigo-500/10 via-slate-50 to-slate-100 relative overflow-hidden">
              <div className="absolute inset-0 bg-white/10" />
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_120%,rgba(99,102,241,0.1),transparent_70%)]" />
              <motion.label 
                whileHover={{ scale: 1.05, y: -2 }}
                whileTap={{ scale: 0.95 }}
                className="absolute top-2 right-2 md:top-8 md:right-8 px-2 py-1 md:px-6 md:py-3 bg-white/90 backdrop-blur-md rounded-lg md:rounded-2xl text-slate-900 font-bold text-[9px] md:text-sm cursor-pointer hover:bg-white transition-all border border-slate-200/60 flex items-center gap-1 md:gap-2 shadow-xl"
              >
                <Camera size={12} className="md:w-[18px] md:h-[18px]" />
                <span className="hidden md:inline">Change Cover</span>
                <span className="md:hidden">Cover</span>
                <input type="file" className="hidden" />
              </motion.label>
            </div>
            
            <div className="px-3 md:px-12 pb-4 md:pb-12">
              <div className="relative flex flex-col md:flex-row justify-between items-center md:items-end -mt-10 md:-mt-24 mb-4 md:mb-10 text-center md:text-left">
                <div className="relative group">
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="w-12 h-12 md:w-56 md:h-56 rounded-xl md:rounded-[48px] border-2 md:border-8 border-white bg-white overflow-hidden shadow-2xl transition-all duration-500 group-hover:shadow-indigo-500/10"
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
                        <UserIcon size={24} className="md:w-24 md:h-24" strokeWidth={1} />
                      </div>
                    )}
                  </motion.div>
                  <motion.label 
                    whileHover={{ scale: 1.1, rotate: 5 }}
                    whileTap={{ scale: 0.9 }}
                    className="absolute -bottom-1 -right-1 md:-bottom-2 md:-right-2 p-1 md:p-5 bg-indigo-500 text-white rounded-lg md:rounded-3xl cursor-pointer hover:bg-indigo-600 shadow-2xl transition-all border-2 md:border-4 border-white"
                  >
                    <Camera size={10} className="md:w-7 md:h-7" />
                    <input type="file" className="hidden" accept="image/*" onChange={handlePhotoUpload} />
                  </motion.label>
                </div>
                
                <div className="flex gap-2 md:gap-4 mt-4 md:mb-6">
                  <motion.a 
                    whileHover={{ scale: 1.05, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    href={`/profile/${profile?.username}`} 
                    target="_blank" 
                    className="px-3 py-1.5 md:px-8 md:py-4 bg-slate-50/80 backdrop-blur-sm border border-slate-200/60 text-slate-500 rounded-lg md:rounded-2xl font-bold text-[9px] md:text-sm hover:bg-white hover:text-slate-900 transition-all flex items-center gap-1 md:gap-2 shadow-lg"
                  >
                    <span className="hidden md:inline">Preview Public Profile</span>
                    <span className="md:hidden">Preview</span>
                    <ExternalLink size={10} className="md:w-[18px] md:h-[18px]" />
                  </motion.a>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-12">
                <div className="lg:col-span-2 space-y-2 md:space-y-4 text-center md:text-left">
                  <motion.h1 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="text-lg md:text-6xl font-bold text-slate-900 tracking-tight"
                  >
                    {profile?.full_name || 'Your Name'}
                  </motion.h1>
                  <motion.p 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="text-sm md:text-2xl text-slate-500 font-light"
                  >
                    {profile?.headline || 'Architecting the future at GrowthPath'}
                  </motion.p>
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 md:gap-6 pt-2 md:pt-6">
                    <motion.div 
                      whileHover={{ scale: 1.05 }}
                      className="flex items-center gap-1.5 px-3 py-1 md:px-6 md:py-3 bg-indigo-50/80 backdrop-blur-sm rounded-lg md:rounded-2xl border border-indigo-100/60 shadow-sm"
                    >
                      <Users size={12} className="text-indigo-600 md:w-5 md:h-5" />
                      <span className="text-[9px] md:text-sm font-bold text-indigo-600">{networkStats.followers + networkStats.following} Connections</span>
                    </motion.div>
                    <motion.div 
                      whileHover={{ scale: 1.05 }}
                      className="flex items-center gap-1.5 px-3 py-1 md:px-6 md:py-3 bg-slate-50/80 backdrop-blur-sm rounded-lg md:rounded-2xl border border-slate-200/60 shadow-sm"
                    >
                      <Activity size={12} className="text-slate-400 md:w-5 md:h-5" />
                      <span className="text-[9px] md:text-sm font-bold text-slate-500">Cycle {formData.year} Student</span>
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </ThreeDCard>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 md:gap-10">
          {/* Main Content Area */}
          <div className="lg:col-span-8 space-y-6 md:space-y-10">
            {/* About Section */}
            <ThreeDCard>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white/80 backdrop-blur-xl rounded-2xl md:rounded-[48px] p-4 md:p-12 shadow-2xl premium-shadow relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/[0.03] blur-[100px] -mr-32 -mt-32" />
                <div className="flex items-center justify-between mb-4 md:mb-12">
                  <h2 className="text-sm md:text-3xl font-bold text-slate-900 flex items-center gap-2 md:gap-4">
                    <span className="w-4 md:w-12 h-1 md:h-1.5 bg-indigo-500 rounded-full shadow-[0_0_10px_rgba(99,102,241,0.3)]" />
                    Profile Configuration
                  </h2>
                </div>
                
                <form onSubmit={handleUpdateProfile} className="space-y-4 md:space-y-12">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-10">
                    <div className="space-y-1.5 md:space-y-4">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1 md:ml-2">Full Identity</label>
                      <input
                        type="text"
                        value={formData.full_name}
                        onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                        className="w-full bg-slate-50/50 border border-slate-200/60 rounded-lg md:rounded-2xl px-3 py-2 md:px-8 md:py-5 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 transition-all text-xs md:text-lg text-slate-900 placeholder:text-slate-300 shadow-sm"
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div className="space-y-1.5 md:space-y-4">
                      <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1 md:ml-2">Academic Cycle</label>
                      <div className="relative">
                        <select
                          value={formData.year}
                          onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
                          className="w-full bg-slate-50/50 border border-slate-200/60 rounded-lg md:rounded-2xl px-3 py-2 md:px-8 md:py-5 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 transition-all text-xs md:text-lg text-slate-900 appearance-none cursor-pointer shadow-sm"
                        >
                          <option value={1}>Cycle 01 (Freshman)</option>
                          <option value={2}>Cycle 02 (Sophomore)</option>
                          <option value={3}>Cycle 03 (Junior)</option>
                          <option value={4}>Cycle 04 (Senior)</option>
                        </select>
                        <div className="absolute right-3 md:right-5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">
                          <Activity size={14} className="md:w-5 md:h-5" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1.5 md:space-y-4">
                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] ml-1 md:ml-2">Professional Narrative</label>
                    <textarea
                      rows={4}
                      value={formData.about}
                      onChange={(e) => setFormData({ ...formData, about: e.target.value })}
                      className="w-full bg-slate-50/50 border border-slate-200/60 rounded-xl md:rounded-[32px] px-3 py-2 md:px-8 md:py-6 outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/5 transition-all text-xs md:text-lg text-slate-900 resize-none font-light leading-relaxed placeholder:text-slate-300 shadow-sm"
                      placeholder="Describe your journey, skills, and what you're building..."
                    />
                  </div>

                  <div className="flex justify-center md:justify-end pt-2">
                    <motion.button
                      whileHover={{ scale: 1.05, y: -2 }}
                      whileTap={{ scale: 0.95 }}
                      disabled={saving}
                      className="w-full md:w-auto px-4 py-2 md:px-12 md:py-5 bg-indigo-500 text-white rounded-lg md:rounded-2xl font-bold text-xs md:text-lg hover:bg-indigo-600 transition-all disabled:opacity-50 shadow-xl shadow-indigo-500/20 flex items-center justify-center gap-2"
                    >
                      {saving ? (
                        <div className="w-3 h-3 md:w-6 md:h-6 border-2 md:border-3 border-white/30 border-t-white rounded-full animate-spin" />
                      ) : (
                        <Save size={14} className="md:w-6 md:h-6" />
                      )}
                      {saving ? 'Synchronizing...' : 'Commit Changes'}
                    </motion.button>
                  </div>
                </form>
              </motion.div>
            </ThreeDCard>
          </div>

          {/* Sidebar Area */}
          <div className="lg:col-span-4 space-y-6 md:space-y-10">
            {/* Resume Card */}
            <ThreeDCard>
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white/80 backdrop-blur-xl rounded-2xl md:rounded-[48px] p-4 md:p-10 shadow-2xl premium-shadow relative overflow-hidden"
              >
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-indigo-500/[0.03] rounded-full blur-3xl" />
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 md:mb-10">Credential Vault</h3>
                
                {profile?.resume_url ? (
                  <div className="space-y-3 md:space-y-6 mb-4 md:mb-10">
                    <div className="p-3 md:p-6 bg-indigo-50/50 backdrop-blur-sm rounded-xl md:rounded-3xl border border-indigo-100/60 flex items-center gap-3 md:gap-5 shadow-sm">
                      <div className="w-8 h-8 md:w-14 md:h-14 bg-white rounded-lg md:rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                        <ShieldCheck size={16} className="md:w-7 md:h-7" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs md:text-base font-bold text-slate-900 truncate">resume_verified.pdf</p>
                        <p className="text-[9px] md:text-[10px] text-indigo-600/60 uppercase tracking-widest mt-0.5 font-bold">Securely Stored</p>
                      </div>
                    </div>
                    <motion.a 
                      whileHover={{ scale: 1.02, y: -2 }}
                      whileTap={{ scale: 0.98 }}
                      href={profile.resume_url} 
                      target="_blank" 
                      className="flex items-center justify-center gap-2 md:gap-3 w-full py-2 md:py-5 bg-white text-slate-500 rounded-lg md:rounded-2xl text-[10px] md:text-sm font-bold hover:text-slate-900 transition-all border border-slate-200 shadow-lg"
                    >
                      <ExternalLink size={14} className="md:w-[18px] md:h-[18px]" />
                      View Document
                    </motion.a>
                  </div>
                ) : (
                  <div className="text-center py-6 md:py-16 border-2 border-dashed border-slate-200/60 rounded-xl md:rounded-[32px] mb-4 md:mb-10 bg-slate-50/50">
                    <FileText size={24} className="md:w-12 md:h-12 mx-auto text-slate-200 mb-2 md:mb-4" />
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">No Resume Found</p>
                  </div>
                )}

                <motion.label 
                  whileHover={{ scale: 1.02, y: -2 }}
                  whileTap={{ scale: 0.98 }}
                  className="block w-full text-center py-2 md:py-5 bg-indigo-500 text-white rounded-lg md:rounded-2xl text-[10px] md:text-sm font-bold cursor-pointer hover:bg-indigo-600 transition-all shadow-xl shadow-indigo-500/20"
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
                className="bg-white/80 backdrop-blur-xl rounded-2xl md:rounded-[48px] p-4 md:p-10 shadow-2xl premium-shadow"
              >
                <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mb-4 md:mb-10">Neural Analytics</h3>
                <div className="space-y-4 md:space-y-10">
                  <motion.div 
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center gap-3 md:gap-6 p-3 md:p-6 rounded-xl md:rounded-3xl bg-slate-50/50 border border-slate-200/60 shadow-sm"
                  >
                    <div className="w-10 h-10 md:w-16 md:h-16 bg-white rounded-lg md:rounded-2xl flex items-center justify-center text-indigo-600 border border-indigo-100 shadow-sm">
                      <Users size={18} className="md:w-8 md:h-8" />
                    </div>
                    <div>
                      <p className="text-lg md:text-4xl font-bold text-slate-900">{networkStats.followers + networkStats.following}</p>
                      <p className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">Total Connections</p>
                    </div>
                  </motion.div>
                  
                  <div className="p-3 md:p-6 rounded-xl md:rounded-3xl bg-slate-50/50 border border-slate-200/60 space-y-2 md:space-y-4 shadow-sm">
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] md:text-[10px] font-bold text-slate-400 uppercase tracking-widest">Profile Visibility</span>
                      <span className="text-[9px] md:text-[10px] font-bold text-indigo-600 uppercase tracking-widest">High</span>
                    </div>
                    <div className="h-1 md:h-2 w-full bg-slate-200 rounded-full overflow-hidden">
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
