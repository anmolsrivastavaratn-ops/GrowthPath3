import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform, AnimatePresence } from 'motion/react';
import { 
  ArrowRight, 
  Github, 
  Twitter, 
  Linkedin, 
  Zap, 
  Shield, 
  Globe,
  ChevronRight,
  Terminal,
  Activity,
  ChevronLeft,
  Quote,
  Award,
  Users,
  Menu,
  X,
  Sparkles,
  BookOpen,
  Rocket,
  Trophy
} from 'lucide-react';
import { ThreeDBackground } from '../components/ThreeDBackground';

const BANNER_ITEMS = [
  {
    title: <>Train for Real <span className="text-indigo-400">Interviews</span> with Real <span className="text-indigo-400">Mentors</span> 👨‍🏫</>,
    description: "Experience live interview training with real guidance and feedback",
    image: "https://images.unsplash.com/photo-1521791136064-7986c2920216?q=60&w=800&auto=format&fit=crop",
    color: "bg-indigo-600",
    isComingSoon: true,
    duration: 5000
  },
  {
    title: <>Compete in <span className="text-emerald-400">Global</span> Contests & <span className="text-yellow-400">Leaderboards</span> 🏆</>,
    description: "Climb the global leaderboard, compete in high-stakes contests, and win exciting rewards.",
    image: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?q=60&w=800&auto=format&fit=crop",
    color: "bg-slate-900",
    isComingSoon: true,
    duration: 4000
  },
  {
    title: <>Crack <span className="text-blue-400">Company-Level</span> Exams with BTech Modules 📚</>,
    description: "Prepare with industry-focused content designed to help you clear real exams",
    image: "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?q=60&w=800&auto=format&fit=crop",
    color: "bg-blue-600",
    isComingSoon: true,
    duration: 4000
  },
  {
    title: <>Master <span className="text-indigo-400">Aptitude</span> with our AI <span className="text-indigo-400">Trainer</span> 🧠</>,
    description: "Practice Quantitative, Logical, and Data Interpretation with AI-powered learning and exam modes.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=60&w=800&auto=format&fit=crop",
    color: "bg-indigo-600",
    duration: 4000,
    link: "/dashboard/aptitude"
  },
  {
    title: <>Build an ATS-Friendly <span className="text-emerald-400">Resume</span> in Minutes 📄</>,
    description: "Create a professional, ATS-optimized resume tailored for tech roles with our smart builder.",
    image: "https://images.unsplash.com/photo-1586281380349-632531db7ed4?q=60&w=800&auto=format&fit=crop",
    color: "bg-emerald-600",
    duration: 4000,
    link: "/resume-builder"
  },
  {
    title: "AI Interview Preparation",
    description: "Master your technical interviews with our advanced AI-driven simulator.",
    image: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?q=60&w=800&auto=format&fit=crop",
    color: "bg-indigo-600",
    duration: 3500
  },
  {
    title: "Professional Profile Setup",
    description: "Build a world-class technical portfolio that gets you noticed.",
    image: "https://images.unsplash.com/photo-1460925895917-afdab827c52f?q=60&w=800&auto=format&fit=crop",
    color: "bg-violet-600",
    duration: 3500
  },
  {
    title: "Direct Job Placements",
    description: "Connect directly with top-tier tech companies looking for talent.",
    image: "https://images.unsplash.com/photo-1521737711867-e3b97375f902?q=60&w=800&auto=format&fit=crop",
    color: "bg-slate-900",
    duration: 3500
  }
];

