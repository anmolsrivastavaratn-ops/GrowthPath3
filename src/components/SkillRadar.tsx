import React from 'react';
import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from 'recharts';

interface SkillRadarProps {
  data: { subject: string; A: number; fullMark: number }[];
  title?: string;
  subtitle?: string;
}

export const SkillRadar: React.FC<SkillRadarProps> = ({ data, title, subtitle }) => {
  return (
    <div className="bg-white rounded-[2.5rem] p-8 border border-slate-200 shadow-sm overflow-hidden relative group">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-indigo-100/50 transition-all duration-700" />
      
      <div className="relative z-10 mb-6">
        {title && <h3 className="text-xl font-display font-bold text-slate-900 mb-1">{title}</h3>}
        {subtitle && <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{subtitle}</p>}
      </div>

      <div className="h-[300px] w-full relative z-10">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
            <PolarGrid stroke="#E2E8F0" />
            <PolarAngleAxis 
              dataKey="subject" 
              tick={{ fill: '#64748B', fontSize: 10 }}
            />
            <PolarRadiusAxis 
              angle={30} 
              domain={[0, 100]} 
              tick={false}
              axisLine={false}
            />
            <Radar
              name="Skills"
              dataKey="A"
              stroke="#6366F1"
              fill="#6366F1"
              fillOpacity={0.2}
              animationDuration={2000}
            />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
