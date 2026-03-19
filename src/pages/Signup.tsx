import React, { useState } from 'react';
import { supabase, isConfigured } from '../lib/supabase';
import { toast } from 'react-hot-toast';
import { Link, useNavigate } from 'react-router-dom';
import { Zap, ArrowRight, Mail, Lock, User, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';

export const Signup: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [loading, setLoading] = useState(false);
  const [signedUp, setSignedUp] = useState(false);
  const navigate = useNavigate();

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateEmail(email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (password.length < 6) {
      toast.error('Password must be at least 6 characters');
      return;
    }

    if (!isConfigured) {
      console.log('Demo Mode: Bypassing real signup');
      setLoading(true);
      setTimeout(() => {
        localStorage.setItem('demo_logged_in', 'true');
        toast.success('Account created in Demo Mode!');
        window.location.href = '/dashboard/feed';
        setLoading(false);
      }, 1000);
      return;
    }

    setLoading(true);

    try {
      const { data: existingUser, error: checkError } = await supabase
        .from('profiles')
        .select('username')
        .eq('username', username.toLowerCase())
        .maybeSingle();

      if (checkError) {
        console.error('Check error:', checkError);
      }

      if (existingUser) {
        toast.error('This username is already taken. Please choose another one.');
        setLoading(false);
        return;
      }

      const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        options: {
          data: {
            username: username.toLowerCase(),
            full_name: username,
          }
        }
      });
      
      if (error) {
        if (error.message.includes('database error saving new user')) {
          toast.error('Username or Email already exists. Please try a different one.');
        } else {
          toast.error(error.message);
        }
        setLoading(false);
        return;
      }

      if (data.user) {
        if (!data.session) {
          setSignedUp(true);
          toast.success('Verification email sent!');
        } else {
          toast.success('Account created successfully!');
          navigate('/dashboard/feed');
        }
      }
    } catch (err: any) {
      console.error('Signup error:', err);
      toast.error(err.message || 'An unexpected error occurred during signup');
    } finally {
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
    } catch (err: any) {
      toast.error(err.message || 'Failed to resend email');
    } finally {
      setLoading(false);
    }
  };

  if (signedUp) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg p-6 relative overflow-hidden font-sans">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-10 text-center relative z-10 shadow-sm">
          <div className="w-16 h-16 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-8 shadow-sm border border-indigo-100">
            <Mail size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-4">Check your email</h1>
          <p className="text-slate-500 mb-10 leading-relaxed font-light">
            We've sent a verification link to <span className="font-bold text-slate-900">{email}</span>. Please click the link to verify your account.
          </p>
          <div className="space-y-4">
            <Link to="/login" className="block w-full bg-indigo-500 text-white px-8 py-4 rounded-xl font-bold hover:bg-indigo-600 transition-all shadow-sm">
              Back to Login
            </Link>
            <button 
              onClick={handleResend}
              disabled={loading}
              className="block w-full text-indigo-600 font-bold hover:underline disabled:opacity-50 text-sm"
            >
              {loading ? 'Sending...' : "Didn't receive email? Resend"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-bg p-6 relative overflow-hidden font-sans">
      
      {/* Background Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[120px] pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-md w-full bg-white border border-slate-200 rounded-3xl p-10 relative z-10 shadow-sm"
      >
        <div className="text-center mb-10">
          <div className="w-12 h-12 bg-indigo-500 rounded-xl flex items-center justify-center mx-auto mb-6 shadow-sm">
            <Zap size={24} className="text-white fill-current" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Join GrowthPath</h1>
          <p className="text-slate-500 font-light">Create your professional student profile.</p>
        </div>

        <form onSubmit={handleSignup} className="space-y-4">
          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Username</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300 font-bold text-sm">@</span>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value.replace(/\s+/g, ''))}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-12 py-3.5 outline-none focus:border-indigo-500/50 transition-all text-sm text-slate-900 placeholder:text-slate-300"
                placeholder="johndoe"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-12 py-3.5 outline-none focus:border-indigo-500/50 transition-all text-sm text-slate-900 placeholder:text-slate-300"
                placeholder="name@example.com"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest ml-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-12 py-3.5 outline-none focus:border-indigo-500/50 transition-all text-sm text-slate-900 placeholder:text-slate-300"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            disabled={loading}
            className="group w-full bg-indigo-500 text-white py-4 rounded-xl font-bold flex items-center justify-center gap-2 hover:bg-indigo-600 transition-all disabled:opacity-50 mt-4 shadow-sm"
          >
            {loading ? 'Initializing...' : 'Join Now'}
            <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </form>

        <p className="mt-10 text-center text-sm text-slate-500 font-light">
          Already on GrowthPath? <Link to="/login" className="text-indigo-600 font-bold hover:underline">Sign In</Link>
        </p>
      </motion.div>
    </div>
  );
};
