import React from 'react';
import { cn } from '@/lib/utils';
import { CheckCircle2, Circle } from 'lucide-react';

export default function SeuInvestimentosStepper({ phases, currentPhaseIndex, onPhaseSelect }) {
  return (
    <div className="hidden lg:flex flex-col w-64 border-r border-slate-700/50 bg-slate-900/40 h-[calc(100vh-96px)] sticky top-24 overflow-y-auto custom-scrollbar p-6">
      <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-6 px-2">
        Etapas da Jornada
      </h3>
      
      <div className="space-y-3">
        {phases.map((phase, index) => {
          const isActive = index === currentPhaseIndex;
          const isCompleted = index < currentPhaseIndex;

          return (
            <button
              key={phase.id}
              onClick={() => onPhaseSelect(index)}
              className={cn(
                "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 text-left relative group",
                isActive 
                  ? "bg-cyan-500/10 border border-cyan-500/50 text-white shadow-[0_0_0_1px_rgba(34,211,238,0.25)]" 
                  : isCompleted
                    ? "bg-green-500/10 border border-green-500/30 text-slate-300 hover:bg-green-500/20"
                    : "bg-slate-900/40 border border-slate-700/50 text-slate-400 hover:bg-slate-800 hover:text-slate-200"
              )}
            >
              <div className="shrink-0">
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-green-400" />
                ) : (
                  <div className={cn(
                    "w-5 h-5 rounded-full border flex items-center justify-center text-[10px] font-bold",
                    isActive 
                      ? "border-cyan-400 text-cyan-400 bg-cyan-950" 
                      : "border-slate-600 text-slate-600 group-hover:border-slate-400 group-hover:text-slate-400"
                  )}>
                    {index + 1}
                  </div>
                )}
              </div>
              
              <div className="flex flex-col overflow-hidden">
                <span className={cn(
                  "text-sm font-medium truncate w-full",
                  isActive ? "text-white" : isCompleted ? "text-slate-300" : "text-slate-400"
                )}>
                  {phase.title}
                </span>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}