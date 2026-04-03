import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  StopCircle, 
  MessageSquare, 
  X, 
  Bot, 
  Sparkles, 
  Download, 
  Play,
  BookOpen,
  Target,
  Zap,
  ArrowRight,
  Brain,
  Edit3
} from 'lucide-react';
import { GoogleGenAI, Modality, LiveServerMessage } from "@google/genai";
import Markdown from 'react-markdown';
import { toast } from 'react-hot-toast';
import { jsPDF } from 'jspdf';
import { cn } from '../utils/cn';

export const AITeacherPage: React.FC = () => {
  const [topic, setTopic] = useState('');
  const [isLiveTeacherActive, setIsLiveTeacherActive] = useState(false);
  const [isLiveConnecting, setIsLiveConnecting] = useState(false);
  const [isLiveMicOn, setIsLiveMicOn] = useState(true);
  const isLiveMicOnRef = useRef(isLiveMicOn);
  const [isAiSpeaking, setIsAiSpeaking] = useState(false);
  const [liveTranscription, setLiveTranscription] = useState<string[]>([]);
  const [currentAiText, setCurrentAiText] = useState('');
  const [isGeneratingNotes, setIsGeneratingNotes] = useState(false);
  
  const sessionRef = useRef<any>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const playbackContextRef = useRef<AudioContext | null>(null);
  const nextStartTimeRef = useRef<number>(0);
  const activeSourcesRef = useRef<AudioBufferSourceNode[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const currentAiTextRef = useRef('');

  useEffect(() => {
    isLiveMicOnRef.current = isLiveMicOn;
  }, [isLiveMicOn]);

  const startLiveTeacher = async (selectedTopic: string) => {
    if (!selectedTopic.trim()) {
      toast.error("Please enter a topic to learn!");
      return;
    }

    setIsLiveTeacherActive(true);
    setIsLiveConnecting(true);
    setCurrentAiText('');
    currentAiTextRef.current = '';
    setIsAiSpeaking(false);

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      toast.error("API Key missing. Please check settings.");
      setIsLiveTeacherActive(false);
      return;
    }

    const ai = new GoogleGenAI({ apiKey });
    
    const systemInstruction = `You are a friendly, caring, and expert AI Teacher named Prof Byte. 
       Your goal is to teach the topic: ${selectedTopic} to a young student (like a child) in extremely simple Hinglish (Hindi + English mix).
       
       CRITICAL BEHAVIORAL RULES:
       1. START IMMEDIATELY: As soon as the session starts, say "Namaste! Main hoon aapka Prof Byte. Aaj hum ${selectedTopic} ke baare mein bahut mazedaar tareeke se seekhenge!"
       2. TONE: Be very warm, enthusiastic, and patient. Use simple analogies (like toys, food, or games).
       3. TEACHING STYLE: 
          - Explain "ye kya hai" and "ye kyu zaroori hai" first.
          - THEN, provide a DETAILED explanation including SYNTAX (if applicable) and multiple EXAMPLES.
          - Mention "Common Mistakes" that beginners make.
          - Give a "Practice Task" at the end.
       4. INTERACTION: Ask the student if they understood after every small point. Wait for them to say "Yes" or ask a question.
       5. LANGUAGE: Use simple Hinglish. Avoid technical jargon unless you explain it with a funny example.
       6. DURATION: Keep each explanation chunk short (2-3 sentences) so the student can interact, but ensure the overall lesson is COMPREHENSIVE.
       
       End the session only when the student is happy and says they understand everything by saying "TEACHING_SESSION_OVER".`;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      playbackContextRef.current = new AudioContext({ sampleRate: 24000 });
      nextStartTimeRef.current = playbackContextRef.current.currentTime;

      const sessionPromise = ai.live.connect({
        model: "gemini-3.1-flash-live-preview",
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Zephyr" } },
          },
          systemInstruction,
        },
        callbacks: {
          onopen: () => {
            setIsLiveConnecting(false);
            sessionPromise.then(session => {
              startLiveStreaming(session);
              session.sendRealtimeInput({ text: `Hello Prof Byte, please start the class about ${selectedTopic}.` });
            });
          },
          onmessage: async (message: LiveServerMessage) => {
            if (message.serverContent?.modelTurn) {
              const parts = message.serverContent.modelTurn.parts;
              for (const part of parts) {
                if (part.inlineData) {
                  setIsAiSpeaking(true);
                  playLiveAudio(part.inlineData.data);
                }
                if (part.text) {
                  if (part.text.includes("TEACHING_SESSION_OVER")) {
                    setTimeout(() => stopLiveTeacher(), 3000);
                  }
                }
              }
            }
            if (message.serverContent?.turnComplete) {
              setIsAiSpeaking(false);
            }
            if (message.serverContent?.interrupted) {
              stopLivePlayback();
              setIsAiSpeaking(false);
            }
          },
          onerror: (err) => {
            console.error("Live session error:", err);
            toast.error("Connection error. Please try again.");
            stopLiveTeacher();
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
      console.error('Live Teacher Start Error:', error);
      toast.error('Failed to access microphone or connect to AI');
      setIsLiveTeacherActive(false);
      setIsLiveConnecting(false);
    }
  };

  const startLiveStreaming = (session: any) => {
    audioContextRef.current = new AudioContext({ sampleRate: 16000 });
    const source = audioContextRef.current.createMediaStreamSource(streamRef.current!);
    const processor = audioContextRef.current.createScriptProcessor(4096, 1, 1);
    
    // Create a gain node to mute the local playback of the microphone
    const gainNode = audioContextRef.current.createGain();
    gainNode.gain.value = 0;
    
    processor.onaudioprocess = (e) => {
      // Always fill output buffer with silence to prevent glitches
      const outputData = e.outputBuffer.getChannelData(0);
      outputData.fill(0);

      if (!isLiveMicOnRef.current) return;
      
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
    processor.connect(gainNode);
    gainNode.connect(audioContextRef.current.destination);
  };

  const playLiveAudio = (base64Data: string) => {
    if (!playbackContextRef.current || playbackContextRef.current.state === 'closed') return;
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
    
    const now = playbackContextRef.current.currentTime;
    const startTime = Math.max(now, nextStartTimeRef.current);
    
    source.start(startTime);
    nextStartTimeRef.current = startTime + buffer.duration;
    
    activeSourcesRef.current.push(source);
    source.onended = () => {
      activeSourcesRef.current = activeSourcesRef.current.filter(s => s !== source);
    };
  };

  const stopLivePlayback = () => {
    activeSourcesRef.current.forEach(source => {
      try { source.stop(); } catch (e) {}
    });
    activeSourcesRef.current = [];
    nextStartTimeRef.current = playbackContextRef.current?.currentTime || 0;
  };

  const stopLiveTeacher = () => {
    setIsLiveTeacherActive(false);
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

  const downloadHandwrittenNotes = async () => {
    if (!topic) {
      toast.error("Please enter a topic first!");
      return;
    }

    setIsGeneratingNotes(true);
    const toastId = toast.loading("Generating handwritten notes...");

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) throw new Error("API Key missing");

      const ai = new GoogleGenAI({ apiKey });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Create a detailed, structured "handwritten" style study note for the topic: ${topic}. 
        Include:
        1. Title
        2. Introduction (What is it?)
        3. Key Concepts (Bullet points)
        4. Detailed Explanation
        5. Examples
        6. Summary
        
        Write it in a friendly, student-friendly tone. Use simple language.`,
      });

      const content = response.text || "No content generated.";
      
      const pdf = new jsPDF();
      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();
      const margin = 20;
      const maxLineWidth = pageWidth - margin * 2;

      pdf.setFillColor(255, 253, 230); // Light yellow "paper" color
      pdf.rect(0, 0, pageWidth, pageHeight, 'F');

      // Draw lines like a notebook
      pdf.setDrawColor(200, 220, 255);
      for (let y = 35; y < pageHeight; y += 8) {
        pdf.line(margin, y, pageWidth - margin, y);
      }
      
      // Margin line
      pdf.setDrawColor(255, 200, 200);
      pdf.line(margin - 5, 0, margin - 5, pageHeight);

      pdf.setFontSize(22);
      pdf.setTextColor(40, 40, 120);
      pdf.setFont("courier", "bold");
      pdf.text(`Notes: ${topic}`, margin, 25);
      
      pdf.setFontSize(11);
      pdf.setTextColor(60, 60, 60);
      pdf.setFont("courier", "normal");
      
      const splitText = pdf.splitTextToSize(content, maxLineWidth);
      
      let cursorY = 40;
      splitText.forEach((line: string) => {
        if (cursorY > pageHeight - margin) {
          pdf.addPage();
          pdf.setFillColor(255, 253, 230);
          pdf.rect(0, 0, pageWidth, pageHeight, 'F');
          pdf.setDrawColor(200, 220, 255);
          for (let y = 20; y < pageHeight; y += 8) {
            pdf.line(margin, y, pageWidth - margin, y);
          }
          pdf.setDrawColor(255, 200, 200);
          pdf.line(margin - 5, 0, margin - 5, pageHeight);
          cursorY = 25;
        }
        pdf.text(line, margin, cursorY);
        cursorY += 8;
      });

      pdf.save(`${topic.replace(/\s+/g, '_')}_Handwritten_Notes.pdf`);
      toast.success("Handwritten notes downloaded!", { id: toastId });
    } catch (error) {
      console.error("Error generating notes:", error);
      toast.error("Failed to generate notes.", { id: toastId });
    } finally {
      setIsGeneratingNotes(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg p-4 md:p-8 lg:p-12 relative overflow-hidden">
      {/* Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none">
        <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/5 blur-[120px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/5 blur-[120px] rounded-full animate-pulse" />
      </div>

      <div className="max-w-4xl mx-auto relative z-10">
        {!isLiveTeacherActive ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-12 text-center"
          >
            <div className="space-y-6">
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/10 rounded-full text-indigo-600 text-xs font-bold uppercase tracking-widest">
                <Brain size={14} className="animate-pulse text-indigo-500" />
                Interactive Learning
              </div>
              <h1 className="text-5xl md:text-7xl font-bold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
                AI Teacher
              </h1>
              <p className="text-slate-500 max-w-2xl mx-auto text-lg font-light leading-relaxed">
                Learn any topic with Prof Byte, your personal AI teacher. Just talk and listen to learn concepts in simple Hinglish.
              </p>
            </div>

            <div className="max-w-xl mx-auto space-y-4">
              <div className="relative group">
                <input
                  type="text"
                  placeholder="What do you want to learn today?"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && startLiveTeacher(topic)}
                  className="w-full px-8 py-6 bg-white border-2 border-slate-200 rounded-[2.5rem] text-lg focus:outline-none focus:border-indigo-500 transition-all shadow-xl shadow-slate-200/50"
                />
                <button
                  onClick={() => startLiveTeacher(topic)}
                  className="absolute right-3 top-3 bottom-3 px-8 bg-indigo-600 text-white rounded-[2rem] font-bold hover:bg-indigo-700 transition-all flex items-center gap-2"
                >
                  <Play size={18} fill="currentColor" />
                  Start Class
                </button>
              </div>
              
              <button
                disabled={true}
                className="w-full py-4 bg-white border-2 border-slate-100 text-slate-400 rounded-[2rem] font-bold cursor-not-allowed flex items-center justify-center gap-2 shadow-sm"
              >
                <Download size={18} />
                Download Handwritten Notes (Coming Soon)
              </button>

              <div className="mt-6 flex flex-wrap justify-center gap-3">
                {['JavaScript Basics', 'Data Structures', 'Web Development', 'AI Concepts'].map((suggestion) => (
                  <button
                    key={suggestion}
                    onClick={() => setTopic(suggestion)}
                    className="px-4 py-2 bg-white border border-slate-200 rounded-full text-xs font-medium text-slate-600 hover:border-indigo-500 hover:text-indigo-600 transition-all"
                  >
                    {suggestion}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-12">
              {[
                { icon: Mic, title: "Voice Interaction", desc: "Talk to Prof Byte naturally just like a real teacher." },
                { icon: BookOpen, title: "Detailed Study", desc: "Get comprehensive notes for deep learning." },
                { icon: Download, title: "Handwritten Notes", desc: "Download beautiful notes for offline revision." }
              ].map((feature, i) => (
                <div key={i} className="bg-white/50 backdrop-blur-sm p-8 rounded-[2.5rem] border border-white/50 text-left space-y-4">
                  <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center">
                    <feature.icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-slate-900">{feature.title}</h3>
                  <p className="text-slate-500 text-sm leading-relaxed">{feature.desc}</p>
                </div>
              ))}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex flex-col items-center justify-center gap-8 min-h-[60vh]"
          >
            <div className="bg-white rounded-[3rem] p-12 border border-slate-200 shadow-2xl flex flex-col items-center text-center space-y-8 w-full max-w-2xl">
              <div className="relative">
                <div className={cn(
                  "w-48 h-48 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-600 flex items-center justify-center text-white shadow-2xl relative z-10",
                  isAiSpeaking && "animate-pulse scale-105"
                )}>
                  <Bot size={96} />
                </div>
                {isAiSpeaking && (
                  <div className="absolute inset-0 rounded-full bg-indigo-500/20 animate-ping" />
                )}
              </div>
              
              <div className="space-y-2">
                <h2 className="text-4xl font-bold text-slate-900">Prof Byte</h2>
                <p className="text-indigo-600 text-sm font-bold uppercase tracking-widest">Teaching: {topic}</p>
              </div>

              <div className="w-full bg-slate-50 rounded-2xl p-6 min-h-[80px] flex items-center justify-center">
                {isAiSpeaking ? (
                  <div className="flex items-center gap-3 text-indigo-600 font-medium">
                    <Volume2 size={20} className="animate-pulse" />
                    Prof Byte is speaking...
                  </div>
                ) : (
                  <p className="text-slate-400">Listening to you...</p>
                )}
              </div>

              <div className="flex items-center gap-6">
                <button
                  onClick={() => setIsLiveMicOn(!isLiveMicOn)}
                  className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center transition-all shadow-lg",
                    isLiveMicOn ? "bg-indigo-50 text-indigo-600" : "bg-rose-50 text-rose-600"
                  )}
                >
                  {isLiveMicOn ? <Mic size={28} /> : <MicOff size={28} />}
                </button>
                <button
                  onClick={stopLiveTeacher}
                  className="w-16 h-16 bg-rose-500 text-white rounded-full flex items-center justify-center hover:bg-rose-600 transition-all shadow-lg shadow-rose-500/20"
                >
                  <X size={28} />
                </button>
              </div>

              <div className="w-full pt-6 border-t border-slate-100">
                <button
                  disabled={true}
                  className="w-full py-4 bg-slate-100 text-slate-400 rounded-2xl font-bold cursor-not-allowed flex items-center justify-center gap-2"
                >
                  <Download size={18} />
                  Download Handwritten Notes (Coming Soon)
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
