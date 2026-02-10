
import React from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';

const STEPS = [
  { id: 1, title: 'Necessidade', icon: '💰' },
  { id: 2, title: 'Capacidade', icon: '📊' },
  { id: 3, title: 'Garantias', icon: '🔐' },
  { id: 4, title: 'Ofertas e Rotas', icon: '🛣️' },
  { id: 5, title: 'Leilão Reverso', icon: '🏆' },
  { id: 6, title: 'Documentos', icon: '📄' },
];

export default function CreditStepper({ activeStep, onStepClick }) {
  return (
    <div className="py-8 px-4 h-full overflow-y-auto custom-scrollbar">
      <div className="space-y-0 relative">
        {/* Connecting Line */}
        <div className="absolute left-[19px] top-6 bottom-6 w-0.5 bg-slate-800/50 -z-10" />

        {STEPS.map((step, index) => {
          const isActive = activeStep === step.id;
          const isCompleted = activeStep > step.id;

          return (
            <div 
              key={step.id}
              onClick={() => onStepClick(step.id)}
              className={cn(
                "group flex items-center gap-4 py-3 cursor-pointer transition-all duration-300",
                isActive ? "opacity-100 scale-105 origin-left" : "opacity-60 hover:opacity-90"
              )}
            >
              {/* Circle Indicator */}
              <div 
                className={cn(
                  "relative w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 shadow-lg",
                  isActive 
                    ? "bg-blue-600 border-blue-400 text-white shadow-blue-900/50" 
                    : isCompleted 
                      ? "bg-green-600 border-green-500 text-white" 
                      : "bg-slate-900 border-slate-700 text-slate-400 group-hover:border-slate-500"
                )}
              >
                {isCompleted ? (
                  <Check className="w-5 h-5" />
                ) : (
                  <span className="font-bold text-sm">{step.id}</span>
                )}
                
                {/* Active Glow */}
                {isActive && (
                  <div className="absolute inset-0 rounded-full bg-blue-500/30 animate-ping" />
                )}
              </div>

              {/* Text */}
              <div className="flex flex-col">
                <span className={cn(
                  "font-bold text-sm tracking-wide transition-colors",
                  isActive ? "text-white" : isCompleted ? "text-green-400" : "text-slate-400"
                )}>
                  {step.title}
                </span>
                {isActive && (
                  <span className="text-[10px] text-blue-400 font-medium uppercase tracking-wider animate-in fade-in slide-in-from-left-2">
                    Em andamento
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
