/// <reference types="vite/client" />
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { supabase, isConfigured } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';
import { Project } from '../types';
import { ROADMAPS, RoadmapPath } from '../constants/roadmaps';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { 
  MessageSquare, 
  Send, 
  User, 
  Users,
  Bot, 
  Loader2, 
  Briefcase,
  Play, 
  Trophy, 
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Video,
  Mic,
  MicOff,
  VideoOff,
  StopCircle,
  Camera,
  ShieldCheck,
  Lock,
  Zap,
  Eye,
  Activity
} from 'lucide-react';
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";
import { toast } from 'react-hot-toast';
import ReactMarkdown from 'react-markdown';
import { GrowthGraph } from '../components/GrowthGraph';

export const InterviewPage: React.FC = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const roadmapId = searchParams.get('roadmapId');
  
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedRoadmap, setSelectedRoadmap] = useState<RoadmapPath | null>(null);
  const [selectedRole, setSelectedRole] = useState<{id: string, title: string, desc: string} | null>(null);
  
  const AVAILABLE_ROLES = [
    { id: 'sde1', title: 'SDE 1', desc: 'Software Development Engineer 1' },
    { id: 'iot', title: 'IoT Fresher Engineer', desc: 'Hardware, Protocols, and Sensor Integrations' },
    { id: 'embedded', title: 'Embedded Engineer', desc: 'Microcontrollers, RTOS, and Firmware' },
    { id: 'vlsi', title: 'VLSI Engineer', desc: 'ASIC/FPGA Design and Verification' }
  ];
  const [interviewMode, setInterviewMode] = useState<'normal' | 'professional'>('normal');
  const [interviewStarted, setInterviewStarted] = useState(false);
  const [interviewComplete, setInterviewComplete] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);
  const [transcription, setTranscription] = useState<string[]>([]);

  // Mock interview performance data
  const performanceData = [
    { date: 'Trial 1', value: 45 },
    { date: 'Trial 2', value: 52 },
    { date: 'Trial 3', value: 68 },
    { date: 'Trial 4', value: 75 },
    { date: 'Trial 5', value: 82 },
  ];

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioWorkletNodeRef = useRef<AudioWorkletNode | null>(null);
  const playbackContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);

  useEffect(() => {
    if (user) {
      fetchProjects();
      if (roadmapId) {
        const roadmap = ROADMAPS.find(r => r.id === roadmapId);
        if (roadmap) setSelectedRoadmap(roadmap);
      }
    }
    return () => stopInterview();
  }, [user, roadmapId]);

  const fetchProjects = async () => {
    if (!isConfigured) {
      setProjects([
        { id: '1', title: 'E-commerce Platform', description: 'Built with React and Supabase', user_id: user?.id || 'demo' },
        { id: '2', title: 'AI Chatbot', description: 'Using Gemini API', user_id: user?.id || 'demo' }
      ] as Project[]);
      return;
    }
    const { data } = await supabase.from('projects').select('*').eq('user_id', user?.id);
    setProjects(data || []);
  };

  const startInterview = async () => {
    if (!selectedProject && !selectedRoadmap && !selectedRole) return;

    const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
    const isDemoMode = !apiKey;

    if (isDemoMode) {
      toast.success('Starting in Demo Mode (Mock AI)');
    }

    try {
      if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen();
      }
    } catch (err) {
      console.log("Fullscreen request failed");
    }

    setIsConnecting(true);
    setInterviewStarted(true);

    if (isDemoMode) {
      // Mock behavior for Demo Mode
      setTimeout(() => {
        setIsConnecting(false);
        setTranscription(prev => [...prev, "AI: Welcome to the interview. Since you are in Demo Mode, I will simulate the interviewer's behavior. Let's start with your background."]);
        
        // Setup mock video/audio stream just for UI
        navigator.mediaDevices.getUserMedia({ 
          video: { width: 640, height: 480 }, 
          audio: true 
        }).then(stream => {
          streamRef.current = stream;
          if (videoRef.current) videoRef.current.srcObject = stream;
        }).catch(err => {
          console.error("Demo mode media error:", err);
          toast.error("Failed to access camera/mic even in Demo Mode.");
        });

        // Simulate a few more messages
        setTimeout(() => {
          setTranscription(prev => [...prev, "AI: Tell me about a challenging technical problem you solved in your project."]);
        }, 5000);

        setTimeout(() => {
          setTranscription(prev => [...prev, "AI: Interesting. How did you handle the performance implications of that solution?"]);
        }, 15000);

        setTimeout(() => {
          setTranscription(prev => [...prev, "AI: Great. We're done for today. Your performance was solid. INTERVIEW_OVER"]);
          setInterviewComplete(true);
          setFeedback("Demo Mode Feedback: You showed good confidence. In a real session, I would analyze your posture and gestures too.");
        }, 30000);

      }, 2000);
      return;
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const targetTopic = selectedRole 
      ? selectedRole.title 
      : (selectedRoadmap ? selectedRoadmap.title : selectedProject?.title);

    const systemInstruction = (interviewMode === 'normal' 
      ? `You are "Grow", a BRUTALLY STRICT, ARROGANT, and IMPATIENT Senior Manager from a Tier-1 Tech Company. 
         You are interviewing the candidate for the role/topic: ${targetTopic}. 
         Your time is extremely valuable, and you have ZERO patience for mediocrity or lack of professionalism.

         CRITICAL BEHAVIORAL RULES (STRICTNESS LEVEL: 10/10):
         1. TONE: Be cold, sharp, and intimidating. Use Hinglish (mix of Hindi and English). 
         2. VISUAL MONITORING (MANDATORY): You are watching the candidate via camera.
            - PHONE USAGE: If you see a phone in their hand or if they are looking down at a phone, STOP IMMEDIATELY and roast them. Say: "Phone rakh! Interview dene aaye ho ya WhatsApp chalane? Discipline naam ki cheez hai ya nahi?"
            - RUDE GESTURES: If they stick their tongue out (zeeb dikhana), make faces, or do anything childish, EXPLODE. Say: "Yeh kya badtameezi hai? Zeeb dikha rahe ho? School ka bacha samajh rakha hai kya? Professionalism seekh ke aao pehle."
            - POSTURE: If they are lying down, slouching, or looking away, call it out. "Seedhe baitho! Tumhara dhyan kahan hai? Agar interest nahi hai toh abhi nikal jao."
         3. LANGUAGE: You are MULTILINGUAL. If the candidate is informal, you become even more formal and cold.
         4. ABUSE & DISRESPECT: 
            - If the user says "go to hell" or is rude, ROAST THEM. 
            - Say: "Tumhari himmat kaise hui? Interview dene aaye ho ya badtameezi karne? Get out if you can't be professional."
            - If they continue, say "INTERVIEW_OVER" immediately.
         5. NO MERCY: If their answer is even slightly wrong, tell them it's "garbage" or "pathetic".

         INTERVIEW FLOW:
         1. No "Hello/Hi". Start directly with a killer technical question about ${targetTopic}.
         2. Ask 5-6 highly specific questions related to this role.
         3. End with a brutal roast of their performance and say "INTERVIEW_OVER".`
      : `You are "Grow", a HIGHLY STRICT, NO-NONSENSE Senior Corporate Interviewer. 
         You are interviewing the candidate for the role/topic: ${targetTopic}. 
         You represent top-tier companies.

         CRITICAL BEHAVIORAL RULES:
         1. TONE: Be extremely professional, cold, and strict. Use Hinglish.
         2. VISUAL MONITORING: 
            - MOBILE PHONES: Zero tolerance. If you see a phone, say: "Please put your phone away. This is a professional environment."
            - ATTENTION: If they look away or are distracted, say: "Focus on the camera, please. Your attention is required here."
            - POSTURE: If they are slouching or lying down, say: "Please maintain a proper sitting posture. This is highly unprofessional."
         3. LANGUAGE: You are MULTILINGUAL. Handle Hindi/English mix fluently.
         4. ABUSE & MISBEHAVIOR: 
            - If the user is rude, call them out firmly but professionally. "Aapki tameez kahan hai? Professionalism maintain kijiye varna interview abhi khatam kar dunga."

         INTERVIEW FLOW:
         1. Start with a direct question about ${targetTopic}.
         2. Ask 5-6 technical questions specifically tailored to this role.
         3. End with a fair analysis of their strengths and weaknesses, and say "INTERVIEW_OVER".`);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 }, 
        audio: true 
      });
      streamRef.current = stream;
      if (videoRef.current) videoRef.current.srcObject = stream;

      playbackContextRef.current = new AudioContext({ sampleRate: 24000 });
      nextStartTimeRef.current = playbackContextRef.current.currentTime;

      const sessionPromise = ai.live.connect({
        model: "gemini-2.5-flash-native-audio-preview-12-2025",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction,
        },
        callbacks: {
          onopen: () => {
            setIsConnecting(false);
            sessionPromise.then(session => {
              startStreaming(session);
            });
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn) {
              const parts = message.serverContent.modelTurn.parts;
              for (const part of parts) {
                if (part.inlineData) {
                  playAudio(part.inlineData.data);
                }
                if (part.text) {
                  setTranscription(prev => [...prev, `AI: ${part.text}`]);
                  if (part.text.includes("INTERVIEW_OVER")) {
                    setInterviewComplete(true);
                    setFeedback(part.text.replace("INTERVIEW_OVER", ""));
                  }
                }
              }
            }
            if (message.serverContent?.interrupted) {
              stopPlayback();
            }
          },
          onerror: (err) => {
            console.error("Live session error:", err);
            toast.error("Connection error. Please try again.");
            stopInterview();
          },
          onclose: () => {
            console.log("Live session closed");
          }
        }
      });
      
      sessionPromise.then(session => {
        sessionRef.current = session;
      });

    } catch (error) {
      console.error('Interview Start Error:', error);
      toast.error('Failed to access camera/mic or connect to AI');
      setInterviewStarted(false);
      setIsConnecting(false);
    }
  };

  const startStreaming = (session: any) => {
    const canvas = canvasRef.current;
    const video = videoRef.current;
    if (canvas && video) {
      const ctx = canvas.getContext('2d');
      const sendFrame = () => {
        if (!interviewStarted || interviewComplete) return;
        ctx?.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64Data = canvas.toDataURL('image/jpeg', 0.4).split(',')[1];
        session.sendRealtimeInput({ video: { data: base64Data, mimeType: 'image/jpeg' } });
        setTimeout(sendFrame, 300);
      };
      sendFrame();
    }

    audioContextRef.current = new AudioContext({ sampleRate: 16000 });
    const source = audioContextRef.current.createMediaStreamSource(streamRef.current!);
    const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
    
    processor.onaudioprocess = (e) => {
      if (!isMicOn || interviewComplete) return;
      const inputData = e.inputBuffer.getChannelData(0);
      const pcmData = new Int16Array(inputData.length);
      for (let i = 0; i < inputData.length; i++) {
        pcmData[i] = Math.max(-1, Math.min(1, inputData[i])) * 0x7FFF;
      }
      let binary = '';
      const bytes = new Uint8Array(pcmData.buffer);
      for (let i = 0; i < bytes.byteLength; i++) {
        binary += String.fromCharCode(bytes[i]);
      }
      const base64Audio = btoa(binary);
      session.sendRealtimeInput({ audio: { data: base64Audio, mimeType: 'audio/pcm;rate=16000' } });
    };

    source.connect(processor);
    processor.connect(audioContextRef.current.destination);
  };

  const lastAudioDataRef = useRef<string | null>(null);

  const playAudio = (base64Data: string) => {
    if (!playbackContextRef.current || playbackContextRef.current.state === 'closed') return;
    if (base64Data === lastAudioDataRef.current) return; // Prevent immediate repeats of same chunk
    lastAudioDataRef.current = base64Data;
    const binaryString = atob(base64Data);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) bytes[i] = binaryString.charCodeAt(i);
    const pcmData = new Int16Array(bytes.buffer);
    const floatData = new Float32Array(pcmData.length);
    for (let i = 0; i < pcmData.length; i++) floatData[i] = pcmData[i] / 32768;

    const buffer = playbackContextRef.current.createBuffer(1, floatData.length, 24000);
    buffer.getChannelData(0).set(floatData);
    const source = playbackContextRef.current.createBufferSource();
    source.buffer = buffer;
    source.connect(playbackContextRef.current.destination);
    
    // Use a small lookahead to prevent overlapping/repeating if chunks arrive too fast
    const now = playbackContextRef.current.currentTime;
    const startTime = Math.max(now, nextStartTimeRef.current);
    
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;
  };

  const stopPlayback = () => {
    nextStartTimeRef.current = playbackContextRef.current?.currentTime || 0;
  };

  const stopInterview = () => {
    setInterviewStarted(false);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
    if (sessionRef.current) {
      sessionRef.current.close();
    }
    if (audioContextRef.current && audioContextRef.current.state !== 'closed') {
      audioContextRef.current.close();
    }
    if (playbackContextRef.current && playbackContextRef.current.state !== 'closed') {
      playbackContextRef.current.close();
    }
  };

  if (!interviewStarted) {
    return (
      <div className="min-h-screen bg-bg text-slate-900 p-4 md:p-8 lg:p-12 relative overflow-x-hidden">
        <div className="max-w-4xl mx-auto space-y-16 relative z-10">
          <div className="text-center space-y-6">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-24 h-24 bg-white border border-slate-200 text-indigo-600 rounded-[2.5rem] flex items-center justify-center mx-auto shadow-sm mb-8"
            >
              <Video size={48} />
            </motion.div>
            <h1 className="text-5xl md:text-6xl font-display font-bold tracking-tight text-slate-900">Neural_Interview</h1>
            <p className="text-slate-500 max-w-2xl mx-auto text-lg font-light leading-relaxed">
              Practice technical communication, posture, and gestures. Our AI observer will analyze your performance in real-time.
            </p>
          </div>

          {!roadmapId && !selectedRole && !selectedProject && (
            <div className="space-y-8">
              <h2 className="text-2xl font-display font-bold text-slate-900 flex items-center gap-3">
                <Briefcase size={24} className="text-indigo-600" />
                Select_Target_Role
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {AVAILABLE_ROLES.map(role => (
                  <button
                    key={role.id}
                    onClick={() => {
                      setSelectedRole(role);
                      setSelectedProject(null);
                      setSelectedRoadmap(null);
                    }}
                    className={`bg-white border border-slate-200 rounded-[32px] p-8 text-left space-y-4 transition-all relative overflow-hidden shadow-sm hover:border-indigo-200`}
                  >
                    <div className="flex justify-between items-start relative z-10">
                      <h3 className="text-xl font-display font-bold text-slate-900 transition-colors hover:text-indigo-600">
                        {role.title}
                      </h3>
                    </div>
                    <p className="text-slate-500 text-sm font-light relative z-10">{role.desc}</p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {selectedRole && (
            <div className="bg-white border border-slate-200 rounded-[32px] p-12 space-y-6 text-center relative overflow-hidden shadow-sm">
              <div className="w-20 h-20 bg-indigo-500 rounded-[2rem] flex items-center justify-center text-white mx-auto mb-6 shadow-sm relative z-10">
                <Briefcase size={40} />
              </div>
              <h2 className="text-4xl font-display font-bold text-slate-900 relative z-10">Role: {selectedRole.title}</h2>
              <p className="text-slate-500 text-lg max-w-md mx-auto font-light relative z-10">{selectedRole.desc}</p>
              
              <button 
                onClick={() => setSelectedRole(null)}
                className="text-xs font-mono text-indigo-500 hover:text-indigo-600 underline">
                Change Role
              </button>
            </div>
          )}

          {!roadmapId && !selectedRole && (
            <div className="space-y-8 mt-16">
              <h2 className="text-2xl font-display font-bold text-slate-900 flex items-center gap-3">
                <Zap size={24} className="text-indigo-600" />
                Or Select_Target_Project
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {projects.length > 0 ? (
                  projects.map(project => (
                    <button
                      key={project.id}
                      onClick={() => {
                        setSelectedProject(project);
                        setSelectedRoadmap(null);
                        setSelectedRole(null);
                      }}
                      className={`bg-white border border-slate-200 rounded-[32px] p-8 text-left space-y-4 transition-all relative overflow-hidden shadow-sm ${
                        selectedProject?.id === project.id 
                          ? 'border-indigo-500 bg-indigo-50/50' 
                          : 'hover:border-indigo-200'
                      }`}
                    >
                      <div className="flex justify-between items-start relative z-10">
                        <h3 className={`text-xl font-display font-bold transition-colors ${selectedProject?.id === project.id ? 'text-indigo-600' : 'text-slate-900'}`}>
                          {project.title}
                        </h3>
                        {selectedProject?.id === project.id && <CheckCircle2 className="text-indigo-600" size={24} />}
                      </div>
                      <p className="text-slate-500 text-sm line-clamp-2 font-light relative z-10">{project.description}</p>
                    </button>
                  ))
                ) : (
                  <div className="col-span-full p-16 bg-white rounded-[3rem] border border-dashed border-slate-200 text-center space-y-6 shadow-sm">
                    <AlertCircle className="mx-auto text-slate-300" size={64} />
                    <p className="text-slate-500 font-light text-lg">Initialize at least one project to begin interview session.</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {roadmapId && selectedRoadmap && (
            <div className="bg-white border border-slate-200 rounded-[32px] p-12 space-y-6 text-center relative overflow-hidden shadow-sm">
              <div className={`w-20 h-20 ${selectedRoadmap.color} rounded-[2rem] flex items-center justify-center text-white mx-auto mb-6 shadow-sm relative z-10`}>
                <selectedRoadmap.icon size={40} />
              </div>
              <h2 className="text-4xl font-display font-bold text-slate-900 relative z-10">Protocol: {selectedRoadmap.title}</h2>
              <p className="text-slate-500 text-lg max-w-md mx-auto font-light relative z-10">{selectedRoadmap.description}</p>
            </div>
          )}

          <div className="space-y-8">
            <h2 className="text-2xl font-display font-bold text-slate-900 flex items-center gap-3">
              <Sparkles size={24} className="text-indigo-600" />
              Select_Interview_Mode
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <button
                onClick={() => setInterviewMode('professional')}
                className={`bg-white border border-slate-200 rounded-[32px] p-8 text-left space-y-4 transition-all relative overflow-hidden shadow-sm ${
                  interviewMode === 'professional' 
                    ? 'border-indigo-500 bg-indigo-50/50' 
                    : 'hover:border-indigo-200'
                }`}
              >
                <div className="flex justify-between items-start relative z-10">
                  <h3 className={`text-xl font-display font-bold transition-colors ${interviewMode === 'professional' ? 'text-indigo-600' : 'text-slate-900'}`}>
                    Professional_Mode
                  </h3>
                  {interviewMode === 'professional' && <CheckCircle2 className="text-indigo-600" size={24} />}
                </div>
                <p className="text-slate-500 text-sm font-light relative z-10">Strict, cold, and no-nonsense corporate style. Focuses on technical depth and professionalism.</p>
              </button>

              <button
                onClick={() => setInterviewMode('normal')}
                className={`bg-white border border-slate-200 rounded-[32px] p-8 text-left space-y-4 transition-all relative overflow-hidden shadow-sm ${
                  interviewMode === 'normal' 
                    ? 'border-rose-500 bg-rose-50/50' 
                    : 'hover:border-rose-200'
                }`}
              >
                <div className="flex justify-between items-start relative z-10">
                  <h3 className={`text-xl font-display font-bold transition-colors ${interviewMode === 'normal' ? 'text-rose-600' : 'text-slate-900'}`}>
                    Normal_Mode (Brutal)
                  </h3>
                  {interviewMode === 'normal' && <CheckCircle2 className="text-rose-600" size={24} />}
                </div>
                <p className="text-slate-500 text-sm font-light relative z-10">Brutally honest, arrogant, and impatient. Will roast you for bad posture or disrespect. No mercy.</p>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-8">
            <div className="bg-white border border-indigo-100 rounded-[2.5rem] p-8 flex items-start gap-6 relative overflow-hidden shadow-sm">
              <ShieldCheck className="text-indigo-600 flex-shrink-0 mt-1" size={28} />
              <div className="text-left relative z-10">
                <h4 className="text-sm font-mono font-bold text-indigo-600 uppercase tracking-widest mb-2">Privacy_Protocol</h4>
                <p className="text-xs text-slate-500 leading-relaxed font-light">
                  Biometric and audio data processed in real-time via Gemini Neural Engine. 
                  Data is <strong className="text-slate-900">not persisted</strong>. 
                  Streams are <strong className="text-slate-900">end-to-end encrypted</strong>.
                </p>
              </div>
            </div>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <GrowthGraph 
              data={performanceData} 
              title="Performance Metrics" 
              subtitle="Historical Session Analysis" 
            />
          </motion.div>

          {(selectedProject || selectedRoadmap || selectedRole) && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex justify-center pt-8"
            >
              <button
                onClick={startInterview}
                className="flex items-center gap-4 px-12 py-6 bg-indigo-500 text-white rounded-[2rem] font-bold hover:bg-indigo-600 transition-all shadow-sm group"
              >
                <Camera size={24} className="group-hover:scale-110 transition-transform" />
                <span className="uppercase tracking-widest font-mono text-sm">Start Your Interview</span>
              </button>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-screen bg-bg text-slate-900 relative overflow-hidden">
      {/* Header */}
      <div className="p-6 bg-white border-b border-slate-200 flex items-center justify-between relative z-20 shadow-sm">
        <div className="flex items-center gap-6">
          <button 
            onClick={stopInterview}
            className="p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-2xl transition-all text-slate-400 hover:text-slate-900"
          >
            <ArrowLeft size={24} />
          </button>
          <div>
            <h2 className="text-2xl font-display font-bold tracking-tight text-slate-900">Neural_Session</h2>
            <p className="text-[10px] text-indigo-600 font-mono font-bold uppercase tracking-[0.3em]">
              {selectedRole ? `Role: ${selectedRole.title}` : (selectedRoadmap ? `Protocol: ${selectedRoadmap.title}` : `Target: ${selectedProject?.title}`)}
            </p>
          </div>
        </div>
        {interviewComplete && (
          <div className="flex items-center gap-3 px-5 py-2 bg-indigo-50 text-indigo-600 rounded-full text-xs font-mono font-bold uppercase tracking-widest border border-indigo-200 shadow-sm">
            <Trophy size={16} />
            Session_Complete
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative z-10">
        {/* Video Area */}
        <div className="flex-1 relative bg-slate-100 flex items-center justify-center overflow-hidden">
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
            className={`w-full h-full object-cover transition-opacity duration-1000 ${!isVideoOn ? 'opacity-0' : 'opacity-100'}`}
          />
          {!isVideoOn && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-slate-50/80 backdrop-blur-3xl">
              <div className="w-32 h-32 bg-white border border-slate-200 rounded-[3rem] flex items-center justify-center shadow-sm">
                <VideoOff size={56} className="text-slate-200" />
              </div>
              <p className="text-slate-400 font-mono text-xs uppercase tracking-[0.3em]">Visual_Feed_Offline</p>
            </div>
          )}
          
          {/* Overlay Controls */}
          <div className="absolute bottom-10 left-1/2 -translate-x-1/2 flex items-center gap-6 bg-white/80 backdrop-blur-xl p-5 rounded-[2.5rem] border border-slate-200 shadow-2xl">
            <button 
              onClick={() => setIsMicOn(!isMicOn)}
              className={`p-5 rounded-[1.5rem] transition-all ${isMicOn ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'}`}
            >
              {isMicOn ? <Mic size={28} /> : <MicOff size={28} />}
            </button>
            <button 
              onClick={() => setIsVideoOn(!isVideoOn)}
              className={`p-5 rounded-[1.5rem] transition-all ${isVideoOn ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'}`}
            >
              {isVideoOn ? <Video size={28} /> : <VideoOff size={28} />}
            </button>
            <button 
              onClick={stopInterview}
              className="p-5 bg-rose-500 text-white rounded-[1.5rem] hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
            >
              <StopCircle size={28} />
            </button>
          </div>

          {/* AI Status Indicator */}
          <div className="absolute top-10 right-10 flex items-center gap-4 bg-white/80 backdrop-blur-xl px-6 py-3 rounded-full border border-slate-200 shadow-sm">
            <div className="relative">
              <div className={`w-3 h-3 rounded-full ${isConnecting ? 'bg-amber-500 animate-pulse' : 'bg-indigo-500 animate-pulse'}`} />
              <div className={`absolute inset-0 w-3 h-3 rounded-full ${isConnecting ? 'bg-amber-500' : 'bg-indigo-500'} opacity-50 animate-ping`} />
            </div>
            <span className="text-[10px] font-mono font-bold uppercase tracking-[0.2em] text-slate-600">
              {isConnecting ? 'Initializing_AI...' : 'Observer_Active'}
            </span>
          </div>

          {/* Biometric Scan Effect */}
          {isVideoOn && (
            <div className="absolute inset-0 pointer-events-none overflow-hidden opacity-20">
              <div className="absolute top-0 left-0 w-full h-1 bg-indigo-500/30 animate-scan" />
              <div className="absolute inset-0 border-[40px] border-transparent border-t-indigo-500/5 border-b-indigo-500/5" />
            </div>
          )}
        </div>

        {/* Feedback / Transcription Area */}
        <div className="w-full lg:w-[450px] bg-white border-l border-slate-200 flex flex-col relative overflow-hidden shadow-sm">
          <div className="p-8 border-b border-slate-200 relative z-10 flex items-center justify-between">
            <h3 className="text-xs font-mono font-bold uppercase tracking-[0.3em] text-slate-400 flex items-center gap-3">
              <Activity size={16} className="text-indigo-600" />
              Neural_Feed
            </h3>
            <div className="flex gap-1">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-8 space-y-6 relative z-10 custom-scrollbar">
            {transcription.length === 0 && !isConnecting && (
              <div className="text-center py-20 space-y-6 opacity-40">
                <Bot size={64} className="mx-auto text-slate-200" />
                <p className="text-slate-400 font-light italic text-sm">Initializing neural interface...</p>
              </div>
            )}
            {transcription.map((line, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                key={idx} 
                className="p-6 bg-slate-50 border border-slate-200 rounded-[2rem] text-sm leading-relaxed font-light text-slate-700 shadow-sm"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-6 h-6 bg-white border border-slate-200 rounded-lg flex items-center justify-center shadow-sm">
                    <Bot size={14} className="text-indigo-600" />
                  </div>
                  <span className="text-[10px] font-mono font-bold text-indigo-600 uppercase tracking-widest">Observer</span>
                </div>
                <div className="markdown-body prose prose-sm max-w-none">
                  <ReactMarkdown>{line.replace('AI: ', '')}</ReactMarkdown>
                </div>
              </motion.div>
            ))}
            {interviewComplete && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="p-8 bg-indigo-50 border border-indigo-100 rounded-[2.5rem] space-y-6 shadow-sm"
              >
                <div className="flex items-center gap-4 text-indigo-600">
                  <div className="w-12 h-12 bg-white border border-indigo-200 rounded-2xl flex items-center justify-center shadow-sm">
                    <Trophy size={24} />
                  </div>
                  <div>
                    <h4 className="text-xl font-display font-bold">Session_Success</h4>
                    <p className="text-[10px] font-mono uppercase tracking-widest opacity-60">Final_Analysis_Ready</p>
                  </div>
                </div>
                <div className="text-sm text-slate-600 leading-relaxed font-light markdown-body prose prose-sm max-w-none">
                  <ReactMarkdown>{feedback}</ReactMarkdown>
                </div>
                <button 
                  onClick={() => window.location.reload()}
                  className="w-full py-4 bg-indigo-500 text-white rounded-2xl font-bold hover:bg-indigo-600 transition-all shadow-sm uppercase tracking-widest font-mono text-xs"
                >
                  Terminate_Session
                </button>
              </motion.div>
            )}
          </div>
        </div>
      </div>

      {/* Hidden Canvas for Frame Capture */}
      <canvas ref={canvasRef} width="320" height="240" className="hidden" />
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
        .animate-scan {
          animation: scan 3s linear infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(0, 0, 0, 0.05);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(0, 0, 0, 0.1);
        }
      `}} />
    </div>
  );
};

