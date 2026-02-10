
import React from 'react';
import { cn } from '@/lib/utils';
import { Check, Circle } from 'lucide-react';

export default function UnderstandingYouStepper({ phases, currentPhaseIndex, onPhaseClick }) {
  if (!phases || phases.length === 0) return null;

  return (
    <div className="h-full bg-slate-950 border-r border-slate-800/50 p-6 overflow-y-auto hidden lg:block sticky top-16">
        <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-8 px-2">Etapas da Jornada</h3>
        
        <div className="space-y-0 relative">
            {/* Continuous vertical line background */}
            <div className="absolute left-[19px] top-4 bottom-10 w-[2px] bg-slate-800/50 z-0" />

            {phases.map((phase, index) => {
                const isActive = index === currentPhaseIndex;
                const isCompleted = index < currentPhaseIndex;
                
                return (
                    <div 
                        key={phase.id}
                        onClick={() => isCompleted && onPhaseClick && onPhaseClick(phase.id)}
                        className={cn(
                            "relative flex items-start gap-4 p-3 rounded-xl transition-all duration-300 mb-4 group z-10",
                            isActive 
                                ? "bg-slate-900 border border-slate-800 shadow-lg shadow-black/20 translate-x-1" 
                                : isCompleted 
                                    ? "cursor-pointer hover:bg-slate-900/50"
                                    : "opacity-50 pointer-events-none"
                        )}
                    >
                        {/* Step Indicator */}
                        <div className={cn(
                            "w-10 h-10 rounded-full flex items-center justify-center shrink-0 border-2 transition-all duration-300 z-10",
                            isActive 
                                ? "bg-cyan-950/30 border-cyan-500 text-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.2)]" 
                                : isCompleted 
                                    ? "bg-green-950/30 border-green-500/50 text-green-500"
                                    : "bg-slate-900 border-slate-800 text-slate-600"
                        )}>
                            {isCompleted ? (
                                <Check className="w-5 h-5" />
                            ) : (
                                <span className={cn("text-sm font-bold", isActive ? "text-cyan-400" : "text-slate-500")}>
                                    {index + 1}
                                </span>
                            )}
                        </div>

                        <div className="pt-1">
                            <h4 className={cn(
                                "text-sm font-bold mb-1 transition-colors",
                                isActive ? "text-white" : isCompleted ? "text-slate-300" : "text-slate-500"
                            )}>
                                {phase.title}
                            </h4>
                            <p className={cn(
                                "text-xs leading-relaxed max-w-[200px]",
                                isActive ? "text-cyan-100/70" : "text-slate-500"
                            )}>
                                {phase.description}
                            </p>
                        </div>

                        {/* Active Indicator Chevron */}
                        {isActive && (
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" />
                        )}
                    </div>
                );
            })}
        </div>
    </div>
  );
}
