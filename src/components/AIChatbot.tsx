import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { MessageSquare, X, Send, Bot, User, Sparkles, Loader2, Zap } from 'lucide-react';
import { getAIResponse } from '../services/aiService';
import ReactMarkdown from 'react-markdown';
import { useChat } from '../context/ChatContext';
import { useAuth } from '../context/AuthContext';
import { supabase, isConfigured } from '../lib/supabase';

interface Message {
  role: 'user' | 'assistant';
  content: string;
}

export const AIChatbot: React.FC = React.memo(() => {
  const { isChatOpen, setIsChatOpen } = useChat();
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: "Hi! I'm your GrowthPath AI mentor. Based on your projects, I can tell you where you stand and what's next for you. How can I help today?" }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [context, setContext] = useState({ projects: [], skills: [], certificates: [] });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;
      
      if (!isConfigured) {
        // Demo Mode
        setContext({
          projects: [
            { title: 'AI Portfolio Builder', tech_stack: 'React, Tailwind, Supabase, Gemini AI' },
            { title: 'Neural Network Visualizer', tech_stack: 'TypeScript, D3.js, Canvas' }
          ],
          skills: [
            { skill_name: 'React' },
            { skill_name: 'TypeScript' },
            { skill_name: 'Node.js' }
          ],
          certificates: [
            { title: 'Full Stack Developer', issuer: 'Meta' }
          ]
        } as any);
        return;
      }

      try {
        const [proj, sk, cert] = await Promise.all([
          supabase.from('projects').select('*').eq('user_id', user.id),
          supabase.from('skills').select('*').eq('user_id', user.id),
          supabase.from('certificates').select('*').eq('user_id', user.id),
        ]);

        setContext({
          projects: proj.data || [],
          skills: sk.data || [],
          certificates: cert.data || [],
        });
      } catch (error) {
        console.error('Error fetching AI context:', error);
      }
    };

    if (isChatOpen) {
      fetchData();
    }
  }, [user, isChatOpen]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  const handleSend = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage = input.trim();
    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: userMessage }]);
    setIsLoading(true);

    try {
      const response = await getAIResponse(userMessage, context);
      setMessages(prev => [...prev, { role: 'assistant', content: response || "I'm sorry, I couldn't process that." }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'assistant', content: "Error: I'm having trouble connecting to my brain. Please check your API key." }]);
    } finally {
      setIsLoading(false);
    }
  }, [input, isLoading, context]);

  return (
    <div className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-[200]">
      <AnimatePresence>
        {isChatOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 40, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, y: 0, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.9, y: 40, filter: 'blur(10px)' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="absolute bottom-0 right-0 w-[calc(100vw-32px)] h-[60vh] md:w-[400px] md:h-[600px] bg-white/90 backdrop-blur-2xl rounded-[32px] md:rounded-[40px] shadow-2xl border border-slate-200/60 flex flex-col overflow-hidden premium-shadow"
          >
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />
            
            {/* Header */}
            <div className="p-6 md:p-8 bg-slate-50/50 border-b border-slate-100/60 flex items-center justify-between relative z-10">
              <div className="flex items-center gap-3 md:gap-4">
                <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-600 rounded-2xl flex items-center justify-center shadow-lg shadow-indigo-600/20 relative overflow-hidden group">
                  <Sparkles size={20} className="md:w-6 md:h-6 text-white relative z-10 group-hover:scale-110 transition-transform" />
                  <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <div>
                  <h3 className="font-bold text-slate-900 text-lg">Growth_AI</h3>
                  <div className="flex items-center gap-1.5">
                    <div className="w-1.5 h-1.5 bg-indigo-600 rounded-full animate-pulse" />
                    <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Protocol Active</p>
                  </div>
                </div>
              </div>
              <motion.button 
                whileHover={{ rotate: 90, scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setIsChatOpen(false)} 
                className="w-10 h-10 flex items-center justify-center hover:bg-slate-100 rounded-full transition-all text-slate-400 hover:text-slate-600"
              >
                <X size={20} />
              </motion.button>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 md:space-y-8 relative z-10 scrollbar-hide">
              {messages.map((msg, idx) => (
                <motion.div 
                  key={idx} 
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div className={`flex gap-4 max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border ${
                      msg.role === 'user' 
                        ? 'bg-indigo-600 text-white border-indigo-400' 
                        : 'bg-white border-slate-200 text-indigo-600'
                    }`}>
                      {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                    </div>
                    <div className={`p-5 rounded-[24px] text-sm leading-relaxed shadow-sm ${
                      msg.role === 'user' 
                        ? 'bg-indigo-600 text-white rounded-tr-none' 
                        : 'bg-slate-50 text-slate-700 rounded-tl-none border border-slate-100'
                    }`}>
                      <div className="markdown-body prose prose-sm max-w-none">
                        <ReactMarkdown>{msg.content}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
              {isLoading && (
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="flex gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-white border border-slate-200 text-indigo-600 flex items-center justify-center shadow-sm">
                      <Bot size={18} />
                    </div>
                    <div className="p-5 bg-slate-50 rounded-[24px] rounded-tl-none border border-slate-100">
                      <div className="flex gap-1.5">
                        <div className="w-1.5 h-1.5 bg-indigo-500/40 rounded-full animate-bounce" />
                        <div className="w-1.5 h-1.5 bg-indigo-500/40 rounded-full animate-bounce [animation-delay:0.2s]" />
                        <div className="w-1.5 h-1.5 bg-indigo-500/40 rounded-full animate-bounce [animation-delay:0.4s]" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <form onSubmit={handleSend} className="p-4 md:p-6 bg-slate-50/50 border-t border-slate-100/60 relative z-10">
              <div className="relative flex items-center group">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about your career path..."
                  className="w-full pl-6 pr-14 py-4 bg-white rounded-2xl border border-slate-200 focus:border-indigo-600 focus:ring-4 focus:ring-indigo-600/5 outline-none text-sm transition-all text-slate-900 placeholder:text-slate-400 shadow-sm"
                />
                <motion.button
                  whileHover={{ scale: 1.1, x: -2 }}
                  whileTap={{ scale: 0.9 }}
                  type="submit"
                  disabled={!input.trim() || isLoading}
                  className="absolute right-2.5 p-2.5 bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition-all disabled:opacity-50 shadow-lg shadow-indigo-600/20"
                >
                  <Send size={18} />
                </motion.button>
              </div>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
});