const BannerSlider = () => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const duration = BANNER_ITEMS[currentIndex].duration || 3500;
    const timer = setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % BANNER_ITEMS.length);
    }, duration);
    return () => clearTimeout(timer);
  }, [currentIndex]);

  return (
    <div className="relative w-full h-[300px] sm:h-[400px] md:h-[600px] overflow-hidden mb-0 shadow-2xl group">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentIndex}
          initial={{ opacity: 0, scale: 1.05 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          transition={{ duration: 1, ease: "easeInOut" }}
          className="absolute inset-0"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent z-10" />
          <img 
            src={BANNER_ITEMS[currentIndex].image} 
            alt="Banner"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 z-20 flex flex-col justify-center">
            <div className="max-w-[1450px] mx-auto w-full px-5 md:px-[40px] lg:px-[60px]">
              {BANNER_ITEMS[currentIndex].isComingSoon && (
                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="inline-flex items-center gap-1.5 sm:gap-2 px-3 py-1 sm:px-4 sm:py-1.5 rounded-full bg-indigo-500 text-white text-[10px] sm:text-xs font-black uppercase tracking-[0.2em] mb-3 sm:mb-6 shadow-xl shadow-indigo-500/40 border border-white/20"
                >
                  <Sparkles size={12} className="sm:w-3.5 sm:h-3.5" />
                  Coming Soon
                </motion.div>
              )}
              <motion.span 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="text-indigo-400 font-bold uppercase tracking-widest text-[10px] sm:text-xs md:text-sm mb-2 sm:mb-4 block"
              >
                Featured Module
              </motion.span>
              <motion.h2 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="text-[20px] sm:text-2xl md:text-6xl lg:text-7xl font-bold text-white mb-2 sm:mb-4 md:mb-6 max-w-4xl leading-[1.1] tracking-tight"
              >
                {BANNER_ITEMS[currentIndex].title}
              </motion.h2>
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
                className="text-[12px] sm:text-sm md:text-2xl max-w-2xl font-light leading-relaxed text-slate-300"
              >
                {BANNER_ITEMS[currentIndex].description}
              </motion.p>
              {(BANNER_ITEMS[currentIndex] as any).link && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mt-4 sm:mt-8"
                >
                  <Link 
                    to={(BANNER_ITEMS[currentIndex] as any).link}
                    className="inline-flex items-center gap-1.5 sm:gap-2 px-4 py-2 sm:px-8 sm:py-4 bg-white text-slate-900 rounded-lg sm:rounded-xl font-bold text-[12px] sm:text-lg hover:bg-slate-100 transition-all shadow-xl"
                  >
                    Try it now <ArrowRight size={14} className="sm:w-5 sm:h-5" />
                  </Link>
                </motion.div>
              )}
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation Dots */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-30 flex gap-3">
        {BANNER_ITEMS.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrentIndex(i)}
            className={`h-1.5 rounded-full transition-all duration-500 ${
              i === currentIndex ? "w-10 bg-white shadow-[0_0_15px_rgba(255,255,255,0.5)]" : "w-2.5 bg-white/30 hover:bg-white/60"
            }`}
          />
        ))}
      </div>

      {/* Arrows */}
      <button 
        onClick={() => setCurrentIndex((prev) => (prev - 1 + BANNER_ITEMS.length) % BANNER_ITEMS.length)}
        className="absolute left-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
      >
        <ChevronLeft size={24} />
      </button>
      <button 
        onClick={() => setCurrentIndex((prev) => (prev + 1) % BANNER_ITEMS.length)}
        className="absolute right-6 top-1/2 -translate-y-1/2 z-30 w-12 h-12 rounded-full bg-white/10 backdrop-blur-md border border-white/20 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity hover:bg-white/20"
      >
        <ChevronRight size={24} />
      </button>
    </div>
  );
};

