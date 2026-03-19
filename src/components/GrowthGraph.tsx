import React from 'react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area
} from 'recharts';
import { ThreeDCard } from './ThreeDCard';

interface GrowthGraphProps {
  data: { date: string; value: number }[];
  title?: string;
  subtitle?: string;
}

export const GrowthGraph: React.FC<GrowthGraphProps> = ({ data, title, subtitle }) => {
  return (
    <ThreeDCard>
      <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 border border-slate-200/60 shadow-2xl premium-shadow overflow-hidden relative group h-full">
        <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-600/[0.03] rounded-full blur-3xl -mr-16 -mt-16 group-hover:bg-indigo-600/10 transition-all duration-700" />
        
        <div className="relative z-10 mb-6">
          {title && <h3 className="text-xl font-display font-bold text-slate-900 mb-1">{title}</h3>}
          {subtitle && <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{subtitle}</p>}
        </div>

        <div className="h-[200px] w-full relative z-10">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.1}/>
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
              <XAxis 
                dataKey="date" 
                stroke="#94A3B8" 
                fontSize={10}
                tickLine={false}
                axisLine={false}
                dy={10}
              />
              <YAxis 
                stroke="#94A3B8" 
                fontSize={10}
                tickLine={false}
                axisLine={false}
                dx={-10}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #E2E8F0',
                  borderRadius: '12px',
                  fontSize: '12px',
                  color: '#0F172A',
                  boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)'
                }}
                itemStyle={{ color: '#6366F1' }}
              />
              <Area 
                type="monotone" 
                dataKey="value" 
                stroke="#6366F1" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorValue)" 
                animationDuration={2000}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </ThreeDCard>
  );
};
