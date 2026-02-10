import React from 'react';
import { cn } from '@/lib/utils';

export default function BadgeScore({ score, className }) {
  let colorClass = "bg-blue-900/30 text-blue-400 border-blue-800";
  
  if (score >= 80) colorClass = "bg-emerald-900/30 text-emerald-400 border-emerald-800";
  else if (score >= 60) colorClass = "bg-blue-900/30 text-blue-400 border-blue-800";
  else if (score >= 40) colorClass = "bg-yellow-900/30 text-yellow-400 border-yellow-800";
  else colorClass = "bg-red-900/30 text-red-400 border-red-800";

  return (
    <div className={cn(
      "px-2 py-0.5 rounded-md border text-[10px] font-bold font-mono inline-flex items-center justify-center",
      colorClass,
      className
    )}>
      BKZ {score}
    </div>
  );
}