export const LandingPage: React.FC = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('');
  const [isScrolled, setIsScrolled] = useState(false);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"]
  });

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
      
      const sections = ['home', 'features', 'explore', 'community', 'roadmaps', 'contact'];
      const current = sections.find(section => {
        const element = document.getElementById(section);
        if (element) {
          const rect = element.getBoundingClientRect();
          return rect.top <= 150 && rect.bottom >= 150;
        }
        return false;
      });
      if (current) setActiveSection(current);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToSection = (e: React.MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    const targetId = id.replace('#', '');
    const element = document.getElementById(targetId);
    if (element) {
      const offset = 100;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
    setIsMobileMenuOpen(false);
  };

  const y = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <div ref={containerRef} className="relative min-h-screen bg-[#F8FAFC] text-slate-900 overflow-x-hidden font-sans">
      
      {/* Scroll Progress Bar */}
      <motion.div 
        className="fixed top-0 left-0 right-0 h-1 bg-indigo-500 z-[1000] origin-left"
        style={{ scaleX: scrollYProgress }}
      />
      
      {/* Navigation */}
      <motion.nav 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
        className={`fixed top-0 left-0 right-0 z-[100] transition-all duration-500 bg-white border-b border-slate-200 ${
          isScrolled ? 'py-2' : 'py-3'
        }`}
      >
        <div className="w-full px-5 md:px-[40px] lg:px-[60px] flex items-center justify-between transition-all duration-500">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-110 transition-transform">
                <Zap size={20} className="text-white fill-current" />
              </div>
              <span className="font-bold text-xl tracking-tight text-slate-900">GrowthPath</span>
            </Link>
          </div>
          
          <div className="hidden lg:flex items-center gap-8">
            <NavLink href="#home" active={activeSection === 'home'} onClick={(e) => scrollToSection(e, '#home')}>Home</NavLink>
            <NavLink href="#features" active={activeSection === 'features'} onClick={(e) => scrollToSection(e, '#features')}>Features</NavLink>
            <NavLink href="#skills" active={activeSection === 'skills'} onClick={(e) => scrollToSection(e, '#skills')}>Skills</NavLink>
            <NavLink href="#explore" active={activeSection === 'explore'} onClick={(e) => scrollToSection(e, '#explore')}>Explore</NavLink>
            <NavLink href="#community" active={activeSection === 'community'} onClick={(e) => scrollToSection(e, '#community')}>Community</NavLink>
            <NavLink href="#roadmaps" active={activeSection === 'roadmaps'} onClick={(e) => scrollToSection(e, '#roadmaps')}>Roadmaps</NavLink>
            <NavLink href="#contact" active={activeSection === 'contact'} onClick={(e) => scrollToSection(e, '#contact')}>Contact</NavLink>
            <Link to="/dashboard/aptitude" className="text-base font-bold text-indigo-600 hover:text-indigo-700 transition-all">Aptitude Trainer 🧠</Link>
            <Link to="/resume-builder" className="text-base font-bold text-emerald-600 hover:text-emerald-700 transition-all">Resume Builder 🚀</Link>
          </div>

          <div className="hidden lg:flex items-center gap-6">
            <Link to="/login" className="text-base font-bold text-slate-600 hover:text-indigo-600 transition-all">Sign In</Link>
            <Link to="/signup" className="relative group">
              <div className="absolute -inset-0.5 bg-gradient-to-r from-indigo-600 to-blue-600 rounded-xl blur opacity-30 group-hover:opacity-60 transition duration-300"></div>
              <div className="relative bg-indigo-600 text-white px-6 py-2.5 rounded-xl text-base font-bold hover:bg-indigo-700 transition-all flex items-center gap-2">
                Join Now
                <ArrowRight size={18} />
              </div>
            </Link>
          </div>

          {/* Mobile Menu Toggle */}
          <button 
            className="lg:hidden w-10 h-10 flex items-center justify-center rounded-xl bg-slate-100 text-slate-900"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          >
            {isMobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile Menu Overlay */}
        <AnimatePresence>
          {isMobileMenuOpen && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-full left-4 right-4 mt-4 bg-white rounded-3xl p-8 border border-slate-200 shadow-2xl lg:hidden flex flex-col gap-6"
            >
              <NavLink href="#home" active={activeSection === 'home'} onClick={(e) => scrollToSection(e, '#home')}>Home</NavLink>
              <NavLink href="#features" active={activeSection === 'features'} onClick={(e) => scrollToSection(e, '#features')}>Features</NavLink>
              <NavLink href="#skills" active={activeSection === 'skills'} onClick={(e) => scrollToSection(e, '#skills')}>Skills</NavLink>
              <NavLink href="#explore" active={activeSection === 'explore'} onClick={(e) => scrollToSection(e, '#explore')}>Explore</NavLink>
              <NavLink href="#community" active={activeSection === 'community'} onClick={(e) => scrollToSection(e, '#community')}>Community</NavLink>
              <NavLink href="#roadmaps" active={activeSection === 'roadmaps'} onClick={(e) => scrollToSection(e, '#roadmaps')}>Roadmaps</NavLink>
              <NavLink href="#contact" active={activeSection === 'contact'} onClick={(e) => scrollToSection(e, '#contact')}>Contact</NavLink>
              <Link to="/dashboard/aptitude" className="bg-indigo-600 text-white px-8 py-4 rounded-2xl text-center font-bold text-lg shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 transition-all cursor-pointer">
                Aptitude Trainer 🧠
              </Link>
              <Link to="/resume-builder" className="bg-emerald-600 text-white px-8 py-4 rounded-2xl text-center font-bold text-lg shadow-lg shadow-emerald-500/20 hover:bg-emerald-700 transition-all cursor-pointer">
                Build Your Resume 🚀
              </Link>
              <div className="h-px bg-slate-100 w-full" />
              <Link to="/login" className="text-xl font-bold text-slate-900 py-2 hover:text-indigo-600 transition-colors cursor-pointer">Sign In</Link>
              <Link to="/signup" className="bg-indigo-600 text-white px-8 py-5 rounded-2xl text-center font-bold text-xl shadow-lg shadow-indigo-500/20 hover:bg-indigo-700 hover:shadow-indigo-500/40 transition-all cursor-pointer">
                Join Now
              </Link>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.nav>

      {/* Main Content Container */}
      <main className="relative z-10 pt-20 md:pt-24">
        
        {/* News Ticker */}
        <div className="w-full bg-slate-900 text-white py-2.5 overflow-hidden flex relative z-20 border-b border-slate-800">
          <motion.div
            animate={{ x: ["0%", "-50%"] }}
            transition={{ repeat: Infinity, ease: "linear", duration: 25 }}
            className="flex whitespace-nowrap gap-16 px-8 text-sm font-bold tracking-wide items-center w-max"
          >
            {[...Array(8)].map((_, i) => (
              <div key={i} className="flex items-center gap-16">
                <span className="flex items-center gap-2 text-emerald-400">
                  <Sparkles size={16} /> Recruiters onboarding in progress
                </span>
                <span className="flex items-center gap-2 text-yellow-400">
                  <Zap size={16} /> Early users will get priority access
                </span>
              </div>
            ))}
          </motion.div>
        </div>

        {/* Top Banner Slider */}
        <motion.section 
          id="home" 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="w-full mb-0"
        >
          <BannerSlider />
        </motion.section>

        {/* Hero Section */}
        <section className="relative pt-12 pb-12 overflow-hidden bg-white">
          {/* Background Decorative Elements */}
          <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] right-[-5%] w-[500px] h-[500px] bg-indigo-500/5 rounded-full blur-[100px]" />
            <div className="absolute bottom-[-10%] left-[-5%] w-[400px] h-[400px] bg-blue-500/5 rounded-full blur-[80px]" />
            
            {/* Floating Shapes */}
            <motion.div 
              animate={{ 
                y: [0, -20, 0],
                rotate: [0, 10, 0]
              }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute top-1/4 left-10 w-12 h-12 bg-indigo-100 rounded-xl rotate-12 opacity-40 hidden lg:block"
            />
            <motion.div 
              animate={{ 
                y: [0, 20, 0],
                rotate: [0, -10, 0]
              }}
              transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
              className="absolute bottom-1/4 right-1/3 w-16 h-16 bg-blue-100 rounded-full opacity-30 hidden lg:block"
            />
          </div>

          <div className="max-w-[1450px] mx-auto px-5 md:px-[40px] lg:px-[60px] flex flex-col lg:flex-row items-center gap-16 lg:gap-[100px] relative z-10">
            {/* Left Content */}
            <div className="lg:w-[55%] text-left">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 mb-8"
              >
                <Sparkles size={16} className="text-indigo-600" />
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">The Future of Learning</span>
              </motion.div>

              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, ease: "easeInOut", delay: 0.1 }}
                className="text-2xl md:text-6xl lg:text-7xl font-bold text-slate-900 leading-[1.1] tracking-tight mb-[16px] md:mb-[32px] bg-clip-text text-transparent bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-900"
              >
                Welcome to your <br />
                <span className="text-indigo-600 relative inline-block">
                  professional community.
                  <motion.div 
                    initial={{ width: 0 }}
                    whileInView={{ width: '100%' }}
                    viewport={{ once: true }}
                    transition={{ delay: 1, duration: 1 }}
                    className="absolute -bottom-2 left-0 h-1.5 bg-indigo-600/20 rounded-full"
                  />
                </span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2, duration: 0.8, ease: "easeInOut" }}
                className="text-xs md:text-xl text-slate-600 max-w-xl font-medium leading-[1.8] mb-[24px] md:mb-[40px]"
              >
                Document your growth, connect with peers, and get discovered by top recruiters. 
                The high-precision documentation layer for the next generation of talent.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4, duration: 0.8, ease: "easeInOut" }}
                className="flex flex-col sm:flex-row items-start sm:items-center gap-3 md:gap-4 mt-[24px] md:mt-[32px] mb-[32px] md:mb-[40px]"
              >
                <Link to="/signup" className="group w-full sm:w-auto flex items-center justify-center gap-2 px-6 md:px-8 py-2 md:py-4 bg-indigo-600 text-white rounded-xl font-bold text-sm md:text-lg hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-500/25 relative overflow-hidden">
                  <span className="relative z-10">Get Started</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                  <ArrowRight size={16} className="md:w-5 md:h-5 group-hover:translate-x-1 transition-transform relative z-10" />
                </Link>
                <Link to="/resume-builder" className="group w-full sm:w-auto flex items-center justify-center gap-2 px-6 md:px-8 py-2 md:py-4 bg-emerald-600 text-white rounded-xl font-bold text-sm md:text-lg hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-500/25 relative overflow-hidden">
                  <span className="relative z-10">Build Your Resume for Free 🚀</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
                </Link>
                <Link to="/dashboard/feed" className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 md:px-8 py-2 md:py-4 bg-white text-slate-700 rounded-xl font-bold text-sm md:text-lg hover:bg-slate-50 hover:text-indigo-600 transition-all border border-slate-200 shadow-sm hover:shadow-md cursor-pointer">
                  Explore Network
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.6, duration: 0.6, ease: "easeInOut" }}
                className="flex items-center gap-4 md:gap-6 text-slate-400"
              >
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                      <img src={`https://i.pravatar.cc/100?u=${i}`} alt="User" />
                    </div>
                  ))}
                </div>
                <p className="text-xs md:text-sm font-medium">
                  <span className="text-slate-900 font-bold">10k+</span> students already joined
                </p>
              </motion.div>
            </div>

            {/* Right Content - Character & Chat Interaction */}
            <div className="lg:w-[45%] relative w-full flex justify-center lg:justify-end">
              <div className="relative w-full max-w-[500px]">
                {/* Main Character Image */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  whileInView={{ opacity: 1, scale: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease: "easeInOut" }}
                  className="relative z-10"
                >
                  <div className="relative rounded-[40px] overflow-hidden border-8 border-white shadow-2xl bg-indigo-50">
                    <img 
                      src="https://images.unsplash.com/photo-1523240795612-9a054b0db644?q=80&w=800&auto=format&fit=crop" 
                      alt="Student Character" 
                      className="w-full h-full object-cover aspect-[4/5]"
                    />
                  </div>
                </motion.div>

                {/* Chat Bubbles */}
                <div className="absolute inset-0 z-20 pointer-events-none">
                  {/* Question Bubble */}
                  <motion.div
                    initial={{ opacity: 0, x: 20, y: 20 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 1, duration: 0.6, ease: "easeInOut" }}
                    className="absolute -top-4 -right-4 md:-right-12 bg-white p-4 md:p-6 rounded-2xl rounded-tr-none shadow-xl border border-slate-100 max-w-[200px] md:max-w-[240px]"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">
                        <Users size={12} className="text-indigo-600" />
                      </div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Student</span>
                    </div>
                    <p className="text-sm md:text-base font-bold text-slate-900 leading-tight">
                      What is GrowthPath?
                    </p>
                  </motion.div>

                  {/* Answer Bubble */}
                  <motion.div
                    initial={{ opacity: 0, x: -20, y: 20 }}
                    whileInView={{ opacity: 1, x: 0, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 1.8, duration: 0.6, ease: "easeInOut" }}
                    className="absolute bottom-12 -left-4 md:-left-20 bg-indigo-600 p-4 md:p-6 rounded-2xl rounded-bl-none shadow-2xl border border-indigo-500 max-w-[240px] md:max-w-[300px]"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-6 h-6 rounded-full bg-white/20 flex items-center justify-center">
                        <Zap size={12} className="text-white" />
                      </div>
                      <span className="text-[10px] font-bold text-white/60 uppercase tracking-wider">GrowthPath AI</span>
                    </div>
                    <p className="text-sm md:text-base font-medium text-white leading-relaxed">
                      GrowthPath is a platform that helps students build real skills, showcase their work, and become industry-ready—all in one place.
                    </p>
                  </motion.div>
                </div>

                {/* Decorative Background Elements */}
                <div className="absolute -top-10 -left-10 w-32 h-32 bg-indigo-600/10 rounded-full blur-3xl" />
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-blue-600/10 rounded-full blur-3xl" />
              </div>
            </div>
          </div>
        </section>

        {/* Stats Bar (PW-like) */}
        <motion.section 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="bg-white border-y border-slate-100 py-8 md:py-16"
        >
          <div className="max-w-[1450px] mx-auto px-5 md:px-[40px] lg:px-[60px]">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-10 md:gap-16">
              {[
                { value: "500+", label: "Partner Companies", color: "text-indigo-600" },
                { value: "100k+", label: "Active Students", color: "text-blue-600" },
                { value: "95%", label: "Placement Rate", color: "text-emerald-600" },
                { value: "50+", label: "Skill Modules", color: "text-violet-600" }
              ].map((stat, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.1, ease: "easeInOut" }}
                >
                  <StatItem {...stat} />
                </motion.div>
              ))}
            </div>
          </div>
        </motion.section>

        {/* Founder Section */}
        <motion.section 
          id="community" 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="py-10 md:py-32 px-5 md:px-[40px] lg:px-[60px] bg-slate-50 relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-full opacity-30 pointer-events-none">
            <div className="absolute top-1/4 -left-20 w-96 h-96 bg-indigo-400/10 rounded-full blur-[120px]" />
            <div className="absolute bottom-1/4 -right-20 w-96 h-96 bg-blue-400/10 rounded-full blur-[120px]" />
          </div>
          <div className="max-w-[1450px] mx-auto relative z-10">
            <div className="bg-white rounded-[24px] md:rounded-[40px] p-6 md:p-16 lg:p-24 border border-slate-200 shadow-soft relative overflow-hidden flex flex-col lg:flex-row items-center gap-8 lg:gap-24 group">
              <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
              <div className="flex-1 relative z-10 order-2 lg:order-1 text-center lg:text-left">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 mb-6 md:mb-8">
                  <Quote size={16} className="text-indigo-600" />
                  <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">Founder's Vision</span>
                </div>
                
                <h2 className="text-xl md:text-5xl font-bold text-slate-900 leading-tight mb-6 md:mb-8">
                  “My vision is to bring learning, growth and opportunities into one powerful ecosystem.”
                </h2>
                
                <div className="flex flex-col lg:flex-row items-center gap-4 md:gap-6">
                  <div className="w-12 h-1 bg-indigo-600 rounded-full hidden lg:block" />
                  <div>
                    <p className="font-bold text-lg md:text-2xl text-slate-900">Anmol Ratan Srivastava</p>
                    <p className="text-sm md:text-lg text-slate-500 font-medium">Founder & CEO, GrowthPath</p>
                  </div>
                </div>
              </div>

              <div className="flex-shrink-0 relative order-1 lg:order-2 w-full lg:w-auto flex justify-center">
                <div className="w-48 h-48 sm:w-64 sm:h-64 md:w-80 md:h-80 lg:w-96 lg:h-96 rounded-[24px] md:rounded-[40px] overflow-hidden shadow-2xl border-4 md:border-8 border-white relative z-10 bg-slate-100">
                  <img 
                    src="/founder.jpg" 
                    alt="Anmol Ratan Srivastava" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=800&auto=format&fit=crop";
                    }}
                  />
                </div>
                <div className="absolute -bottom-6 -right-6 w-24 h-24 bg-indigo-600 rounded-[32px] -z-0 rotate-12 opacity-20 hidden md:block" />
                <div className="absolute -top-6 -left-6 w-20 h-20 bg-blue-600 rounded-[24px] -z-0 -rotate-12 opacity-10 hidden md:block" />
              </div>
            </div>
          </div>
        </motion.section>

        {/* Features Grid */}
        <section id="features" className="py-10 md:py-32 px-5 md:px-[40px] lg:px-[60px]">
          <div className="max-w-[1450px] mx-auto">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, ease: "easeInOut" }}
              className="text-center mb-10 md:mb-20"
            >
              <h2 className="text-2xl md:text-5xl font-bold text-slate-900 tracking-tight mb-4 md:mb-6">The new standard for growth.</h2>
              <p className="text-sm md:text-lg text-slate-500 max-w-xl mx-auto font-light">
                Everything you need to accelerate your technical career in one place.
              </p>
            </motion.div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8 lg:gap-10">
              {[
                { icon: <Terminal size={24} className="text-indigo-600" />, title: "Project Sandbox", description: "Showcase your work in a live, interactive environment. Recruiters can test your code directly." },
                { icon: <Activity size={24} className="text-blue-600" />, title: "Growth Analytics", description: "Real-time skill evolution tracking. Visualize your progress across different technical domains." },
                { icon: <Shield size={24} className="text-violet-600" />, title: "Verified Credentials", description: "Trust-based credentials that are verified by the network and industry partners." }
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: index * 0.15, ease: "easeInOut" }}
                >
                  <FeatureCard {...feature} />
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Coming Soon Section */}
        <section id="explore" className="py-10 md:py-32 px-5 md:px-[40px] lg:px-[60px] bg-white relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-indigo-100 rounded-full blur-[150px]" />
          </div>
          
          <div className="max-w-[1450px] mx-auto relative z-10">
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.8, ease: "easeInOut" }}
              className="text-center mb-20"
            >
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, ease: "easeInOut" }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-50 border border-indigo-100 mb-6"
              >
                <Rocket size={16} className="text-indigo-600" />
                <span className="text-xs font-bold uppercase tracking-widest text-indigo-600">Launching Soon 🚀</span>
              </motion.div>
              <h2 className="text-2xl md:text-6xl font-bold text-slate-900 tracking-tight mb-4 md:mb-6">The next chapter of GrowthPath.</h2>
              <p className="text-sm md:text-xl text-slate-500 max-w-2xl mx-auto font-light leading-relaxed">
                We're building the most advanced documentation and training layer for the next generation of technical talent.
              </p>
            </motion.div>

            <div id="roadmaps" className="grid grid-cols-1 lg:grid-cols-2 gap-6 md:gap-10">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.2, ease: "easeInOut" }}
              >
                <ComingSoonCard 
                  icon={<Users size={32} className="w-6 h-6 md:w-8 md:h-8" />}
                  title="Train for Real Interviews with Real Mentors"
                  description="Experience live interview training with personal guidance — not AI, not theory. Get real-time feedback from industry veterans."
                  badgeColor="bg-indigo-600"
                />
              </motion.div>
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.7, delay: 0.4, ease: "easeInOut" }}
              >
                <ComingSoonCard 
                  icon={<BookOpen size={32} className="w-6 h-6 md:w-8 md:h-8" />}
                  title="Crack Your Exams with Smart BTech Modules"
                  description="Designed to help you understand concepts and clear real exam papers. Master your engineering curriculum with precision."
                  badgeColor="bg-blue-600"
                />
              </motion.div>
            </div>

            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.6, ease: "easeInOut" }}
              className="mt-10 md:mt-20 text-center"
            >
              <div className="inline-flex flex-col items-center gap-4 md:gap-6">
                <div className="flex items-center gap-2 md:gap-3 px-4 md:px-6 py-2 md:py-3 bg-slate-50 rounded-xl md:rounded-2xl border border-slate-200">
                  <div className="flex -space-x-2">
                    {[1,2,3,4].map(i => (
                      <div key={i} className="w-6 h-6 md:w-8 md:h-8 rounded-full border-2 border-white bg-slate-200 overflow-hidden">
                        <img src={`https://i.pravatar.cc/100?img=${i+10}`} alt="user" referrerPolicy="no-referrer" />
                      </div>
                    ))}
                  </div>
                  <span className="text-xs md:text-sm font-bold text-slate-600">200+ students waiting</span>
                </div>
                
                <button className="px-6 md:px-10 py-3 md:py-5 bg-slate-900 text-white rounded-xl md:rounded-2xl font-bold text-sm md:text-lg hover:bg-black transition-all shadow-xl hover:-translate-y-1 group flex items-center gap-2 md:gap-3">
                  Join the Waitlist
                  <ArrowRight size={16} className="md:w-5 md:h-5 group-hover:translate-x-1 transition-transform" />
                </button>
                
                <p className="text-xs md:text-sm text-slate-400 font-medium italic">Be the first to experience the evolution</p>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Final CTA */}
        <motion.section 
          id="system" 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8, ease: "easeInOut" }}
          className="px-5 md:px-[40px] lg:px-[60px] py-10 md:py-32"
        >
          <div className="max-w-[1450px] mx-auto">
            <div className="bg-slate-900 rounded-[24px] md:rounded-[40px] p-8 md:p-24 text-center relative overflow-hidden shadow-2xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px] -mr-32 -mt-32" />
              
              <h2 className="text-2xl md:text-5xl font-bold text-white mb-4 md:mb-6 tracking-tight">Ready to start your evolution?</h2>
              <p className="text-sm md:text-lg text-slate-400 mb-8 md:mb-10 max-w-xl mx-auto font-light">
                Join thousands of students documenting their technical journey on the GrowthPath network.
              </p>
              
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 md:gap-4">
                <Link to="/signup" className="w-full sm:w-auto px-6 md:px-10 py-3 md:py-4 bg-white text-slate-900 rounded-xl font-bold text-sm md:text-lg hover:bg-slate-100 transition-all">
                  Join GrowthPath
                </Link>
                <div className="flex items-center justify-center gap-2 px-4 md:px-5 py-2 md:py-3 bg-white/5 backdrop-blur-md rounded-xl text-white border border-white/10 w-full sm:w-auto">
                  <span className="w-2 h-2 bg-indigo-400 rounded-full animate-pulse" />
                  <span className="text-[10px] md:text-xs font-bold uppercase tracking-wider">Network Active</span>
                </div>
              </div>
            </div>
          </div>
        </motion.section>

      </main>

      {/* Footer */}
      <motion.footer 
        id="contact" 
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.8, ease: "easeInOut" }}
        className="pt-32 pb-20 px-5 md:px-[40px] lg:px-[60px] border-t border-slate-200 bg-white relative z-10"
      >
        <div className="max-w-[1450px] mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-start gap-20 mb-20">
            <div className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                  <Zap size={16} className="text-white fill-current" />
                </div>
                <span className="font-bold text-2xl tracking-tight text-slate-900">GrowthPath</span>
              </div>
              <p className="text-slate-500 font-light max-w-xs leading-relaxed">
                Empowering the next generation of professional talent through a uniform ecosystem.
              </p>
              <div className="flex gap-4">
                <SocialIcon icon={<Github size={20} />} href="#" />
                <SocialIcon icon={<Twitter size={20} />} href="#" />
                <SocialIcon icon={<Linkedin size={20} />} href="#" />
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-3 gap-24">
              <div className="space-y-6">
                <h4 className="font-bold text-lg text-slate-900">Platform</h4>
                <ul className="space-y-4 text-slate-500 font-light">
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Features</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Network</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">System</a></li>
                </ul>
              </div>
              <div className="space-y-6">
                <h4 className="font-bold text-lg text-slate-900">Company</h4>
                <ul className="space-y-4 text-slate-500 font-light">
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">About Us</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Careers</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Contact</a></li>
                </ul>
              </div>
              <div className="space-y-6">
                <h4 className="font-bold text-lg text-slate-900">Legal</h4>
                <ul className="space-y-4 text-slate-500 font-light">
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Privacy</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Terms</a></li>
                  <li><a href="#" className="hover:text-indigo-600 transition-colors">Security</a></li>
                </ul>
              </div>
            </div>
          </div>
          
          <div className="pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-sm font-light">
            <p>© 2026 GrowthPath. All rights reserved.</p>
            <p>Made with ❤️ for the future of talent.</p>
          </div>
        </div>
      </motion.footer>
    </div>
  );
};

