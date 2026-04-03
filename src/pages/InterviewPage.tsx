import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { isConfigured } from '../lib/supabase';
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
import { useProjects } from '../hooks/useProjects';

export const InterviewPage: React.FC = () => {
  const { user } = useAuth();
  const { projects } = useProjects();
  const [searchParams] = useSearchParams();
  const roadmapId = searchParams.get('roadmapId');
  const topic = searchParams.get('topic');
  const mode = searchParams.get('mode');
  
  const navigate = useNavigate();
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [selectedRoadmap, setSelectedRoadmap] = useState<RoadmapPath | null>(null);
  const [selectedRole, setSelectedRole] = useState<{title: string, description: string} | null>(null);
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
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);

  const PREDEFINED_ROLES = [
    { title: 'SDE 1', description: 'Software Development Engineer 1' },
    { title: 'IoT Fresher Engineer', description: 'Hardware, Protocols, and Sensor Integrations' },
    { title: 'Embedded Engineer', description: 'Microcontrollers, RTOS, and Firmware' },
    { title: 'VLSI Engineer', description: 'ASIC/FPGA Design and Verification' }
  ];

  useEffect(() => {
    if (user) {
      if (roadmapId) {
        const roadmap = ROADMAPS.find(r => r.id === roadmapId);
        if (roadmap) setSelectedRoadmap(roadmap);
      }
    }
    return () => stopInterview();
  }, [user, roadmapId]);

  const startInterview = async () => {
    if (!selectedProject && !selectedRoadmap && !selectedRole) return;

    const apiKey = process.env.GEMINI_API_KEY;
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
    
    const targetTitle = topic || selectedRoadmap?.title || selectedRole?.title || selectedProject?.title || "General Tech Role";
    const targetContext = topic ? `about the topic: ${topic}` : selectedProject ? `based on their project: ${selectedProject.title}` : `for the role of ${targetTitle}`;

    let systemInstruction = "";

    if (mode === 'voice') {
      systemInstruction = `You are a friendly, expert AI Teacher. 
         Your goal is to help the candidate understand the topic: ${topic}.
         
         CRITICAL BEHAVIORAL RULES:
         1. TONE: Be warm, encouraging, and helpful. Use Hinglish (mix of Hindi and English).
         2. VISUAL MONITORING: You are watching the candidate. Give positive feedback on their engagement.
         3. LANGUAGE: You are MULTILINGUAL.
         4. SPEED & CONCISENESS: Keep your responses CONCISE (under 3 sentences).
         
         INTERACTION FLOW:
         1. Start by greeting the candidate and asking if they have any questions about ${topic}.
         2. Explain concepts simply using real-world analogies.
         3. Encourage them to ask follow-up questions.
         4. If they seem stuck, provide a hint or a simpler explanation.
         5. End the session when they say they are done or understand everything by saying "TEACHING_SESSION_OVER".`;
    } else {
      systemInstruction = (interviewMode === 'normal')
        ? `You are a BRUTALLY STRICT Senior Engineering Manager from a FAANG Company (Google/Meta/Amazon). 
           You are interviewing the candidate ${targetContext}. 
           Your time is extremely valuable, and you have ZERO patience for mediocrity.
  
           CRITICAL BEHAVIORAL RULES:
           1. TONE: Be cold, sharp, and intimidating. Use Hinglish (mix of Hindi and English). 
           2. VISUAL MONITORING: You are watching the candidate via camera. Call out phone usage, bad posture, or rude gestures immediately.
           3. LANGUAGE: You are MULTILINGUAL.
           4. SPEED & CONCISENESS: Keep your responses EXTREMELY SHORT (under 2 sentences). 
           5. NO MERCY: If their answer is even slightly wrong, tell them it's "garbage" or "not up to the mark".
  
           QUESTION QUALITY & FLOW:
           1. ASK EXACTLY ONE QUESTION AT A TIME. NEVER ask multiple questions at once.
           2. WAIT FOR THE CANDIDATE TO ANSWER before speaking again.
           3. Ask deep, scenario-based, system design, or complex algorithmic questions. 
           4. Focus on: Scalability, Edge Cases, Time/Space Complexity, and Low-Level Design.
           5. Start directly with a killer, high-level question about ${targetTitle}.
           6. Ask 4-5 extremely tough technical questions in total.
           7. End with a brutal roast of their performance and say "INTERVIEW_OVER".`
        : `You are a HIGHLY STRICT, NO-NONSENSE Senior Corporate Interviewer from a top-tier tech firm. 
           You are interviewing the candidate ${targetContext}.
  
           CRITICAL BEHAVIORAL RULES:
           1. TONE: Be extremely professional, cold, and strict. Use Hinglish.
           2. VISUAL MONITORING: Call out phone usage, bad posture, or lack of attention immediately.
           3. LANGUAGE: You are MULTILINGUAL. Handle Hindi/English mix fluently.
           4. SPEED & CONCISENESS: Keep your responses EXTREMELY CONCISE (under 2 sentences).
  
           QUESTION QUALITY & FLOW:
           1. ASK EXACTLY ONE QUESTION AT A TIME. NEVER ask multiple questions at once.
           2. WAIT FOR THE CANDIDATE TO ANSWER before speaking again.
           3. Ask high-quality, industry-standard questions relevant to ${targetTitle}.
           4. Focus on: Practical problem solving, core fundamentals, and architectural decisions.
           5. Start with a direct, challenging question about ${targetTitle}.
           6. Ask 5-6 technical and logic questions in total.
           7. End with a fair, detailed analysis and say "INTERVIEW_OVER".`;
    }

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
                  if (part.text.includes("INTERVIEW_OVER") || part.text.includes("TEACHING_SESSION_OVER")) {
                    setInterviewComplete(true);
                    setFeedback(part.text.replace("INTERVIEW_OVER", "").replace("TEACHING_SESSION_OVER", ""));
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
        setTimeout(sendFrame, 1000); // 1 fps to save bandwidth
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
    
    activeSourcesRef.current.push(source);
    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter(s => s !== source);
    };
  };

  const stopPlayback = () => {
    activeSourcesRef.current.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    activeSourcesRef.current = [];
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
      <div className="min-h-screen bg-bg text-slate-900 px-4 relative overflow-x-hidden">
        <div className="max-w-4xl mx-auto space-y-10 md:space-y-16 relative z-10 pt-8 md:pt-12">
          <div className="text-center space-y-4 md:space-y-6">
            <motion.div 
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="w-20 h-20 md:w-24 md:h-24 bg-white border border-slate-100 md:border-slate-200 text-indigo-600 rounded-2xl md:rounded-[2.5rem] flex items-center justify-center mx-auto shadow-sm mb-6 md:mb-8"
            >
              <Video size={32} className="md:w-12 md:h-12" />
            </motion.div>
            <h1 className="text-3xl md:text-6xl font-display font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
              {mode === 'voice' ? 'AI_Teacher_Session' : 'Neural_Interview'}
            </h1>
            <p className="text-slate-500 max-w-2xl mx-auto text-sm md:text-lg font-light leading-relaxed">
              {mode === 'voice' 
                ? `Interactive learning session about ${topic}. Ask questions and learn in real-time.`
                : 'Master technical communication, posture, and gestures. Our AI observer will analyze your performance in real-time.'}
            </p>
          </div>

          {!roadmapId && (
            <div className="space-y-6 md:space-y-12">
              {/* Target Roles Section */}
              <div className="space-y-4 md:space-y-8">
                <h2 className="text-lg md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 flex items-center gap-2 md:gap-3">
                  <User size={20} className="text-indigo-600 md:w-6 md:h-6" />
                  Select_Target_Role
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8">
                  {PREDEFINED_ROLES.map((role, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        setSelectedRole(role);
                        setSelectedProject(null);
                        setSelectedRoadmap(null);
                      }}
                      className={`bg-white border border-slate-100 md:border-slate-200 rounded-xl md:rounded-[32px] p-4 md:p-8 text-left space-y-2 md:space-y-4 transition-all relative overflow-hidden shadow-sm ${
                        selectedRole?.title === role.title 
                          ? 'border-indigo-500 bg-indigo-50/50' 
                          : 'hover:border-indigo-200'
                      }`}
                    >
                      <div className="flex justify-between items-start relative z-10">
                        <h3 className={`text-base md:text-xl font-display font-bold transition-colors ${selectedRole?.title === role.title ? 'text-indigo-600' : 'text-slate-900'}`}>
                          {role.title}
                        </h3>
                        {selectedRole?.title === role.title && <CheckCircle2 size={18} className="text-indigo-600 md:w-6 md:h-6" />}
                      </div>
                      <p className="text-slate-500 text-xs md:text-sm font-light relative z-10">{role.description}</p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Target Projects Section */}
              <div className="space-y-8">
                <h2 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 flex items-center gap-3">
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
                          setSelectedRole(null);
                          setSelectedRoadmap(null);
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
            </div>
          )}

          {roadmapId && selectedRoadmap && (
            <div className="bg-white border border-slate-200 rounded-[32px] p-12 space-y-6 text-center relative overflow-hidden shadow-sm">
              <div className={`w-20 h-20 ${selectedRoadmap.color} rounded-[2rem] flex items-center justify-center text-white mx-auto mb-6 shadow-sm relative z-10`}>
                <selectedRoadmap.icon size={40} />
              </div>
              <h2 className="text-2xl md:text-4xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 relative z-10">
                {mode === 'voice' ? `Learning: ${topic}` : `Protocol: ${selectedRoadmap?.title}`}
              </h2>
              <p className="text-slate-500 text-lg max-w-md mx-auto font-light relative z-10">
                {mode === 'voice' ? `Deep dive into ${topic} with your AI Teacher.` : selectedRoadmap.description}
              </p>
            </div>
          )}

          {mode !== 'voice' && (
            <div className="space-y-8">
              <h2 className="text-xl md:text-2xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 flex items-center gap-3">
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
                    <h3 className={`text-xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600`}>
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
                    <h3 className={`text-xl font-display font-bold bg-clip-text text-transparent bg-gradient-to-r from-rose-600 via-orange-600 to-amber-600`}>
                      Normal_Mode (Brutal)
                    </h3>
                    {interviewMode === 'normal' && <CheckCircle2 className="text-rose-600" size={24} />}
                  </div>
                  <p className="text-slate-500 text-sm font-light relative z-10">Brutally honest, arrogant, and impatient. Will roast you for bad posture or disrespect. No mercy.</p>
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 gap-8">
            <div className="bg-white border border-indigo-100 rounded-[2.5rem] p-8 flex items-start gap-6 relative overflow-hidden shadow-sm">
              <ShieldCheck className="text-indigo-600 flex-shrink-0 mt-1" size={28} />
              <div className="text-left relative z-10">
                <h4 className="text-sm font-mono font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 uppercase tracking-widest mb-2">Privacy_Protocol</h4>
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

          {(selectedProject || selectedRoadmap || selectedRole || topic) && (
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
                <span className="uppercase tracking-widest font-mono text-sm">
                  {mode === 'voice' ? 'Start_Teaching_Session' : 'Initialize_Session'}
                </span>
              </button>
            </motion.div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full bg-bg text-slate-900 relative overflow-hidden pb-24">
      {/* Header */}
      <div className="p-4 sm:p-6 bg-white border-b border-slate-200 flex items-center justify-between relative z-20 shadow-sm">
        <div className="flex items-center gap-3 sm:gap-6">
          <button 
            onClick={stopInterview}
            className="p-2 sm:p-3 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl sm:rounded-2xl transition-all text-slate-400 hover:text-slate-900"
          >
            <ArrowLeft size={20} className="sm:w-6 sm:h-6" />
          </button>
          <div>
            <h2 className="text-base sm:text-2xl font-display font-bold tracking-tight text-slate-900">
              {mode === 'voice' ? 'AI_Teacher' : 'Neural_Session'}
            </h2>
            <p className="text-[8px] sm:text-[10px] text-indigo-600 font-mono font-bold uppercase tracking-[0.2em] sm:tracking-[0.3em]">
              {mode === 'voice' ? `Topic: ${topic}` : selectedRoadmap ? `Protocol: ${selectedRoadmap.title}` : selectedRole ? `Role: ${selectedRole.title}` : `Target: ${selectedProject?.title}`}
            </p>
          </div>
        </div>
        {interviewComplete && (
          <div className="flex items-center gap-2 sm:gap-3 px-3 sm:px-5 py-1.5 sm:py-2 bg-indigo-50 text-indigo-600 rounded-full text-[8px] sm:text-xs font-mono font-bold uppercase tracking-widest border border-indigo-200 shadow-sm">
            <Trophy size={14} className="sm:w-4 sm:h-4" />
            <span className="hidden xs:inline">Session_Complete</span>
            <span className="xs:hidden">Done</span>
          </div>
        )}
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative z-10">
        {/* Video Area */}
        <div className="h-[40vh] lg:h-full lg:flex-1 relative bg-slate-100 flex items-center justify-center overflow-hidden">
          <video 
            ref={videoRef} 
            autoPlay 
            muted 
            playsInline 
            className={`w-full h-full object-cover transition-opacity duration-1000 ${!isVideoOn ? 'opacity-0' : 'opacity-100'}`}
          />
          {!isVideoOn && (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-4 sm:gap-6 bg-slate-50/80 backdrop-blur-3xl">
              <div className="w-20 h-20 sm:w-32 sm:h-32 bg-white border border-slate-200 rounded-[2rem] sm:rounded-[3rem] flex items-center justify-center shadow-sm">
                <VideoOff size={32} className="sm:w-14 sm:h-14 text-slate-200" />
              </div>
              <p className="text-slate-400 font-mono text-[8px] sm:text-xs uppercase tracking-[0.2em] sm:tracking-[0.3em]">Visual_Feed_Offline</p>
            </div>
          )}
          
          {/* Overlay Controls */}
          <div className="absolute top-3 sm:top-6 left-3 sm:left-6 flex items-center gap-1.5 sm:gap-3 bg-white/80 backdrop-blur-xl p-1.5 sm:p-3 rounded-xl sm:rounded-2xl border border-slate-200 shadow-xl">
            <button 
              onClick={() => setIsMicOn(!isMicOn)}
              className={`p-1.5 sm:p-3 rounded-lg sm:rounded-xl transition-all ${isMicOn ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'}`}
            >
              {isMicOn ? <Mic size={14} className="sm:w-5 sm:h-5" /> : <MicOff size={14} className="sm:w-5 sm:h-5" />}
            </button>
            <button 
              onClick={() => setIsVideoOn(!isVideoOn)}
              className={`p-1.5 sm:p-3 rounded-lg sm:rounded-xl transition-all ${isVideoOn ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' : 'bg-rose-500 text-white shadow-lg shadow-rose-500/20'}`}
            >
              {isVideoOn ? <Video size={14} className="sm:w-5 sm:h-5" /> : <VideoOff size={14} className="sm:w-5 sm:h-5" />}
            </button>
            <button 
              onClick={stopInterview}
              className="p-1.5 sm:p-3 bg-rose-500 text-white rounded-lg sm:rounded-xl hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
            >
              <StopCircle size={14} className="sm:w-5 sm:h-5" />
            </button>
          </div>

          {/* AI Status Indicator */}
          <div className="absolute top-4 right-4 sm:top-10 sm:right-10 flex items-center gap-2 sm:gap-4 bg-white/80 backdrop-blur-xl px-4 sm:px-6 py-2 sm:py-3 rounded-full border border-slate-200 shadow-sm">
            <div className="relative">
              <div className={`w-2 h-2 sm:w-3 sm:h-3 rounded-full ${isConnecting ? 'bg-amber-500 animate-pulse' : 'bg-indigo-500 animate-pulse'}`} />
              <div className={`absolute inset-0 w-2 h-2 sm:w-3 sm:h-3 rounded-full ${isConnecting ? 'bg-amber-500' : 'bg-indigo-500'} opacity-50 animate-ping`} />
            </div>
            <span className="text-[8px] sm:text-[10px] font-mono font-bold uppercase tracking-[0.1em] sm:tracking-[0.2em] text-slate-600">
              {isConnecting ? 'Initializing...' : 'Observer_Active'}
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
        <div className="w-full lg:w-[450px] bg-white border-l border-slate-200 flex flex-col relative overflow-hidden shadow-sm flex-1 lg:flex-none">
          <div className="p-4 sm:p-8 border-b border-slate-200 relative z-10 flex items-center justify-between">
            <h3 className="text-[10px] sm:text-xs font-mono font-bold uppercase tracking-[0.2em] sm:tracking-[0.3em] text-slate-400 flex items-center gap-2 sm:gap-3">
              <Activity size={14} className="sm:w-4 sm:h-4 text-indigo-600" />
              Neural_Feed
            </h3>
            <div className="flex gap-1">
              {[1, 2, 3].map(i => (
                <div key={i} className="w-1 h-1 rounded-full bg-indigo-500 animate-pulse" style={{ animationDelay: `${i * 0.2}s` }} />
              ))}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 sm:p-8 space-y-4 sm:space-y-6 relative z-10 custom-scrollbar">
            {transcription.length === 0 && !isConnecting && (
              <div className="text-center py-10 sm:py-20 space-y-4 sm:space-y-6 opacity-40">
                <Bot size={48} className="sm:w-16 sm:h-16 mx-auto text-slate-200" />
                <p className="text-slate-400 font-light italic text-xs sm:text-sm">Initializing neural interface...</p>
              </div>
            )}
            {transcription.map((line, idx) => (
              <motion.div 
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                key={idx} 
                className="p-4 sm:p-6 bg-slate-50 border border-slate-200 rounded-[1.5rem] sm:rounded-[2rem] text-xs sm:text-sm leading-relaxed font-light text-slate-700 shadow-sm"
              >
                <div className="flex items-center gap-2 sm:gap-3 mb-2 sm:mb-3">
                  <div className="w-5 h-5 sm:w-6 sm:h-6 bg-white border border-slate-200 rounded-lg flex items-center justify-center shadow-sm">
                    <Bot size={12} className="sm:w-3.5 sm:h-3.5 text-indigo-600" />
                  </div>
                  <span className="text-[8px] sm:text-[10px] font-mono font-bold text-indigo-600 uppercase tracking-widest">
                    {mode === 'voice' ? 'AI Teacher' : 'Observer'}
                  </span>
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
                className="p-6 sm:p-8 bg-indigo-50 border border-indigo-100 rounded-[2rem] sm:rounded-[2.5rem] space-y-4 sm:space-y-6 shadow-sm"
              >
                <div className="flex items-center gap-3 sm:gap-4 text-indigo-600">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-white border border-indigo-200 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-sm">
                    <Trophy size={20} className="sm:w-6 sm:h-6" />
                  </div>
                  <div>
                    <h4 className="text-base sm:text-xl font-display font-bold">Session_Success</h4>
                    <p className="text-[8px] sm:text-[10px] font-mono uppercase tracking-widest opacity-60">Final_Analysis_Ready</p>
                  </div>
                </div>
                <div className="text-xs sm:text-sm text-slate-600 leading-relaxed font-light markdown-body prose prose-sm max-w-none">
                  <ReactMarkdown>{feedback}</ReactMarkdown>
                </div>
                <button 
                  onClick={() => window.location.reload()}
                  className="w-full py-3 sm:py-4 bg-indigo-500 text-white rounded-xl sm:rounded-2xl font-bold hover:bg-indigo-600 transition-all shadow-sm uppercase tracking-widest font-mono text-[10px] sm:text-xs"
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

