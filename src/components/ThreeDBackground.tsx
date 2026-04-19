import React from 'react';
import { motion, useScroll, useTransform } from 'motion/react';

export const ThreeDBackground: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -200]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 200]);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-white">
      {/* Subtle Premium Gradient Orbs */}
      <motion.div
        style={{ y: y1 }}
        animate={{
          scale: [1, 1.1, 1],
          opacity: [0.03, 0.05, 0.03],
        }}
        transition={{
          duration: 20,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute -top-[10%] -left-[5%] w-[70%] h-[70%] rounded-full bg-indigo-400 blur-[140px]"
      />
      <motion.div
        style={{ y: y2 }}
        animate={{
          scale: [1, 1.05, 1],
          opacity: [0.02, 0.04, 0.02],
        }}
        transition={{
          duration: 25,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 5
        }}
        className="absolute -bottom-[20%] -right-[10%] w-[60%] h-[60%] rounded-full bg-blue-300 blur-[120px]"
      />
      <motion.div
        animate={{
          opacity: [0.01, 0.03, 0.01],
        }}
        transition={{
          duration: 15,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[90%] h-[90%] rounded-full bg-violet-200 blur-[160px]"
      />
      
      {/* Fine Grid Pattern */}
      <div 
        className="absolute inset-0 opacity-[0.015]" 
        style={{ 
          backgroundImage: 'radial-gradient(#4f46e5 0.5px, transparent 0.5px)', 
          backgroundSize: '40px 40px' 
        }} 
      />
    </div>
  );
};