const NavLink = ({ href, children, active, onClick }: { href: string, children: React.ReactNode, active?: boolean, onClick?: (e: React.MouseEvent<HTMLAnchorElement>) => void }) => (
  <a 
    href={href} 
    onClick={onClick}
    className={`text-lg font-bold transition-all duration-300 relative group cursor-pointer ${
      active ? 'text-indigo-600' : 'text-slate-600 hover:text-indigo-600'
    }`}
  >
    {children}
    <span className={`absolute -bottom-1 left-0 h-0.5 bg-indigo-600 transition-all duration-300 ${
      active ? 'w-full' : 'w-0 group-hover:w-full'
    }`} />
  </a>
);

const FeatureCard = ({ icon, title, description }: { icon: React.ReactNode, title: string, description: string }) => (
  <div className="bg-white border border-slate-200 p-10 md:p-12 rounded-[32px] group hover:border-indigo-400/50 transition-all duration-500 shadow-soft hover:shadow-2xl hover:-translate-y-2 relative overflow-hidden">
    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-blue-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
    <div className="mb-8 p-5 bg-indigo-50 rounded-2xl w-fit group-hover:scale-110 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 border border-indigo-100 group-hover:border-indigo-500 shadow-sm">
      {icon}
    </div>
    <h3 className="text-2xl font-bold mb-5 text-slate-900 group-hover:text-indigo-600 transition-colors">{title}</h3>
    <p className="text-slate-500 text-lg leading-[1.7] font-light group-hover:text-slate-600 transition-colors">{description}</p>
  </div>
);

