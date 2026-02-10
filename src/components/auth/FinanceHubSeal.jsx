
import React from 'react';
import { BarChart3 } from 'lucide-react';
import { cn } from '@/lib/utils';

const FinanceHubSeal = ({ className }) => {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2", className)}>
      <div className="relative flex items-center justify-center w-16 h-16 rounded-full border-2 border-[#00A2DD] bg-[#00A2DD]/10 backdrop-blur-sm shadow-[0_0_15px_rgba(0,162,221,0.3)]">
        <BarChart3 className="w-8 h-8 text-blue-400" />
      </div>
      <div className="text-center">
        <h1 className="text-2xl font-bold text-white tracking-tight">Finance Hub</h1>
        <p className="text-xs text-blue-200/80 font-medium uppercase tracking-wider">Inteligência Financeira</p>
      </div>
    </div>
  );
};

export default FinanceHubSeal;
