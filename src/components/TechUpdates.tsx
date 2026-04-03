import React, { useState, useEffect } from 'react';
import { GoogleGenAI, Type } from "@google/genai";
import { Zap, Clock, Sparkles, ExternalLink } from 'lucide-react';
import { motion } from 'motion/react';

interface Update {
  title: string;
  tag: string;
  time: string;
  url: string;
}

export const TechUpdates: React.FC = () => {
  const [updates, setUpdates] = useState<Update[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUpdates();
  }, []);

  const fetchUpdates = async () => {
    try {
      setLoading(true);
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `
          CONTENT RULES
          Only generate TECH + PLACEMENT related updates
          Focus on:
          Hiring news (TCS, Infosys, Google, Microsoft, etc.)
          Internships
          Tech trends (AI, Web Dev, Data Science)
          Career opportunities
          DO NOT include:
          Politics
          Bollywood
          Irrelevant news
          🔹 FORMAT RULES
          Generate exactly 5 updates.
          Each update must be:
          1 line headline (short and clear)
          Realistic and believable
          Easy to read
          🔹 STYLE
          Keep it simple and modern
          Make it feel like LinkedIn updates
          Use words like:
          "Hiring", "Internship Open", "Trending", "Demand Rising"
          🔹 OUTPUT FORMAT (IMPORTANT)
          Return data in JSON format:
          [
            {
              "title": "TCS hiring 40,000 freshers in 2026",
              "tag": "Hiring",
              "time": "2h ago",
              "url": "https://www.tcs.com/careers"
            },
            {
              "title": "Google Summer Internship applications now open",
              "tag": "Internship",
              "time": "Today",
              "url": "https://buildyourfuture.withgoogle.com/internships"
            }
          ]
        `,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                tag: { type: Type.STRING },
                time: { type: Type.STRING },
                url: { type: Type.STRING, description: "A relevant URL for the news item" },
              },
              required: ["title", "tag", "time", "url"],
            },
          },
        },
      });

      const data = JSON.parse(response.text);
      setUpdates(data);
    } catch (error) {
      console.error('Error fetching updates:', error);
      // Fallback data
      setUpdates([
        { title: "TCS hiring 40,000 freshers in 2026", tag: "Hiring", time: "2h ago", url: "https://www.tcs.com/careers" },
        { title: "Google Summer Internship applications now open", tag: "Internship", time: "Today", url: "https://buildyourfuture.withgoogle.com/internships" },
        { title: "AI Demand Rising: 50% increase in ML roles", tag: "Trending", time: "1d ago", url: "https://www.linkedin.com/news" },
        { title: "Microsoft off-campus drive for 2025 batch", tag: "Hiring", time: "3h ago", url: "https://careers.microsoft.com" },
        { title: "Web Dev: Next.js 15 becomes industry standard", tag: "Trending", time: "5h ago", url: "https://nextjs.org/blog" }
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
      className="relative overflow-hidden group transition-all duration-500"
      style={{
        background: 'linear-gradient(180deg, #ffffff, #f8f9ff)',
        borderRadius: '20px',
        padding: '24px',
        border: '1px solid rgba(110,120,255,0.12)',
        boxShadow: '0 12px 30px rgba(80,90,255,0.08)'
      }}
    >
      {/* Left Accent Line */}
      <div 
        className="absolute left-0 top-0 bottom-0 w-[4px]"
        style={{
          background: 'linear-gradient(180deg, #6C63FF, #4F8CFF)'
        }}
      />

      {/* Subtle Left Glow */}
      <div className="absolute left-0 top-0 bottom-0 w-[20px] bg-gradient-to-r from-indigo-500/5 to-transparent pointer-events-none" />
      
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 flex items-center justify-center text-indigo-600 shadow-sm border border-indigo-100/50 group-hover:scale-110 transition-transform duration-500">
              <Sparkles size={16} />
            </div>
            <div>
              <h3 className="text-[11px] font-bold text-slate-900 uppercase tracking-[0.15em]">
                Tech & Placement
              </h3>
              <p className="text-[9px] font-bold text-indigo-500/60 uppercase tracking-wider">AI News Widget</p>
            </div>
          </div>
          <button 
            onClick={fetchUpdates}
            disabled={loading}
            className="p-2 hover:bg-white hover:shadow-md rounded-xl transition-all text-slate-400 hover:text-indigo-600 border border-transparent hover:border-indigo-100"
          >
            <Zap size={14} className={loading ? 'animate-pulse' : ''} />
          </button>
        </div>

        {loading ? (
          <div className="space-y-6 py-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="animate-pulse flex gap-3">
                <div className="w-1 h-1 rounded-full bg-slate-200 mt-2 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-3 bg-slate-100 rounded-full w-full" />
                  <div className="h-2 bg-slate-50 rounded-full w-1/4" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-5">
            {updates.map((update, i) => (
              <motion.a 
                key={i}
                href={update.url}
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.05 }}
                className="block group/item cursor-pointer relative"
              >
                <div className="flex items-start gap-3">
                  <div className="w-1.5 h-1.5 rounded-full bg-indigo-400 mt-1.5 shrink-0 group-hover/item:bg-indigo-600 group-hover/item:scale-125 transition-all shadow-[0_0_8px_rgba(99,102,241,0.3)]" />
                  <div className="flex-1">
                    <h4 className="text-[13px] font-bold text-slate-800 group-hover/item:text-indigo-600 transition-colors leading-snug flex items-center gap-2">
                      {update.title}
                      <ExternalLink size={10} className="opacity-0 group-hover/item:opacity-100 transition-opacity text-indigo-400" />
                    </h4>
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="text-[8px] font-bold text-indigo-600 bg-indigo-50/50 px-1.5 py-0.5 rounded border border-indigo-100/30 uppercase tracking-wider">
                        {update.tag}
                      </span>
                      <div className="flex items-center gap-1 text-[8px] text-slate-400 font-bold uppercase tracking-widest">
                        <Clock size={8} />
                        {update.time}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.a>
            ))}
          </div>
        )}

        <div className="mt-8 pt-6 border-t border-indigo-100/20">
          <div className="flex items-center justify-center gap-2">
            <div className="w-1 h-1 rounded-full bg-indigo-400 animate-pulse" />
            <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest italic">
              Live Neural Feed Active
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