const ComingSoonCard = ({ icon, title, description, badgeColor }: { icon: React.ReactNode, title: string, description: string, badgeColor: string }) => (
  <motion.div 
    whileHover={{ y: -10 }}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="bg-white border border-slate-200 p-10 rounded-[40px] shadow-soft hover:shadow-2xl transition-all duration-500 relative overflow-hidden group"
  >
    <div className={`absolute top-6 right-6 px-5 py-2 rounded-full text-[11px] font-black uppercase tracking-[0.15em] text-white ${badgeColor} shadow-xl shadow-current/30 z-20 animate-pulse border border-white/20`}>
      Coming Soon
    </div>
    
    <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-slate-50 rounded-full group-hover:scale-150 transition-transform duration-700 -z-0" />
    
    <div className="relative z-10">
      <div className="mb-8 p-6 bg-slate-50 rounded-3xl w-fit group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500 border border-slate-100 group-hover:border-indigo-500 shadow-sm">
        {icon}
      </div>
      <h3 className="text-2xl md:text-3xl font-bold mb-4 text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">{title}</h3>
      <p className="text-slate-500 text-lg leading-[1.7] font-light mb-8 group-hover:text-slate-600 transition-colors">{description}</p>
      
      <div className="flex items-center gap-2 text-indigo-600 font-bold text-sm uppercase tracking-widest">
        <span>Early access coming</span>
        <ArrowRight size={16} className="group-hover:translate-x-2 transition-transform" />
      </div>
    </div>
  </motion.div>
);

const SocialIcon = ({ icon, href }: { icon: React.ReactNode, href: string }) => (
  <a href={href} className="w-14 h-14 rounded-2xl bg-white border border-slate-200 flex items-center justify-center text-slate-400 hover:bg-indigo-600 hover:text-white hover:scale-110 hover:shadow-xl hover:shadow-indigo-500/20 transition-all duration-300 shadow-sm">
    {icon}
  </a>
);

const StatItem = ({ value, label, color = "text-slate-900" }: { value: string, label: string, color?: string }) => (
  <div className="text-center group">
    <div className={`text-4xl md:text-5xl font-extrabold mb-3 transition-transform group-hover:scale-110 duration-300 ${color}`}>{value}</div>
    <div className="text-xs md:text-sm text-slate-500 font-bold uppercase tracking-[0.2em]">{label}</div>
  </div>
);
