import React from 'react';
import { motion } from 'motion/react';
import { cn } from '../utils/cn';

interface ProgressBarProps {
  percentage: number;
  stage: string;
  points: number;
  className?: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({ percentage, stage, points, className }) => {
  const getStageColor = (s: string) => {
    switch (s) {
      case 'Industry Ready': return 'bg-indigo-600';
      case 'Builder': return 'bg-indigo-500';
      case 'Learner': return 'bg-amber-500';
      default: return 'bg-slate-200';
    }
  };

  return (
    <div className={cn("space-y-6", className)}>
      <div className="flex justify-between items-end">
        <div>
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-[0.2em]">Growth_Protocol</span>
          <div className="flex items-center gap-3 mt-2">
            <span className="text-4xl font-display font-bold text-slate-900">{percentage}%</span>
            <span className={cn(
              "px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest text-white shadow-sm",
              getStageColor(stage)
            )}>
              {stage}
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest">{points} / 100 XP</span>
        </div>
      </div>
      
      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden border border-slate-200">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1.5, ease: [0.22, 1, 0.36, 1] }}
          className={cn("h-full rounded-full relative", getStageColor(stage))}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/10" />
        </motion.div>
      </div>
    </div>
  );
};
