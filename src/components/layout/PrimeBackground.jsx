
import React from 'react';
import { cn } from '@/lib/utils';

export default function PrimeBackground({ children, className }) {
  return (
    <div className={cn("relative overflow-hidden bg-white/40 backdrop-blur-xl border border-white/20 shadow-2xl", className)}>
      {/* Aurora Effects */}
      <div className="absolute -top-[20%] -left-[10%] w-[600px] h-[600px] bg-cyan-400/20 rounded-full blur-[120px] pointer-events-none mix-blend-multiply animate-pulse" />
      <div className="absolute -top-[20%] -right-[10%] w-[500px] h-[500px] bg-blue-400/20 rounded-full blur-[140px] pointer-events-none mix-blend-multiply" />
      <div className="absolute -bottom-[20%] left-[20%] w-[600px] h-[600px] bg-emerald-400/10 rounded-full blur-[130px] pointer-events-none mix-blend-multiply" />
      
      {/* Subtle Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/10 to-transparent pointer-events-none" />

      {/* Content */}
      <div className="relative z-10">
        {children}
      </div>
    </div>
  );
}
