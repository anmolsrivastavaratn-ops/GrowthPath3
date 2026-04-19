/// <reference types="vite/client" />
import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence, useSpring, useInView } from 'motion/react';
import {
  ArrowRight,
  Github,
  Twitter,
  Linkedin,
  Zap,
  Shield,
  ChevronRight,
  Terminal,
  Activity,
  Quote,
  Users,
  Menu,
  X,
  Sparkles,
  BookOpen,
  Rocket,
  Code2,
  Cpu,
  Star,
  Play,
  CheckCircle2,
  TrendingUp,
  Award,
  Globe,
  GraduationCap,
  Mic,
  BarChart3,
  Layers
} from 'lucide-react';

/* ─── Animated Counter Hook ─── */
function useCounter(target: number, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return { count, ref };
}

/* ─── Reveal on Scroll ─── */
const Reveal: React.FC<{ children: React.ReactNode; delay?: number; className?: string }> = ({ children, delay = 0, className }) => (
  <motion.div
    initial={{ opacity: 0, y: 40 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, margin: "-80px" }}
    transition={{ duration: 0.7, ease: [0.25, 0.46, 0.45, 0.94], delay }}
    className={className}
  >
    {children}
  </motion.div>
);

/* ─── MAIN LANDING PAGE ─── */
export const LandingPage: React.FC = () => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollTo = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="relative min-h-screen bg-white text-slate-900 overflow-x-hidden selection:bg-indigo-100 selection:text-indigo-900">

      {/* ━━━ NAVBAR ━━━ */}
      <nav className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 ${
        isScrolled
          ? 'py-3 bg-white/80 backdrop-blur-2xl border-b border-slate-100/80 shadow-[0_1px_3px_rgba(0,0,0,0.04)]'
          : 'py-5 bg-transparent'
      }`}>
        <div className="max-w-7xl mx-auto px-5 md:px-8 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-9 h-9 bg-gradient-to-br from-indigo-600 to-indigo-700 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/25 group-hover:scale-110 transition-transform duration-300">
              <Zap size={18} className="text-white fill-current" />
            </div>
            <span className="font-bold text-lg tracking-tight">GrowthPath</span>
          </Link>

          <div className="hidden lg:flex items-center gap-8">
            {['Features', 'Roadmap', 'Vision', 'Contact'].map(item => (
              <a key={item} href={`#${item.toLowerCase()}`} onClick={(e) => scrollTo(e, item.toLowerCase())}
                className="text-[13px] font-semibold text-slate-500 hover:text-indigo-600 transition-colors cursor-pointer">
                {item}
              </a>
            ))}
          </div>

          <div className="hidden lg:flex items-center gap-4">
            <Link to="/login" className="text-[13px] font-semibold text-slate-600 hover:text-indigo-600 transition-colors px-4 py-2">Sign In</Link>
            <Link to="/signup" className="text-[13px] font-semibold text-white bg-slate-900 hover:bg-slate-800 px-5 py-2.5 rounded-xl transition-all shadow-lg shadow-slate-900/10 hover:shadow-slate-900/20 active:scale-[0.98]">
              Get Started Free
            </Link>
          </div>

          <button className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg bg-slate-50 active:scale-95 transition-transform"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}>
            {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              className="absolute top-full left-3 right-3 mt-2 bg-white rounded-2xl p-6 border border-slate-100 shadow-2xl lg:hidden">
              {['Features', 'Roadmap', 'Vision', 'Contact'].map(item => (
                <a key={item} href={`#${item.toLowerCase()}`} onClick={(e) => scrollTo(e, item.toLowerCase())}
                  className="block py-3 text-sm font-semibold text-slate-700 hover:text-indigo-600 transition-colors">{item}</a>
              ))}
              <hr className="my-3 border-slate-100" />
              <Link to="/signup" className="block text-center bg-indigo-600 text-white py-3 rounded-xl font-semibold text-sm">Join Now</Link>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      {/* ━━━ HERO SECTION ━━━ */}
      <section id="home" className="relative min-h-[100vh] flex items-center pt-24 pb-20 overflow-hidden">
        {/* Background Gradient Orbs */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-[30%] -right-[20%] w-[800px] h-[800px] bg-gradient-to-br from-indigo-100/60 via-blue-50/40 to-transparent rounded-full blur-3xl animate-pulse-soft" />
          <div className="absolute -bottom-[20%] -left-[15%] w-[600px] h-[600px] bg-gradient-to-tr from-violet-100/40 via-indigo-50/30 to-transparent rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1000px] h-[1000px] bg-gradient-to-r from-indigo-50/20 to-blue-50/20 rounded-full blur-3xl" />
          {/* Grid pattern */}
          <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(#4f46e5 0.5px, transparent 0.5px)', backgroundSize: '32px 32px' }} />
        </div>

        <div className="max-w-7xl mx-auto px-5 md:px-8 w-full relative z-10">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* Left — Copy */}
            <div>
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 mb-8">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500" />
                </span>
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-indigo-600">Trusted by 10,000+ students</span>
              </motion.div>

              <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.1 }}
                className="text-[2.75rem] sm:text-5xl md:text-[3.5rem] lg:text-[3.75rem] font-extrabold leading-[1.08] tracking-[-0.03em] mb-7">
                <span className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 bg-clip-text text-transparent">Build skills.</span><br />
                <span className="bg-gradient-to-r from-indigo-600 via-indigo-500 to-blue-500 bg-clip-text text-transparent">Get discovered.</span><br />
                <span className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-700 bg-clip-text text-transparent">Land your dream role.</span>
              </motion.h1>

              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.2 }}
                className="text-lg md:text-xl text-slate-500 leading-[1.7] mb-10 max-w-lg font-normal">
                GrowthPath is the high-fidelity career platform where students document growth, practice AI-powered mock interviews, and connect with top recruiters.
              </motion.p>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4 mb-12">
                <Link to="/signup"
                  className="group relative inline-flex items-center justify-center gap-2 px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold text-[15px] hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 active:scale-[0.98] overflow-hidden">
                  <span className="relative z-10">Start Your Journey</span>
                  <ArrowRight size={18} className="relative z-10 group-hover:translate-x-0.5 transition-transform" />
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                </Link>
                <Link to="/dashboard"
                  className="inline-flex items-center justify-center gap-2 px-8 py-4 bg-white text-slate-700 rounded-2xl font-bold text-[15px] border border-slate-200 hover:border-indigo-200 hover:text-indigo-600 transition-all shadow-sm hover:shadow-md active:scale-[0.98]">
                  <Play size={16} className="fill-current" />
                  Explore Demo
                </Link>
              </motion.div>

              {/* Social Proof */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
                className="flex items-center gap-5">
                <div className="flex -space-x-2.5">
                  {[1,2,3,4,5].map(i => (
                    <img key={i} src={`https://i.pravatar.cc/80?img=${i+20}`} alt=""
                      className="w-9 h-9 rounded-full border-[2.5px] border-white object-cover shadow-sm" />
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1 mb-0.5">
                    {[1,2,3,4,5].map(i => <Star key={i} size={13} className="text-amber-400 fill-current" />)}
                  </div>
                  <p className="text-xs text-slate-500 font-medium">Rated <span className="text-slate-800 font-bold">4.9/5</span> by students</p>
                </div>
              </motion.div>
            </div>

            {/* Right — Hero Visual */}
            <motion.div initial={{ opacity: 0, x: 40, scale: 0.95 }} animate={{ opacity: 1, x: 0, scale: 1 }}
              transition={{ duration: 1, delay: 0.2, ease: [0.25, 0.46, 0.45, 0.94] }}
              className="relative hidden lg:block">

              {/* Main Dashboard Card */}
              <div className="relative bg-white rounded-[28px] border border-slate-200/80 shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] overflow-hidden">
                {/* Window Chrome */}
                <div className="h-11 bg-slate-50 border-b border-slate-100 flex items-center px-4 gap-2">
                  <div className="flex gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full bg-red-300" />
                    <div className="w-2.5 h-2.5 rounded-full bg-amber-300" />
                    <div className="w-2.5 h-2.5 rounded-full bg-emerald-300" />
                  </div>
                  <div className="flex-1 flex justify-center">
                    <div className="bg-white border border-slate-200 rounded-lg px-4 py-1 text-[10px] text-slate-400 font-mono">growthpath.com/dashboard</div>
                  </div>
                </div>

                {/* Dashboard Mock Content */}
                <div className="p-6 pb-8">
                  {/* Top Bar */}
                  <div className="flex items-center justify-between mb-6">
                    <div>
                      <div className="text-sm font-bold text-slate-900">Welcome back, Anmol 👋</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">Your growth streak: <span className="text-emerald-500 font-bold">14 days</span></div>
                    </div>
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center text-white text-xs font-bold">A</div>
                  </div>

                  {/* Stats Row */}
                  <div className="grid grid-cols-3 gap-3 mb-6">
                    {[
                      { label: 'Projects', value: '12', icon: <Code2 size={14} />, color: 'bg-indigo-50 text-indigo-600' },
                      { label: 'Skills', value: '24', icon: <Layers size={14} />, color: 'bg-emerald-50 text-emerald-600' },
                      { label: 'Score', value: '94', icon: <TrendingUp size={14} />, color: 'bg-amber-50 text-amber-600' },
                    ].map((s, i) => (
                      <div key={i} className="bg-slate-50 rounded-xl p-3 border border-slate-100">
                        <div className={`w-7 h-7 rounded-lg ${s.color} flex items-center justify-center mb-2`}>{s.icon}</div>
                        <div className="text-lg font-bold text-slate-900">{s.value}</div>
                        <div className="text-[10px] text-slate-400 font-medium">{s.label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Progress Bar */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-slate-700">Career Readiness</span>
                      <span className="text-xs font-bold text-indigo-600">87%</span>
                    </div>
                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                      <motion.div initial={{ width: 0 }} animate={{ width: '87%' }} transition={{ duration: 1.5, delay: 0.8, ease: "easeOut" }}
                        className="h-full bg-gradient-to-r from-indigo-500 to-indigo-600 rounded-full" />
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Elements */}
              <motion.div animate={{ y: [0, -12, 0] }} transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute -top-4 -left-8 bg-white rounded-2xl border border-slate-100 shadow-xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                  <CheckCircle2 size={20} className="text-emerald-500" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">Interview Cleared!</div>
                  <div className="text-[10px] text-slate-400">SDE-1 at Google</div>
                </div>
              </motion.div>

              <motion.div animate={{ y: [0, 10, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-3 -right-6 bg-white rounded-2xl border border-slate-100 shadow-xl p-4 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                  <Mic size={20} className="text-indigo-500" />
                </div>
                <div>
                  <div className="text-xs font-bold text-slate-900">AI Mock Interview</div>
                  <div className="text-[10px] text-slate-400">Live with Grow AI</div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ━━━ TRUST BAR ━━━ */}
      <section className="py-14 bg-slate-50/60 border-y border-slate-100/60">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <p className="text-center text-[11px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-8">Trusted by students from top institutions</p>
          <div className="flex flex-wrap items-center justify-center gap-x-14 gap-y-6 opacity-40">
            {['IIT Delhi', 'NIT Trichy', 'BITS Pilani', 'VIT Vellore', 'IIIT Hyderabad', 'DTU Delhi'].map(name => (
              <span key={name} className="text-sm font-bold text-slate-900 tracking-tight">{name}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ STATS SECTION ━━━ */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { target: 10000, suffix: '+', label: 'Active Students', icon: <Users size={20} /> },
              { target: 500, suffix: '+', label: 'Partner Companies', icon: <Globe size={20} /> },
              { target: 95, suffix: '%', label: 'Placement Rate', icon: <TrendingUp size={20} /> },
              { target: 50, suffix: '+', label: 'Skill Modules', icon: <GraduationCap size={20} /> },
            ].map((stat, i) => {
              const { count, ref } = useCounter(stat.target);
              return (
                <Reveal key={i} delay={i * 0.1}>
                  <div className="text-center group">
                    <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300">
                      {stat.icon}
                    </div>
                    <div className="text-3xl md:text-4xl font-extrabold text-slate-900 tracking-tight mb-1">
                      <span ref={ref}>{count.toLocaleString()}</span>{stat.suffix}
                    </div>
                    <div className="text-sm text-slate-500 font-medium">{stat.label}</div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ━━━ FEATURES — BENTO GRID ━━━ */}
      <section id="features" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <Reveal>
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 border border-indigo-100 mb-5">
                <Sparkles size={14} className="text-indigo-600" />
                <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-indigo-600">Platform Features</span>
              </div>
              <h2 className="text-3xl md:text-[2.75rem] font-extrabold tracking-[-0.02em] text-slate-900 mb-4">
                Everything you need to <span className="text-indigo-600">accelerate</span> your career
              </h2>
              <p className="text-lg text-slate-500 max-w-2xl mx-auto font-normal leading-relaxed">
                From AI-powered mock interviews to verified credentials — one ecosystem built for your professional evolution.
              </p>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              { icon: <Mic size={24} />, title: 'AI Mock Interviews', desc: 'Practice with Grow AI — a strict, professional interviewer that adapts to SDE, IoT, Embedded & VLSI roles in real-time voice.', accent: 'from-indigo-500 to-blue-500', bg: 'bg-indigo-50', text: 'text-indigo-600' },
              { icon: <Terminal size={24} />, title: 'Project Sandbox', desc: 'Showcase your code in live, interactive environments. Recruiters can test and run your projects directly.', accent: 'from-emerald-500 to-teal-500', bg: 'bg-emerald-50', text: 'text-emerald-600' },
              { icon: <BarChart3 size={24} />, title: 'Growth Analytics', desc: 'Track your skill evolution with precision metrics. Visualize progress across technical domains over time.', accent: 'from-amber-500 to-orange-500', bg: 'bg-amber-50', text: 'text-amber-600' },
              { icon: <Shield size={24} />, title: 'Verified Credentials', desc: 'Earn trust with credentials verified by industry-standard benchmarks. Stand out with proof, not claims.', accent: 'from-violet-500 to-purple-500', bg: 'bg-violet-50', text: 'text-violet-600' },
              { icon: <Activity size={24} />, title: 'Career Readiness Score', desc: 'Get a real-time score based on your projects, skills, and interview performance. Know exactly where you stand.', accent: 'from-rose-500 to-pink-500', bg: 'bg-rose-50', text: 'text-rose-600' },
              { icon: <Users size={24} />, title: 'Professional Network', desc: 'Connect with peers, mentors, and recruiters. Build your professional community and get discovered.', accent: 'from-sky-500 to-cyan-500', bg: 'bg-sky-50', text: 'text-sky-600' },
            ].map((feat, i) => (
              <Reveal key={i} delay={i * 0.08}>
                <div className="group relative bg-white border border-slate-100 rounded-2xl p-7 hover:border-slate-200 hover:shadow-[0_8px_30px_rgba(0,0,0,0.06)] transition-all duration-500 h-full cursor-default">
                  <div className={`w-12 h-12 rounded-xl ${feat.bg} ${feat.text} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                    {feat.icon}
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">{feat.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{feat.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ ROADMAP / COMING SOON ━━━ */}
      <section id="roadmap" className="py-24 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <Reveal>
            <div className="flex flex-col lg:flex-row items-end justify-between gap-8 mb-16">
              <div className="lg:max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-200/60 mb-5">
                  <Rocket size={14} className="text-slate-600" />
                  <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-slate-600">Launching Soon</span>
                </div>
                <h2 className="text-3xl md:text-[2.75rem] font-extrabold tracking-[-0.02em] text-slate-900 mb-4">The next evolution is coming</h2>
                <p className="text-lg text-slate-500 font-normal leading-relaxed">
                  Advanced modules to bridge the gap between education and industry mastery.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              { icon: <Users size={28} />, title: 'Mentor-Led Interview Training', desc: 'Real guidance from industry veterans. Master the psychological and technical nuances of high-stakes interviews with 1-on-1 mentoring sessions.', tag: 'Q3 2026' },
              { icon: <BookOpen size={28} />, title: 'Smart Engineering Modules', desc: 'Concepts simplified through high-precision visualization. Master your BTech curriculum with exam-focused precision and industry-relevant depth.', tag: 'Q4 2026' },
            ].map((item, i) => (
              <Reveal key={i} delay={i * 0.15}>
                <div className="group bg-white border border-slate-100 rounded-2xl p-8 hover:border-indigo-200 transition-all duration-500 h-full relative overflow-hidden">
                  <div className="absolute top-6 right-6 px-3 py-1 rounded-full bg-indigo-50 text-indigo-600 text-[10px] font-bold uppercase tracking-widest">
                    {item.tag}
                  </div>
                  <div className="mb-6 w-14 h-14 rounded-2xl bg-slate-50 text-slate-400 group-hover:bg-indigo-600 group-hover:text-white flex items-center justify-center transition-all duration-300">
                    {item.icon}
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 mb-3">{item.title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed">{item.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ━━━ FOUNDER VISION ━━━ */}
      <section id="vision" className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-5 md:px-8">
          <Reveal>
            <div className="relative bg-gradient-to-br from-slate-50 to-white border border-slate-100 rounded-[32px] p-8 md:p-16 overflow-hidden">
              <div className="absolute top-0 right-0 w-1/3 h-full bg-gradient-to-l from-indigo-50/30 to-transparent pointer-events-none" />

              <div className="flex flex-col lg:flex-row items-center gap-12 lg:gap-20 relative z-10">
                <div className="flex-1 text-center lg:text-left">
                  <Quote size={40} className="text-indigo-200 mb-6 mx-auto lg:mx-0" />
                  <h2 className="text-2xl md:text-4xl font-extrabold text-slate-900 leading-[1.25] mb-8">
                    "My vision is to bring learning, growth, and real opportunities into one powerful ecosystem."
                  </h2>
                  <div className="flex items-center gap-4 justify-center lg:justify-start">
                    <div className="w-10 h-[2px] bg-indigo-600 rounded-full hidden lg:block" />
                    <div>
                      <p className="font-bold text-lg text-slate-900">Anmol Ratan Srivastava</p>
                      <p className="text-sm text-slate-500">Founder & CEO, GrowthPath</p>
                    </div>
                  </div>
                </div>

                <div className="relative flex-shrink-0">
                  <div className="w-56 h-56 md:w-72 md:h-72 rounded-[28px] overflow-hidden border-[6px] border-white shadow-2xl bg-slate-100">
                    <img src="/founder.jpg" alt="Anmol Ratan Srivastava"
                      className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700"
                      onError={(e) => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=400&auto=format&fit=crop'; }} />
                  </div>
                  <div className="absolute -bottom-3 -right-3 w-16 h-16 bg-indigo-100 rounded-2xl rotate-12 -z-10" />
                  <div className="absolute -top-3 -left-3 w-12 h-12 bg-blue-100 rounded-xl -rotate-12 -z-10" />
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ━━━ FINAL CTA ━━━ */}
      <section className="py-24 px-5 md:px-8">
        <div className="max-w-5xl mx-auto">
          <Reveal>
            <div className="relative bg-slate-900 rounded-[32px] p-12 md:p-20 text-center overflow-hidden">
              {/* BG Effects */}
              <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/15 rounded-full blur-[100px] -mr-20 -mt-20 pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-60 h-60 bg-blue-500/10 rounded-full blur-[80px] -ml-16 -mb-16 pointer-events-none" />

              <h2 className="text-3xl md:text-5xl font-extrabold text-white mb-5 tracking-tight relative z-10">Start your path today</h2>
              <p className="text-lg text-slate-400 mb-10 max-w-xl mx-auto font-normal leading-relaxed relative z-10">
                Join thousands of students documenting their technical mastery and getting discovered by top companies.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 relative z-10">
                <Link to="/signup"
                  className="w-full sm:w-auto px-10 py-4 bg-white text-slate-900 rounded-2xl font-bold text-[15px] hover:bg-slate-50 transition-all active:scale-[0.98] shadow-xl">
                  Get Started Free
                </Link>
                <div className="flex items-center gap-2 px-5 py-3 bg-white/5 backdrop-blur-md rounded-xl text-white border border-white/10">
                  <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
                  <span className="text-xs font-bold uppercase tracking-wider">10k+ students active</span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ━━━ FOOTER ━━━ */}
      <footer id="contact" className="pt-20 pb-12 px-5 md:px-8 border-t border-slate-100 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            <div className="space-y-5">
              <Link to="/" className="flex items-center gap-2.5">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <Zap size={14} className="text-white fill-current" />
                </div>
                <span className="font-bold text-lg tracking-tight">GrowthPath</span>
              </Link>
              <p className="text-sm text-slate-500 leading-relaxed">The premium ecosystem for next-generation technical talent.</p>
              <div className="flex gap-3">
                {[
                  { icon: <Github size={16} />, href: '#' },
                  { icon: <Twitter size={16} />, href: '#' },
                  { icon: <Linkedin size={16} />, href: '#' },
                ].map((s, i) => (
                  <a key={i} href={s.href} className="w-9 h-9 rounded-lg bg-slate-50 flex items-center justify-center text-slate-400 hover:bg-slate-900 hover:text-white transition-all duration-300">
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>

            {[
              { title: 'Platform', links: ['Dashboard', 'Projects', 'Interview AI', 'Roadmaps'] },
              { title: 'Company', links: ['About', 'Careers', 'Blog', 'Contact'] },
            ].map((col, i) => (
              <div key={i}>
                <h4 className="font-bold text-sm text-slate-900 mb-5">{col.title}</h4>
                <ul className="space-y-3">
                  {col.links.map(link => (
                    <li key={link}><a href="#" className="text-sm text-slate-500 hover:text-indigo-600 transition-colors">{link}</a></li>
                  ))}
                </ul>
              </div>
            ))}

            <div>
              <h4 className="font-bold text-sm text-slate-900 mb-5">Stay Updated</h4>
              <p className="text-sm text-slate-500 mb-4">Get weekly updates on new features and releases.</p>
              <div className="relative">
                <input type="email" placeholder="your@email.com"
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-200 transition-all" />
                <button className="absolute right-1.5 top-1.5 p-2 bg-slate-900 text-white rounded-lg hover:bg-slate-800 transition-colors">
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-100 flex flex-col md:flex-row justify-between items-center gap-3 text-xs text-slate-400">
            <p>© 2026 GrowthPath. All rights reserved.</p>
            <div className="flex gap-6">
              <a href="#" className="hover:text-slate-600 transition-colors">Privacy</a>
              <a href="#" className="hover:text-slate-600 transition-colors">Terms</a>
              <a href="#" className="hover:text-slate-600 transition-colors">Security</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
