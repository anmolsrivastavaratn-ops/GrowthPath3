import React, { useState } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { useNavigate, Link } from 'react-router-dom';
import { Zap, ArrowRight, Mail, Lock } from 'lucide-react';
import { motion } from 'motion/react';

export const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  React.useEffect(() => {
    if (user) navigate('/dashboard/feed');
  }, [user, navigate]);

  const [showResend, setShowResend] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Login attempt started for:', email);
    
    if (!isConfigured) {
      console.log('Demo Mode: Bypassing real authentication');
      setLoading(true);
      setTimeout(() => {
        localStorage.setItem('demo_logged_in', 'true');
        toast.success('Logged in as Demo User!');
        window.location.href = '/dashboard/feed';
        setLoading(false);
      }, 1000);
      return;
    }

    if (!email || !password) {
      toast.error('Please enter both email and password');
      return;
    }
    
    setLoading(true);
    setShowResend(false);
    console.log('Setting loading to true...');

    try {
      console.log('Calling supabase.auth.signInWithPassword...');
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      console.log('Supabase response received:', { data, error });
      
      if (error) {
        console.error('Login error:', error);
        if (error.message.toLowerCase().includes('email not confirmed')) {
          toast.error('Please verify your email address before logging in.');
          setShowResend(true);
        } else {
          toast.error(error.message);
        }
      } else if (data.user) {
        console.log('Login successful, user data:', data.user);
        toast.success('Logged in successfully!');
        
        // Small delay to ensure toast is seen and state is updated
        setTimeout(() => {
          console.log('Navigating to dashboard...');
          navigate('/dashboard/feed');
        }, 500);
      } else {
        console.warn('Login returned no error but no user either.');
        toast.error('Login failed. Please try again.');
      }
    } catch (err: any) {
      console.error('Login catch block error:', err);
      toast.error(err.message || 'An unexpected error occurred during login');
    } finally {
      console.log('Setting loading to false...');
      setLoading(false);
    }
  };

  const handleResend = async () => {
    setLoading(true);
    try {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email: email,
      });
      if (error) throw error;
      toast.success('Verification email resent!');
      setShowResend(false);
    } catch (err: any) {
      toast.error(err.message || 'Failed to resend email');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/dashboard/feed`
      }
    });
    if (error) toast.error(error.message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-6 relative overflow-hidden font-sans">
      
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white border border-slate-200 rounded-[32px] p-10 relative z-10 shadow-sm"
      >
        <div className="text-center mb-10">
          <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Zap size={24} className="text-white fill-current" />
          </div>
          <h1 className="text-3xl font-bold mb-2 text-slate-900">Welcome Back</h1>
          <p className="text-slate-500 text-sm font-light">Initialize your professional session.</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-6">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email_Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-12 py-4 outline-none focus:border-indigo-500/50 transition-all text-sm text-slate-900 placeholder:text-slate-300"
                placeholder="name@protocol.com"
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Access_Key</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-12 py-4 outline-none focus:border-indigo-500/50 transition-all text-sm text-slate-900 placeholder:text-slate-300"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="group w-full bg-indigo-500 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-600 transition-all disabled:opacity-50 shadow-sm"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
          
          {showResend && (
            <button
              type="button"
              onClick={handleResend}
              disabled={loading}
              className="w-full text-indigo-600 font-bold hover:underline text-xs"
            >
              {loading ? 'Sending...' : 'Resend verification link'}
            </button>
          )}
        </form>

        <div className="mt-8 relative">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-slate-100"></div>
          </div>
          <div className="relative flex justify-center text-[10px] font-bold uppercase tracking-widest">
            <span className="px-4 bg-white text-slate-400">Or_Continue_With</span>
          </div>
        </div>

        <button
          onClick={handleGoogleLogin}
          className="mt-8 w-full flex items-center justify-center gap-3 px-4 py-4 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-all shadow-sm"
        >
          <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
          <span className="font-bold text-sm text-slate-600">Google Account</span>
        </button>

        <p className="mt-10 text-center text-sm text-slate-500 font-light">
          New to the network? <Link to="/signup" className="text-indigo-600 font-bold hover:underline">Create Account</Link>
        </p>
      </motion.div>
    </div>
  );
};
