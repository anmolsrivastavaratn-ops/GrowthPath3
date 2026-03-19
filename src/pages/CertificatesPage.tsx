import React, { useState, useEffect } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Certificate } from '../types';
import { toast } from 'react-hot-toast';
import { uploadFile } from '../services/storage';
import { Plus, Trash2, Award, Calendar, Building2, Image as ImageIcon, ExternalLink, X, Camera, Zap, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { ThreeDCard } from '../components/ThreeDCard';
import { cn } from '../utils/cn';

export const CertificatesPage: React.FC = () => {
  const { user } = useAuth();
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [certToDelete, setCertToDelete] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    issuer: '',
    issue_date: '',
    certificate_url: ''
  });

  useEffect(() => {
    if (user) fetchCertificates();
  }, [user]);

  const fetchCertificates = async () => {
    if (!isConfigured) {
      setCertificates([
        { id: '1', user_id: user?.id || 'demo', title: 'AWS Certified Developer', issuer: 'Amazon Web Services', issue_date: '2023-05-15', certificate_url: 'https://picsum.photos/seed/aws/400/300', created_at: new Date().toISOString() },
        { id: '2', user_id: user?.id || 'demo', title: 'Google Cloud Professional', issuer: 'Google Cloud', issue_date: '2023-11-20', certificate_url: 'https://picsum.photos/seed/gcp/400/300', created_at: new Date().toISOString() }
      ] as Certificate[]);
      setLoading(false);
      return;
    }
    const { data } = await supabase.from('certificates').select('*').eq('user_id', user?.id).order('issue_date', { ascending: false });
    setCertificates(data || []);
    setLoading(false);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1024 * 1024) return toast.error('Max size 1MB');

    if (!isConfigured) {
      setFormData({ ...formData, certificate_url: URL.createObjectURL(file) });
      toast.success('Certificate image uploaded! (Demo Mode)');
      return;
    }

    setUploading(true);
    const fileName = `${Date.now()}-${file.name}`;
    const url = await uploadFile('growthpath', `${user?.id}/certificates/${fileName}`, file);
    if (url) {
      setFormData({ ...formData, certificate_url: url });
      toast.success('Certificate image uploaded!');
    }
    setUploading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isConfigured) {
      const newCert: Certificate = {
        id: Math.random().toString(),
        user_id: user?.id || 'demo',
        ...formData,
        created_at: new Date().toISOString()
      };
      setCertificates(prev => [newCert, ...prev]);
      toast.success('Certificate added! (Demo Mode)');
      setShowModal(false);
      setFormData({ title: '', issuer: '', issue_date: '', certificate_url: '' });
      return;
    }
    const { error } = await supabase.from('certificates').insert({ ...formData, user_id: user?.id });
    if (error) toast.error(error.message);
    else {
      toast.success('Certificate added!');
      fetchCertificates();
      setShowModal(false);
      setFormData({ title: '', issuer: '', issue_date: '', certificate_url: '' });
    }
  };

  const handleDelete = async () => {
    if (!certToDelete) return;
    
    if (!isConfigured) {
      setCertificates(prev => prev.filter(c => c.id !== certToDelete));
      toast.success('Certificate deleted (Demo Mode)');
      setCertToDelete(null);
      return;
    }

    const loadingToast = toast.loading('Deleting certificate...');
    try {
      const { error } = await supabase
        .from('certificates')
        .delete()
        .eq('id', certToDelete)
        .eq('user_id', user?.id);
        
      if (error) throw error;
      
      toast.success('Certificate deleted', { id: loadingToast });
      setCertToDelete(null);
      fetchCertificates();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast.error(error.message || 'Failed to delete certificate.', { id: loadingToast });
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-bg font-sans">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
        <span className="text-sm font-bold text-slate-400 uppercase tracking-widest">Loading Certificates</span>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-bg pt-12 pb-24 px-4 relative overflow-x-hidden font-sans">
      {/* Subtle Background Glows */}
      <div className="fixed top-0 left-0 w-full h-full pointer-events-none overflow-hidden z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
      </div>

      <div className="max-w-6xl mx-auto space-y-10 relative z-10">
        <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-8 h-8 bg-indigo-500/10 rounded-lg flex items-center justify-center">
                <Award size={18} className="text-indigo-600" />
              </div>
              <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Credentials</span>
            </div>
            <h1 className="text-4xl font-bold text-slate-900 tracking-tight">Achievements</h1>
            <p className="text-slate-500 text-base mt-2">Verified credentials and professional milestones.</p>
          </motion.div>
          <motion.button 
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.05, translateY: -2 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => setShowModal(true)}
            className="flex items-center gap-2 px-6 py-3 bg-indigo-500 text-white rounded-full font-semibold hover:bg-indigo-600 transition-all shadow-lg shadow-indigo-500/20 group"
          >
            <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" />
            Add Credential
          </motion.button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {certificates.map((cert, index) => (
            <ThreeDCard key={cert.id}>
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white/80 backdrop-blur-xl border border-slate-200/60 rounded-[32px] flex flex-col h-full overflow-hidden group hover:border-indigo-500/30 transition-all premium-shadow"
              >
                <div className="aspect-[16/10] bg-slate-50 overflow-hidden relative border-b border-slate-100">
                  {cert.certificate_url ? (
                    <img src={cert.certificate_url} alt={cert.title} className="w-full h-full object-cover group-hover:scale-110 transition-all duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-300 bg-gradient-to-br from-slate-50 to-slate-100">
                      <Award size={48} strokeWidth={1} className="group-hover:scale-110 transition-transform duration-500" />
                    </div>
                  )}
                  
                  {/* Overlay Gradient */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                  <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0 z-20">
                    <motion.button 
                      whileHover={{ scale: 1.1, rotate: 5 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => { e.preventDefault(); setCertToDelete(cert.id); }}
                      className="w-10 h-10 bg-white/90 backdrop-blur-xl text-red-500 rounded-2xl flex items-center justify-center hover:bg-red-500 hover:text-white transition-all border border-slate-200 shadow-lg"
                    >
                      <Trash2 size={18} />
                    </motion.button>
                  </div>

                  {/* Sparkle effect on hover */}
                  <div className="absolute bottom-4 left-4 opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">
                    <div className="px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold text-indigo-600 border border-indigo-100 flex items-center gap-1 shadow-sm">
                      <Sparkles size={10} />
                      Verified
                    </div>
                  </div>
                </div>
                
                <div className="p-8 space-y-6 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-slate-900 leading-tight group-hover:text-indigo-600 transition-colors line-clamp-2">{cert.title}</h3>
                  
                  <div className="space-y-3 flex-1">
                    <div className="flex items-center gap-3 text-sm text-slate-500 font-medium group/item">
                      <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600 border border-indigo-100 group-hover/item:scale-110 transition-transform">
                        <Building2 size={16} />
                      </div>
                      <span className="group-hover/item:text-slate-900 transition-colors">{cert.issuer}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-slate-500 font-medium group/item">
                      <div className="w-8 h-8 bg-blue-50 rounded-xl flex items-center justify-center text-blue-600 border border-blue-100 group-hover/item:scale-110 transition-transform">
                        <Calendar size={16} />
                      </div>
                      <span className="group-hover/item:text-slate-900 transition-colors">{cert.issue_date ? new Date(cert.issue_date).toLocaleDateString() : 'No date'}</span>
                    </div>
                  </div>

                  {cert.certificate_url && (
                    <motion.a 
                      whileHover={{ x: 5 }}
                      href={cert.certificate_url} 
                      target="_blank" 
                      className="inline-flex items-center justify-center gap-2 text-sm font-bold text-slate-400 hover:text-indigo-600 transition-all pt-6 border-t border-slate-100 w-full group/link"
                    >
                      <ExternalLink size={16} className="text-indigo-500 group-hover/link:scale-110 transition-transform" /> 
                      <span>Verify Credential</span>
                    </motion.a>
                  )}
                </div>
              </motion.div>
            </ThreeDCard>
          ))}
        </div>

        {certificates.length === 0 && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-32 bg-white/80 backdrop-blur-xl rounded-[32px] border border-dashed border-slate-200 premium-shadow"
          >
            <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-6 border border-slate-100">
              <Award size={32} className="text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No achievements logged</h3>
            <p className="text-slate-500 text-base max-w-xs mx-auto">Upload your certifications to showcase your expertise and growth.</p>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {/* Delete Confirmation Modal */}
        {certToDelete && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[170]">
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-white/90 backdrop-blur-2xl border border-slate-200 rounded-[32px] w-full max-w-sm p-10 shadow-2xl text-center premium-shadow"
            >
              <div className="w-20 h-20 bg-red-50 text-red-500 rounded-[24px] flex items-center justify-center mx-auto mb-8 border border-red-100 shadow-inner">
                <Trash2 size={32} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-3">Delete Credential?</h2>
              <p className="text-slate-500 mb-10 text-sm leading-relaxed">
                This will permanently remove the achievement from your profile. This cannot be undone.
              </p>
              <div className="flex gap-4">
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setCertToDelete(null)}
                  className="flex-1 px-6 py-3 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all border border-slate-200 text-sm"
                >
                  Cancel
                </motion.button>
                <motion.button 
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleDelete}
                  className="flex-1 px-6 py-3 bg-red-500 text-white rounded-2xl font-bold hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 text-sm"
                >
                  Delete
                </motion.button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4 z-[150]">
            <motion.div 
              initial={{ opacity: 0, y: 40, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 40, scale: 0.95 }}
              className="bg-white/90 backdrop-blur-2xl border border-slate-200 rounded-[32px] w-full max-w-md p-10 shadow-2xl relative overflow-hidden premium-shadow"
            >
              {/* Modal Background Glow */}
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2" />
              
              <div className="flex justify-between items-center mb-10 relative z-10">
                <div>
                  <h2 className="text-3xl font-bold text-slate-900">New Credential</h2>
                  <p className="text-slate-400 text-xs font-bold uppercase tracking-widest mt-2">Achievement Details</p>
                </div>
                <motion.button 
                  whileHover={{ rotate: 90, scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setShowModal(false)} 
                  className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-600"
                >
                  <X size={24} />
                </motion.button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Credential Title</label>
                  <input
                    required
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all text-sm text-slate-900 placeholder:text-slate-300"
                    placeholder="e.g. AWS Certified Developer"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Issuing Authority</label>
                  <input
                    required
                    type="text"
                    value={formData.issuer}
                    onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all text-sm text-slate-900 placeholder:text-slate-300"
                    placeholder="e.g. Amazon Web Services"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Issue Date</label>
                  <input
                    type="date"
                    value={formData.issue_date}
                    onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
                    className="w-full bg-slate-50/50 border border-slate-200 rounded-2xl px-5 py-3.5 outline-none focus:ring-2 focus:ring-indigo-500/10 focus:border-indigo-500/50 transition-all text-sm text-slate-900"
                  />
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Credential Image</label>
                  <div className="flex items-center gap-5">
                    <label className="flex-1 flex items-center justify-center gap-3 px-5 py-3.5 border-2 border-dashed border-slate-200 rounded-2xl text-sm font-bold text-slate-400 cursor-pointer hover:border-indigo-500/50 hover:text-slate-600 transition-all bg-slate-50/50 group">
                      <Camera size={20} className="text-indigo-500 group-hover:scale-110 transition-transform" />
                      {uploading ? 'Uploading...' : formData.certificate_url ? 'Change Image' : 'Upload Image'}
                      <input type="file" className="hidden" accept="image/*" onChange={handleFileUpload} />
                    </label>
                    {formData.certificate_url && (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="w-16 h-16 rounded-2xl bg-slate-50 overflow-hidden border border-slate-200 shadow-sm"
                      >
                        <img src={formData.certificate_url} alt="Preview" className="w-full h-full object-cover" />
                      </motion.div>
                    )}
                  </div>
                </div>
                <div className="flex gap-4 pt-6">
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="button" 
                    onClick={() => setShowModal(false)} 
                    className="flex-1 px-8 py-4 bg-slate-50 text-slate-600 rounded-2xl font-bold hover:bg-slate-100 transition-all border border-slate-200 text-sm"
                  >
                    Cancel
                  </motion.button>
                  <motion.button 
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    type="submit" 
                    disabled={uploading} 
                    className="flex-1 px-8 py-4 bg-indigo-500 text-white rounded-2xl font-bold hover:bg-indigo-600 transition-all disabled:opacity-50 shadow-lg shadow-indigo-500/20 text-sm"
                  >
                    Add Credential
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
